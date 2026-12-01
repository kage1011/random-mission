import React, { useState, useEffect, useCallback } from 'react';
import { api } from './api';
import { SystemHeader } from './components/SystemHeader';
import { PlayerTerminal } from './components/PlayerTerminal';
import { QuestManager } from './components/QuestManager';
import { PlayerManager } from './components/PlayerManager';
import { PlayerFormModal } from './components/PlayerFormModal';
import { playSystemChime, playQuestAccept, playLevelUp, playAlert } from './utils/sound';

export default function App() {
  const [activeTab, setActiveTab] = useState('terminal');
  const [db, setDb] = useState({
    settings: { allowMultipleActiveQuests: false, autoLevelUp: true },
    players: [],
    quests: [],
    logs: [],
  });
  const [loading, setLoading] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [playerModalOpen, setPlayerModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);
  const [prefillUserId, setPrefillUserId] = useState('');

  const refreshState = useCallback(async () => {
    try {
      const data = await api.getState();
      setDb(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshState();
  }, [refreshState]);

  const availableQuestsCount = db.quests.filter(
    (q) => q.status === 'available' && !q.assignedTo
  ).length;

  async function handleAssignRandomQuest(userId) {
    try {
      const res = await api.assignRandomQuest(userId);
      playQuestAccept(soundEnabled);
      await refreshState();
      return res;
    } catch (err) {
      playAlert(soundEnabled);
      throw err;
    }
  }

  async function handleCompleteQuest(questId) {
    const res = await api.completeQuest(questId);
    if (res.levelsGained > 0) {
      playLevelUp(soundEnabled);
    } else {
      playSystemChime(soundEnabled);
    }
    await refreshState();
    return res;
  }

  async function handleAllocateStat(userId, stat) {
    await api.allocateStat(userId, stat);
    playSystemChime(soundEnabled);
    await refreshState();
  }

  async function handleSavePlayer(payload) {
    if (editingPlayer) {
      await api.updatePlayer(editingPlayer.userId, payload);
    } else {
      await api.createPlayer(payload);
      setSelectedUserId(payload.userId);
    }
    playSystemChime(soundEnabled);
    await refreshState();
  }

  async function handleDeletePlayer(userId) {
    await api.deletePlayer(userId);
    await refreshState();
  }

  async function handleImportPlayers(rows, mode) {
    const res = await api.importPlayers(rows, mode);
    playSystemChime(soundEnabled);
    await refreshState();
    return res;
  }

  async function handleCreateQuest(payload) {
    const res = await api.createQuest(payload);
    playSystemChime(soundEnabled);
    await refreshState();
    return res;
  }

  async function handleUpdateQuest(id, payload) {
    const res = await api.updateQuest(id, payload);
    playSystemChime(soundEnabled);
    await refreshState();
    return res;
  }

  async function handleDeleteQuest(id) {
    await api.deleteQuest(id);
    await refreshState();
  }

  async function handleReleaseQuest(id) {
    await api.releaseQuest(id);
    playSystemChime(soundEnabled);
    await refreshState();
  }

  async function handleImportQuests(rows, mode) {
    const res = await api.importQuests(rows, mode);
    playSystemChime(soundEnabled);
    await refreshState();
    return res;
  }

  async function handleUpdateSettings(partial) {
    await api.updateSettings(partial);
    playSystemChime(soundEnabled);
    await refreshState();
  }

  async function handleResetSystem(mode) {
    await api.resetSystem(mode);
    playSystemChime(soundEnabled);
    setSelectedUserId('');
    await refreshState();
  }

  function handleJumpToPlayer(userId) {
    setSelectedUserId(userId);
    setActiveTab('terminal');
    playSystemChime(soundEnabled);
  }

  return (
    <>
      <SystemHeader
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          playSystemChime(soundEnabled);
        }}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((v) => !v)}
        playersCount={db.players.length}
        availableQuestsCount={availableQuestsCount}
        totalQuestsCount={db.quests.length}
        settings={db.settings}
        onUpdateSettings={handleUpdateSettings}
        onResetSystem={handleResetSystem}
      />

      <main style={{ flex: 1, paddingBottom: 40 }}>
        {loading ? (
          <div className="container-sys" style={{ paddingTop: 60, textAlign: 'center' }}>
            <div className="font-orbitron sys-title-glow" style={{ fontSize: '1.1rem' }}>
              [ SYSTEM INITIALIZING... ]
            </div>
          </div>
        ) : activeTab === 'terminal' ? (
          <PlayerTerminal
            players={db.players}
            quests={db.quests}
            logs={db.logs}
            settings={db.settings}
            selectedUserId={selectedUserId}
            onSelectUserId={(uid) => {
              setSelectedUserId(uid);
              playSystemChime(soundEnabled);
            }}
            onAssignRandomQuest={handleAssignRandomQuest}
            onCompleteQuest={handleCompleteQuest}
            onAllocateStat={handleAllocateStat}
            onQuickCreatePlayer={(uid) => {
              setEditingPlayer(null);
              setPrefillUserId(uid);
              setPlayerModalOpen(true);
            }}
            onEditPlayer={(player) => {
              setEditingPlayer(player);
              setPrefillUserId('');
              setPlayerModalOpen(true);
            }}
          />
        ) : activeTab === 'quests' ? (
          <QuestManager
            quests={db.quests}
            onCreateQuest={handleCreateQuest}
            onUpdateQuest={handleUpdateQuest}
            onDeleteQuest={handleDeleteQuest}
            onReleaseQuest={handleReleaseQuest}
            onImportQuests={handleImportQuests}
            onJumpToPlayer={handleJumpToPlayer}
          />
        ) : (
          <PlayerManager
            players={db.players}
            quests={db.quests}
            onOpenCreatePlayer={() => {
              setEditingPlayer(null);
              setPrefillUserId('');
              setPlayerModalOpen(true);
            }}
            onOpenEditPlayer={(player) => {
              setEditingPlayer(player);
              setPrefillUserId('');
              setPlayerModalOpen(true);
            }}
            onDeletePlayer={handleDeletePlayer}
            onImportPlayers={handleImportPlayers}
            onJumpToPlayer={handleJumpToPlayer}
          />
        )}
      </main>

      <PlayerFormModal
        isOpen={playerModalOpen}
        initialPlayer={editingPlayer}
        defaultUserId={prefillUserId}
        onClose={() => setPlayerModalOpen(false)}
        onSave={handleSavePlayer}
      />
    </>
  );
}
