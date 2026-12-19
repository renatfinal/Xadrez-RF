'use client';

import React, { useState } from 'react';
import { GameMode, GameOptions, GameStats } from '@/types/chess';
import { MainMenu } from '@/components/MainMenu';
import { OptionsModal } from '@/components/OptionsModal';
import { OnlineModal } from '@/components/OnlineModal';
import { StatisticsModal } from '@/components/StatisticsModal';
import { ChessGame } from '@/components/ChessGame';

export default function Page() {
  const [initialSetup] = useState(() => {
    let initialView: 'menu' | 'options' | 'stats' | 'online' | 'game' = 'menu';
    let initialMode: GameMode = 'one_player';
    let room: string | undefined = undefined;
    let col: 'w' | 'b' = 'w';

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const roomParam = params.get('room');
      if (roomParam) {
        initialMode = 'online';
        room = roomParam;
        col = 'b';
        initialView = 'game';
      }
    }
    return { initialView, initialMode, room, col };
  });

  const [view, setView] = useState<'menu' | 'options' | 'stats' | 'online' | 'game'>(initialSetup.initialView);
  const [mode, setMode] = useState<GameMode>(initialSetup.initialMode);

  const [options, setOptions] = useState<GameOptions>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('chess_live_options');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // ignore
        }
      }
    }
    return {
      playerName: 'Player',
      opponentName: 'Android',
      level: 'I',
      pieceStyle: 'realistic_3d',
      timeControl: 'unlimited',
      soundEnabled: true,
    };
  });

  const [stats, setStats] = useState<GameStats>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('chess_live_stats');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // ignore
        }
      }
    }
    return {
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      winStreak: 0,
      bestStreak: 0,
    };
  });

  const [onlineRoomId, setOnlineRoomId] = useState<string | undefined>(initialSetup.room);
  const [onlineColor, setOnlineColor] = useState<'w' | 'b'>(initialSetup.col);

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

  return (
    <main className="w-full min-h-screen">
      {view === 'menu' && (
        <MainMenu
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
