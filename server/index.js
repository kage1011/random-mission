import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  readDb,
  writeDb,
  addLog,
  idKey,
  normalizeId,
  normalizePlayerInput,
  normalizeQuestInput,
  generateNextQuestId,
  computeMaxXp,
  resetToSeed,
  clearAllData,
} from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT) || 3001;

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, status: 'SYSTEM_ONLINE' });
});

app.get('/api/state', (_req, res) => {
  const db = readDb();
  res.json(db);
});

app.patch('/api/settings', (req, res) => {
  const db = readDb();
  const { allowMultipleActiveQuests, autoLevelUp } = req.body ?? {};
  if (typeof allowMultipleActiveQuests === 'boolean') {
    db.settings.allowMultipleActiveQuests = allowMultipleActiveQuests;
  }
  if (typeof autoLevelUp === 'boolean') {
    db.settings.autoLevelUp = autoLevelUp;
  }
  addLog(db, 'SYSTEM', 'System configuration updated.');
  writeDb(db);
  res.json({ settings: db.settings });
});

app.post('/api/system/reset', (req, res) => {
  const mode = req.body?.mode === 'clear' ? 'clear' : 'seed';
  const db = mode === 'clear' ? clearAllData() : resetToSeed();
  res.json(db);
});

// ==================== PLAYERS ====================

app.get('/api/players', (_req, res) => {
  const db = readDb();
  res.json({ players: db.players });
});

app.get('/api/players/:userId', (req, res) => {
  const db = readDb();
  const key = idKey(req.params.userId);
  const player = db.players.find((p) => idKey(p.userId) === key);
  if (!player) {
    return res.status(404).json({ error: `Không tìm thấy Player với mã "${req.params.userId}".` });
  }
  const quests = db.quests.filter((q) => q.assignedTo && idKey(q.assignedTo) === key);
  res.json({ player, quests });
});

app.post('/api/players', (req, res) => {
  const db = readDb();
  const rawId = normalizeId(req.body?.userId);
  if (!rawId) {
    return res.status(400).json({ error: 'Mã User (userId) là bắt buộc.' });
  }
  const key = idKey(rawId);
  const existingIdx = db.players.findIndex((p) => idKey(p.userId) === key);
  const upsert = Boolean(req.body?.upsert);

  if (existingIdx !== -1 && !upsert) {
    return res.status(409).json({ error: `Mã User "${rawId}" đã tồn tại trong Hệ thống.` });
  }

  const existing = existingIdx !== -1 ? db.players[existingIdx] : null;
  const normalized = normalizePlayerInput(req.body, existing);

  if (existingIdx !== -1) {
    db.players[existingIdx] = normalized;
    for (const q of db.quests) {
      if (q.assignedTo && idKey(q.assignedTo) === key) {
        q.assignedTo = normalized.userId;
        q.assignedToName = normalized.name;
      }
    }
    addLog(db, 'PLAYER', `Updated Player [${normalized.userId}] ${normalized.name}.`);
  } else {
    db.players.push(normalized);
    addLog(db, 'PLAYER', `Registered new Player [${normalized.userId}] ${normalized.name}.`);
  }

  writeDb(db);
  res.status(existingIdx !== -1 ? 200 : 201).json({ player: normalized });
});

app.put('/api/players/:userId', (req, res) => {
  const db = readDb();
  const key = idKey(req.params.userId);
  const idx = db.players.findIndex((p) => idKey(p.userId) === key);
  if (idx === -1) {
    return res.status(404).json({ error: 'Không tìm thấy Player.' });
  }
  const nextId = normalizeId(req.body?.userId ?? db.players[idx].userId);
  const nextKey = idKey(nextId);
  if (nextKey !== key && db.players.some((p) => idKey(p.userId) === nextKey)) {
    return res.status(409).json({ error: `Mã User "${nextId}" đã tồn tại.` });
  }

  const updated = normalizePlayerInput({ ...req.body, userId: nextId }, db.players[idx]);
  db.players[idx] = updated;

  for (const q of db.quests) {
    if (q.assignedTo && idKey(q.assignedTo) === key) {
      q.assignedTo = updated.userId;
      q.assignedToName = updated.name;
    }
  }

  addLog(db, 'PLAYER', `Modified Player [${updated.userId}] ${updated.name}.`);
  writeDb(db);
  res.json({ player: updated });
});

