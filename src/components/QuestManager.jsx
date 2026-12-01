import React, { useState, useMemo } from 'react';
import {
  Plus,
  Upload,
  Download,
  Search,
  Edit3,
  Trash2,
  Unlock,
  Lock,
  CheckCircle2,
  FileSpreadsheet,
} from 'lucide-react';
import { QuestFormModal } from './QuestFormModal';
import { ExcelImportModal } from './ExcelImportModal';
import {
  parseExcelQuests,
  downloadQuestTemplate,
  exportQuestsToExcel,
} from '../utils/excel';

export function QuestManager({
  quests,
  onCreateQuest,
  onUpdateQuest,
  onDeleteQuest,
  onReleaseQuest,
  onImportQuests,
  onJumpToPlayer,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [rankFilter, setRankFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editingQuest, setEditingQuest] = useState(null);
  const [excelOpen, setExcelOpen] = useState(false);
  const [notice, setNotice] = useState('');

  const counts = useMemo(() => {
    let available = 0;
    let assigned = 0;
    let completed = 0;
    for (const q of quests) {
      if (q.status === 'available') available += 1;
      else if (q.status === 'assigned') assigned += 1;
      else if (q.status === 'completed') completed += 1;
    }
    return { total: quests.length, available, assigned, completed };
  }, [quests]);

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return quests.filter((q) => {
      if (statusFilter !== 'all' && q.status !== statusFilter) return false;
      if (rankFilter !== 'all' && q.rank !== rankFilter) return false;
      if (!kw) return true;
      return (
        q.id.toLowerCase().includes(kw) ||
        q.title.toLowerCase().includes(kw) ||
        (q.description || '').toLowerCase().includes(kw) ||
        (q.assignedTo || '').toLowerCase().includes(kw) ||
        (q.assignedToName || '').toLowerCase().includes(kw)
      );
    });
  }, [quests, search, statusFilter, rankFilter]);

  async function handleSaveQuest(payload) {
    if (editingQuest) {
      await onUpdateQuest(editingQuest.id, payload);
      setNotice(`Đã cập nhật nhiệm vụ [${editingQuest.id}].`);
    } else {
      const res = await onCreateQuest(payload);
      setNotice(`Đã thêm nhiệm vụ [${res.quest.id}] "${res.quest.title}".`);
    }
  }

  async function handleImport(rows, mode) {
    const res = await onImportQuests(rows, mode);
    setNotice(
      `Import Excel thành công: +${res.created} thêm mới, ${res.updated} cập nhật, ${res.skipped} bỏ qua.`
    );
  }

  return (
    <div className="container-sys" style={{ display: 'grid', gap: '18px' }}>
      {/* Summary Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
        {[
          { label: 'TỔNG NHIỆM VỤ', value: counts.total, color: '#e0f7ff' },
          { label: 'CHƯA AI NHẬN (TRỐNG)', value: counts.available, color: '#34d399' },
          { label: 'ĐÃ GIAO / ĐANG LÀM', value: counts.assigned, color: '#22d3ee' },
          { label: 'ĐÃ HOÀN THÀNH', value: counts.completed, color: '#fde047' },
        ].map((card) => (
          <div key={card.label} className="sys-window" style={{ padding: '14px 18px' }}>
            <div className="font-mono-tech" style={{ fontSize: '0.74rem', color: '#7dd3fc' }}>
              {card.label}
            </div>
            <div className="font-orbitron" style={{ fontSize: '1.65rem', fontWeight: 800, color: card.color, marginTop: 4 }}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Main Quest Table Window */}
      <section className="sys-window">
        <div className="sys-window-header" style={{ flexWrap: 'wrap' }}>
          <div className="font-orbitron sys-title-glow" style={{ fontSize: '0.96rem', fontWeight: 800 }}>
            [ QUẢN LÝ KHO NHIỆM VỤ ]
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="sys-btn sys-btn-primary"
              onClick={() => {
                setEditingQuest(null);
                setFormOpen(true);
              }}
            >
              <Plus size={16} /> Thêm nhiệm vụ thủ công
            </button>
            <button type="button" className="sys-btn sys-btn-emerald" onClick={() => setExcelOpen(true)}>
              <Upload size={16} /> Import Excel
            </button>
            <button type="button" className="sys-btn sys-btn-gold" onClick={downloadQuestTemplate}>
              <FileSpreadsheet size={16} /> File mẫu
            </button>
            <button
              type="button"
              className="sys-btn sys-btn-ghost"
              onClick={() => exportQuestsToExcel(quests)}
              disabled={quests.length === 0}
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
                placeholder="Tìm theo mã, tên nhiệm vụ, hoặc Player đã nhận..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="sys-select"
              style={{ width: 190 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="available">Khả dụng (Chưa nhận)</option>
              <option value="assigned">Đã giao (Đang làm)</option>
              <option value="completed">Đã hoàn thành</option>
            </select>
            <select
              className="sys-select"
              style={{ width: 140 }}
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

          {/* Table */}
          <div style={{ overflowX: 'auto', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ background: 'rgba(0, 217, 255, 0.1)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 12px', color: '#67e8f9' }}>MÃ NV</th>
                  <th style={{ padding: '10px 12px', color: '#67e8f9' }}>NHIỆM VỤ</th>
                  <th style={{ padding: '10px 12px', color: '#67e8f9' }}>RANK / LOẠI</th>
                  <th style={{ padding: '10px 12px', color: '#67e8f9' }}>THƯỞNG XP</th>
                  <th style={{ padding: '10px 12px', color: '#67e8f9' }}>TRẠNG THÁI & NGƯỜI NHẬN</th>
                  <th style={{ padding: '10px 12px', color: '#67e8f9', textAlign: 'right' }}>THAO TÁC</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '28px', textAlign: 'center', color: '#64748b' }}>
                      Không có nhiệm vụ nào phù hợp bộ lọc.
                    </td>
                  </tr>
                ) : (
                  filtered.map((q) => (
                    <tr key={q.id} style={{ borderTop: '1px solid rgba(56, 189, 248, 0.12)' }}>
                      <td className="font-mono-tech" style={{ padding: '11px 12px', color: '#7dd3fc', whiteSpace: 'nowrap' }}>
                        {q.id}
                      </td>
                      <td style={{ padding: '11px 12px', minWidth: 240 }}>
                        <div style={{ fontWeight: 700, color: '#ffffff' }}>{q.title}</div>
                        {q.description && (
                          <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 2 }}>
                            {q.description}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '11px 12px', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className={`rank-badge rank-${q.rank}`}>{q.rank}</span>
                          <span className="font-mono-tech" style={{ fontSize: '0.76rem', color: '#bae6fd' }}>
                            {q.type}
                          </span>
                        </div>
                      </td>
                      <td className="font-mono-tech" style={{ padding: '11px 12px', color: '#fde047', fontWeight: 700 }}>
                        +{q.xpReward} XP
                      </td>
                      <td style={{ padding: '11px 12px', minWidth: 200 }}>
                        {q.status === 'available' && (
                          <span style={{ color: '#34d399', fontWeight: 700, fontSize: '0.82rem' }}>
                            ● KHẢ DỤNG (Chưa ai nhận)
                          </span>
                        )}
                        {q.status === 'assigned' && (
                          <div style={{ display: 'grid', gap: 3 }}>
                            <span
                              style={{
                                color: '#22d3ee',
                                fontWeight: 700,
                                fontSize: '0.8rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                              }}
                            >
                              <Lock size={13} /> ĐÃ KHÓA CHO PLAYER
                            </span>
                            <button
                              type="button"
                              onClick={() => onJumpToPlayer(q.assignedTo)}
                              style={{
                                background: 'none',
                                border: 'none',
                                padding: 0,
                                textAlign: 'left',
                                color: '#bae6fd',
                                cursor: 'pointer',
                                fontFamily: 'Share Tech Mono, monospace',
                                fontSize: '0.78rem',
                                textDecoration: 'underline',
                              }}
                            >
                              [{q.assignedTo}] {q.assignedToName}
                            </button>
                          </div>
                        )}
                        {q.status === 'completed' && (
                          <div style={{ display: 'grid', gap: 2 }}>
                            <span
                              style={{
                                color: '#fde047',
                                fontWeight: 700,
                                fontSize: '0.8rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                              }}
                            >
                              <CheckCircle2 size={13} /> HOÀN THÀNH
                            </span>
                            <span className="font-mono-tech" style={{ fontSize: '0.76rem', color: '#94a3b8' }}>
                              [{q.assignedTo}] {q.assignedToName}
                            </span>
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '11px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          {q.status !== 'available' && (
                            <button
                              type="button"
                              className="sys-btn sys-btn-gold"
                              style={{ padding: '5px 9px', fontSize: '0.75rem' }}
                              title="Mở khóa & trả về kho nhiệm vụ"
                              onClick={async () => {
                                await onReleaseQuest(q.id);
                                setNotice(`Đã trả nhiệm vụ [${q.id}] về kho khả dụng.`);
                              }}
                            >
                              <Unlock size={13} />
                            </button>
                          )}
                          <button
                            type="button"
                            className="sys-btn sys-btn-ghost"
                            style={{ padding: '5px 9px', fontSize: '0.75rem' }}
                            title="Sửa nhiệm vụ"
                            onClick={() => {
                              setEditingQuest(q);
                              setFormOpen(true);
                            }}
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            type="button"
                            className="sys-btn sys-btn-danger"
                            style={{ padding: '5px 9px', fontSize: '0.75rem' }}
                            title="Xóa nhiệm vụ"
                            onClick={async () => {
                              if (window.confirm(`Xóa nhiệm vụ [${q.id}] "${q.title}"?`)) {
                                await onDeleteQuest(q.id);
                                setNotice(`Đã xóa nhiệm vụ [${q.id}].`);
                              }
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <QuestFormModal
        isOpen={formOpen}
        initialQuest={editingQuest}
        onClose={() => setFormOpen(false)}
        onSave={handleSaveQuest}
      />

      <ExcelImportModal
        isOpen={excelOpen}
        title="[ IMPORT DANH SÁCH NHIỆM VỤ TỪ EXCEL ]"
        entityLabel="Nhiệm vụ"
        columnsHint="ID, Tên Nhiệm Vụ, Mô Tả, Rank, Loại, Thưởng XP, Phần Thưởng, Hình Phạt"
        parseFile={parseExcelQuests}
        onDownloadTemplate={downloadQuestTemplate}
        onConfirmImport={handleImport}
        onClose={() => setExcelOpen(false)}
      />
    </div>
  );
}
