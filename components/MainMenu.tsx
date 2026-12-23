import React from 'react';
import { GameMode, Language } from '@/types/chess';
import { translations } from '@/lib/i18n';
import { PWAInstallButton } from '@/components/PWAInstallButton';
import { Swords, Users, Globe, Settings, Trophy, ShieldCheck } from 'lucide-react';

interface MainMenuProps {
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  onSelectMode: (mode: GameMode) => void;
  onOpenOptions: () => void;
  onOpenStats: () => void;
  onOpenOnline: () => void;
}

export function MainMenu({
  language,
  onSelectLanguage,
  onSelectMode,
  onOpenOptions,
  onOpenStats,
  onOpenOnline,
}: MainMenuProps) {
  const t = translations[language] || translations.pt;
  const languages: { label: string; value: Language }[] = [
    { label: 'PT', value: 'pt' },
    { label: 'EN', value: 'en' },
    { label: 'ES', value: 'es' },
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-[#3e2723] bg-[radial-gradient(circle,_#5d4037_0%,_#271c19_100%)] p-4 select-none relative overflow-hidden">
      {/* Wood grain overlay */}
      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#8d6e63_1px,transparent_1px)] [background-size:16px_16px]"></div>

      {/* Top Bar: Language Selector & PWA Install Button */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <div className="flex bg-[#2b1810] border border-[#d4af37]/60 rounded-lg p-1 shadow">
          {languages.map(lang => (
            <button
              key={lang.value}
              onClick={() => onSelectLanguage(lang.value)}
              className={`px-2 py-1 rounded text-xs font-bold transition-all ${
                language === lang.value
                  ? 'bg-gradient-to-r from-[#d4af37] to-[#85581a] text-[#2b1810]'
                  : 'text-[#ffecb3] hover:text-[#ffd700]'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
        <PWAInstallButton />
      </div>

      {/* Container simulating mobile app frame - narrower width */}
      <div className="w-full max-w-xs sm:max-w-sm bg-[#2b1810]/95 backdrop-blur-md rounded-2xl shadow-2xl border-4 border-[#8d6e63]/40 p-5 flex flex-col items-center relative z-10">
        
        {/* Header with knight statue & CHESS title */}
        <div className="flex items-center gap-3 mb-6 mt-1">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#d4af37] to-[#85581a] p-1 shadow-lg flex items-center justify-center border border-[#ffd700]/50">
            <span className="text-2xl filter drop-shadow">🐴</span>
          </div>
          <h1 className="text-4xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-[#ffecb3] via-[#d4af37] to-[#85581a] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] font-serif">
            CHESS
          </h1>
        </div>

        {/* Menu Panel Card - narrower and compact */}
        <div className="w-full bg-[#1e100a] border-2 border-[#8d6e63]/60 rounded-xl p-3.5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)] flex flex-col gap-3">
          
          {/* ONE PLAYER */}
          <button
            onClick={() => onSelectMode('one_player')}
            className="group relative w-full py-3 px-4 rounded-lg bg-gradient-to-r from-[#5d4037] via-[#4e342e] to-[#3e2723] hover:from-[#6d4c41] hover:to-[#4e342e] border-2 border-[#d4af37]/60 shadow-[0_4px_12px_rgba(0,0,0,0.5)] flex items-center justify-between transition-all transform active:scale-95"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#3e2723] border border-[#d4af37]/40 flex items-center justify-center text-[#ffd700]">
                <Swords className="w-4 h-4" />
              </div>
              <span className="text-base font-bold tracking-wider text-[#ffecb3] font-serif drop-shadow">
                {t.onePlayer}
              </span>
            </div>
            <span className="text-[#d4af37] text-base font-bold group-hover:translate-x-1 transition-transform">▶</span>
          </button>

          {/* TWO PLAYER */}
          <button
            onClick={() => onSelectMode('two_player')}
            className="group relative w-full py-3 px-4 rounded-lg bg-gradient-to-r from-[#5d4037] via-[#4e342e] to-[#3e2723] hover:from-[#6d4c41] hover:to-[#4e342e] border-2 border-[#d4af37]/60 shadow-[0_4px_12px_rgba(0,0,0,0.5)] flex items-center justify-between transition-all transform active:scale-95"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#3e2723] border border-[#d4af37]/40 flex items-center justify-center text-[#ffd700]">
                <Users className="w-4 h-4" />
              </div>
              <span className="text-base font-bold tracking-wider text-[#ffecb3] font-serif drop-shadow">
                {t.twoPlayer}
              </span>
            </div>
            <span className="text-[#d4af37] text-base font-bold group-hover:translate-x-1 transition-transform">▶</span>
          </button>

          {/* PLAY ONLINE */}
          <button
            onClick={onOpenOnline}
            className="group relative w-full py-3 px-4 rounded-lg bg-gradient-to-r from-[#5d4037] via-[#4e342e] to-[#3e2723] hover:from-[#6d4c41] hover:to-[#4e342e] border-2 border-[#d4af37]/60 shadow-[0_4px_12px_rgba(0,0,0,0.5)] flex items-center justify-between transition-all transform active:scale-95"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#3e2723] border border-[#d4af37]/40 flex items-center justify-center text-[#ffd700]">
                <Globe className="w-4 h-4" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-base font-bold tracking-wider text-[#ffecb3] font-serif drop-shadow">
                  {t.playOnline}
                </span>
                <span className="text-[10px] text-[#a1887f]">WhatsApp & Cloud Sync</span>
              </div>
            </div>
            <span className="text-[#d4af37] text-base font-bold group-hover:translate-x-1 transition-transform">▶</span>
          </button>

          {/* OPTIONS */}
          <button
            onClick={onOpenOptions}
            className="group relative w-full py-3 px-4 rounded-lg bg-gradient-to-r from-[#5d4037] via-[#4e342e] to-[#3e2723] hover:from-[#6d4c41] hover:to-[#4e342e] border-2 border-[#d4af37]/60 shadow-[0_4px_12px_rgba(0,0,0,0.5)] flex items-center justify-between transition-all transform active:scale-95"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#3e2723] border border-[#d4af37]/40 flex items-center justify-center text-[#ffd700]">
                <Settings className="w-4 h-4" />
              </div>
              <span className="text-base font-bold tracking-wider text-[#ffecb3] font-serif drop-shadow">
                {t.options}
              </span>
            </div>
            <span className="text-[#d4af37] text-base font-bold group-hover:translate-x-1 transition-transform">▶</span>
          </button>

          {/* STATISTICS */}
          <button
            onClick={onOpenStats}
            className="group relative w-full py-3 px-4 rounded-lg bg-gradient-to-r from-[#5d4037] via-[#4e342e] to-[#3e2723] hover:from-[#6d4c41] hover:to-[#4e342e] border-2 border-[#d4af37]/60 shadow-[0_4px_12px_rgba(0,0,0,0.5)] flex items-center justify-between transition-all transform active:scale-95"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#3e2723] border border-[#d4af37]/40 flex items-center justify-center text-[#ffd700]">
                <Trophy className="w-4 h-4" />
              </div>
              <span className="text-base font-bold tracking-wider text-[#ffecb3] font-serif drop-shadow">
                {t.statistics}
              </span>
            </div>
            <span className="text-[#d4af37] text-base font-bold group-hover:translate-x-1 transition-transform">▶</span>
          </button>

        </div>

        {/* Footer info */}
        <div className="mt-4 text-center text-xs text-[#bcaaa4] flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#d4af37]" />
          <span>Chess Live 3D • RF Edition</span>
        </div>

      </div>
    </div>
  );
}