app.post('/api/players/:userId/allocate', (req, res) => {
  const db = readDb();
  const key = idKey(req.params.userId);
  const idx = db.players.findIndex((p) => idKey(p.userId) === key);
  if (idx === -1) {
    return res.status(404).json({ error: 'Không tìm thấy Player.' });
  }
  const stat = String(req.body?.stat ?? '').toLowerCase();
  if (!['str', 'agi', 'vit', 'int', 'per'].includes(stat)) {
    return res.status(400).json({ error: 'Chỉ số không hợp lệ.' });
  }
  const player = db.players[idx];
  if ((player.availablePoints ?? 0) <= 0) {
    return res.status(400).json({ error: 'Không còn điểm cộng tiềm năng (Available Points).' });
  }

  player.availablePoints -= 1;
  player.stats[stat] = (player.stats[stat] ?? 10) + 1;
  if (stat === 'vit') {
    player.maxHp += 25;
    player.hp = Math.min(player.maxHp, player.hp + 25);
  }
  if (stat === 'int') {
    player.maxMp += 15;
    player.mp = Math.min(player.maxMp, player.mp + 15);
  }
  player.updatedAt = new Date().toISOString();

  addLog(db, 'STAT', `[${player.userId}] ${player.name} allocated +1 ${stat.toUpperCase()}.`);
  writeDb(db);
  res.json({ player });
});

app.delete('/api/players/:userId', (req, res) => {
  const db = readDb();
  const key = idKey(req.params.userId);
  const idx = db.players.findIndex((p) => idKey(p.userId) === key);
  if (idx === -1) {
    return res.status(404).json({ error: 'Không tìm thấy Player.' });
  }
  const [removed] = db.players.splice(idx, 1);

  let releasedCount = 0;
  for (const q of db.quests) {
    if (q.assignedTo && idKey(q.assignedTo) === key && q.status === 'assigned') {
      q.status = 'available';
      q.assignedTo = null;
      q.assignedToName = null;
      q.assignedAt = null;
      q.updatedAt = new Date().toISOString();
      releasedCount += 1;
    }
  }

  addLog(
    db,
    'PLAYER',
    `Deleted Player [${removed.userId}] ${removed.name}${releasedCount ? ` (released ${releasedCount} active quest(s))` : ''}.`
  );
  writeDb(db);
  res.json({ ok: true, releasedCount });
});

app.post('/api/players/import', (req, res) => {
  const db = readDb();
  const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
  const mode = req.body?.mode === 'replace' ? 'replace' : 'upsert';

  if (rows.length === 0) {
    return res.status(400).json({ error: 'Không có dữ liệu Player hợp lệ để import.' });
  }

  if (mode === 'replace') {
    db.players = [];
    for (const q of db.quests) {
      if (q.status === 'assigned') {
        q.status = 'available';
        q.assignedTo = null;
        q.assignedToName = null;
        q.assignedAt = null;
      }
    }
  }

  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const row of rows) {
    const rawId = normalizeId(row.userId);
    if (!rawId) {
      skipped += 1;
      continue;
    }
    const key = idKey(rawId);
    const idx = db.players.findIndex((p) => idKey(p.userId) === key);
    if (idx !== -1) {
      db.players[idx] = normalizePlayerInput(row, db.players[idx]);
      for (const q of db.quests) {
        if (q.assignedTo && idKey(q.assignedTo) === key) {
          q.assignedTo = db.players[idx].userId;
          q.assignedToName = db.players[idx].name;
        }
      }
      updated += 1;
    } else {
      db.players.push(normalizePlayerInput(row));
      created += 1;
    }
  }

  addLog(db, 'EXCEL', `Imported Players via Excel: +${created} created, ~${updated} updated, ${skipped} skipped.`);
  writeDb(db);
  res.json({ created, updated, skipped, players: db.players });
});

// ==================== QUESTS ====================

