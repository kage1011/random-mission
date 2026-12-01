import React, { useState, useEffect } from 'react';
import { X, Save, PlusSquare } from 'lucide-react';

const RANKS = ['E', 'D', 'C', 'B', 'A', 'S', 'NATIONAL'];
const TYPES = [
  { value: 'DAILY', label: 'DAILY (Nhiệm vụ ngày)' },
  { value: 'NORMAL', label: 'NORMAL (Nhiệm vụ thường)' },
  { value: 'DUNGEON', label: 'DUNGEON (Hầm ngục)' },
  { value: 'URGENT', label: 'URGENT (Khẩn cấp)' },
  { value: 'JOB_CHANGE', label: 'JOB_CHANGE (Chuyển chức)' },
];

export function QuestFormModal({ isOpen, initialQuest, onClose, onSave }) {
  const isEdit = Boolean(initialQuest);
  const [form, setForm] = useState({
    id: '',
    title: '',
    description: '',
    rank: 'E',
    type: 'NORMAL',
    xpReward: 300,
    rewardText: 'System Reward',
    penaltyText: 'None',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialQuest) {
      setForm({
        id: initialQuest.id,
        title: initialQuest.title,
        description: initialQuest.description,
        rank: initialQuest.rank,
        type: initialQuest.type,
        xpReward: initialQuest.xpReward,
        rewardText: initialQuest.rewardText,
        penaltyText: initialQuest.penaltyText,
      });
    } else {
      setForm({
        id: '',
        title: '',
        description: '',
        rank: 'C',
        type: 'NORMAL',
        xpReward: 500,
        rewardText: 'Status Recovery + 3 Stat Points',
        penaltyText: 'Penalty Zone',
      });
    }
  }, [isOpen, initialQuest]);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Vui lòng nhập Tên nhiệm vụ.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        id: form.id.trim() || undefined,
        title: form.title.trim(),
        description: form.description.trim(),
        rank: form.rank,
        type: form.type,
        xpReward: Number(form.xpReward) || 0,
        rewardText: form.rewardText.trim() || 'System Reward',
        penaltyText: form.penaltyText.trim() || 'None',
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(2, 6, 17, 0.82)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        className="sys-window sys-reveal"
        style={{ width: '100%', maxWidth: '620px', maxHeight: '92vh', overflowY: 'auto' }}
      >
        <div className="sys-window-header">
          <div className="font-orbitron sys-title-glow" style={{ fontSize: '0.95rem', fontWeight: 700 }}>
            {isEdit ? `[ CHỈNH SỬA NHIỆM VỤ: ${initialQuest.id} ]` : '[ THÊM NHIỆM VỤ MỚI ]'}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="sys-btn sys-btn-ghost"
            style={{ padding: '5px 8px' }}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '20px', display: 'grid', gap: '14px' }}>
          {error && (
            <div
              style={{
                padding: '10px 14px',
                border: '1px solid rgba(239, 68, 68, 0.6)',
                background: 'rgba(127, 29, 29, 0.35)',
                color: '#fecaca',
                fontSize: '0.88rem',
              }}
            >
              [ ! ] {error}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#7dd3fc', marginBottom: 4 }}>
                MÃ NHIỆM VỤ (ĐỂ TRỐNG TỰ TẠO)
              </label>
              <input
                className="sys-input"
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                placeholder="VD: Q-009"
                disabled={isEdit}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#7dd3fc', marginBottom: 4 }}>
                TÊN NHIỆM VỤ *
              </label>
              <input
                className="sys-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="VD: Tiêu diệt Boss Goblin"
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', color: '#7dd3fc', marginBottom: 4 }}>
              MÔ TẢ / ĐIỀU KIỆN HOÀN THÀNH
            </label>
            <textarea
              rows={3}
              className="sys-textarea"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Mô tả chi tiết yêu cầu của nhiệm vụ..."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#7dd3fc', marginBottom: 4 }}>
                HẠNG (RANK)
              </label>
              <select
                className="sys-select"
                value={form.rank}
                onChange={(e) => setForm({ ...form, rank: e.target.value })}
              >
                {RANKS.map((r) => (
                  <option key={r} value={r}>
                    {r}-Rank
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#7dd3fc', marginBottom: 4 }}>
                LOẠI NHIỆM VỤ
              </label>
              <select
                className="sys-select"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#fde047', marginBottom: 4 }}>
                THƯỞNG XP
              </label>
              <input
                type="number"
                min={0}
                className="sys-input"
                value={form.xpReward}
                onChange={(e) => setForm({ ...form, xpReward: e.target.value })}
              />
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#34d399', marginBottom: 4 }}>
                PHẦN THƯỞNG KÈM THEO
              </label>
              <input
                className="sys-input"
                value={form.rewardText}
                onChange={(e) => setForm({ ...form, rewardText: e.target.value })}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#fca5a5', marginBottom: 4 }}>
                HÌNH PHẠT NẾU THẤT BẠI
              </label>
              <input
                className="sys-input"
                value={form.penaltyText}
                onChange={(e) => setForm({ ...form, penaltyText: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: 6 }}>
            <button type="button" className="sys-btn sys-btn-ghost" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="sys-btn sys-btn-primary" disabled={saving}>
              {isEdit ? <Save size={16} /> : <PlusSquare size={16} />}
              {saving ? 'Đang lưu...' : isEdit ? 'Lưu nhiệm vụ' : 'Thêm nhiệm vụ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
