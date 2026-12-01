import * as XLSX from 'xlsx';

function normalizeKey(key) {
  return String(key ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function pickField(normObj, aliases, fallback = undefined) {
  for (const alias of aliases) {
    if (normObj[alias] !== undefined && normObj[alias] !== null && String(normObj[alias]).trim() !== '') {
      return normObj[alias];
    }
  }
  return fallback;
}

export async function parseExcelPlayers(file) {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

  return rawRows.map((row) => {
    const norm = {};
    for (const [k, v] of Object.entries(row)) {
      norm[normalizeKey(k)] = v;
    }
    const level = Number(pickField(norm, ['level', 'cap', 'capdo', 'lv'], 1)) || 1;
    const maxHp = Number(pickField(norm, ['maxhp', 'hptoida', 'hpmax'], 100 + level * 50)) || 100 + level * 50;
    const hp = Number(pickField(norm, ['hp', 'mau', 'health'], maxHp)) || maxHp;
    const maxMp = Number(pickField(norm, ['maxmp', 'mptoida', 'mpmax'], 50 + level * 25)) || 50 + level * 25;
    const mp = Number(pickField(norm, ['mp', 'mana', 'nangluong'], maxMp)) || maxMp;
    const maxXp = Number(pickField(norm, ['maxxp', 'xptoida', 'expmax', 'maxexp'], 100 * level)) || 100 * level;
    const xp = Number(pickField(norm, ['xp', 'exp', 'kinhnghiem'], 0)) || 0;

    return {
      userId: String(
        pickField(norm, ['userid', 'mauser', 'iduser', 'id', 'playerId', 'playerid', 'mahunter', 'code'], '')
      ).trim(),
      name: String(
        pickField(norm, ['name', 'ten', 'tenplayer', 'playername', 'tennguoichoi', 'hunter', 'fullname'], '')
      ).trim(),
      avatar: String(
        pickField(norm, ['avatar', 'image', 'img', 'hinhanh', 'anh', 'anhdaidien', 'photo', 'url'], '')
      ).trim(),
      level,
      rank: String(pickField(norm, ['rank', 'hang', 'capbac'], 'E')).trim().toUpperCase(),
      job: String(pickField(norm, ['job', 'nghe', 'nghenghiep', 'class', 'he'], 'None')).trim(),
      title: String(pickField(norm, ['title', 'danhhieu'], 'Awakened')).trim(),
      hp,
      maxHp,
      mp,
      maxMp,
      xp,
      maxXp,
      fatigue: Number(pickField(norm, ['fatigue', 'metmoi', 'stamina'], 0)) || 0,
      str: Number(pickField(norm, ['str', 'strength', 'sucmanh'], 10)) || 10,
      agi: Number(pickField(norm, ['agi', 'agility', 'nhanhnhen', 'tocdo'], 10)) || 10,
      vit: Number(pickField(norm, ['vit', 'vitality', 'theluc', 'sinhluc'], 10)) || 10,
      int: Number(pickField(norm, ['int', 'intelligence', 'tritue'], 10)) || 10,
      per: Number(pickField(norm, ['per', 'perception', 'giacquan', 'nhanthuc'], 10)) || 10,
      availablePoints: Number(pickField(norm, ['availablepoints', 'points', 'diemcong', 'diemtiennang'], 0)) || 0,
      gold: Number(pickField(norm, ['gold', 'vang', 'coin', 'tien'], 0)) || 0,
    };
  });
}

export async function parseExcelQuests(file) {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

  return rawRows.map((row) => {
    const norm = {};
    for (const [k, v] of Object.entries(row)) {
      norm[normalizeKey(k)] = v;
    }

    return {
      id: String(pickField(norm, ['id', 'questid', 'manhiemvu', 'manv', 'ma'], '')).trim(),
      title: String(
        pickField(norm, ['title', 'tennhiemvu', 'nhiemvu', 'questname', 'ten', 'name'], '')
      ).trim(),
      description: String(
        pickField(norm, ['description', 'mota', 'chitiet', 'noidung', 'detail'], '')
      ).trim(),
      rank: String(pickField(norm, ['rank', 'hang', 'dokho'], 'E')).trim().toUpperCase(),
      type: String(pickField(norm, ['type', 'loai', 'loainhiemvu', 'category'], 'NORMAL')).trim().toUpperCase(),
      xpReward: Number(pickField(norm, ['xpreward', 'xp', 'exp', 'thuongxp', 'kinhnghiem'], 100)) || 100,
      rewardText: String(
        pickField(norm, ['rewardtext', 'reward', 'phanthuong', 'thuong'], 'System Reward')
      ).trim(),
      penaltyText: String(
        pickField(norm, ['penaltytext', 'penalty', 'hinhphat', 'phat'], 'None')
      ).trim(),
    };
  });
}

export function downloadPlayerTemplate() {
  const sample = [
    {
      'UserID': 'SL-101',
      'Tên Player': 'Kang Tae-Shik',
      'Level': 28,
      'Rank': 'B',
      'Job': 'Assassin',
      'Title': 'Shadow Blade',
      'HP': 3200,
      'MaxHP': 3200,
      'MP': 1400,
      'MaxMP': 1400,
      'XP': 650,
      'MaxXP': 2100,
      'Fatigue': 10,
      'STR': 78,
      'AGI': 95,
      'VIT': 54,
      'INT': 46,
      'PER': 72,
      'AvailablePoints': 3,
      'Gold': 45000,
      'Avatar': 'preset:assassin',
    },
    {
      'UserID': 'SL-102',
      'Tên Player': 'Baek Yoon-Ho',
      'Level': 44,
      'Rank': 'S',
      'Job': 'Beast Fighter',
      'Title': 'White Tiger Master',
      'HP': 7800,
      'MaxHP': 7800,
      'MP': 2100,
      'MaxMP': 2100,
      'XP': 1400,
      'MaxXP': 3200,
      'Fatigue': 5,
      'STR': 130,
      'AGI': 118,
      'VIT': 125,
      'INT': 68,
      'PER': 104,
      'AvailablePoints': 0,
      'Gold': 210000,
    },
  ];
  const ws = XLSX.utils.json_to_sheet(sample);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Players');
  XLSX.writeFile(wb, 'solo-leveling-players-template.xlsx');
}

export function exportPlayersToExcel(players) {
  const rows = players.map((p) => ({
    'UserID': p.userId,
    'Tên Player': p.name,
    'Level': p.level,
    'Rank': p.rank,
    'Job': p.job,
    'Title': p.title,
    'HP': p.hp,
    'MaxHP': p.maxHp,
    'MP': p.mp,
    'MaxMP': p.maxMp,
    'XP': p.xp,
    'MaxXP': p.maxXp,
    'Fatigue': p.fatigue,
    'STR': p.stats?.str ?? 10,
    'AGI': p.stats?.agi ?? 10,
    'VIT': p.stats?.vit ?? 10,
    'INT': p.stats?.int ?? 10,
    'PER': p.stats?.per ?? 10,
    'AvailablePoints': p.availablePoints ?? 0,
    'Gold': p.gold ?? 0,
    'Avatar': p.avatar ?? '',
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Players');
  XLSX.writeFile(wb, `solo-leveling-players-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function downloadQuestTemplate() {
  const sample = [
    {
      'ID': 'Q-101',
      'Tên Nhiệm Vụ': 'Săn Boss Dungeon Cấp B: Cerberus',
      'Mô Tả': 'Đánh bại chó ba đầu canh cổng Lâu đài Quỷ và thu hồi Chìa khóa.',
      'Rank': 'B',
      'Loại': 'DUNGEON',
      'Thưởng XP': 1350,
      'Phần Thưởng': 'Gatekeeper Necklace + 5 Stat Points',
      'Hình Phạt': 'Mất 50% HP',
    },
    {
      'ID': 'Q-102',
      'Tên Nhiệm Vụ': 'Daily Quest: Tinh Thần Bất Khuất',
      'Mô Tả': 'Thiền định hồi phục Mana 30 phút và hoàn thành 500 nhát chém.',
      'Rank': 'E',
      'Loại': 'DAILY',
      'Thưởng XP': 350,
      'Phần Thưởng': 'Full Recovery + 3 Stat Points',
      'Hình Phạt': 'Penalty Zone 4 giờ',
    },
  ];
  const ws = XLSX.utils.json_to_sheet(sample);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Quests');
  XLSX.writeFile(wb, 'solo-leveling-quests-template.xlsx');
}

export function exportQuestsToExcel(quests) {
  const rows = quests.map((q) => ({
    'ID': q.id,
    'Tên Nhiệm Vụ': q.title,
    'Mô Tả': q.description,
    'Rank': q.rank,
    'Loại': q.type,
    'Thưởng XP': q.xpReward,
    'Phần Thưởng': q.rewardText,
    'Hình Phạt': q.penaltyText,
    'Trạng Thái': q.status,
    'Player Đã Nhận (ID)': q.assignedTo || '',
    'Tên Player': q.assignedToName || '',
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Quests');
  XLSX.writeFile(wb, `solo-leveling-quests-${new Date().toISOString().slice(0, 10)}.xlsx`);
}