app.get('/api/quests', (_req, res) => {
  const db = readDb();
  res.json({ quests: db.quests });
});

app.post('/api/quests', (req, res) => {
  const db = readDb();
  const rawId = normalizeId(req.body?.id) || generateNextQuestId(db.quests);
  const key = idKey(rawId);
  if (db.quests.some((q) => idKey(q.id) === key)) {
    return res.status(409).json({ error: `Mã nhiệm vụ "${rawId}" đã tồn tại.` });
  }

  const quest = normalizeQuestInput({ ...req.body, id: rawId });
  db.quests.push(quest);
  addLog(db, 'QUEST', `Added Quest [${quest.id}] "${quest.title}" (${quest.rank}-Rank).`);
  writeDb(db);
  res.status(201).json({ quest });
});

app.put('/api/quests/:id', (req, res) => {
  const db = readDb();
  const key = idKey(req.params.id);
  const idx = db.quests.findIndex((q) => idKey(q.id) === key);
  if (idx === -1) {
    return res.status(404).json({ error: 'Không tìm thấy nhiệm vụ.' });
  }

  const nextId = normalizeId(req.body?.id ?? db.quests[idx].id);
  const nextKey = idKey(nextId);
  if (nextKey !== key && db.quests.some((q) => idKey(q.id) === nextKey)) {
    return res.status(409).json({ error: `Mã nhiệm vụ "${nextId}" đã tồn tại.` });
  }

  const updated = normalizeQuestInput({ ...req.body, id: nextId }, db.quests[idx]);
  db.quests[idx] = updated;
  addLog(db, 'QUEST', `Updated Quest [${updated.id}] "${updated.title}".`);
  writeDb(db);
  res.json({ quest: updated });
});

app.delete('/api/quests/:id', (req, res) => {
  const db = readDb();
  const key = idKey(req.params.id);
  const idx = db.quests.findIndex((q) => idKey(q.id) === key);
  if (idx === -1) {
    return res.status(404).json({ error: 'Không tìm thấy nhiệm vụ.' });
  }
  const [removed] = db.quests.splice(idx, 1);
  addLog(db, 'QUEST', `Deleted Quest [${removed.id}] "${removed.title}".`);
  writeDb(db);
  res.json({ ok: true });
});

app.post('/api/quests/import', (req, res) => {
  const db = readDb();
  const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
  const mode = req.body?.mode === 'replace' ? 'replace' : 'upsert';

  if (rows.length === 0) {
    return res.status(400).json({ error: 'Không có dữ liệu Nhiệm vụ hợp lệ để import.' });
  }

  if (mode === 'replace') {
    db.quests = [];
  }

  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const row of rows) {
    const title = String(row.title ?? '').trim();
    if (!title) {
      skipped += 1;
      continue;
    }
    const rawId = normalizeId(row.id) || generateNextQuestId(db.quests);
    const key = idKey(rawId);
    const idx = db.quests.findIndex((q) => idKey(q.id) === key);

    if (idx !== -1) {
      // Preserve existing assignment lock unless Excel explicitly resets to available
      db.quests[idx] = normalizeQuestInput({ ...row, id: rawId }, db.quests[idx]);
      updated += 1;
    } else {
      db.quests.push(normalizeQuestInput({ ...row, id: rawId }));
      created += 1;
    }
  }

  addLog(db, 'EXCEL', `Imported Quests via Excel: +${created} created, ~${updated} updated, ${skipped} skipped.`);
  writeDb(db);
  res.json({ created, updated, skipped, quests: db.quests });
});

