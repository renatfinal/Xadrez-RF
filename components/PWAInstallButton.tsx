import React, { useState } from 'react';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { Download } from 'lucide-react';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        onClick={install}
        className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#d4af37] to-[#85581a] px-3 py-1.5 text-xs font-serif font-bold text-[#2b1810] shadow hover:opacity-90 transition active:scale-95"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Instalar App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center gap-1.5 rounded-lg border border-[#d4af37]/60 px-3 py-1.5 text-xs font-serif font-medium text-[#ffecb3] hover:bg-[#5d4037]/50 transition"
        >
          <Download className="w-3.5 h-3.5 text-[#d4af37]" />
          <span>Instalar App</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-[#2b1810] border-4 border-[#d4af37] p-6 shadow-2xl text-[#ffecb3]">
              <h3 className="text-lg font-bold font-serif text-[#ffd700]">Instalar no iPhone / iPad</h3>
              <p className="mt-3 text-sm text-[#bcaaa4] font-serif leading-relaxed">
                1. Toque no botão <strong>Compartilhar</strong> na barra do Safari.<br /><br />
                2. Role para baixo e selecione <strong>Adicionar à Tela Inicial</strong>.
              </p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#d4af37] to-[#85581a] py-2.5 text-sm font-serif font-bold text-[#2b1810] shadow"
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
