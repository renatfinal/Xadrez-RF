import React, { useState, useEffect } from 'react';
import { ConnectedPlayer, OnlineRoom } from '@/types/chess';
import { Globe, MessageCircle, Users, Copy, Check, ArrowLeft, Play } from 'lucide-react';

interface OnlineModalProps {
  playerName: string;
  onBack: () => void;
  onJoinOnlineGame: (roomId: string, color: 'w' | 'b') => void;
}

export function OnlineModal({ playerName, onBack, onJoinOnlineGame }: OnlineModalProps) {
  const [copied, setCopied] = useState(false);
  const [activeRooms, setActiveRooms] = useState<OnlineRoom[]>([]);
  const [myRoomId, setMyRoomId] = useState<string | null>(null);

  // Simulated connected players + real localStorage rooms
  const [connectedPlayers] = useState<ConnectedPlayer[]>([
    { id: '1', name: 'Grandmaster_Alex', status: 'available', rating: 1850, avatar: '👑' },
    { id: '2', name: 'ChessKnight99', status: 'available', rating: 1620, avatar: '🛡️' },
    { id: '3', name: 'Victoria_Queen', status: 'in_game', rating: 1740, avatar: '⚔️' },
    { id: '4', name: 'Bobby_F', status: 'available', rating: 1910, avatar: '🏆' },
  ]);

  useEffect(() => {
    // Load rooms from localStorage
    const loadRooms = () => {
      try {
        const stored = localStorage.getItem('chess_live_rooms');
        if (stored) {
          const rooms: OnlineRoom[] = JSON.parse(stored);
          setActiveRooms(rooms.filter(r => r.status === 'waiting' || r.status === 'playing'));
        }
      } catch {
        // ignore
      }
    };
    loadRooms();
    const interval = setInterval(loadRooms, 2000);
    return () => clearInterval(interval);
  }, []);

  const createRoom = () => {
    const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newRoom: OnlineRoom = {
      id: roomId,
      hostName: playerName,
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      turn: 'w',
      status: 'waiting',
      lastUpdated: Date.now(),
    };

    try {
      const stored = localStorage.getItem('chess_live_rooms');
      const rooms: OnlineRoom[] = stored ? JSON.parse(stored) : [];
      const updated = [newRoom, ...rooms.filter(r => r.id !== roomId)];
      localStorage.setItem('chess_live_rooms', JSON.stringify(updated));
      setMyRoomId(roomId);
      setActiveRooms(updated);
    } catch {
      // ignore
    }
  };

  const getInviteLink = (roomId: string) => {
    const baseUrl = window.location.origin + window.location.pathname;
    return `${baseUrl}?room=${roomId}`;
  };

  const shareOnWhatsApp = (roomId: string) => {
    const link = getInviteLink(roomId);
    const text = encodeURIComponent(`🎮 Venha jogar Xadrez comigo no Chess Live 3D! Clique no link para entrar na minha partida: ${link}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const copyLink = (roomId: string) => {
    const link = getInviteLink(roomId);
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
            PLAY ONLINE
          </h2>
          <div className="w-10"></div>
        </div>

        {/* Room Creation / Status */}
        {!myRoomId ? (
          <div className="flex flex-col gap-4 mb-6">
            <button
              onClick={createRoom}
              className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#85581a] hover:from-[#e6c65c] hover:to-[#96631e] border-2 border-[#ffd700] text-[#2b1810] font-serif font-black tracking-wider shadow-[0_4px_12px_rgba(212,175,55,0.5)] flex items-center justify-center gap-3 transition-all active:scale-95"
            >
              <Globe className="w-6 h-6" />
              <span>CRIAR SALA ONLINE</span>
            </button>
          </div>
        ) : (
          <div className="bg-[#1e100a] border-2 border-[#d4af37]/60 rounded-xl p-4 mb-6 flex flex-col gap-3 shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
            <div className="flex items-center justify-between">
              <span className="text-sm font-serif text-[#ffecb3]">Sala Criada: <strong className="text-[#ffd700]">{myRoomId}</strong></span>
              <span className="animate-pulse text-xs bg-amber-900/60 text-amber-300 px-2 py-0.5 rounded border border-amber-500/40">Aguardando Oponente...</span>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => shareOnWhatsApp(myRoomId)}
                className="flex-1 py-2.5 px-3 rounded-lg bg-[#25d366] hover:bg-[#20ba5a] text-white font-bold text-sm flex items-center justify-center gap-2 shadow transition-all active:scale-95"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enviar WhatsApp</span>
              </button>

              <button
                onClick={() => copyLink(myRoomId)}
                className="py-2.5 px-3 rounded-lg bg-[#5d4037] hover:bg-[#6d4c41] border border-[#d4af37]/40 text-[#ffecb3] font-bold text-sm flex items-center justify-center gap-1.5 transition-all"
              >
                {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copiado!' : 'Copiar'}</span>
              </button>
            </div>

            <button
              onClick={() => onJoinOnlineGame(myRoomId, 'w')}
              className="mt-2 w-full py-2.5 rounded-lg bg-gradient-to-r from-[#d4af37] to-[#85581a] text-[#2b1810] font-serif font-black flex items-center justify-center gap-2 shadow"
            >
              <Play className="w-4 h-4" />
              <span>Entrar na Partida (Brancas)</span>
            </button>
          </div>
        )}

        {/* Active Online Rooms */}
        <div className="flex flex-col gap-2 mb-6">
          <h3 className="text-sm font-bold tracking-wider text-[#ffecb3] font-serif flex items-center gap-2">
            <Users className="w-4 h-4 text-[#d4af37]" />
            <span>Salas Disponíveis na Rede</span>
          </h3>
          
          <div className="max-h-40 overflow-y-auto flex flex-col gap-2 pr-1">
            {activeRooms.length === 0 ? (
              <p className="text-xs text-[#a1887f] text-center py-4 bg-[#1e100a] rounded-lg border border-[#8d6e63]/30">
                Nenhuma sala ativa no momento. Crie uma sala ou convide um amigo pelo WhatsApp!
              </p>
            ) : (
              activeRooms.map(room => (
                <div key={room.id} className="bg-[#1e100a] border border-[#8d6e63]/60 rounded-lg p-3 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-[#ffecb3]">Sala de {room.hostName}</span>
                    <span className="text-xs text-[#a1887f]">ID: {room.id} • Status: {room.status}</span>
                  </div>
                  <button
                    onClick={() => onJoinOnlineGame(room.id, 'b')}
                    className="py-1.5 px-3 rounded bg-gradient-to-r from-[#d4af37] to-[#85581a] text-[#2b1810] font-serif font-bold text-xs shadow hover:opacity-90 active:scale-95 transition-all"
                  >
                    Entrar (Pretas)
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Connected Players List */}
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-bold tracking-wider text-[#ffecb3] font-serif flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#d4af37]" />
            <span>Jogadores Conectados Online</span>
          </h3>
          
          <div className="max-h-40 overflow-y-auto flex flex-col gap-2 pr-1">
            {connectedPlayers.map(player => (
              <div key={player.id} className="bg-[#1e100a] border border-[#8d6e63]/60 rounded-lg p-2.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{player.avatar}</span>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-[#ffecb3]">{player.name}</span>
                    <span className="text-xs text-[#a1887f]">Rating: {player.rating}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${player.status === 'available' ? 'bg-green-500 shadow-[0_0_6px_#22c55e]' : 'bg-amber-500'}`}></span>
                  <span className="text-xs text-[#bcaaa4] capitalize">{player.status === 'available' ? 'Livre' : 'Jogando'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
