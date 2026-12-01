import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'system-db.json');

const RANKS = ['E', 'D', 'C', 'B', 'A', 'S', 'NATIONAL'];

export function computeMaxXp(level) {
  return Math.max(100, Math.round(100 * Math.pow(1.25, Math.max(0, level - 1))));
}

export function normalizeId(id) {
  return String(id ?? '').trim();
}

export function idKey(id) {
  return normalizeId(id).toUpperCase();
}

function createSeedData() {
  const now = new Date().toISOString();
  return {
    settings: {
      allowMultipleActiveQuests: false,
      autoLevelUp: true,
    },
    players: [
      {
        userId: 'SL-001',
        name: 'Sung Jin-Woo',
        avatar: 'preset:monarch',
        level: 48,
        rank: 'S',
        job: 'Shadow Monarch',
        title: 'Wolf Slayer',
        hp: 8450,
        maxHp: 8450,
        mp: 4120,
        maxMp: 4120,
        xp: 1850,
        maxXp: 3500,
        fatigue: 12,
        stats: { str: 132, agi: 128, vit: 115, int: 140, per: 109 },
        availablePoints: 5,
        gold: 125000,
        createdAt: now,
        updatedAt: now,
      },
      {
        userId: 'SL-002',
        name: 'Cha Hae-In',
        avatar: 'preset:sword',
        level: 42,
        rank: 'S',
        job: 'Sword Dancer',
        title: 'The Dancer',
        hp: 6900,
        maxHp: 6900,
        mp: 2400,
        maxMp: 2400,
        xp: 1100,
        maxXp: 2800,
        fatigue: 8,
        stats: { str: 118, agi: 138, vit: 98, int: 76, per: 112 },
        availablePoints: 3,
        gold: 98000,
        createdAt: now,
        updatedAt: now,
      },
      {
        userId: 'SL-003',
        name: 'Yoo Jin-Ho',
        avatar: 'preset:tanker',
        level: 14,
        rank: 'D',
        job: 'Tanker',
        title: 'Loyal Vice Master',
        hp: 2150,
        maxHp: 2150,
        mp: 580,
        maxMp: 580,
        xp: 420,
        maxXp: 1200,
        fatigue: 24,
        stats: { str: 34, agi: 26, vit: 48, int: 28, per: 24 },
        availablePoints: 2,
        gold: 450000,
        createdAt: now,
        updatedAt: now,
      },
      {
        userId: 'SL-004',
        name: 'Lee Joo-Hee',
        avatar: 'preset:healer',
        level: 21,
        rank: 'B',
        job: 'Healer',
        title: 'Gentle Light',
        hp: 2600,
        maxHp: 2600,
        mp: 3100,
        maxMp: 3100,
        xp: 780,
        maxXp: 1600,
        fatigue: 15,
        stats: { str: 22, agi: 35, vit: 42, int: 96, per: 64 },
        availablePoints: 4,
        gold: 32000,
        createdAt: now,
        updatedAt: now,
      },
    ],
    quests: [
      {
        id: 'Q-001',
        title: 'Daily Quest: Preparation to Become Powerful',
        description: 'Hoàn thành bài tập thể lực cường độ cao: 100 Push-ups, 100 Sit-ups, 100 Squats và chạy bộ 10km.',
        rank: 'E',
        type: 'DAILY',
        xpReward: 400,
        rewardText: 'Status Recovery + 3 Ability Points + Random Blessed Box',
        penaltyText: 'Chuyển đến Penalty Zone trong 4 giờ',
        status: 'available',
        assignedTo: null,
        assignedToName: null,
        assignedAt: null,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'Q-002',
        title: 'Double Dungeon: Cartenon Temple',
        description: 'Giải mã 3 điều răn của Tượng Thần và sống sót qua thử thách cuối cùng trong hầm ngục kép.',
        rank: 'S',
        type: 'URGENT',
        xpReward: 2500,
        rewardText: 'System Awakening + Secret Key of Cartenon',
        penaltyText: 'Trái tim ngừng đập',
        status: 'available',
        assignedTo: null,
        assignedToName: null,
        assignedAt: null,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'Q-003',
        title: 'Subjugate Blood-Red Commander Igris',
        description: 'Tiêu diệt kỵ sĩ gác ngai vàng Blood-Red Commander Igris trong nhiệm vụ chuyển chức.',
        rank: 'A',
        type: 'JOB_CHANGE',
        xpReward: 1800,
        rewardText: 'Knight Killer + Shadow Extraction Unlock',
        penaltyText: 'Thất bại chuyển chức',
        status: 'available',
        assignedTo: null,
        assignedToName: null,
        assignedAt: null,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'Q-004',
        title: 'Clear C-Rank Gate: Spider Nest',
        description: 'Dọn sạch đàn nhện khổng lồ và thu thập 20 lõi ma thuật cấp C.',
        rank: 'C',
        type: 'DUNGEON',
        xpReward: 750,
        rewardText: '50,000 Gold + Poison Resistance +1',
        penaltyText: 'Mất 30% HP tối đa',
        status: 'available',
        assignedTo: null,
        assignedToName: null,
        assignedAt: null,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'Q-005',
        title: 'Defeat Ice Bears in Red Gate',
        description: 'Săn lùng thủ lĩnh Ice Bear Alpha trong cánh cổng đỏ băng giá trước khi bão tuyết ập đến.',
        rank: 'B',
        type: 'DUNGEON',
        xpReward: 1200,
        rewardText: 'Frost Resistance Cloak + 5 Ability Points',
        penaltyText: 'Kẹt lại trong Red Gate',
        status: 'available',
        assignedTo: null,
        assignedToName: null,
        assignedAt: null,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'Q-006',
        title: 'Emergency Quest: Defeat the Enemies!',
        description: 'Xử lý toàn bộ thợ săn phản bội đang có ý định sát hại tổ đội trong hầm ngục.',
        rank: 'B',
        type: 'URGENT',
        xpReward: 1100,
        rewardText: 'Title: Slayer of Traitors + Full Recovery',
        penaltyText: 'Tử vong ngay lập tức',
        status: 'available',
        assignedTo: null,
        assignedToName: null,
        assignedAt: null,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'Q-007',
        title: 'Demon Castle: Collect 10,000 Demon Souls',
        description: 'Thu thập linh hồn quỷ tại tầng 1-50 của Lâu đài Quỷ để mở khóa tầng tiếp theo.',
        rank: 'A',
        type: 'DUNGEON',
        xpReward: 1950,
        rewardText: 'Elixir of Life Recipe Ingredient',
        penaltyText: 'Mất toàn bộ tiến trình tầng',
        status: 'available',
        assignedTo: null,
        assignedToName: null,
        assignedAt: null,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'Q-008',
        title: 'Patrol D-Rank Goblin Cavern',
        description: 'Hỗ trợ đội trinh sát dọn sạch hang Goblin và bảo vệ thợ khai thác đá mana.',
        rank: 'D',
        type: 'NORMAL',
        xpReward: 450,
        rewardText: '15,000 Gold + Mana Crystal x5',
        penaltyText: 'Giảm danh tiếng Hiệp hội',
        status: 'available',
        assignedTo: null,
        assignedToName: null,
        assignedAt: null,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
    ],
    logs: [
      {
        id: 'LOG-INIT',
        type: 'SYSTEM',
        message: 'SYSTEM INITIALIZED. Welcome, Player.',
        timestamp: now,
      },
    ],
  };
}

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!parsed.players) parsed.players = [];
    if (!parsed.quests) parsed.quests = [];
    if (!parsed.logs) parsed.logs = [];
    if (!parsed.settings) {
      parsed.settings = { allowMultipleActiveQuests: false, autoLevelUp: true };
    }
    return parsed;
  } catch {
    const seed = createSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
}

