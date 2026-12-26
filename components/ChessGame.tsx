import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Chess, Square } from 'chess.js';
import { GameOptions, GameMode, TimeControl } from '@/types/chess';
import { getAIMove } from '@/lib/chess-ai';
import { soundManager } from '@/lib/sound';
import { ChessPiece } from '@/components/ChessPiece';
import { WhatsAppChat } from '@/components/WhatsAppChat';
import { subscribeFirestoreRoom, updateFirestoreRoomFen } from '@/lib/online-sync';
import { translations } from '@/lib/i18n';
import confetti from 'canvas-confetti';
import { Undo2, Lightbulb, Volume2, VolumeX, Award, Clock } from 'lucide-react';

interface ChessGameProps {
  mode: GameMode;
  options: GameOptions;
  roomId?: string;
  onlineColor?: 'w' | 'b';
  onBackToMenu: () => void;
  onUpdateStats: (result: 'win' | 'loss' | 'draw') => void;
}

const getTimeSeconds = (tc: TimeControl): number => {
  switch (tc) {
    case '3min': return 180;
    case '5min': return 300;
    case '10min': return 600;
    case 'unlimited':
    default: return 0;
  }
};

const formatTime = (totalSeconds: number): string => {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export function ChessGame({
  mode,
  options,
  roomId,
  onlineColor = 'w',
  onBackToMenu,
  onUpdateStats,
}: ChessGameProps) {
  const t = translations[options.language];
  const [game, setGame] = useState<Chess>(() => new Chess());
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<Square[]>([]);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [hintMove, setHintMove] = useState<{ from: Square; to: Square } | null>(null);
  const [gameOverMessage, setGameOverMessage] = useState<string | null>(null);
  const [moveCount, setMoveCount] = useState<number>(1);
  const [soundOn, setSoundOn] = useState<boolean>(options.soundEnabled);

  // Timers
  const initialTime = getTimeSeconds(options.timeControl);
  const [whiteTime, setWhiteTime] = useState<number>(initialTime);
  const [blackTime, setBlackTime] = useState<number>(initialTime);

  const isPlayerTurn = useCallback(() => {
    if (gameOverMessage) return false;
    if (mode === 'one_player') {
      return game.turn() === 'w';
    }
    if (mode === 'online') {
      return game.turn() === onlineColor;
    }
    return true;
  }, [game, mode, onlineColor, gameOverMessage]);

  const handleGameOver = useCallback((currentGame: Chess) => {
    if (gameOverMessage) return;

    if (currentGame.isCheckmate()) {
      const winnerColor = currentGame.turn() === 'w' ? 'Black' : 'White';
      const winnerName = winnerColor === 'White' 
        ? (mode === 'one_player' ? options.playerName : onlineColor === 'w' ? options.playerName : 'Oponente')
        : (mode === 'one_player' ? options.opponentName : onlineColor === 'b' ? options.playerName : 'Oponente');
      const isUserWin = mode === 'one_player' ? winnerColor === 'White' : winnerColor === (onlineColor === 'w' ? 'White' : 'Black');
      
      setGameOverMessage(`Parabéns ${winnerName} você jogou muito bem!`);
      soundManager.playCheckmate(soundOn, options.language);
      soundManager.playVictory(soundOn);
      confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } });

      if (mode === 'one_player') {
        onUpdateStats(isUserWin ? 'win' : 'loss');
      }
    } else if (currentGame.isDraw()) {
      setGameOverMessage('Game Drawn!');
      onUpdateStats('draw');
    }
  }, [mode, onlineColor, soundOn, onUpdateStats, gameOverMessage, options.playerName, options.opponentName, options.language]);

  // Chess Clock Countdown Timer Effect
  useEffect(() => {
    if (options.timeControl === 'unlimited' || gameOverMessage || game.isGameOver()) return;

    const timer = setInterval(() => {
      if (game.turn() === 'w') {
        setWhiteTime(prev => {
          if (prev <= 1) {
            setGameOverMessage('Tempo esgotado! Black venceu por tempo!');
            soundManager.playVictory(soundOn);
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
            if (mode === 'one_player') {
              onUpdateStats('loss');
            }
            return 0;
          }
          return prev - 1;
        });
      } else {
        setBlackTime(prev => {
          if (prev <= 1) {
            setGameOverMessage('Tempo esgotado! White venceu por tempo!');
            soundManager.playVictory(soundOn);
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
            if (mode === 'one_player') {
              onUpdateStats('win');
            }
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [game, options.timeControl, gameOverMessage, mode, soundOn, onUpdateStats]);

  // Handle AI Move
  useEffect(() => {
    if (mode === 'one_player' && game.turn() === 'b' && !game.isGameOver() && !gameOverMessage) {
      const timer = setTimeout(() => {
        const aiMove = getAIMove(game, options.level);
        if (aiMove) {
          try {
            const moveResult = game.move(aiMove);
            if (moveResult) {
              if (moveResult.captured) {
                soundManager.playCapture(soundOn);
              } else {
                soundManager.playMove(soundOn);
              }
              setLastMove({ from: moveResult.from, to: moveResult.to });
              const nextGame = new Chess(game.fen());
              setGame(nextGame);
              setMoveCount(prev => prev + 1);

              if (nextGame.isGameOver()) {
                handleGameOver(nextGame);
              }
            }
          } catch {
            // Invalid AI move fallback
          }
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [game, mode, options.level, soundOn, handleGameOver, gameOverMessage]);

  // Firestore real-time online game sync
  useEffect(() => {
    if (mode === 'online' && roomId) {
      const unsubscribe = subscribeFirestoreRoom(roomId, (room) => {
        if (room && room.fen !== game.fen()) {
          const newGame = new Chess(room.fen);
          setGame(newGame);
          soundManager.playMove(soundOn);
        }
      });
      return () => unsubscribe();
    }
  }, [mode, roomId, game, soundOn]);

  const handleSquareClick = (square: Square) => {
    if (gameOverMessage || !isPlayerTurn()) return;

    if (!selectedSquare) {
      const piece = game.get(square);
      if (piece && piece.color === game.turn()) {
        setSelectedSquare(square);
        const moves = game.moves({ square, verbose: true });
        setLegalMoves(moves.map(m => m.to));
      }
    } else {
      if (selectedSquare === square) {
        setSelectedSquare(null);
        setLegalMoves([]);
        return;
      }

      try {
        const moveResult = game.move({
          from: selectedSquare,
          to: square,
          promotion: 'q',
        });

        if (moveResult) {
          if (moveResult.captured) {
            soundManager.playCapture(soundOn);
          } else {
            soundManager.playMove(soundOn);
          }

          setLastMove({ from: moveResult.from, to: moveResult.to });
          setHintMove(null);
          setSelectedSquare(null);
          setLegalMoves([]);
          const updatedGame = new Chess(game.fen());
          setGame(updatedGame);
          setMoveCount(prev => prev + 1);

          if (mode === 'online' && roomId) {
            updateFirestoreRoomFen(roomId, updatedGame.fen(), updatedGame.turn());
          }

          if (updatedGame.isGameOver()) {
            handleGameOver(updatedGame);
          }
        } else {
          const piece = game.get(square);
          if (piece && piece.color === game.turn()) {
            setSelectedSquare(square);
            const moves = game.moves({ square, verbose: true });
            setLegalMoves(moves.map(m => m.to));
          } else {
            setSelectedSquare(null);
            setLegalMoves([]);
          }
        }
      } catch {
        setSelectedSquare(null);
        setLegalMoves([]);
      }
    }
  };

  const handleRestart = () => {
    const newGame = new Chess();
    setGame(newGame);
    setSelectedSquare(null);
    setLegalMoves([]);
    setLastMove(null);
    setHintMove(null);
    setGameOverMessage(null);
    setMoveCount(1);
    setWhiteTime(initialTime);
    setBlackTime(initialTime);
  };

  const handleHint = () => {
    const aiMove = getAIMove(game, 'I');
    if (aiMove) {
      setHintMove({ from: aiMove.from, to: aiMove.to });
    }
  };

  const handleUndo = () => {
    if (mode === 'one_player') {
      game.undo();
      game.undo();
    } else {
      game.undo();
    }
    setGame(new Chess(game.fen()));
    setSelectedSquare(null);
    setLegalMoves([]);
    setLastMove(null);
    setGameOverMessage(null);
  };

  const board = game.board();

  const prevCheckRef = useRef<boolean>(false);

  useEffect(() => {
    if (game.inCheck() && !game.isGameOver()) {
      if (!prevCheckRef.current) {
        soundManager.playCheck(soundOn, options.language);
      }
      prevCheckRef.current = true;
    } else {
      prevCheckRef.current = false;
    }
  }, [game, soundOn, options.language]);

  const getKingInCheckSquare = (): Square | null => {
    if (!game.inCheck()) return null;
    const turn = game.turn();
    const board = game.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece && piece.type === 'k' && piece.color === turn) {
          const file = String.fromCharCode(97 + c);
          const rank = 8 - r;
          return `${file}${rank}` as Square;
        }
      }
    }
    return null;
  };

  const kingInCheckSquare = getKingInCheckSquare();

  // Realistic board background images based on user attachments
  const realisticBg = options.pieceStyle === 'realistic_3d'
    ? options.boardAngle === 'perspective_3d'
      ? 'url(/assets/aistudio/file_000000008868920ea0a48b57380e031d_a5679a7c.png)'
      : 'url(/assets/aistudio/file_0000000062e0920eb632dbd4f35064ab_538aeb90.png)'
    : undefined;

  return (
    <div className="flex flex-col items-center justify-between min-h-screen w-full bg-[#3e2723] bg-[radial-gradient(circle,_#5d4037_0%,_#271c19_100%)] p-2 sm:p-4 select-none relative overflow-hidden">
      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#8d6e63_1px,transparent_1px)] [background-size:16px_16px]"></div>

      {/* Top Header Bar */}
      <div className="w-full max-w-md flex items-center justify-between mb-2 relative z-10">
        <button
          onClick={onBackToMenu}
          className="py-1.5 px-4 rounded-lg bg-gradient-to-r from-[#5d4037] to-[#3e2723] border border-[#d4af37]/60 text-[#ffecb3] font-serif font-bold text-sm shadow hover:bg-[#6d4c41] transition-all"
        >
          {t.back}
        </button>

        <span className="text-sm font-serif font-bold text-[#ffecb3] bg-[#1e100a]/80 px-3 py-1 rounded-lg border border-[#8d6e63]/40">
          {moveCount}. {game.turn() === 'w' ? t.whiteMove : t.blackMove}
        </span>

        <button
          onClick={handleRestart}
          className="py-1.5 px-4 rounded-lg bg-gradient-to-r from-[#d4af37] to-[#85581a] border border-[#ffd700] text-[#2b1810] font-serif font-bold text-sm shadow hover:opacity-90 transition-all"
        >
          {t.restart}
        </button>
      </div>

      {/* Opponent Info Bar with Chess Clock */}
      <div className="w-full max-w-md flex items-center justify-between px-3 py-2 bg-[#1e100a]/90 border border-[#8d6e63]/60 rounded-t-xl relative z-10">
        <div className="flex items-center gap-2">
          <ChessPiece type="k" color={onlineColor === 'b' ? 'w' : 'b'} style={options.pieceStyle} />
          <span className="text-sm font-serif font-bold text-[#ffecb3]">
            {mode === 'one_player' ? `${options.opponentName} (${options.level})` : mode === 'online' ? (onlineColor === 'b' ? 'Host (White)' : 'Opponent') : 'Player 2'}
          </span>
        </div>
        
        <div className="flex items-center gap-3">
          {options.timeControl !== 'unlimited' && (
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded font-mono font-bold text-sm border ${(game.turn() === (onlineColor === 'b' ? 'w' : 'b')) ? 'bg-[#3e2723] border-amber-400 text-amber-300 animate-pulse' : 'bg-[#1e100a] border-[#8d6e63]/40 text-[#a1887f]'}`}>
              <Clock className="w-3.5 h-3.5" />
              <span>{formatTime(onlineColor === 'b' ? whiteTime : blackTime)}</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <span className={`w-2.5 h-2.5 rounded-full ${(game.turn() === (onlineColor === 'b' ? 'w' : 'b')) ? 'bg-amber-400 animate-ping' : 'bg-[#5d4037]'}`}></span>
          </div>
        </div>
      </div>

      {/* Chess Board Container with 3D perspective angle when enabled */}
      <div 
        className={`w-full max-w-md aspect-square bg-[#2b1810] p-3 rounded-none shadow-[0_10px_30px_rgba(0,0,0,0.8)] border-4 border-[#5d4037] relative z-10 ${
          options.pieceStyle === 'realistic_3d' && options.boardAngle === 'perspective_3d' ? 'transform perspective-[1000px] rotate-x-6' : ''
        }`}
      >
        <div className="grid grid-cols-8 grid-rows-8 w-full h-full border-2 border-[#8d6e63]/60 shadow-[inset_0_2px_8px_rgba(0,0,0,0.9)]">
          {(onlineColor === 'b' ? [...board].reverse().map(row => [...row].reverse()) : board).map((row, rIdx) =>
            row.map((piece, cIdx) => {
              const actualRIdx = onlineColor === 'b' ? 7 - rIdx : rIdx;
              const actualCIdx = onlineColor === 'b' ? 7 - cIdx : cIdx;
              const file = String.fromCharCode(97 + actualCIdx);
              const rank = 8 - actualRIdx;
              const square = `${file}${rank}` as Square;
              const isKingInCheck = square === kingInCheckSquare;
              const isDark = (rIdx + cIdx) % 2 === 1;
              const isSelected = selectedSquare === square;
              const isLegal = legalMoves.includes(square);
              const isLast = lastMove && (lastMove.from === square || lastMove.to === square);
              const isHint = hintMove && (hintMove.from === square || hintMove.to === square);

              return (
                <div
                  key={square}
                  onClick={() => handleSquareClick(square)}
                  className={`relative flex items-center justify-center cursor-pointer transition-colors ${
                    isKingInCheck ? 'bg-red-600/90 ring-4 ring-red-500 animate-pulse z-20' : isDark ? 'bg-[#b58863]' : 'bg-[#f0d9b5]'
                  } ${isSelected ? 'ring-4 ring-amber-400 z-20' : ''} ${
                    isLast ? 'bg-amber-200/40' : ''
                  } ${isHint ? 'ring-4 ring-blue-400 animate-pulse z-20' : ''}`}
                >
                  {isLegal && (
                    <div className="absolute w-3.5 h-3.5 rounded-full bg-black/40 z-10 shadow"></div>
                  )}

                  {piece && (
                    <div className="transform transition-transform hover:scale-110">
                      <ChessPiece type={piece.type} color={piece.color} style={options.pieceStyle} />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Player Info Bar with Chess Clock */}
      <div className="w-full max-w-md flex items-center justify-between px-3 py-2 bg-[#1e100a]/90 border border-[#8d6e63]/60 rounded-b-xl relative z-10">
        <div className="flex items-center gap-2">
          <ChessPiece type="k" color={onlineColor === 'b' ? 'b' : 'w'} style={options.pieceStyle} />
          <span className="text-sm font-serif font-bold text-[#ffecb3]">{options.playerName}</span>
        </div>

        <div className="flex items-center gap-3">
          {options.timeControl !== 'unlimited' && (
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded font-mono font-bold text-sm border ${game.turn() === 'w' ? 'bg-[#3e2723] border-amber-400 text-amber-300 animate-pulse' : 'bg-[#1e100a] border-[#8d6e63]/40 text-[#a1887f]'}`}>
              <Clock className="w-3.5 h-3.5" />
              <span>{formatTime(whiteTime)}</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <span className={`w-2.5 h-2.5 rounded-full ${game.turn() === 'w' ? 'bg-amber-400 animate-ping' : 'bg-[#5d4037]'}`}></span>
          </div>
        </div>
      </div>

      {/* Bottom Toolbar */}
      <div className="w-full max-w-md flex items-center justify-around py-3 bg-[#1e100a] border-2 border-[#8d6e63]/60 rounded-xl mt-2 relative z-10 shadow-lg">
        <button
          onClick={handleUndo}
          title="Undo Move"
          className="p-2 rounded-lg bg-[#3e2723] hover:bg-[#5d4037] border border-[#d4af37]/40 text-[#ffecb3] transition-all active:scale-95"
        >
          <Undo2 className="w-5 h-5 text-[#ffd700]" />
        </button>

        <button
          onClick={handleHint}
          title="Get Hint"
          className="p-2 rounded-lg bg-[#3e2723] hover:bg-[#5d4037] border border-[#d4af37]/40 text-[#ffecb3] transition-all active:scale-95"
        >
          <Lightbulb className="w-5 h-5 text-amber-400" />
        </button>

        <button
          onClick={() => setSoundOn(!soundOn)}
          title="Toggle Sound"
          className="p-2 rounded-lg bg-[#3e2723] hover:bg-[#5d4037] border border-[#d4af37]/40 text-[#ffecb3] transition-all active:scale-95"
        >
          {soundOn ? <Volume2 className="w-5 h-5 text-[#ffd700]" /> : <VolumeX className="w-5 h-5 text-[#795548]" />}
        </button>

        <div className="p-2 rounded-lg bg-[#3e2723] border border-[#d4af37]/40 text-[#ffd700]">
          <Award className="w-5 h-5" />
        </div>
      </div>

      {/* WhatsApp Chat Integration for online rooms */}
      <WhatsAppChat
        roomId={roomId}
        playerName={options.playerName}
        opponentName={mode === 'one_player' ? options.opponentName : 'Oponente'}
        isHost={onlineColor === 'w'}
      />

      {/* Game Over Modal overlay */}
      {gameOverMessage && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#2b1810] border-4 border-[#d4af37] rounded-2xl p-6 max-w-sm w-full flex flex-col items-center text-center shadow-2xl animate-fade-in">
            <span className="text-4xl mb-2 animate-bounce">🎉</span>
            <h3 className="text-2xl font-black text-[#ffecb3] font-serif mb-2">{t.gameOver}</h3>
            <p className="text-base text-amber-300 font-serif mb-6">{gameOverMessage}</p>
            <div className="flex gap-4 w-full">
              <button
                onClick={handleRestart}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#85581a] text-[#2b1810] font-serif font-black shadow"
              >
                {t.playAgain}
              </button>
              <button
                onClick={onBackToMenu}
                className="flex-1 py-3 rounded-xl bg-[#5d4037] border border-[#d4af37]/40 text-[#ffecb3] font-serif font-bold"
              >
                {t.menu}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
