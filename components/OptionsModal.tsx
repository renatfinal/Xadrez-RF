import React, { useState } from 'react';
import { GameOptions, AIDifficulty, PieceStyle, TimeControl, BoardAngle, Language } from '@/types/chess';
import { translations } from '@/lib/i18n';
import { Volume2, VolumeX, Clock, Camera, Globe } from 'lucide-react';

interface OptionsModalProps {
  options: GameOptions;
  onSave: (options: GameOptions) => void;
  onBack: () => void;
  onStartGame: () => void;
}

export function OptionsModal({ options, onSave, onBack, onStartGame }: OptionsModalProps) {
  const [formData, setFormData] = useState<GameOptions>(options);
  const t = translations[formData.language];

  const levels: AIDifficulty[] = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  const timeControls: { label: string; value: TimeControl }[] = [
    { label: '3 min', value: '3min' },
    { label: '5 min', value: '5min' },
    { label: '10 min', value: '10min' },
    { label: t.unlimited, value: 'unlimited' },
  ];

  const languages: { label: string; value: Language }[] = [
    { label: 'PT', value: 'pt' },
    { label: 'EN', value: 'en' },
    { label: 'ES', value: 'es' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onStartGame();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-[#3e2723] bg-[radial-gradient(circle,_#5d4037_0%,_#271c19_100%)] p-4 select-none relative">
      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#8d6e63_1px,transparent_1px)] [background-size:16px_16px]"></div>

      <div className="w-full max-w-sm sm:max-w-md bg-[#2b1810]/95 backdrop-blur-md rounded-2xl shadow-2xl border-4 border-[#8d6e63]/40 p-5 flex flex-col relative z-10 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="w-8"></div>
          <h2 className="text-2xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-[#ffecb3] via-[#d4af37] to-[#85581a] font-serif drop-shadow">
            {t.options}
          </h2>
          
          {/* Language toggle top right */}
          <div className="flex gap-1">
            {languages.map(lang => (
              <button
                key={lang.value}
                type="button"
                onClick={() => setFormData({ ...formData, language: lang.value })}
                className={`w-7 h-7 rounded text-xs font-bold border transition-all ${
                  formData.language === lang.value
                    ? 'bg-[#d4af37] text-[#2b1810] border-[#ffd700]'
                    : 'bg-[#1e100a] text-[#ffecb3] border-[#8d6e63]'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          
          {/* NAME */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold tracking-wider text-[#ffecb3] font-serif">
              {t.name}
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
              {t.opponent}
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
              {t.level}
            </label>
            <div className="grid grid-cols-6 gap-1.5">
              {levels.map(lvl => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setFormData({ ...formData, level: lvl })}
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

          {/* TIME CONTROL */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold tracking-wider text-[#ffecb3] font-serif flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>{t.timeControl}</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {timeControls.map(tc => (
                <button
                  key={tc.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, timeControl: tc.value })}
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
              {t.pieceStyle}
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, pieceStyle: 'realistic_3d' })}
                className={`p-2 rounded-lg border-2 flex flex-col items-center justify-center gap-1 transition-all ${
                  formData.pieceStyle === 'realistic_3d'
                    ? 'bg-[#3e2723] border-[#d4af37] shadow-[0_0_10px_rgba(212,175,55,0.4)]'
                    : 'bg-[#1e100a] border-[#8d6e63]/60 opacity-60 hover:opacity-100'
                }`}
              >
                <span className="text-lg">♚</span>
                <span className="text-[10px] font-serif text-[#ffecb3]">{t.realistic3D}</span>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, pieceStyle: 'copper' })}
                className={`p-2 rounded-lg border-2 flex flex-col items-center justify-center gap-1 transition-all ${
                  formData.pieceStyle === 'copper'
                    ? 'bg-[#3e2723] border-[#d4af37] shadow-[0_0_10px_rgba(212,175,55,0.4)]'
                    : 'bg-[#1e100a] border-[#8d6e63]/60 opacity-60 hover:opacity-100'
                }`}
              >
                <span className="text-lg">♖</span>
                <span className="text-[10px] font-serif text-[#ffecb3]">{t.copperBronze}</span>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, pieceStyle: 'gunmetal' })}
                className={`p-2 rounded-lg border-2 flex flex-col items-center justify-center gap-1 transition-all ${
                  formData.pieceStyle === 'gunmetal'
                    ? 'bg-[#3e2723] border-[#d4af37] shadow-[0_0_10px_rgba(212,175,55,0.4)]'
                    : 'bg-[#1e100a] border-[#8d6e63]/60 opacity-60 hover:opacity-100'
                }`}
              >
                <span className="text-lg">♜</span>
                <span className="text-[10px] font-serif text-[#ffecb3]">{t.gunmetal}</span>
              </button>
            </div>
          </div>

          {/* BOARD ANGLE (Only shown when realistic_3d is selected, using user's photo angles) */}
          {formData.pieceStyle === 'realistic_3d' && (
            <div className="flex flex-col gap-1.5 animate-fade-in">
              <label className="text-xs font-bold tracking-wider text-[#ffecb3] font-serif flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>{t.boardAngle}</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, boardAngle: 'top_down' })}
                  className={`py-2 px-3 rounded-lg font-serif font-bold text-xs border transition-all flex items-center justify-center gap-2 ${
                    formData.boardAngle === 'top_down'
                      ? 'bg-gradient-to-b from-[#d4af37] to-[#85581a] text-[#2b1810] border-[#ffd700]'
                      : 'bg-[#1e100a] text-[#ffecb3] border-[#8d6e63]/60'
                  }`}
                >
                  <span>🖼️</span>
                  <span>{t.topDown}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, boardAngle: 'perspective_3d' })}
                  className={`py-2 px-3 rounded-lg font-serif font-bold text-xs border transition-all flex items-center justify-center gap-2 ${
                    formData.boardAngle === 'perspective_3d'
                      ? 'bg-gradient-to-b from-[#d4af37] to-[#85581a] text-[#2b1810] border-[#ffd700]'
                      : 'bg-[#1e100a] text-[#ffecb3] border-[#8d6e63]/60'
                  }`}
                >
                  <span>📷</span>
                  <span>{t.perspective3D}</span>
                </button>
              </div>
            </div>
          )}

          {/* SOUND */}
          <div className="flex items-center justify-between bg-[#1e100a] border-2 border-[#8d6e63]/60 rounded-lg px-3 py-2.5">
            <span className="text-xs font-bold tracking-wider text-[#ffecb3] font-serif">
              {t.soundEffects}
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
              {t.back}
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-lg bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#85581a] hover:from-[#e6c65c] hover:to-[#96631e] border-2 border-[#ffd700] text-[#2b1810] font-serif font-black text-sm tracking-wider shadow-[0_4px_12px_rgba(212,175,55,0.5)] transition-all active:scale-95"
            >
              {t.start}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
