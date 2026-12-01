import React, { useState } from 'react';
import {
  Terminal,
  ScrollText,
  Users,
  Volume2,
  VolumeX,
  Settings,
  RotateCcw,
  Trash2,
  Sparkles,
} from 'lucide-react';

export function SystemHeader({
  activeTab,
  onTabChange,
  soundEnabled,
  onToggleSound,
  playersCount,
  availableQuestsCount,
  totalQuestsCount,
  settings,
  onUpdateSettings,
  onResetSystem,
}) {
  const [showConfig, setShowConfig] = useState(false);

  const navItems = [
    { id: 'terminal', label: 'Giao diện Hệ thống', sub: 'SYSTEM TERMINAL', icon: Terminal },
    { id: 'quests', label: 'Quản lý Nhiệm vụ', sub: 'QUEST ARCHIVE', icon: ScrollText },
    { id: 'players', label: 'Quản lý Player', sub: 'HUNTER ROSTER', icon: Users },
  ];

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
        background: 'rgba(2, 6, 17, 0.9)',
        backdropFilter: 'blur(14px)',
        borderBottom: '1px solid rgba(0, 217, 255, 0.3)',
        boxShadow: '0 4px 30px rgba(0, 0, 0, 0.6)',
      }}
    >
      <div
        className="container-sys"
        style={{
          padding: '12px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: 40,
              height: 40,
              border: '1px solid rgba(0, 217, 255, 0.7)',
              background: 'linear-gradient(135deg, rgba(0, 217, 255, 0.25), rgba(37, 99, 235, 0.2))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 18px rgba(0, 217, 255, 0.35)',
            }}
          >
            <Sparkles size={20} color="#67e8f9" />
          </div>
          <div>
            <div
              className="font-orbitron sys-title-glow"
              style={{ fontSize: '1.05rem', fontWeight: 800, lineHeight: 1.1 }}
            >
              [ SYSTEM ]
            </div>
            <div
              className="font-mono-tech"
              style={{ fontSize: '0.72rem', color: '#7dd3fc', letterSpacing: '0.14em' }}
            >
              SHADOW MONARCH INTERFACE v2.0
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`sys-btn ${active ? 'sys-btn-primary' : 'sys-btn-ghost'}`}
                style={{
                  padding: '8px 15px',
                  fontSize: '0.82rem',
                  borderColor: active ? '#22d3ee' : 'rgba(56, 189, 248, 0.22)',
                }}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', position: 'relative' }}>
          <div
            className="font-mono-tech"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '6px 12px',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              background: 'rgba(7, 19, 43, 0.7)',
              fontSize: '0.78rem',
              color: '#bae6fd',
            }}
          >
            <span>
              PLAYERS: <strong style={{ color: '#22d3ee' }}>{playersCount}</strong>
            </span>
            <span style={{ color: 'rgba(125,211,252,0.3)' }}>|</span>
            <span>
              NV KHẢ DỤNG:{' '}
              <strong style={{ color: availableQuestsCount > 0 ? '#34d399' : '#f87171' }}>
                {availableQuestsCount}/{totalQuestsCount}
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            className="sys-btn sys-btn-ghost"
            style={{ padding: '8px 10px' }}
            title={soundEnabled ? 'Tắt âm thanh Hệ thống' : 'Bật âm thanh Hệ thống'}
          >
            {soundEnabled ? <Volume2 size={16} color="#22d3ee" /> : <VolumeX size={16} />}
          </button>

          <button
            type="button"
            onClick={() => setShowConfig((v) => !v)}
            className={`sys-btn ${showConfig ? 'sys-btn-primary' : 'sys-btn-ghost'}`}
            style={{ padding: '8px 10px' }}
            title="Cài đặt Hệ thống"
          >
            <Settings size={16} />
          </button>

          {showConfig && (
            <div
              className="sys-window sys-reveal"
              style={{
                position: 'absolute',
                top: 'calc(100% + 10px)',
                right: 0,
                width: '320px',
                padding: '16px',
                zIndex: 60,
              }}
            >
              <div
                className="font-orbitron"
                style={{
                  fontSize: '0.8rem',
                  color: '#67e8f9',
                  marginBottom: '12px',
                  letterSpacing: '0.1em',
                }}
              >
                [ CẤU HÌNH HỆ THỐNG ]
              </div>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  marginBottom: '12px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                }}
              >
                <input
                  type="checkbox"
                  checked={Boolean(settings?.allowMultipleActiveQuests)}
                  onChange={(e) =>
                    onUpdateSettings({ allowMultipleActiveQuests: e.target.checked })
                  }
                  style={{ marginTop: '3px', accentColor: '#00d9ff' }}
                />
                <div>
                  <div style={{ fontWeight: 600 }}>Cho phép nhận nhiều NV cùng lúc</div>
                  <div style={{ fontSize: '0.75rem', color: '#7dd3fc' }}>
                    Nếu tắt, mỗi Player hoàn thành NV hiện tại mới được nhận NV tiếp.
                  </div>
                </div>
              </label>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  marginBottom: '14px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                }}
              >
                <input
                  type="checkbox"
                  checked={Boolean(settings?.autoLevelUp)}
                  onChange={(e) => onUpdateSettings({ autoLevelUp: e.target.checked })}
                  style={{ marginTop: '3px', accentColor: '#00d9ff' }}
                />
                <div>
                  <div style={{ fontWeight: 600 }}>Tự động Level Up khi đủ XP</div>
                  <div style={{ fontSize: '0.75rem', color: '#7dd3fc' }}>
                    Tăng HP/MP tối đa và thưởng +5 điểm tiềm năng mỗi cấp.
                  </div>
                </div>
              </label>

              <div
                style={{
                  borderTop: '1px solid rgba(56, 189, 248, 0.2)',
                  paddingTop: '12px',
                  display: 'flex',
                  gap: '8px',
                }}
              >
                <button
                  type="button"
                  className="sys-btn sys-btn-ghost"
                  style={{ flex: 1, fontSize: '0.75rem', padding: '7px 10px' }}
                  onClick={() => {
                    onResetSystem('seed');
                    setShowConfig(false);
                  }}
                >
                  <RotateCcw size={14} /> Khôi phục mẫu
                </button>
                <button
                  type="button"
                  className="sys-btn sys-btn-danger"
                  style={{ flex: 1, fontSize: '0.75rem', padding: '7px 10px' }}
                  onClick={() => {
                    if (window.confirm('Xóa toàn bộ Player & Nhiệm vụ hiện tại?')) {
                      onResetSystem('clear');
                      setShowConfig(false);
                    }
                  }}
                >
                  <Trash2 size={14} /> Xóa trắng
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
