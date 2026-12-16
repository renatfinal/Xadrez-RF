import React, { useState } from 'react';
import { GameOptions, AIDifficulty, PieceStyle, TimeControl } from '@/types/chess';
import { Volume2, VolumeX, Clock } from 'lucide-react';

interface OptionsModalProps {
  options: GameOptions;
  onSave: (options: GameOptions) => void;
  onBack: () => void;
  onStartGame: () => void;
}

export function OptionsModal({ options, onSave, onBack, onStartGame }: OptionsModalProps) {
  const [formData, setFormData] = useState<GameOptions>(options);

  const levels: AIDifficulty[] = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  const timeControls: { label: string; value: TimeControl }[] = [
    { label: '3 min', value: '3min' },
    { label: '5 min', value: '5min' },
    { label: '10 min', value: '10min' },
    { label: 'Livre', value: 'unlimited' },
  ];

  const handleLevelSelect = (level: AIDifficulty) => {
    setFormData(prev => ({ ...prev, level }));
  };

  const handlePieceSelect = (pieceStyle: PieceStyle) => {
    setFormData(prev => ({ ...prev, pieceStyle }));
  };

  const handleTimeControlSelect = (timeControl: TimeControl) => {
    setFormData(prev => ({ ...prev, timeControl }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onStartGame();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-[#3e2723] bg-[radial-gradient(circle,_#5d4037_0%,_#271c19_100%)] p-4 select-none relative">
      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#8d6e63_1px,transparent_1px)] [background-size:16px_16px]"></div>

      <div className="w-full max-w-sm sm:max-w-md bg-[#2b1810]/95 backdrop-blur-md rounded-2xl shadow-2xl border-4 border-[#8d6e63]/40 p-5 flex flex-col relative z-10">
        
        {/* Header */}
        <div className="text-center mb-5">
          <h2 className="text-2xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-[#ffecb3] via-[#d4af37] to-[#85581a] font-serif drop-shadow">
            OPTIONS
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* NAME */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold tracking-wider text-[#ffecb3] font-serif">
              NAME:
            </label>
            <input
              type="text"
              value={formData.playerName}
              onChange={e => setFormData({ ...formData, playerName: e.target.value })}
              className="w-full bg-[#1e100a] border-2 border-[#8d6e63]/60 rounded-lg px-3 py-2 text-sm text-[#ffecb3] focus:outline-none focus:border-[#d4af37] shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] font-medium"
              required
            />
          </div>

          {/* OPPONENT */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold tracking-wider text-[#ffecb3] font-serif">
              OPPONENT:
            </label>
            <input
              type="text"
              value={formData.opponentName}
              onChange={e => setFormData({ ...formData, opponentName: e.target.value })}
              className="w-full bg-[#1e100a] border-2 border-[#8d6e63]/60 rounded-lg px-3 py-2 text-sm text-[#ffecb3] focus:outline-none focus:border-[#d4af37] shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] font-medium"
              required
            />
          </div>

          {/* LEVEL */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold tracking-wider text-[#ffecb3] font-serif">
              LEVEL:
            </label>
            <div className="grid grid-cols-6 gap-1.5">
              {levels.map(lvl => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => handleLevelSelect(lvl)}
                  className={`py-1.5 rounded font-serif font-bold text-sm border transition-all ${
                    formData.level === lvl
                      ? 'bg-gradient-to-b from-[#d4af37] to-[#85581a] text-[#2b1810] border-[#ffd700] shadow-[0_0_8px_rgba(212,175,55,0.5)]'
                      : 'bg-[#1e100a] text-[#ffecb3] border-[#8d6e63]/60 hover:border-[#d4af37]/60'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* TIME CONTROL (Professional Chess Clock) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold tracking-wider text-[#ffecb3] font-serif flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>TEMPO DE PARTIDA (RELÓGIO):</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {timeControls.map(tc => (
                <button
                  key={tc.value}
                  type="button"
                  onClick={() => handleTimeControlSelect(tc.value)}
                  className={`py-2 rounded-lg font-serif font-bold text-xs border transition-all ${
                    formData.timeControl === tc.value
                      ? 'bg-gradient-to-b from-[#d4af37] to-[#85581a] text-[#2b1810] border-[#ffd700] shadow-[0_0_8px_rgba(212,175,55,0.5)]'
                      : 'bg-[#1e100a] text-[#ffecb3] border-[#8d6e63]/60 hover:border-[#d4af37]/60'
                  }`}
                >
                  {tc.label}
                </button>
              ))}
            </div>
          </div>

          {/* PIECES STYLE */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold tracking-wider text-[#ffecb3] font-serif">
              ESTILO DAS PEÇAS:
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handlePieceSelect('realistic_3d')}
                className={`p-2.5 rounded-lg border-2 flex flex-col items-center justify-center gap-1 transition-all ${
                  formData.pieceStyle === 'realistic_3d'
                    ? 'bg-[#3e2723] border-[#d4af37] shadow-[0_0_10px_rgba(212,175,55,0.4)]'
                    : 'bg-[#1e100a] border-[#8d6e63]/60 opacity-60 hover:opacity-100'
                }`}
              >
                <span className="text-xl">♔</span>
                <span className="text-[10px] font-serif text-[#ffecb3]">Realista 3D</span>
              </button>

              <button
                type="button"
                onClick={() => handlePieceSelect('copper')}
                className={`p-2.5 rounded-lg border-2 flex flex-col items-center justify-center gap-1 transition-all ${
                  formData.pieceStyle === 'copper'
                    ? 'bg-[#3e2723] border-[#d4af37] shadow-[0_0_10px_rgba(212,175,55,0.4)]'
                    : 'bg-[#1e100a] border-[#8d6e63]/60 opacity-60 hover:opacity-100'
                }`}
              >
                <span className="text-xl">♖</span>
                <span className="text-[10px] font-serif text-[#ffecb3]">Cobre Bronze</span>
              </button>

              <button
                type="button"
                onClick={() => handlePieceSelect('gunmetal')}
                className={`p-2.5 rounded-lg border-2 flex flex-col items-center justify-center gap-1 transition-all ${
                  formData.pieceStyle === 'gunmetal'
                    ? 'bg-[#3e2723] border-[#d4af37] shadow-[0_0_10px_rgba(212,175,55,0.4)]'
                    : 'bg-[#1e100a] border-[#8d6e63]/60 opacity-60 hover:opacity-100'
                }`}
              >
                <span className="text-xl">♜</span>
                <span className="text-[10px] font-serif text-[#ffecb3]">Gunmetal</span>
              </button>
            </div>
          </div>

          {/* SOUND */}
          <div className="flex items-center justify-between bg-[#1e100a] border-2 border-[#8d6e63]/60 rounded-lg px-3 py-2.5">
            <span className="text-xs font-bold tracking-wider text-[#ffecb3] font-serif">
              SOUND EFFECTS:
            </span>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
              className="text-[#d4af37] p-1 rounded hover:bg-[#3e2723] transition-colors"
            >
              {formData.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-[#795548]" />}
            </button>
          </div>

          {/* Buttons Bottom */}
          <div className="flex gap-3 mt-2">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 py-2.5 px-4 rounded-lg bg-gradient-to-r from-[#5d4037] to-[#3e2723] hover:from-[#6d4c41] hover:to-[#4e342e] border-2 border-[#d4af37]/60 text-[#ffecb3] font-serif font-bold text-sm tracking-wider shadow transition-all active:scale-95"
            >
              BACK
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-lg bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#85581a] hover:from-[#e6c65c] hover:to-[#96631e] border-2 border-[#ffd700] text-[#2b1810] font-serif font-black text-sm tracking-wider shadow-[0_4px_12px_rgba(212,175,55,0.5)] transition-all active:scale-95"
            >
              START
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