app.post('/api/quests/assign-random', (req, res) => {
  const db = readDb();
  const rawUserId = normalizeId(req.body?.userId);
  if (!rawUserId) {
    return res.status(400).json({ error: 'Vui lòng nhập Mã User.' });
  }

  const userKey = idKey(rawUserId);
  const player = db.players.find((p) => idKey(p.userId) === userKey);
  if (!player) {
    return res.status(404).json({ error: `Player "${rawUserId}" không tồn tại trong Hệ thống.` });
  }

  const activeQuests = db.quests.filter(
    (q) => q.status === 'assigned' && q.assignedTo && idKey(q.assignedTo) === userKey
  );
  if (!db.settings.allowMultipleActiveQuests && activeQuests.length > 0) {
    return res.status(409).json({
      error: `Player [${player.userId}] đang thực hiện nhiệm vụ "${activeQuests[0].title}". Hãy hoàn thành trước khi nhận nhiệm vụ mới (hoặc bật chế độ nhiều nhiệm vụ).`,
      activeQuest: activeQuests[0],
    });
  }

  // Strictly only unassigned & available quests can ever be picked
  const availableQuests = db.quests.filter((q) => q.status === 'available' && !q.assignedTo);
  if (availableQuests.length === 0) {
    return res.status(404).json({
      error: 'Tất cả nhiệm vụ trong Hệ thống đã được nhận hoặc hoàn thành. Không còn nhiệm vụ trống!',
    });
  }

  const picked = availableQuests[Math.floor(Math.random() * availableQuests.length)];
  const now = new Date().toISOString();
  picked.status = 'assigned';
  picked.assignedTo = player.userId;
  picked.assignedToName = player.name;
  picked.assignedAt = now;
  picked.updatedAt = now;

  addLog(db, 'ASSIGN', `Quest [${picked.id}] "${picked.title}" assigned to [${player.userId}] ${player.name}.`);
  writeDb(db);
  res.json({ quest: picked, player });
});

app.post('/api/quests/:id/complete', (req, res) => {
  const db = readDb();
  const qKey = idKey(req.params.id);
  const quest = db.quests.find((q) => idKey(q.id) === qKey);
  if (!quest) {
    return res.status(404).json({ error: 'Không tìm thấy nhiệm vụ.' });
  }
  if (quest.status !== 'assigned' || !quest.assignedTo) {
    return res.status(400).json({ error: 'Nhiệm vụ này chưa được gán hoặc đã hoàn thành.' });
  }

  const now = new Date().toISOString();
  quest.status = 'completed';
  quest.completedAt = now;
  quest.updatedAt = now;

  const pKey = idKey(quest.assignedTo);
  const player = db.players.find((p) => idKey(p.userId) === pKey);
  let levelsGained = 0;

  if (player) {
    player.xp += quest.xpReward;
    if (db.settings.autoLevelUp) {
      while (player.xp >= player.maxXp) {
        player.xp -= player.maxXp;
        player.level += 1;
        levelsGained += 1;
        player.maxXp = computeMaxXp(player.level);
        player.maxHp += 120;
        player.hp = player.maxHp;
        player.maxMp += 60;
        player.mp = player.maxMp;
        player.availablePoints = (player.availablePoints ?? 0) + 5;
        player.fatigue = Math.max(0, player.fatigue - 20);
      }
    }
    player.updatedAt = now;
    addLog(
      db,
      'COMPLETE',
      `[${player.userId}] ${player.name} completed [${quest.id}] (+${quest.xpReward} XP${levelsGained > 0 ? `, LEVEL UP +${levelsGained}!` : ''}).`
    );
  } else {
    addLog(db, 'COMPLETE', `Quest [${quest.id}] marked completed.`);
  }

  writeDb(db);
  res.json({ quest, player: player ?? null, levelsGained });
});

app.post('/api/quests/:id/release', (req, res) => {
  const db = readDb();
  const qKey = idKey(req.params.id);
  const quest = db.quests.find((q) => idKey(q.id) === qKey);
  if (!quest) {
    return res.status(404).json({ error: 'Không tìm thấy nhiệm vụ.' });
  }
  const prevOwner = quest.assignedTo;
  quest.status = 'available';
  quest.assignedTo = null;
  quest.assignedToName = null;
  quest.assignedAt = null;
  quest.completedAt = null;
  quest.updatedAt = new Date().toISOString();

  addLog(db, 'QUEST', `Released Quest [${quest.id}]${prevOwner ? ` from [${prevOwner}]` : ''} back to pool.`);
  writeDb(db);
  res.json({ quest });
});

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  readDb();
  console.log(`[SOLO LEVELING SYSTEM] Server online on port ${PORT}`);
});
