import React, { useState, useMemo } from 'react';
import {
  UserPlus,
  Upload,
  Download,
  Search,
  Edit3,
  Trash2,
  Terminal,
  FileSpreadsheet,
} from 'lucide-react';
import { ExcelImportModal } from './ExcelImportModal';
import { PlayerAvatar } from './PlayerAvatar';
import {
  parseExcelPlayers,
  downloadPlayerTemplate,
  exportPlayersToExcel,
} from '../utils/excel';

export function PlayerManager({
  players,
  quests,
  onOpenCreatePlayer,
  onOpenEditPlayer,
  onDeletePlayer,
  onImportPlayers,
  onJumpToPlayer,
}) {
  const [search, setSearch] = useState('');
  const [rankFilter, setRankFilter] = useState('all');
  const [excelOpen, setExcelOpen] = useState(false);
  const [notice, setNotice] = useState('');

  const questMap = useMemo(() => {
    const map = new Map();
    for (const q of quests) {
      if (q.assignedTo) {
        const key = q.assignedTo.trim().toUpperCase();
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(q);
      }
    }
    return map;
  }, [quests]);

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return players.filter((p) => {
      if (rankFilter !== 'all' && p.rank !== rankFilter) return false;
      if (!kw) return true;
      return (
        p.userId.toLowerCase().includes(kw) ||
        p.name.toLowerCase().includes(kw) ||
        (p.job || '').toLowerCase().includes(kw) ||
        (p.title || '').toLowerCase().includes(kw)
      );
    });
  }, [players, search, rankFilter]);

  async function handleImport(rows, mode) {
    const res = await onImportPlayers(rows, mode);
    setNotice(
      `Import Player thành công: +${res.created} thêm mới, ${res.updated} cập nhật, ${res.skipped} bỏ qua.`
    );
  }

  return (
    <div className="container-sys" style={{ display: 'grid', gap: '18px' }}>
      <section className="sys-window">
        <div className="sys-window-header" style={{ flexWrap: 'wrap' }}>
          <div className="font-orbitron sys-title-glow" style={{ fontSize: '0.96rem', fontWeight: 800 }}>
            [ QUẢN LÝ PLAYER // HUNTER ROSTER ({players.length}) ]
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="sys-btn sys-btn-primary" onClick={onOpenCreatePlayer}>
              <UserPlus size={16} /> Thêm Player thủ công
            </button>
            <button type="button" className="sys-btn sys-btn-emerald" onClick={() => setExcelOpen(true)}>
              <Upload size={16} /> Import Excel
            </button>
            <button type="button" className="sys-btn sys-btn-gold" onClick={downloadPlayerTemplate}>
              <FileSpreadsheet size={16} /> File mẫu
            </button>
            <button
              type="button"
              className="sys-btn sys-btn-ghost"
              onClick={() => exportPlayersToExcel(players)}
              disabled={players.length === 0}
            >
              <Download size={16} /> Xuất Excel
            </button>
          </div>
        </div>

        <div style={{ padding: '16px 20px', display: 'grid', gap: '14px' }}>
          {notice && (
            <div
              style={{
                padding: '10px 14px',
                border: '1px solid rgba(16, 185, 129, 0.5)',
                background: 'rgba(6, 78, 59, 0.35)',
                color: '#a7f3d0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.86rem',
              }}
            >
              <span>[ SYSTEM ] {notice}</span>
              <button
                type="button"
                onClick={() => setNotice('')}
                style={{ background: 'none', border: 'none', color: '#a7f3d0', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
          )}

          {/* Filters */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 260px', position: 'relative' }}>
              <Search
                size={16}
                color="#7dd3fc"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                className="sys-input"
                style={{ paddingLeft: 36 }}
                placeholder="Tìm theo Mã User, Tên Player, Job, Danh hiệu..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="sys-select"
              style={{ width: 150 }}
              value={rankFilter}
              onChange={(e) => setRankFilter(e.target.value)}
            >
              <option value="all">Mọi Rank</option>
              {['E', 'D', 'C', 'B', 'A', 'S', 'NATIONAL'].map((r) => (
                <option key={r} value={r}>
                  {r}-Rank
                </option>
              ))}
            </select>
          </div>

          {/* Player Table */}
          <div style={{ overflowX: 'auto', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ background: 'rgba(0, 217, 255, 0.1)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 12px', color: '#67e8f9' }}>MÃ USER</th>
                  <th style={{ padding: '10px 12px', color: '#67e8f9' }}>PLAYER</th>
                  <th style={{ padding: '10px 12px', color: '#67e8f9' }}>LV / RANK</th>
                  <th style={{ padding: '10px 12px', color: '#67e8f9' }}>HP / MP / XP</th>
                  <th style={{ padding: '10px 12px', color: '#67e8f9' }}>CHỈ SỐ</th>
                  <th style={{ padding: '10px 12px', color: '#67e8f9' }}>NHIỆM VỤ</th>
                  <th style={{ padding: '10px 12px', color: '#67e8f9', textAlign: 'right' }}>THAO TÁC</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '28px', textAlign: 'center', color: '#64748b' }}>
                      Chưa có Player nào phù hợp.
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => {
                    const pQuests = questMap.get(p.userId.trim().toUpperCase()) || [];
                    const activeCount = pQuests.filter((q) => q.status === 'assigned').length;
                    const doneCount = pQuests.filter((q) => q.status === 'completed').length;

                    return (
                      <tr key={p.userId} style={{ borderTop: '1px solid rgba(56, 189, 248, 0.12)' }}>
                        <td className="font-mono-tech" style={{ padding: '11px 12px', color: '#22d3ee', fontWeight: 700 }}>
                          {p.userId}
                        </td>
                        <td style={{ padding: '11px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <PlayerAvatar avatar={p.avatar} name={p.name} rank={p.rank} size="sm" />
                            <div>
                              <div style={{ fontWeight: 700, color: '#ffffff' }}>{p.name}</div>
                              <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>
                                {p.job} • {p.title}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '11px 12px', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span className="font-orbitron" style={{ fontWeight: 700 }}>
                              Lv.{p.level}
                            </span>
                            <span className={`rank-badge rank-${p.rank}`}>{p.rank}</span>
                          </div>
                        </td>
                        <td className="font-mono-tech" style={{ padding: '11px 12px', fontSize: '0.77rem' }}>
                          <div style={{ color: '#fca5a5' }}>
                            HP: {p.hp}/{p.maxHp}
                          </div>
                          <div style={{ color: '#7dd3fc' }}>
                            MP: {p.mp}/{p.maxMp}
                          </div>
                          <div style={{ color: '#fde047' }}>
                            XP: {p.xp}/{p.maxXp}
                          </div>
                        </td>
                        <td className="font-mono-tech" style={{ padding: '11px 12px', fontSize: '0.76rem', color: '#cbd5e1' }}>
                          STR:{p.stats?.str} AGI:{p.stats?.agi} VIT:{p.stats?.vit}
                          <br />
                          INT:{p.stats?.int} PER:{p.stats?.per}
                        </td>
                        <td className="font-mono-tech" style={{ padding: '11px 12px', fontSize: '0.78rem' }}>
                          <span style={{ color: activeCount > 0 ? '#22d3ee' : '#64748b' }}>
                            Đang làm: {activeCount}
                          </span>
                          <br />
                          <span style={{ color: '#34d399' }}>Xong: {doneCount}</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              type="button"
                              className="sys-btn sys-btn-primary"
                              style={{ padding: '5px 10px', fontSize: '0.75rem' }}
                              title="Mở Giao diện Hệ thống của Player này"
                              onClick={() => onJumpToPlayer(p.userId)}
                            >
                              <Terminal size={13} /> Hệ thống
                            </button>
                            <button
                              type="button"
                              className="sys-btn sys-btn-ghost"
                              style={{ padding: '5px 9px', fontSize: '0.75rem' }}
                              title="Chỉnh sửa thông số Player"
                              onClick={() => onOpenEditPlayer(p)}
                            >
                              <Edit3 size={13} />
                            </button>
                            <button
                              type="button"
                              className="sys-btn sys-btn-danger"
                              style={{ padding: '5px 9px', fontSize: '0.75rem' }}
                              title="Xóa Player"
                              onClick={async () => {
                                if (window.confirm(`Xóa Player [${p.userId}] ${p.name}?`)) {
                                  await onDeletePlayer(p.userId);
                                  setNotice(`Đã xóa Player [${p.userId}].`);
                                }
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <ExcelImportModal
        isOpen={excelOpen}
        title="[ IMPORT DANH SÁCH PLAYER TỪ EXCEL ]"
        entityLabel="Player"
        columnsHint="UserID, Tên Player, Avatar (link ảnh hoặc preset:monarch...), Level, Rank, Job, Title, HP, MaxHP, MP, MaxMP, XP, MaxXP, Fatigue, STR, AGI, VIT, INT, PER, AvailablePoints, Gold"
        parseFile={parseExcelPlayers}
        onDownloadTemplate={downloadPlayerTemplate}
        onConfirmImport={handleImport}
        onClose={() => setExcelOpen(false)}
      />
    </div>
  );
}
