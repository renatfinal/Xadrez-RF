'use client';

import React, { useState, useEffect } from 'react';
import { GameMode, GameOptions, GameStats, Language } from '@/types/chess';
import { MainMenu } from '@/components/MainMenu';
import { OptionsModal } from '@/components/OptionsModal';
import { OnlineModal } from '@/components/OnlineModal';
import { StatisticsModal } from '@/components/StatisticsModal';
import { ChessGame } from '@/components/ChessGame';

export default function Page() {
  const [view, setView] = useState<'menu' | 'options' | 'stats' | 'online' | 'game'>('menu');
  const [mode, setMode] = useState<GameMode>('one_player');

  const [options, setOptions] = useState<GameOptions>({
    playerName: 'Player',
    opponentName: 'Android',
    level: 'I',
    pieceStyle: 'realistic_3d',
    timeControl: 'unlimited',
    boardAngle: 'perspective_3d',
    language: 'pt',
    soundEnabled: true,
  });

  const [stats, setStats] = useState<GameStats>({
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    winStreak: 0,
    bestStreak: 0,
  });

  const [onlineRoomId, setOnlineRoomId] = useState<string | undefined>(undefined);
  const [onlineColor, setOnlineColor] = useState<'w' | 'b'>('w');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedOpt = localStorage.getItem('chess_live_options');
      if (savedOpt) {
        try {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setOptions(JSON.parse(savedOpt));
        } catch {}
      }

      const savedStats = localStorage.getItem('chess_live_stats');
      if (savedStats) {
        try {
          setStats(JSON.parse(savedStats));
        } catch {}
      }

      const params = new URLSearchParams(window.location.search);
      const roomParam = params.get('room');
      if (roomParam) {
        setMode('online');
        setOnlineRoomId(roomParam);
        setOnlineColor('b');
        setView('game');
      }
    }
  }, []);

  const saveStats = (newStats: GameStats) => {
    setStats(newStats);
    localStorage.setItem('chess_live_stats', JSON.stringify(newStats));
  };

  const handleUpdateStats = (result: 'win' | 'loss' | 'draw') => {
    const updated = { ...stats };
    updated.gamesPlayed += 1;
    if (result === 'win') {
      updated.wins += 1;
      updated.winStreak += 1;
      if (updated.winStreak > updated.bestStreak) {
        updated.bestStreak = updated.winStreak;
      }
    } else if (result === 'loss') {
      updated.losses += 1;
      updated.winStreak = 0;
    } else {
      updated.draws += 1;
    }
    saveStats(updated);
  };

  const handleResetStats = () => {
    const reset: GameStats = {
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      winStreak: 0,
      bestStreak: 0,
    };
    saveStats(reset);
  };

  const handleSelectMode = (selectedMode: GameMode) => {
    setMode(selectedMode);
    if (selectedMode === 'online') {
      setView('online');
    } else {
      setView('game');
    }
  };

  const handleSelectLanguage = (lang: Language) => {
    const updated = { ...options, language: lang };
    setOptions(updated);
    localStorage.setItem('chess_live_options', JSON.stringify(updated));
  };

  return (
    <main className="w-full min-h-screen">
      {view === 'menu' && (
        <MainMenu
          language={options.language}
          onSelectLanguage={handleSelectLanguage}
          onSelectMode={handleSelectMode}
          onOpenOptions={() => setView('options')}
          onOpenStats={() => setView('stats')}
          onOpenOnline={() => setView('online')}
        />
      )}

      {view === 'options' && (
        <OptionsModal
          options={options}
          onSave={newOpt => {
            setOptions(newOpt);
            localStorage.setItem('chess_live_options', JSON.stringify(newOpt));
          }}
          onBack={() => setView('menu')}
          onStartGame={() => setView('game')}
        />
      )}

      {view === 'online' && (
        <OnlineModal
          playerName={options.playerName}
          onBack={() => setView('menu')}
          onJoinOnlineGame={(roomId, color) => {
            setOnlineRoomId(roomId);
            setOnlineColor(color);
            setMode('online');
            setView('game');
          }}
        />
      )}

      {view === 'stats' && (
        <StatisticsModal
          stats={stats}
          onBack={() => setView('menu')}
          onResetStats={handleResetStats}
        />
      )}

      {view === 'game' && (
        <ChessGame
          mode={mode}
          options={options}
          roomId={onlineRoomId}
          onlineColor={onlineColor}
          onBackToMenu={() => {
            setOnlineRoomId(undefined);
            setView('menu');
          }}
          onUpdateStats={handleUpdateStats}
        />
      )}
    </main>
  );
}
