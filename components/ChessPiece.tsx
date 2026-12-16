import React from 'react';
import { PieceSymbol, Color } from 'chess.js';
import { PieceStyle } from '@/types/chess';

interface ChessPieceProps {
  type: PieceSymbol;
  color: Color;
  style: PieceStyle;
}

export function ChessPiece({ type, color, style }: ChessPieceProps) {
  const isWhite = color === 'w';

  // Realistic 3D style vs copper vs gunmetal
  let primaryFill = '';
  let highlightFill = '';
  let strokeColor = '';

  if (style === 'realistic_3d') {
    primaryFill = isWhite ? 'url(#realisticWhiteGrad)' : 'url(#realisticBlackGrad)';
    highlightFill = isWhite ? '#ffffff' : '#555555';
    strokeColor = isWhite ? '#8c6d46' : '#0a0a0a';
  } else if (style === 'copper') {
    primaryFill = isWhite ? 'url(#copperGrad)' : 'url(#darkCopperGrad)';
    highlightFill = '#ffecb3';
    strokeColor = isWhite ? '#b8860b' : '#111111';
  } else {
    // gunmetal
    primaryFill = isWhite ? 'url(#silverGrad)' : 'url(#gunmetalGrad)';
    highlightFill = '#ffffff';
    strokeColor = isWhite ? '#78909c' : '#111111';
  }

  const renderPath = () => {
    switch (type) {
      case 'k': // King
        return (
          <>
            <path d="M25 6 L25 13 M21 9.5 L29 9.5" stroke={highlightFill} strokeWidth="3" strokeLinecap="round" />
            <path d="M18 13 C18 11 32 11 32 13 C34 17 33 22 31 25 L19 25 C17 22 16 17 18 13 Z" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <path d="M15 26 C15 25 35 25 35 27 C35 32 34 37 32 41 L18 41 C16 37 15 32 15 27 Z" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <path d="M12 42 C12 41 38 41 38 43 C38 47 37 50 35 53 L15 53 C13 50 12 47 12 43 Z" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <ellipse cx="25" cy="54" rx="15" ry="3.5" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
          </>
        );
      case 'q': // Queen
        return (
          <>
            <circle cx="15" cy="13" r="2.5" fill={highlightFill} />
            <circle cx="20" cy="10" r="2.5" fill={highlightFill} />
            <circle cx="25" cy="9" r="2.5" fill={highlightFill} />
            <circle cx="30" cy="10" r="2.5" fill={highlightFill} />
            <circle cx="35" cy="13" r="2.5" fill={highlightFill} />
            <path d="M15 15 L19 25 L25 17 L31 25 L35 15 C34 21 33 24 31 26 L19 26 C17 24 16 21 15 15 Z" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <path d="M15 27 C15 26 35 26 35 28 C35 34 34 40 32 43 L18 43 C16 40 15 34 15 27 Z" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <path d="M12 44 C12 43 38 43 38 45 C38 48 37 51 35 53 L15 53 C13 51 12 48 12 45 Z" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <ellipse cx="25" cy="54" rx="15" ry="3.5" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
          </>
        );
      case 'r': // Rook
        return (
          <>
            <path d="M14 13 L14 19 L18 19 L18 16 L22 16 L22 19 L28 19 L28 16 L32 16 L32 19 L36 19 L36 13 Z" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <path d="M15 20 C15 19 35 19 35 21 C35 25 34 38 32 43 L18 43 C16 38 15 25 15 21 Z" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <path d="M12 44 C12 43 38 43 38 45 C38 48 37 51 35 53 L15 53 C13 51 12 48 12 45 Z" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <ellipse cx="25" cy="54" rx="15" ry="3.5" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
          </>
        );
      case 'b': // Bishop
        return (
          <>
            <ellipse cx="25" cy="18" rx="6" ry="9" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <circle cx="25" cy="8" r="2.5" fill={highlightFill} />
            <path d="M18 27 C18 25 32 25 32 27 C34 34 33 40 31 43 L19 43 C17 40 16 34 18 27 Z" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <path d="M12 44 C12 43 38 43 38 45 C38 48 37 51 35 53 L15 53 C13 51 12 48 12 45 Z" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <ellipse cx="25" cy="54" rx="15" ry="3.5" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
          </>
        );
      case 'n': // Knight
        return (
          <>
            <path d="M17 15 C17 13 22 11 26 12 C33 13 37 18 36 24 C35 31 31 35 30 43 L20 43 C20 37 22 31 24 27 C20 26 15 22 17 15 Z" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <circle cx="27" cy="17" r="1.5" fill={highlightFill} />
            <path d="M12 44 C12 43 38 43 38 45 C38 48 37 51 35 53 L15 53 C13 51 12 48 12 45 Z" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <ellipse cx="25" cy="54" rx="15" ry="3.5" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
          </>
        );
      case 'p': // Pawn
      default:
        return (
          <>
            <circle cx="25" cy="18" r="6.5" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <path d="M19 28 C19 26 31 26 31 28 C33 35 33 39 31 43 L19 43 C17 39 17 35 19 28 Z" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <path d="M12 44 C12 43 38 43 38 45 C38 48 37 51 35 53 L15 53 C13 51 12 48 12 45 Z" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            <ellipse cx="25" cy="54" rx="15" ry="3.5" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
          </>
        );
    }
  };

  return (
    <svg viewBox="0 0 50 60" className="w-10 h-12 sm:w-12 sm:h-14 drop-shadow-[0_5px_6px_rgba(0,0,0,0.7)]">
      <defs>
        {/* Realistic 3D Wood / Ivory Gradients */}
        <linearGradient id="realisticWhiteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff8e7" />
          <stop offset="50%" stopColor="#e6d5b8" />
          <stop offset="100%" stopColor="#bfa176" />
        </linearGradient>

        <linearGradient id="realisticBlackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4a3b32" />
          <stop offset="50%" stopColor="#2c221c" />
          <stop offset="100%" stopColor="#120e0b" />
        </linearGradient>

        {/* Copper Gradient */}
        <linearGradient id="copperGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffd700" />
          <stop offset="40%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#85581a" />
        </linearGradient>

        <linearGradient id="darkCopperGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#85581a" />
          <stop offset="50%" stopColor="#5d4037" />
          <stop offset="100%" stopColor="#2b1810" />
        </linearGradient>

        {/* Silver & Gunmetal Gradients */}
        <linearGradient id="silverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#b0bec5" />
          <stop offset="100%" stopColor="#78909c" />
        </linearGradient>

        <linearGradient id="gunmetalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#455a64" />
          <stop offset="50%" stopColor="#263238" />
          <stop offset="100%" stopColor="#111111" />
        </linearGradient>
      </defs>

      {renderPath()}
    </svg>
  );
}