export function readDb() {
  return ensureDb();
}

export function writeDb(db) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
  try {
    fs.renameSync(tmpFile, DB_FILE);
  } catch {
    fs.copyFileSync(tmpFile, DB_FILE);
    try {
      fs.unlinkSync(tmpFile);
    } catch {}
  }
}

export function addLog(db, type, message) {
  const entry = {
    id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    type,
    message,
    timestamp: new Date().toISOString(),
  };
  db.logs.unshift(entry);
  if (db.logs.length > 100) {
    db.logs = db.logs.slice(0, 100);
  }
  return entry;
}

export function sanitizeRank(rank, fallback = 'E') {
  const upper = String(rank ?? fallback).trim().toUpperCase();
  if (RANKS.includes(upper)) return upper;
  return fallback;
}

export function toInt(val, fallback) {
  const n = Number(val);
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : fallback;
}

export function normalizePlayerInput(input, existing = null) {
  const now = new Date().toISOString();
  const userId = normalizeId(input.userId ?? existing?.userId);
  const level = Math.max(1, toInt(input.level, existing?.level ?? 1));
  const maxHp = Math.max(1, toInt(input.maxHp ?? input.hp, existing?.maxHp ?? 100 + level * 50));
  const hp = Math.min(maxHp, toInt(input.hp, existing?.hp ?? maxHp));
  const maxMp = Math.max(0, toInt(input.maxMp ?? input.mp, existing?.maxMp ?? 50 + level * 25));
  const mp = Math.min(maxMp, toInt(input.mp, existing?.mp ?? maxMp));
  const maxXp = Math.max(1, toInt(input.maxXp, existing?.maxXp ?? computeMaxXp(level)));
  const xp = toInt(input.xp, existing?.xp ?? 0);
  const fatigue = Math.min(100, toInt(input.fatigue, existing?.fatigue ?? 0));

  const incomingStats = input.stats || {};
  const stats = {
    str: toInt(incomingStats.str ?? input.str, existing?.stats?.str ?? 10),
    agi: toInt(incomingStats.agi ?? input.agi, existing?.stats?.agi ?? 10),
    vit: toInt(incomingStats.vit ?? input.vit, existing?.stats?.vit ?? 10),
    int: toInt(incomingStats.int ?? input.int, existing?.stats?.int ?? 10),
    per: toInt(incomingStats.per ?? input.per, existing?.stats?.per ?? 10),
  };

  return {
    userId,
    name: String(input.name ?? existing?.name ?? `Player ${userId}`).trim() || `Player ${userId}`,
    avatar: String(input.avatar ?? existing?.avatar ?? '').trim(),
    level,
    rank: sanitizeRank(input.rank, existing?.rank ?? 'E'),
    job: String(input.job ?? existing?.job ?? 'None').trim() || 'None',
    title: String(input.title ?? existing?.title ?? 'Awakened').trim() || 'Awakened',
    hp,
    maxHp,
    mp,
    maxMp,
    xp,
    maxXp,
    fatigue,
    stats,
    availablePoints: toInt(input.availablePoints, existing?.availablePoints ?? 0),
    gold: toInt(input.gold, existing?.gold ?? 0),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

export function normalizeQuestInput(input, existing = null, generatedId = null) {
  const now = new Date().toISOString();
  const id = normalizeId(input.id ?? existing?.id ?? generatedId);
  const allowedTypes = ['DAILY', 'NORMAL', 'URGENT', 'DUNGEON', 'JOB_CHANGE'];
  const rawType = String(input.type ?? existing?.type ?? 'NORMAL').trim().toUpperCase();
  const type = allowedTypes.includes(rawType) ? rawType : 'NORMAL';

  let status = existing?.status ?? 'available';
  if (input.status && ['available', 'assigned', 'completed'].includes(String(input.status).toLowerCase())) {
    status = String(input.status).toLowerCase();
  }

  return {
    id,
    title: String(input.title ?? existing?.title ?? 'Unnamed Quest').trim() || 'Unnamed Quest',
    description: String(input.description ?? existing?.description ?? '').trim(),
    rank: sanitizeRank(input.rank, existing?.rank ?? 'E'),
    type,
    xpReward: toInt(input.xpReward, existing?.xpReward ?? 100),
    rewardText: String(input.rewardText ?? existing?.rewardText ?? 'System Reward').trim(),
    penaltyText: String(input.penaltyText ?? existing?.penaltyText ?? 'None').trim(),
    status,
    assignedTo: status === 'available' ? null : (input.assignedTo ?? existing?.assignedTo ?? null),
    assignedToName: status === 'available' ? null : (input.assignedToName ?? existing?.assignedToName ?? null),
    assignedAt: status === 'available' ? null : (input.assignedAt ?? existing?.assignedAt ?? null),
    completedAt: status === 'completed' ? (input.completedAt ?? existing?.completedAt ?? now) : null,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

export function generateNextQuestId(quests) {
  let maxNum = 0;
  for (const q of quests) {
    const match = String(q.id).match(/(\d+)$/);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `Q-${String(maxNum + 1).padStart(3, '0')}`;
}

export function resetToSeed() {
  const seed = createSeedData();
  writeDb(seed);
  return seed;
}

export function clearAllData() {
  const empty = {
    settings: { allowMultipleActiveQuests: false, autoLevelUp: true },
    players: [],
    quests: [],
    logs: [
      {
        id: `LOG-${Date.now()}`,
        type: 'SYSTEM',
        message: 'Database cleared by Administrator.',
        timestamp: new Date().toISOString(),
      },
    ],
  };
  writeDb(empty);
  return empty;
}
