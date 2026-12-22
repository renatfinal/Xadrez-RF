import React, { useState, useEffect, useCallback } from 'react';
import { OnlineRoom } from '@/types/chess';
import { onlineSync } from '@/lib/online-sync';
import { Globe, MessageCircle, Users, Copy, Check, ArrowLeft, Play, Swords } from 'lucide-react';

interface OnlineModalProps {
  playerName: string;
  onBack: () => void;
  onJoinOnlineGame: (roomId: string, color: 'w' | 'b') => void;
}

interface ActiveUser {
  id: string;
  name: string;
  status: 'available' | 'in_game';
  lastSeen: number;
}

interface GameChallenge {
  id: string;
  fromId: string;
  fromName: string;
  toId: string;
  roomId: string;
  status: 'pending' | 'accepted' | 'declined';
}

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

export function OnlineModal({ playerName, onBack, onJoinOnlineGame }: OnlineModalProps) {
  const [copied, setCopied] = useState(false);
  const [activeRooms, setActiveRooms] = useState<OnlineRoom[]>([]);
  const [myRoomId, setMyRoomId] = useState<string | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<ActiveUser[]>([]);
  const [incomingChallenge, setIncomingChallenge] = useState<GameChallenge | null>(null);
  const [sentChallengeTo, setSentChallengeTo] = useState<string | null>(null);

  const myId = React.useMemo(() => {
    let id = localStorage.getItem('chess_live_my_id');
    if (!id) {
      id = 'user_' + generateId();
      localStorage.setItem('chess_live_my_id', id);
    }
    return id;
  }, []);

  const checkChallenges = useCallback((challenges: GameChallenge[]) => {
    const myChallenge = challenges.find(c => c.toId === myId && c.status === 'pending');
    if (myChallenge) {
      setIncomingChallenge(myChallenge);
    }

    if (sentChallengeTo) {
      const mySent = challenges.find(c => c.fromId === myId && c.roomId === sentChallengeTo);
      if (mySent && mySent.status === 'accepted') {
        setSentChallengeTo(null);
        onJoinOnlineGame(mySent.roomId, 'w'); // Host plays white
      }
    }
  }, [myId, sentChallengeTo, onJoinOnlineGame]);

  // Presence heartbeat & rooms polling with onlineSync
  useEffect(() => {
    const updatePresence = () => {
      try {
        const now = Date.now();
        const storedUsers = localStorage.getItem('chess_live_active_users');
        let users: ActiveUser[] = storedUsers ? JSON.parse(storedUsers) : [];

        users = users.filter(u => u.id !== myId && now - u.lastSeen < 12000);

        users.push({
          id: myId,
          name: playerName || 'Player',
          status: 'available',
          lastSeen: now,
        });

        localStorage.setItem('chess_live_active_users', JSON.stringify(users));
        setOnlineUsers(users.filter(u => u.id !== myId));

        const storedRooms = localStorage.getItem('chess_live_rooms');
        if (storedRooms) {
          const rooms: OnlineRoom[] = JSON.parse(storedRooms);
          setActiveRooms(rooms.filter(r => r.status === 'waiting' || r.status === 'playing'));
        }

        const storedChallenges = localStorage.getItem('chess_live_challenges');
        if (storedChallenges) {
          checkChallenges(JSON.parse(storedChallenges));
        }
      } catch {
        // ignore
      }
    };

    updatePresence();
    const interval = setInterval(updatePresence, 1000);

    const unsubscribe = onlineSync.subscribe('challenges_update', (payload: unknown) => {
      if (Array.isArray(payload)) {
        checkChallenges(payload as GameChallenge[]);
      }
    });

    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, [myId, playerName, checkChallenges]);

  const createRoom = () => {
    const roomId = generateId().toUpperCase();
    const newRoom: OnlineRoom = {
      id: roomId,
      hostName: playerName,
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      turn: 'w',
      status: 'waiting',
      lastUpdated: 1,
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

  const challengeUser = (targetUser: ActiveUser) => {
    const roomId = 'room_' + generateId().toUpperCase();
    
    const newRoom: OnlineRoom = {
      id: roomId,
      hostName: playerName,
      guestName: targetUser.name,
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      turn: 'w',
      status: 'waiting',
      lastUpdated: 1,
    };

    try {
      const storedRooms = localStorage.getItem('chess_live_rooms');
      const rooms: OnlineRoom[] = storedRooms ? JSON.parse(storedRooms) : [];
      localStorage.setItem('chess_live_rooms', JSON.stringify([newRoom, ...rooms]));

      const challenge: GameChallenge = {
        id: 'chal_' + generateId(),
        fromId: myId,
        fromName: playerName,
        toId: targetUser.id,
        roomId: roomId,
        status: 'pending',
      };

      const storedChallenges = localStorage.getItem('chess_live_challenges');
      const challenges: GameChallenge[] = storedChallenges ? JSON.parse(storedChallenges) : [];
      const updatedChallenges = [challenge, ...challenges];
      localStorage.setItem('chess_live_challenges', JSON.stringify(updatedChallenges));
      onlineSync.publish('challenges_update', updatedChallenges);

      setSentChallengeTo(roomId);
    } catch {
      // ignore
    }
  };

  const acceptChallenge = (challenge: GameChallenge) => {
    try {
      const storedChallenges = localStorage.getItem('chess_live_challenges');
      if (storedChallenges) {
        const challenges: GameChallenge[] = JSON.parse(storedChallenges);
        const updated = challenges.map(c => c.id === challenge.id ? { ...c, status: 'accepted' as const } : c);
        localStorage.setItem('chess_live_challenges', JSON.stringify(updated));
        onlineSync.publish('challenges_update', updated);
      }
      setIncomingChallenge(null);
      onJoinOnlineGame(challenge.roomId, 'b'); // Guest plays black
    } catch {
      // ignore
    }
  };

  const declineChallenge = (challenge: GameChallenge) => {
    try {
      const storedChallenges = localStorage.getItem('chess_live_challenges');
      if (storedChallenges) {
        const challenges: GameChallenge[] = JSON.parse(storedChallenges);
        const updated = challenges.map(c => c.id === challenge.id ? { ...c, status: 'declined' as const } : c);
        localStorage.setItem('chess_live_challenges', JSON.stringify(updated));
        onlineSync.publish('challenges_update', updated);
      }
      setIncomingChallenge(null);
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

        {/* Incoming Challenge Popup Modal */}
        {incomingChallenge && (
          <div className="bg-[#1e100a] border-2 border-amber-400 rounded-xl p-4 mb-6 shadow-xl animate-bounce-short flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Swords className="w-6 h-6 text-amber-400 animate-pulse" />
              <div className="flex flex-col">
                <span className="text-sm font-bold text-[#ffecb3]">Convite de Partida!</span>
                <span className="text-xs text-[#a1887f]"><strong>{incomingChallenge.fromName}</strong> quer jogar com você.</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => acceptChallenge(incomingChallenge)}
                className="flex-1 py-2 rounded-lg bg-gradient-to-r from-[#d4af37] to-[#85581a] text-[#2b1810] font-serif font-black text-xs shadow"
              >
                Aceitar Partida
              </button>
              <button
                onClick={() => declineChallenge(incomingChallenge)}
                className="py-2 px-4 rounded-lg bg-[#5d4037] text-[#ffecb3] font-serif text-xs"
              >
                Recusar
              </button>
            </div>
          </div>
        )}

        {/* Sent Challenge Waiting state */}
        {sentChallengeTo && (
          <div className="bg-[#1e100a] border-2 border-[#d4af37]/60 rounded-xl p-4 mb-6 flex items-center justify-between">
            <span className="text-xs text-[#ffecb3] animate-pulse">Aguardando o oponente aceitar o convite...</span>
            <button
              onClick={() => setSentChallengeTo(null)}
              className="text-xs text-red-400 underline"
            >
              Cancelar
            </button>
          </div>
        )}

        {/* Room Creation */}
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
              <span className="text-sm font-serif text-[#ffecb3]">Sala: <strong className="text-[#ffd700]">{myRoomId}</strong></span>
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

        {/* Real Online Active Users List */}
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-bold tracking-wider text-[#ffecb3] font-serif flex items-center gap-2">
            <Users className="w-4 h-4 text-[#d4af37]" />
            <span>Jogadores Online Conectados (Clique para Convidar)</span>
          </h3>
          
          <div className="max-h-56 overflow-y-auto flex flex-col gap-2 pr-1">
            {onlineUsers.length === 0 ? (
              <p className="text-xs text-[#a1887f] text-center py-6 bg-[#1e100a] rounded-lg border border-[#8d6e63]/30">
                Nenhum outro jogador online no momento. Abra outra aba do navegador ou compartilhe o link pelo WhatsApp!
              </p>
            ) : (
              onlineUsers.map(user => (
                <div key={user.id} className="bg-[#1e100a] border border-[#8d6e63]/60 rounded-lg p-3 flex items-center justify-between hover:border-[#d4af37] transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">👤</span>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-[#ffecb3]">{user.name}</span>
                      <span className="text-[10px] text-green-400 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        Online agora
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => challengeUser(user)}
                    className="py-1.5 px-3 rounded bg-gradient-to-r from-[#d4af37] to-[#85581a] text-[#2b1810] font-serif font-bold text-xs shadow hover:opacity-90 active:scale-95 transition-all flex items-center gap-1"
                  >
                    <Swords className="w-3.5 h-3.5" />
                    <span>Convidar para Jogar</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
