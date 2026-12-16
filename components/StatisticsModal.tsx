import React from 'react';
import { GameStats } from '@/types/chess';
import { Trophy, ArrowLeft, Flame, Award, BarChart2 } from 'lucide-react';

interface StatisticsModalProps {
  stats: GameStats;
  onBack: () => void;
  onResetStats: () => void;
}

export function StatisticsModal({ stats, onBack, onResetStats }: StatisticsModalProps) {
  const winRate = stats.gamesPlayed > 0 ? Math.round((stats.wins / stats.gamesPlayed) * 100) : 0;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-[#3e2723] bg-[radial-gradient(circle,_#5d4037_0%,_#271c19_100%)] p-4 select-none relative">
      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#8d6e63_1px,transparent_1px)] [background-size:16px_16px]"></div>

      <div className="w-full max-w-md bg-[#2b1810]/95 backdrop-blur-md rounded-2xl shadow-2xl border-4 border-[#8d6e63]/40 p-6 flex flex-col relative z-10">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-[#1e100a] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37] hover:bg-[#3e2723] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-[#ffecb3] via-[#d4af37] to-[#85581a] font-serif drop-shadow">
            STATISTICS
          </h2>
          <div className="w-10"></div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          
          <div className="bg-[#1e100a] border-2 border-[#8d6e63]/60 rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
            <BarChart2 className="w-6 h-6 text-[#d4af37] mb-1" />
            <span className="text-3xl font-black text-[#ffecb3] font-serif">{stats.gamesPlayed}</span>
            <span className="text-xs text-[#a1887f] font-serif uppercase tracking-wider mt-1">Partidas Jogadas</span>
          </div>

          <div className="bg-[#1e100a] border-2 border-[#8d6e63]/60 rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
            <Trophy className="w-6 h-6 text-green-400 mb-1" />
            <span className="text-3xl font-black text-green-400 font-serif">{stats.wins}</span>
            <span className="text-xs text-[#a1887f] font-serif uppercase tracking-wider mt-1">Vitórias</span>
          </div>

          <div className="bg-[#1e100a] border-2 border-[#8d6e63]/60 rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
            <Award className="w-6 h-6 text-red-400 mb-1" />
            <span className="text-3xl font-black text-red-400 font-serif">{stats.losses}</span>
            <span className="text-xs text-[#a1887f] font-serif uppercase tracking-wider mt-1">Derrotas</span>
          </div>

          <div className="bg-[#1e100a] border-2 border-[#8d6e63]/60 rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
            <Flame className="w-6 h-6 text-amber-400 mb-1" />
            <span className="text-3xl font-black text-amber-400 font-serif">{winRate}%</span>
            <span className="text-xs text-[#a1887f] font-serif uppercase tracking-wider mt-1">Taxa de Vitória</span>
          </div>

        </div>

        {/* Streaks Card */}
        <div className="bg-[#1e100a] border-2 border-[#8d6e63]/60 rounded-xl p-4 mb-6 flex flex-col gap-3 shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
          <div className="flex items-center justify-between border-b border-[#8d6e63]/30 pb-2">
            <span className="text-sm font-serif text-[#ffecb3]">Sequência Atual (Streak):</span>
            <span className="text-lg font-bold text-[#ffd700] font-serif">{stats.winStreak} vitórias</span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-sm font-serif text-[#ffecb3]">Melhor Sequência:</span>
            <span className="text-lg font-bold text-green-400 font-serif">{stats.bestStreak} vitórias</span>
          </div>
        </div>

        {/* Reset button */}
        <button
          onClick={onResetStats}
          className="w-full py-3 rounded-lg bg-gradient-to-r from-[#5d4037] to-[#3e2723] hover:from-[#6d4c41] hover:to-[#4e342e] border-2 border-[#d4af37]/60 text-[#ffecb3] font-serif font-bold tracking-wider shadow transition-all active:scale-95"
        >
          RESETAR ESTATÍSTICAS
        </button>

      </div>
    </div>
  );
}
