import React, { useState, useEffect } from 'react';
import { X, Save, UserPlus, ImagePlus, Trash2 } from 'lucide-react';
import { PlayerAvatar, AVATAR_PRESETS, compressImageToDataUrl } from './PlayerAvatar';

const RANKS = ['E', 'D', 'C', 'B', 'A', 'S', 'NATIONAL'];

export function PlayerFormModal({ isOpen, initialPlayer, defaultUserId = '', onClose, onSave }) {
  const isEdit = Boolean(initialPlayer);
  const [form, setForm] = useState({
    userId: '',
    name: '',
    avatar: '',
    level: 1,
    rank: 'E',
    job: 'None',
    title: 'Awakened',
    hp: 150,
    maxHp: 150,
    mp: 75,
    maxMp: 75,
    xp: 0,
    maxXp: 100,
    fatigue: 0,
    str: 10,
    agi: 10,
    vit: 10,
    int: 10,
    per: 10,
    availablePoints: 0,
    gold: 0,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialPlayer) {
      setForm({
        userId: initialPlayer.userId,
        name: initialPlayer.name,
        avatar: initialPlayer.avatar || '',
        level: initialPlayer.level,
        rank: initialPlayer.rank,
        job: initialPlayer.job,
        title: initialPlayer.title,
        hp: initialPlayer.hp,
        maxHp: initialPlayer.maxHp,
        mp: initialPlayer.mp,
        maxMp: initialPlayer.maxMp,
        xp: initialPlayer.xp,
        maxXp: initialPlayer.maxXp,
        fatigue: initialPlayer.fatigue ?? 0,
        str: initialPlayer.stats?.str ?? 10,
        agi: initialPlayer.stats?.agi ?? 10,
        vit: initialPlayer.stats?.vit ?? 10,
        int: initialPlayer.stats?.int ?? 10,
        per: initialPlayer.stats?.per ?? 10,
        availablePoints: initialPlayer.availablePoints ?? 0,
        gold: initialPlayer.gold ?? 0,
      });
    } else {
      setForm({
        userId: defaultUserId || '',
        name: '',
        avatar: '',
        level: 1,
        rank: 'E',
        job: 'Hunter',
        title: 'Awakened',
        hp: 500,
        maxHp: 500,
        mp: 200,
        maxMp: 200,
        xp: 0,
        maxXp: 100,
        fatigue: 0,
        str: 12,
        agi: 12,
        vit: 12,
        int: 12,
        per: 12,
        availablePoints: 5,
        gold: 1000,
      });
    }
  }, [isOpen, initialPlayer, defaultUserId]);

  if (!isOpen) return null;

  const setNum = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val === '' ? '' : Number(val) }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.userId.trim()) {
      setError('Vui lòng nhập Mã User (ID).');
      return;
    }
    if (!form.name.trim()) {
      setError('Vui lòng nhập Tên Player.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        userId: form.userId.trim(),
        name: form.name.trim(),
        avatar: form.avatar.trim(),
        level: Number(form.level) || 1,
        rank: form.rank,
        job: form.job.trim() || 'None',
        title: form.title.trim() || 'Awakened',
        hp: Number(form.hp) || 0,
        maxHp: Number(form.maxHp) || 100,
        mp: Number(form.mp) || 0,
        maxMp: Number(form.maxMp) || 50,
        xp: Number(form.xp) || 0,
        maxXp: Number(form.maxXp) || 100,
        fatigue: Number(form.fatigue) || 0,
        availablePoints: Number(form.availablePoints) || 0,
        gold: Number(form.gold) || 0,
        stats: {
          str: Number(form.str) || 10,
          agi: Number(form.agi) || 10,
          vit: Number(form.vit) || 10,
          int: Number(form.int) || 10,
          per: Number(form.per) || 10,
        },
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
        style={{ width: '100%', maxWidth: '680px', maxHeight: '92vh', overflowY: 'auto' }}
      >
        <div className="sys-window-header">
          <div className="font-orbitron sys-title-glow" style={{ fontSize: '0.95rem', fontWeight: 700 }}>
            {isEdit ? `[ CẬP NHẬT PLAYER: ${initialPlayer.userId} ]` : '[ ĐĂNG KÝ PLAYER MỚI ]'}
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

          <div className="grid-2">
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#7dd3fc', marginBottom: 4 }}>
                MÃ USER (USER ID) *
              </label>
              <input
                className="sys-input"
                value={form.userId}
                onChange={(e) => setForm({ ...form, userId: e.target.value })}
                placeholder="VD: SL-005"
                disabled={isEdit}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#7dd3fc', marginBottom: 4 }}>
                TÊN PLAYER *
              </label>
              <input
                className="sys-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="VD: Sung Jin-Woo"
              />
            </div>
          </div>

          {/* Avatar Section */}
          <div
            style={{
              padding: '12px 14px',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              background: 'rgba(10, 26, 56, 0.45)',
              display: 'flex',
              gap: '14px',
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            <PlayerAvatar avatar={form.avatar} name={form.name || form.userId} rank={form.rank} size="md" />
            <div style={{ flex: '1 1 260px', display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <label className="sys-btn sys-btn-primary" style={{ padding: '6px 12px', fontSize: '0.76rem' }}>
                  <ImagePlus size={14} /> Tải ảnh từ máy
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const dataUrl = await compressImageToDataUrl(file);
                        setForm((prev) => ({ ...prev, avatar: dataUrl }));
                      } catch (err) {
                        setError(err.message);
                      }
                    }}
                  />
                </label>
                {form.avatar && (
                  <button
                    type="button"
                    className="sys-btn sys-btn-ghost"
                    style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                    onClick={() => setForm((prev) => ({ ...prev, avatar: '' }))}
                  >
                    <Trash2 size={13} /> Về mặc định
                  </button>
                )}
              </div>

              <input
                className="sys-input"
                style={{ padding: '7px 10px', fontSize: '0.8rem' }}
                value={form.avatar.startsWith('data:') ? '' : form.avatar}
                onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                placeholder={
                  form.avatar.startsWith('data:')
                    ? 'Đang dùng ảnh đã tải lên từ máy'
                    : 'Hoặc dán link ảnh (https://...) / chọn biểu tượng bên dưới'
                }
              />

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {AVATAR_PRESETS.map((preset) => {
                  const selected = form.avatar === preset.id;
                  return (
                    <button
                      key={preset.id || 'default'}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, avatar: preset.id }))}
                      style={{
                        padding: '3px 8px',
                        fontSize: '0.72rem',
                        cursor: 'pointer',
                        border: selected
                          ? `1px solid ${preset.accent}`
                          : '1px solid rgba(56, 189, 248, 0.22)',
                        background: selected ? 'rgba(0, 217, 255, 0.18)' : 'rgba(2, 10, 24, 0.7)',
                        color: selected ? '#ffffff' : '#94a3b8',
                      }}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#7dd3fc', marginBottom: 4 }}>
                LEVEL
              </label>
              <input
                type="number"
                min={1}
                className="sys-input"
                value={form.level}
                onChange={(e) => setNum('level', e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#7dd3fc', marginBottom: 4 }}>
                RANK
              </label>
              <select
                className="sys-select"
                value={form.rank}
                onChange={(e) => setForm({ ...form, rank: e.target.value })}
              >
                {RANKS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#7dd3fc', marginBottom: 4 }}>
                JOB / CLASS
              </label>
              <input
                className="sys-input"
                value={form.job}
                onChange={(e) => setForm({ ...form, job: e.target.value })}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#7dd3fc', marginBottom: 4 }}>
                DANH HIỆU (TITLE)
              </label>
              <input
                className="sys-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#fca5a5', marginBottom: 4 }}>
                HP / MAX HP
              </label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type="number"
                  className="sys-input"
                  value={form.hp}
                  onChange={(e) => setNum('hp', e.target.value)}
                />
                <input
                  type="number"
                  className="sys-input"
                  value={form.maxHp}
                  onChange={(e) => setNum('maxHp', e.target.value)}
                />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#7dd3fc', marginBottom: 4 }}>
                MP / MAX MP
              </label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type="number"
                  className="sys-input"
                  value={form.mp}
                  onChange={(e) => setNum('mp', e.target.value)}
                />
                <input
                  type="number"
                  className="sys-input"
                  value={form.maxMp}
                  onChange={(e) => setNum('maxMp', e.target.value)}
                />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#fde047', marginBottom: 4 }}>
                XP / MAX XP
              </label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type="number"
                  className="sys-input"
                  value={form.xp}
                  onChange={(e) => setNum('xp', e.target.value)}
                />
                <input
                  type="number"
                  className="sys-input"
                  value={form.maxXp}
                  onChange={(e) => setNum('maxXp', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.78rem', color: '#67e8f9', marginBottom: 6, fontWeight: 700 }}>
              CHỈ SỐ CƠ BẢN (STATUS ATTRIBUTES)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
              {[
                ['str', 'STR'],
                ['agi', 'AGI'],
                ['vit', 'VIT'],
                ['int', 'INT'],
                ['per', 'PER'],
              ].map(([key, label]) => (
                <div key={key}>
                  <label style={{ display: 'block', fontSize: '0.72rem', color: '#7dd3fc', marginBottom: 3 }}>
                    {label}
                  </label>
                  <input
                    type="number"
                    className="sys-input"
                    value={form[key]}
                    onChange={(e) => setNum(key, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#7dd3fc', marginBottom: 4 }}>
                FATIGUE (0-100)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                className="sys-input"
                value={form.fatigue}
                onChange={(e) => setNum('fatigue', e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#7dd3fc', marginBottom: 4 }}>
                ĐIỂM CỘNG TIỀM NĂNG
              </label>
              <input
                type="number"
                min={0}
                className="sys-input"
                value={form.availablePoints}
                onChange={(e) => setNum('availablePoints', e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#fde047', marginBottom: 4 }}>
                GOLD
              </label>
              <input
                type="number"
                min={0}
                className="sys-input"
                value={form.gold}
                onChange={(e) => setNum('gold', e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: 6 }}>
            <button type="button" className="sys-btn sys-btn-ghost" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="sys-btn sys-btn-primary" disabled={saving}>
              {isEdit ? <Save size={16} /> : <UserPlus size={16} />}
              {saving ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Tạo Player'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
