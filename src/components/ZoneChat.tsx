'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, X, Hash, AtSign, ChevronDown, ChevronUp } from 'lucide-react';

interface ChatMessage {
  id: string;
  author: string;
  role: 'coordinator' | 'worker' | 'system';
  text: string;
  time: number;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: '1', author: 'SYSTÉM', role: 'system',
    text: 'Kanál zóny byl otevřen. Všichni operativci přiřazení k této zóně vidí tuto komunikaci.',
    time: Date.now() - 7200000,
  },
  {
    id: '2', author: 'Koordinátor Pavel', role: 'coordinator',
    text: 'Dnes začínáme ve 14:00 s betonáží. Prosím zkontrolujte zásoby cementu.',
    time: Date.now() - 3600000,
  },
  {
    id: '3', author: 'Novák (ElektroNovák)', role: 'worker',
    text: 'Zásoby v pořádku. Čekáme na přívod vody z vedlejší zóny.',
    time: Date.now() - 3000000,
  },
  {
    id: '4', author: 'Koordinátor Pavel', role: 'coordinator',
    text: 'Voda bude přivedena do 13:30. Kabel pro rozvaděč B je na místě?',
    time: Date.now() - 1200000,
  },
  {
    id: '5', author: 'Novák (ElektroNovák)', role: 'worker',
    text: '✅ Kabel rozvaděč B hotovo. Čekáme na revizního technika.',
    time: Date.now() - 600000,
  },
];

function formatChatTime(ts: number) {
  const d = new Date(ts);
  const diffMins = Math.floor((Date.now() - ts) / 60000);
  if (diffMins < 1) return 'právě';
  if (diffMins < 60) return `${diffMins}m`;
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}

interface ZoneChatProps {
  zoneName?: string;
  onClose?: () => void;
  compact?: boolean;
}

export function ZoneChat({ zoneName = 'Zóna', onClose, compact = false }: ZoneChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [collapsed, setCollapsed] = useState(compact);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    const text = input.trim();
    if (!text) return;
    setInput('');
    const newMsg: ChatMessage = {
      id: `m-${Date.now()}`, author: 'Vy (Koordinátor)',
      role: 'coordinator', text, time: Date.now(),
    };
    setMessages(prev => [...prev, newMsg]);

    // Simulate worker reply after 2-4s
    setTimeout(() => {
      const replies = [
        'Rozuměl/a, postará se.',
        'OK, hned se kouknu.',
        '⚠️ Máme menší problém — zavolám ihned.',
        '✅ Hotovo, můžete zkontrolovat.',
        'Potřebujeme další materiál — kolik je na skladě?',
      ];
      setMessages(prev => [
        ...prev,
        {
          id: `r-${Date.now()}`, author: 'Novák (ElektroNovák)',
          role: 'worker', text: replies[Math.floor(Math.random() * replies.length)],
          time: Date.now(),
        },
      ]);
    }, 2000 + Math.random() * 2000);
  };

  const ROLE_STYLES = {
    coordinator: 'ml-auto bg-accent/15 border-accent/30 text-white rounded-br-sm',
    worker: 'mr-auto bg-secondary/60 border-border/30 text-foreground rounded-bl-sm',
    system: 'mx-auto bg-transparent border-transparent text-muted-foreground/40 text-center',
  };

  return (
    <div className={`flex flex-col bg-card/50 border border-border/40 rounded-2xl overflow-hidden ${compact ? '' : 'h-full'}`}>
      {/* Header */}
      <button
        onClick={() => compact && setCollapsed(c => !c)}
        className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-border/30 bg-background/30 shrink-0 hover:bg-background/50 transition-colors"
      >
        <div className="w-6 h-6 rounded-lg bg-green-500/20 border border-green-500/30 flex items-center justify-center">
          <Hash className="w-3 h-3 text-green-400" />
        </div>
        <div className="flex-1 text-left">
          <p className="text-[10px] font-bold text-white uppercase tracking-wider">{zoneName} — Chat</p>
          <p className="text-[8px] text-muted-foreground/40 font-mono">{messages.filter(m => m.role !== 'system').length} zpráv</p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[9px] text-green-400/60 font-mono">Live</span>
          {compact && (collapsed ? <ChevronDown className="w-3.5 h-3.5 text-muted-foreground/50" /> : <ChevronUp className="w-3.5 h-3.5 text-muted-foreground/50" />)}
        </div>
        {onClose && (
          <button onClick={onClose} className="w-5 h-5 rounded-lg bg-secondary/60 flex items-center justify-center ml-1">
            <X className="w-2.5 h-2.5 text-muted-foreground" />
          </button>
        )}
      </button>

      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="flex flex-col overflow-hidden flex-1"
          >
            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5" style={{ maxHeight: compact ? '260px' : undefined }}>
              {messages.map((msg) => (
                <div key={msg.id} className={`flex flex-col gap-0.5 ${msg.role === 'coordinator' ? 'items-end' : msg.role === 'system' ? 'items-center' : 'items-start'}`}>
                  {msg.role !== 'system' && (
                    <span className="text-[8px] font-mono text-muted-foreground/30 px-1 flex items-center gap-1">
                      {msg.role === 'coordinator' && <AtSign className="w-2 h-2" />}
                      {msg.author} · {formatChatTime(msg.time)}
                    </span>
                  )}
                  <div className={`max-w-[85%] px-3 py-2 rounded-2xl border text-[11px] leading-relaxed ${ROLE_STYLES[msg.role]}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            {/* Input */}
            <div className="px-3 pb-3 shrink-0">
              <div className="flex items-center gap-2 bg-background/50 border border-border/40 rounded-xl px-3 py-2 focus-within:border-accent/30 transition-colors">
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                  placeholder={`Zpráva do ${zoneName}...`}
                  className="flex-1 bg-transparent text-[11px] text-foreground placeholder:text-muted-foreground/30 outline-none"
                />
                <button
                  onClick={sendMessage}
                  disabled={!input.trim()}
                  className="w-6 h-6 rounded-lg bg-accent/20 flex items-center justify-center hover:bg-accent/30 disabled:opacity-30 transition-all"
                >
                  <Send className="w-3 h-3 text-accent" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
