import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Sparkles,
  Shield,
  Zap,
  Heart,
  Droplets,
  Star,
  Plus,
  CheckCircle2,
  AlertTriangle,
  UserPlus,
  Coins,
  Swords,
  Eye,
  Brain,
  Activity,
  Award,
  Clock,
  X,
  Camera,
} from 'lucide-react';
import { PlayerAvatar } from './PlayerAvatar';

function StatBar({ label, current, max, barClass, icon: Icon, suffix = '' }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (current / max) * 100)) : 0;
  return (
    <div style={{ display: 'grid', gap: 5 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#bae6fd', fontWeight: 700 }}>
          {Icon && <Icon size={14} />}
          {label}
        </span>
        <span className="font-mono-tech" style={{ color: '#e0f7ff', fontWeight: 700 }}>
          {current.toLocaleString()} / {max.toLocaleString()}
          {suffix}
        </span>
      </div>
      <div className="sys-bar-track">
        <div className={`sys-bar-fill ${barClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

const STAT_META = [
  { key: 'str', label: 'STR', desc: 'Strength', icon: Swords, color: '#f87171' },
  { key: 'agi', label: 'AGI', desc: 'Agility', icon: Zap, color: '#34d399' },
  { key: 'vit', label: 'VIT', desc: 'Vitality', icon: Shield, color: '#fb923c' },
  { key: 'int', label: 'INT', desc: 'Intelligence', icon: Brain, color: '#38bdf8' },
  { key: 'per', label: 'PER', desc: 'Perception', icon: Eye, color: '#c084fc' },
];

export function PlayerTerminal({
  players,
  quests,
  logs,
  settings,
  selectedUserId,
  onSelectUserId,
  onAssignRandomQuest,
  onCompleteQuest,
  onAllocateStat,
  onQuickCreatePlayer,
  onEditPlayer,
}) {
  const [inputCode, setInputCode] = useState(selectedUserId || '');
  const [submittedCode, setSubmittedCode] = useState(selectedUserId || '');
  const [scanning, setScanning] = useState(false);
  const [scanLabel, setScanLabel] = useState('');
  const [acquiredQuest, setAcquiredQuest] = useState(null);
  const [levelUpBanner, setLevelUpBanner] = useState(null);
  const [terminalError, setTerminalError] = useState('');

  useEffect(() => {
    if (selectedUserId) {
      setInputCode(selectedUserId);
      setSubmittedCode(selectedUserId);
      setTerminalError('');
    }
  }, [selectedUserId]);

  const activePlayer = useMemo(() => {
    const key = submittedCode.trim().toUpperCase();
    if (!key) return null;
    return players.find((p) => p.userId.trim().toUpperCase() === key) || null;
  }, [players, submittedCode]);

  const playerQuests = useMemo(() => {
    if (!activePlayer) return [];
    const key = activePlayer.userId.trim().toUpperCase();
    return quests
      .filter((q) => q.assignedTo && q.assignedTo.trim().toUpperCase() === key)
      .sort((a, b) => {
        if (a.status === b.status) {
          return new Date(b.assignedAt || 0) - new Date(a.assignedAt || 0);
        }
        return a.status === 'assigned' ? -1 : 1;
      });
  }, [quests, activePlayer]);

  const activeAssignedQuests = playerQuests.filter((q) => q.status === 'assigned');
  const completedPlayerQuests = playerQuests.filter((q) => q.status === 'completed');
  const availableQuests = useMemo(
    () => quests.filter((q) => q.status === 'available' && !q.assignedTo),
    [quests]
  );

  function handleLookup(e) {
    e.preventDefault();
    const cleaned = inputCode.trim();
    if (!cleaned) return;
    setTerminalError('');
    setSubmittedCode(cleaned);
    onSelectUserId(cleaned);
  }

  function handleQuickPick(userId) {
    setInputCode(userId);
    setSubmittedCode(userId);
    setTerminalError('');
    onSelectUserId(userId);
  }

  async function handleDrawQuest() {
    if (!activePlayer || scanning) return;
    setTerminalError('');

    if (!settings?.allowMultipleActiveQuests && activeAssignedQuests.length > 0) {
      setTerminalError(
        `Player [${activePlayer.userId}] đang có nhiệm vụ chưa hoàn thành. Hãy hoàn thành nhiệm vụ hiện tại trước khi nhận nhiệm vụ mới.`
      );
      return;
    }

    if (availableQuests.length === 0) {
      setTerminalError('Không còn nhiệm vụ khả dụng nào trong Hệ thống! Tất cả đã được nhận.');
      return;
    }

    setScanning(true);
    const pool = availableQuests;
    let tick = 0;
    const interval = setInterval(() => {
      const sample = pool[tick % pool.length];
      setScanLabel(`[${sample.rank}-RANK] ${sample.title}`);
      tick += 1;
    }, 85);

    try {
      await new Promise((r) => setTimeout(r, 680));
      clearInterval(interval);
      const res = await onAssignRandomQuest(activePlayer.userId);
      setAcquiredQuest(res.quest);
    } catch (err) {
      clearInterval(interval);
      setTerminalError(err.message);
    } finally {
      setScanning(false);
      setScanLabel('');
    }
  }

  async function handleComplete(questId) {
    setTerminalError('');
    try {
      const res = await onCompleteQuest(questId);
      if (res.levelsGained > 0) {
        setLevelUpBanner({
          level: res.player?.level,
          levelsGained: res.levelsGained,
          xpEarned: res.quest?.xpReward,
        });
      }
    } catch (err) {
      setTerminalError(err.message);
    }
  }

  return (
    <div className="container-sys" style={{ display: 'grid', gap: '20px' }}>
      {/* SYSTEM NOTIFICATION / USER ID LOOKUP BAR */}
      <section className="sys-window">
        <div className="sys-window-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              className="font-orbitron sys-title-glow"
              style={{ fontSize: '0.92rem', fontWeight: 800 }}
            >
              [ ! SYSTEM TERMINAL // ĐỊNH DANH PLAYER ]
            </span>
          </div>
          <div className="font-mono-tech" style={{ fontSize: '0.78rem', color: '#7dd3fc' }}>
            NHẬP MÃ USER ĐỂ HIỂN THỊ GIAO DIỆN HỆ THỐNG
          </div>
        </div>

        <div style={{ padding: '18px 20px', display: 'grid', gap: '14px' }}>
          <form
            onSubmit={handleLookup}
            style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'stretch' }}
          >
            <div style={{ flex: '1 1 280px', position: 'relative' }}>
              <Search
                size={18}
                color="#22d3ee"
                style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                className="sys-input font-mono-tech"
                style={{ paddingLeft: 42, fontSize: '1.05rem', letterSpacing: '0.06em', height: 48 }}
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                placeholder="Nhập Mã User (VD: SL-001, SL-002...)"
              />
            </div>
            <button
              type="submit"
              className="sys-btn sys-btn-primary"
              style={{ minWidth: 185, height: 48, fontSize: '0.92rem' }}
            >
              <Sparkles size={17} /> Truy cập Hệ thống
            </button>
          </form>

          {/* Quick-pick existing players */}
          {players.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span className="font-mono-tech" style={{ fontSize: '0.76rem', color: '#7dd3fc' }}>
                PLAYER HIỆN CÓ:
              </span>
              {players.slice(0, 10).map((p) => {
                const isSelected = activePlayer?.userId === p.userId;
                return (
                  <button
                    key={p.userId}
                    type="button"
                    onClick={() => handleQuickPick(p.userId)}
                    style={{
                      padding: '4px 10px',
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                      border: isSelected
                        ? '1px solid #22d3ee'
                        : '1px solid rgba(56, 189, 248, 0.28)',
                      background: isSelected
                        ? 'rgba(0, 217, 255, 0.24)'
                        : 'rgba(10, 26, 56, 0.65)',
                      color: isSelected ? '#ffffff' : '#bae6fd',
                      fontFamily: 'Share Tech Mono, monospace',
                      transition: 'all 0.15s',
                    }}
                  >
                    [{p.userId}] {p.name}
                  </button>
                );
              })}
              {players.length > 10 && (
                <span style={{ fontSize: '0.76rem', color: '#64748b' }}>
                  +{players.length - 10} player khác
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      {/* LEVEL UP CELEBRATION */}
      {levelUpBanner && (
        <div
          className="sys-window sys-reveal"
          style={{
            borderColor: '#fbbf24',
            background: 'linear-gradient(90deg, rgba(180, 83, 9, 0.35), rgba(7, 19, 43, 0.94))',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Award size={28} color="#fde047" />
            <div>
              <div className="font-orbitron" style={{ color: '#fde047', fontWeight: 800, fontSize: '1rem' }}>
                [ ! LEVEL UP! ] ĐÃ THĂNG CẤP LÊN LEVEL {levelUpBanner.level} (+{levelUpBanner.levelsGained})
              </div>
              <div style={{ fontSize: '0.84rem', color: '#fef3c7' }}>
                Hoàn thành nhiệm vụ nhận +{levelUpBanner.xpEarned} XP. HP/MP đã được hồi phục toàn bộ và nhận thêm +{levelUpBanner.levelsGained * 5} Điểm Tiềm Năng!
              </div>
            </div>
          </div>
          <button
            type="button"
            className="sys-btn sys-btn-ghost"
            style={{ padding: '6px 10px' }}
            onClick={() => setLevelUpBanner(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* WHEN USER ID NOT SUBMITTED YET */}
      {!submittedCode && (
        <div className="sys-window" style={{ padding: '44px 24px', textAlign: 'center' }}>
          <div
            className="font-orbitron sys-title-glow"
            style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 10 }}
          >
            [ WELCOME, PLAYER ]
          </div>
          <p style={{ color: '#94a3b8', maxWidth: 560, margin: '0 auto 18px', fontSize: '0.95rem' }}>
            Nhập <strong style={{ color: '#38bdf8' }}>Mã User</strong> ở khung phía trên (hoặc chọn nhanh một Player có sẵn) để mở{' '}
            <strong style={{ color: '#67e8f9' }}>Bảng Trạng Thái Hệ Thống</strong> và nhận nhiệm vụ ngẫu nhiên.
          </p>
        </div>
      )}

      {/* WHEN USER ID SUBMITTED BUT NOT FOUND */}
      {submittedCode && !activePlayer && (
        <div
          className="sys-window sys-reveal"
          style={{
            borderColor: 'rgba(239, 68, 68, 0.6)',
            padding: '32px 24px',
            textAlign: 'center',
            display: 'grid',
            gap: 14,
            justifyItems: 'center',
          }}
        >
          <AlertTriangle size={36} color="#f87171" />
          <div className="font-orbitron" style={{ fontSize: '1.08rem', fontWeight: 800, color: '#fecaca' }}>
            [ ! SYSTEM ALERT: PLAYER "{submittedCode}" KHÔNG TỒN TẠI ]
          </div>
          <p style={{ color: '#cbd5e1', maxWidth: 520, margin: 0, fontSize: '0.9rem' }}>
            Mã định danh này chưa được đăng ký trong cơ sở dữ liệu Hệ thống. Bạn có thể tạo nhanh Player với mã này ngay bây giờ hoặc import từ file Excel.
          </p>
          <button
            type="button"
            className="sys-btn sys-btn-primary"
            onClick={() => onQuickCreatePlayer(submittedCode)}
          >
            <UserPlus size={16} /> Đăng ký Player "{submittedCode}" ngay
          </button>
        </div>
      )}

      {/* PLAYER SYSTEM INTERFACE */}
      {activePlayer && (
        <div className="grid-status sys-reveal">
          {/* LEFT: SOLO LEVELING STATUS WINDOW */}
          <section className="sys-window" style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="sys-window-header">
              <div className="font-orbitron sys-title-glow" style={{ fontSize: '1rem', fontWeight: 800 }}>
                [ STATUS ]
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="font-mono-tech" style={{ fontSize: '0.8rem', color: '#7dd3fc' }}>
                  ID: {activePlayer.userId}
                </span>
                <span className={`rank-badge rank-${activePlayer.rank}`}>
                  {activePlayer.rank}-RANK
                </span>
              </div>
            </div>

            <div style={{ padding: '20px', display: 'grid', gap: '18px' }}>
              {/* Identity Header with Holographic Avatar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  flexWrap: 'wrap',
                  padding: '14px 16px',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  background: 'rgba(10, 26, 56, 0.55)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: '1 1 240px' }}>
                  <div style={{ position: 'relative' }}>
                    <PlayerAvatar
                      avatar={activePlayer.avatar}
                      name={activePlayer.name}
                      rank={activePlayer.rank}
                      size="lg"
                      onClick={() => onEditPlayer?.(activePlayer)}
                    />
                    <button
                      type="button"
                      onClick={() => onEditPlayer?.(activePlayer)}
                      title="Đổi ảnh đại diện Player"
                      style={{
                        position: 'absolute',
                        bottom: 4,
                        right: 4,
                        background: 'rgba(2, 6, 17, 0.85)',
                        border: '1px solid rgba(0, 217, 255, 0.65)',
                        color: '#67e8f9',
                        padding: '3px 6px',
                        fontSize: '0.68rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Camera size={11} /> Ảnh
                    </button>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#7dd3fc', letterSpacing: '0.12em' }}>
                      NAME / PLAYER
                    </div>
                    <div
                      className="font-orbitron"
                      style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', marginTop: 2 }}
                    >
                      {activePlayer.name}
                    </div>
                    <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginTop: 8, fontSize: '0.82rem' }}>
                      <span>
                        <span style={{ color: '#64748b' }}>JOB: </span>
                        <strong style={{ color: '#bae6fd' }}>{activePlayer.job}</strong>
                      </span>
                      <span>
                        <span style={{ color: '#64748b' }}>TITLE: </span>
                        <strong style={{ color: '#67e8f9' }}>{activePlayer.title}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    textAlign: 'right',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    borderLeft: '1px solid rgba(56, 189, 248, 0.2)',
                    paddingLeft: 16,
                  }}
                >
                  <div style={{ fontSize: '0.72rem', color: '#7dd3fc', letterSpacing: '0.1em' }}>
                    LEVEL
                  </div>
                  <div
                    className="font-orbitron sys-title-glow"
                    style={{ fontSize: '2rem', fontWeight: 900, lineHeight: 1 }}
                  >
                    {activePlayer.level}
                  </div>
                  <div
                    className="font-mono-tech"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: 4,
                      fontSize: '0.76rem',
                      color: '#fde047',
                      marginTop: 6,
                    }}
                  >
                    <Coins size={12} /> {(activePlayer.gold ?? 0).toLocaleString()} G
                  </div>
                </div>
              </div>

              {/* Vital Bars: HP, MP, XP, Fatigue */}
              <div
                style={{
                  display: 'grid',
                  gap: '12px',
                  padding: '14px 16px',
                  border: '1px solid rgba(56, 189, 248, 0.2)',
                  background: 'rgba(2, 10, 24, 0.6)',
                }}
              >
                <StatBar
                  label="HP (SINH LỰC)"
                  current={activePlayer.hp}
                  max={activePlayer.maxHp}
                  barClass="bar-hp"
                  icon={Heart}
                />
                <StatBar
                  label="MP (NĂNG LƯỢNG)"
                  current={activePlayer.mp}
                  max={activePlayer.maxMp}
                  barClass="bar-mp"
                  icon={Droplets}
                />
                <StatBar
                  label="XP (KINH NGHIỆM)"
                  current={activePlayer.xp}
                  max={activePlayer.maxXp}
                  barClass="bar-xp"
                  icon={Star}
                />
                <StatBar
                  label="FATIGUE (MỆT MỎI)"
                  current={activePlayer.fatigue ?? 0}
                  max={100}
                  barClass="bar-fatigue"
                  icon={Activity}
                  suffix="%"
                />
              </div>

              {/* Core Stats Grid */}
              <div
                style={{
                  padding: '14px 16px',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  background: 'rgba(10, 26, 56, 0.45)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <span className="font-orbitron" style={{ fontSize: '0.8rem', color: '#67e8f9', fontWeight: 700 }}>
                    THÔNG SỐ SỨC MẠNH
                  </span>
                  <span
                    className="font-mono-tech"
                    style={{
                      fontSize: '0.8rem',
                      color: activePlayer.availablePoints > 0 ? '#fde047' : '#64748b',
                      fontWeight: 700,
                    }}
                  >
                    AVAILABLE POINTS: {activePlayer.availablePoints ?? 0}
                  </span>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))',
                    gap: '10px',
                  }}
                >
                  {STAT_META.map((s) => {
                    const Icon = s.icon;
                    const val = activePlayer.stats?.[s.key] ?? 10;
                    return (
                      <div
                        key={s.key}
                        style={{
                          padding: '10px 12px',
                          border: '1px solid rgba(56, 189, 248, 0.22)',
                          background: 'rgba(2, 10, 24, 0.72)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 5,
                              fontSize: '0.75rem',
                              color: s.color,
                              fontWeight: 700,
                            }}
                          >
                            <Icon size={13} /> {s.label}
                          </div>
                          <div className="font-orbitron" style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: 2 }}>
                            {val}
                          </div>
                        </div>

                        {activePlayer.availablePoints > 0 && (
                          <button
                            type="button"
                            onClick={() => onAllocateStat(activePlayer.userId, s.key)}
                            className="sys-btn sys-btn-gold"
                            style={{ padding: '4px 7px', fontSize: '0.75rem' }}
                            title={`Cộng +1 ${s.label}`}
                          >
                            <Plus size={13} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT: QUEST ACTION & ASSIGNED QUESTS */}
          <section style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Draw Quest Box */}
            <div className="sys-window">
              <div className="sys-window-header">
                <div className="font-orbitron sys-title-glow" style={{ fontSize: '0.95rem', fontWeight: 800 }}>
                  [ ! QUEST DISPATCH // NHẬN NHIỆM VỤ ]
                </div>
                <span className="font-mono-tech" style={{ fontSize: '0.78rem', color: '#34d399' }}>
                  KHO TRỐNG: {availableQuests.length} NV
                </span>
              </div>

              <div style={{ padding: '20px', display: 'grid', gap: '14px' }}>
                {terminalError && (
                  <div
                    style={{
                      padding: '10px 14px',
                      border: '1px solid rgba(239, 68, 68, 0.6)',
                      background: 'rgba(127, 29, 29, 0.35)',
                      color: '#fecaca',
                      fontSize: '0.86rem',
                    }}
                  >
                    [ ! ] {terminalError}
                  </div>
                )}

                {scanning ? (
                  <div
                    style={{
                      padding: '22px',
                      border: '1px solid #22d3ee',
                      background: 'rgba(0, 217, 255, 0.08)',
                      textAlign: 'center',
                    }}
                  >
                    <div
                      className="font-orbitron sys-title-glow"
                      style={{ fontSize: '0.9rem', marginBottom: 8 }}
                    >
                      [ SYSTEM ĐANG QUÉT KHO NHIỆM VỤ... ]
                    </div>
                    <div className="font-mono-tech" style={{ color: '#fde047', fontSize: '0.95rem' }}>
                      {scanLabel || 'ANALYZING QUEST POOL...'}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleDrawQuest}
                    className={`sys-btn sys-btn-primary ${
                      availableQuests.length > 0 &&
                      (settings?.allowMultipleActiveQuests || activeAssignedQuests.length === 0)
                        ? 'sys-pulse'
                        : ''
                    }`}
                    disabled={
                      availableQuests.length === 0 ||
                      (!settings?.allowMultipleActiveQuests && activeAssignedQuests.length > 0)
                    }
                    style={{ width: '100%', padding: '16px 20px', fontSize: '1.05rem' }}
                  >
                    <Sparkles size={20} />
                    {availableQuests.length === 0
                      ? 'HẾT NHIỆM VỤ KHẢ DỤNG TRONG HỆ THỐNG'
                      : !settings?.allowMultipleActiveQuests && activeAssignedQuests.length > 0
                        ? 'HOÀN THÀNH NHIỆM VỤ HIỆN TẠI ĐỂ NHẬN TIẾP'
                        : 'NHẬN NHIỆM VỤ NGẪU NHIÊN'}
                  </button>
                )}

                <div style={{ fontSize: '0.79rem', color: '#7dd3fc', lineHeight: 1.5 }}>
                  • Hệ thống sẽ chọn ngẫu nhiên <strong>1 nhiệm vụ chưa có người nhận</strong> và khóa vĩnh viễn cho Player{' '}
                  <strong style={{ color: '#e0f7ff' }}>{activePlayer.userId}</strong>.
                  <br />• Nhiệm vụ đã được Player khác nhận sẽ không thể giao lại cho người khác.
                </div>
              </div>
            </div>

            {/* Assigned Quests List */}
            <div className="sys-window" style={{ flex: 1 }}>
              <div className="sys-window-header">
                <div className="font-orbitron sys-title-glow" style={{ fontSize: '0.92rem', fontWeight: 800 }}>
                  [ QUEST LOG // NHIỆM VỤ CỦA {activePlayer.userId} ]
                </div>
                <span className="font-mono-tech" style={{ fontSize: '0.78rem', color: '#bae6fd' }}>
                  ĐANG LÀM: {activeAssignedQuests.length} | XONG: {completedPlayerQuests.length}
                </span>
              </div>

              <div style={{ padding: '16px 20px', display: 'grid', gap: '12px' }}>
                {playerQuests.length === 0 ? (
                  <div style={{ padding: '24px 12px', textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>
                    Player này chưa nhận nhiệm vụ nào. Nhấn nút{' '}
                    <strong style={{ color: '#38bdf8' }}>NHẬN NHIỆM VỤ NGẪU NHIÊN</strong> ở trên để bắt đầu!
                  </div>
                ) : (
                  playerQuests.map((q) => {
                    const isDone = q.status === 'completed';
                    return (
                      <div
                        key={q.id}
                        style={{
                          padding: '14px 16px',
                          border: isDone
                            ? '1px solid rgba(16, 185, 129, 0.35)'
                            : '1px solid rgba(0, 217, 255, 0.45)',
                          background: isDone
                            ? 'rgba(6, 78, 59, 0.18)'
                            : 'linear-gradient(135deg, rgba(0, 217, 255, 0.08), rgba(7, 19, 43, 0.85))',
                          display: 'grid',
                          gap: 8,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            gap: 10,
                            flexWrap: 'wrap',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <span className={`rank-badge rank-${q.rank}`}>{q.rank}</span>
                            <span
                              className="font-mono-tech"
                              style={{
                                fontSize: '0.74rem',
                                padding: '2px 7px',
                                border: '1px solid rgba(56, 189, 248, 0.3)',
                                color: '#7dd3fc',
                              }}
                            >
                              {q.id} • {q.type}
                            </span>
                            {isDone ? (
                              <span
                                style={{
                                  fontSize: '0.74rem',
                                  color: '#34d399',
                                  fontWeight: 700,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                }}
                              >
                                <CheckCircle2 size={13} /> ĐÃ HOÀN THÀNH
                              </span>
                            ) : (
                              <span
                                style={{
                                  fontSize: '0.74rem',
                                  color: '#fde047',
                                  fontWeight: 700,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                }}
                              >
                                <Clock size={13} /> ĐANG THỰC HIỆN
                              </span>
                            )}
                          </div>

                          <span className="font-mono-tech" style={{ fontSize: '0.82rem', color: '#fde047', fontWeight: 700 }}>
                            +{q.xpReward} XP
                          </span>
                        </div>

                        <div style={{ fontSize: '1rem', fontWeight: 700, color: '#ffffff' }}>{q.title}</div>
                        {q.description && (
                          <div style={{ fontSize: '0.84rem', color: '#bae6fd', lineHeight: 1.45 }}>
                            {q.description}
                          </div>
                        )}

                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 10,
                            paddingTop: 6,
                            borderTop: '1px solid rgba(56, 189, 248, 0.14)',
                            fontSize: '0.78rem',
                          }}
                        >
                          <div style={{ color: '#94a3b8' }}>
                            <span style={{ color: '#34d399' }}>Thưởng:</span> {q.rewardText}
                            {q.penaltyText && q.penaltyText !== 'None' && (
                              <>
                                {' '}
                                • <span style={{ color: '#f87171' }}>Phạt:</span> {q.penaltyText}
                              </>
                            )}
                          </div>

                          {!isDone && (
                            <button
                              type="button"
                              onClick={() => handleComplete(q.id)}
                              className="sys-btn sys-btn-emerald"
                              style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                            >
                              <CheckCircle2 size={14} /> Hoàn thành nhiệm vụ
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* SYSTEM ACTIVITY LOGS */}
      {logs && logs.length > 0 && (
        <section className="sys-window">
          <div className="sys-window-header">
            <span className="font-orbitron" style={{ fontSize: '0.82rem', color: '#67e8f9', fontWeight: 700 }}>
              [ SYSTEM LOGS ]
            </span>
            <span className="font-mono-tech" style={{ fontSize: '0.74rem', color: '#64748b' }}>
              HOẠT ĐỘNG GẦN ĐÂY
            </span>
          </div>
          <div
            className="font-mono-tech"
            style={{
              padding: '12px 18px',
              maxHeight: '150px',
              overflowY: 'auto',
              display: 'grid',
              gap: '5px',
              fontSize: '0.78rem',
            }}
          >
            {logs.slice(0, 12).map((l) => (
              <div key={l.id} style={{ display: 'flex', gap: '10px', color: '#94a3b8' }}>
                <span style={{ color: '#475569' }}>
                  {new Date(l.timestamp).toLocaleTimeString('vi-VN')}
                </span>
                <span style={{ color: '#22d3ee', minWidth: 74 }}>[{l.type}]</span>
                <span style={{ color: '#e2e8f0' }}>{l.message}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* QUEST ACQUIRED POPUP MODAL */}
      {acquiredQuest && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            background: 'rgba(2, 6, 17, 0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            className="sys-window sys-reveal sys-pulse"
            style={{ width: '100%', maxWidth: '540px', borderColor: '#22d3ee' }}
          >
            <div className="sys-window-header" style={{ justifyContent: 'center' }}>
              <div
                className="font-orbitron sys-title-glow"
                style={{ fontSize: '1.1rem', fontWeight: 900, letterSpacing: '0.16em' }}
              >
                [ ! NOTIFICATION ]
              </div>
            </div>

            <div style={{ padding: '24px', textAlign: 'center', display: 'grid', gap: '14px' }}>
              <div style={{ fontSize: '0.9rem', color: '#7dd3fc', letterSpacing: '0.08em' }}>
                BẠN ĐÃ NHẬN ĐƯỢC NHIỆM VỤ MỚI
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
                <span className={`rank-badge rank-${acquiredQuest.rank}`}>{acquiredQuest.rank}-RANK</span>
                <span className="font-mono-tech" style={{ color: '#bae6fd', fontSize: '0.85rem' }}>
                  {acquiredQuest.id} • {acquiredQuest.type}
                </span>
              </div>

              <div className="font-orbitron" style={{ fontSize: '1.22rem', fontWeight: 800, color: '#ffffff' }}>
                {acquiredQuest.title}
              </div>

              {acquiredQuest.description && (
                <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.55 }}>
                  {acquiredQuest.description}
                </p>
              )}

              <div
                style={{
                  padding: '12px',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  background: 'rgba(10, 26, 56, 0.6)',
                  display: 'grid',
                  gap: 6,
                  fontSize: '0.85rem',
                }}
              >
                <div>
                  <strong style={{ color: '#fde047' }}>Kinh nghiệm:</strong> +{acquiredQuest.xpReward} XP
                </div>
                <div>
                  <strong style={{ color: '#34d399' }}>Phần thưởng:</strong> {acquiredQuest.rewardText}
                </div>
                <div>
                  <strong style={{ color: '#f87171' }}>Hình phạt:</strong> {acquiredQuest.penaltyText}
                </div>
              </div>

              <button
                type="button"
                className="sys-btn sys-btn-primary"
                style={{ marginTop: 6, padding: '12px 24px' }}
                onClick={() => setAcquiredQuest(null)}
              >
                CHẤP NHẬN NHIỆM VỤ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
