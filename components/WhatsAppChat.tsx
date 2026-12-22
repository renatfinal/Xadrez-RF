import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, X, CheckCheck, Phone, Video, Shield } from 'lucide-react';
import { onlineSync } from '@/lib/online-sync';

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
}

interface WhatsAppChatProps {
  roomId?: string;
  playerName: string;
  opponentName: string;
  isHost: boolean;
}

export function WhatsAppChat({ roomId, playerName, opponentName, isHost }: WhatsAppChatProps) {
  const storageKey = `chess_chat_${roomId || 'local'}`;

  const [isOpen, setIsOpen] = useState(false);
  const [chatStatus, setChatStatus] = useState<'idle' | 'invited_sent' | 'pending_accept' | 'active'>(() => {
    if (typeof window !== 'undefined' && roomId) {
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const data = JSON.parse(stored);
          if (data.status) return data.status;
        }
      } catch {
        // ignore
      }
    }
    return 'idle';
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (typeof window !== 'undefined' && roomId) {
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const data = JSON.parse(stored);
          if (data.messages) return data.messages;
        }
      } catch {
        // ignore
      }
    }
    return [];
  });

  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync messages via BroadcastChannel & polling
  useEffect(() => {
    if (!roomId) return;

    const unsubscribe = onlineSync.subscribe(`chat_${roomId}`, (payload: unknown) => {
      const data = payload as { status?: typeof chatStatus; messages?: ChatMessage[] };
      if (data.status) setChatStatus(data.status);
      if (data.messages) setMessages(data.messages);
    });

    const interval = setInterval(() => {
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const data = JSON.parse(stored);
          if (data.messages && data.messages.length !== messages.length) {
            setMessages(data.messages);
          }
          if (data.status && data.status !== chatStatus) {
            setChatStatus(data.status);
          }
        }
      } catch {
        // ignore
      }
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [roomId, storageKey, messages.length, chatStatus]);

  const updateChatState = (newStatus: typeof chatStatus, newMsgs?: ChatMessage[]) => {
    const updatedMsgs = newMsgs || messages;
    setChatStatus(newStatus);
    if (newMsgs) setMessages(newMsgs);

    try {
      const payload = { status: newStatus, messages: updatedMsgs };
      localStorage.setItem(storageKey, JSON.stringify(payload));
      onlineSync.publish(`chat_${roomId}`, payload);
    } catch {
      // ignore
    }
  };

  const sendInvite = () => {
    updateChatState('invited_sent', [{
      id: Date.now().toString(),
      sender: 'System',
      text: `${playerName} convidou você para conversar no chat.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }]);
  };

  const acceptInvite = () => {
    const updated = [
      ...messages,
      {
        id: Date.now().toString(),
        sender: 'System',
        text: 'Chat aceito! Vocês já podem conversar.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
    ];
    updateChatState('active', updated);
    setIsOpen(true);
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg: ChatMessage = {
      id: Date.now().toString() + Math.random(),
      sender: playerName,
      text: inputText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updated = [...messages, newMsg];
    setInputText('');
    updateChatState('active', updated);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  return (
    <>
      {/* Floating WhatsApp Chat Button */}
      {roomId && (
        <div className="fixed bottom-4 right-4 z-50">
          {chatStatus === 'idle' && (
            <button
              onClick={sendInvite}
              className="bg-[#25d366] hover:bg-[#20ba5a] text-white p-3.5 rounded-full shadow-2xl flex items-center gap-2 border-2 border-white/20 transition-all transform hover:scale-105 active:scale-95 animate-bounce-short"
              title="Convidar para Chat (WhatsApp style)"
            >
              <MessageCircle className="w-6 h-6" />
              <span className="text-xs font-bold hidden sm:inline">Convidar para Chat</span>
            </button>
          )}

          {chatStatus === 'invited_sent' && isHost && (
            <div className="bg-[#1f2c34] text-[#e9edef] px-4 py-3 rounded-2xl shadow-2xl border border-[#2a3942] text-xs flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping"></span>
              <span>Aguardando {opponentName} aceitar o convite...</span>
            </div>
          )}

          {chatStatus === 'invited_sent' && !isHost && (
            <div className="bg-[#1f2c34] text-[#e9edef] p-4 rounded-2xl shadow-2xl border border-[#2a3942] flex flex-col gap-3 w-72 animate-bounce-short">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-[#25d366]" />
                <span className="text-xs font-bold">{opponentName} convidou você para o Chat!</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={acceptInvite}
                  className="flex-1 py-1.5 rounded bg-[#25d366] hover:bg-[#20ba5a] text-white font-bold text-xs shadow"
                >
                  Aceitar
                </button>
                <button
                  onClick={() => updateChatState('idle')}
                  className="py-1.5 px-3 rounded bg-[#374248] text-gray-300 text-xs"
                >
                  Recusar
                </button>
              </div>
            </div>
          )}

          {chatStatus === 'active' && !isOpen && (
            <button
              onClick={() => setIsOpen(true)}
              className="bg-[#25d366] hover:bg-[#20ba5a] text-white p-3.5 rounded-full shadow-2xl flex items-center gap-2 border-2 border-white/20 relative transition-all transform hover:scale-105"
            >
              <MessageCircle className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center font-bold">!</span>
            </button>
          )}
        </div>
      )}

      {/* WhatsApp Chat Window Drawer */}
      {isOpen && (
        <div className="fixed bottom-0 right-0 sm:bottom-4 sm:right-4 z-50 w-full sm:w-80 h-[480px] bg-[#111b21] rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#222d34] flex flex-col overflow-hidden">
          
          {/* WhatsApp Header */}
          <div className="bg-[#202c33] px-4 py-3 flex items-center justify-between border-b border-[#222d34]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#00a884]/20 flex items-center justify-center text-[#00a884] font-bold text-lg">
                {opponentName.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-[#e9edef]">{opponentName}</span>
                <span className="text-[10px] text-[#8696a0]">online • Mensagens protegidas</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-[#aebac1]">
              <Video className="w-5 h-5 cursor-pointer hover:text-white" />
              <Phone className="w-5 h-5 cursor-pointer hover:text-white" />
              <X className="w-5 h-5 cursor-pointer hover:text-white" onClick={() => setIsOpen(false)} />
            </div>
          </div>

          {/* Chat Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-2.5 bg-[#0b141a] bg-[radial-gradient(#1f2c34_1px,transparent_1px)] [background-size:20px_20px]">
            <div className="self-center bg-[#182229] text-[#8696a0] text-[10px] px-3 py-1 rounded-lg my-2 flex items-center gap-1 shadow">
              <Shield className="w-3 h-3 text-[#00a884]" />
              <span>Mensagens sincronizadas em tempo real</span>
            </div>

            {messages.map(msg => {
              const isSystem = msg.sender === 'System';
              const isMe = msg.sender === playerName;

              if (isSystem) {
                return (
                  <div key={msg.id} className="self-center bg-[#182229] text-[#ffd279] text-xs px-3 py-1.5 rounded-lg my-1 max-w-[85%] text-center shadow">
                    {msg.text}
                  </div>
                );
              }

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-[80%] rounded-xl px-3 py-2 text-sm shadow ${
                    isMe
                      ? 'self-end bg-[#005c4b] text-[#e9edef] rounded-tr-none'
                      : 'self-start bg-[#202c33] text-[#e9edef] rounded-tl-none'
                  }`}
                >
                  <span className="text-[10px] font-bold text-[#00a884] mb-0.5">{msg.sender}</span>
                  <span className="break-words">{msg.text}</span>
                  <div className="flex items-center justify-end gap-1 mt-1">
                    <span className="text-[9px] text-[#8696a0]">{msg.timestamp}</span>
                    {isMe && <CheckCheck className="w-3 h-3 text-[#53bdeb]" />}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* WhatsApp Footer Input Bar */}
          <form onSubmit={sendMessage} className="bg-[#202c33] px-3 py-2.5 flex items-center gap-2 border-t border-[#222d34]">
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Digite uma mensagem..."
              className="flex-1 bg-[#2a3942] text-[#e9edef] placeholder-[#8696a0] px-4 py-2 rounded-lg text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="bg-[#00a884] hover:bg-[#008f72] text-white p-2.5 rounded-full flex items-center justify-center transition-all shadow"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}
    </>
  );
}
