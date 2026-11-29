'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Bot, User, Minimize2, Maximize2, Sparkles, HelpCircle } from 'lucide-react';

// ── KNOWLEDGE BASE ─────────────────────────────────────────────────────────
interface KB { keywords: string[]; answer: string; }

const KNOWLEDGE_BASE: KB[] = [
  { keywords: ['zoně', 'zóna', 'zonu', 'sektor', 'přidat zónu', 'nová zóna'],
    answer: 'Zóny přidáte přes kliknutí na **"+ Přidat zónu"** v coordinator dashboardu nebo v detailu projektu. Každá zóna má název, firmu a status (Připraveno/Čeká/Blokováno).' },
  { keywords: ['kolize', 'konflikt', 'conflict', 'collision'],
    answer: 'Centrix automaticky detekuje **kolize prací** (neslučitelné specializace ve stejné zóně). Červená = kritická kolize, oranžová = varování. Kolize vidíte na mapě a v alertech.' },
  { keywords: ['qr', 'kód', 'sken', 'scan', 'dělník', 'worker'],
    answer: 'QR kódy pro dělníky vygenerujete v **Admin → QR Code Station**. Každý kód odpovídá jedné zóně. Dělník naskenuje a vidí své úkoly na mobilu.' },
  { keywords: ['projekt', 'nový projekt', 'zakázka', 'vytvořit'],
    answer: 'Nový projekt vytvoříte přes **"+ Nová Zakázka"** v owner dashboardu. Průvodce vás provede 3 kroky: základní info → kreslení mapy zón → přiřazení subdodavatelů.' },
  { keywords: ['admin', 'správce', 'heslo', 'pin', 'přístup'],
    answer: 'Přístupové PINy pro koordinátory generujete v **Admin → Access & Firmy**. Každá firma dostane unikátní PIN. Systémový admin má přístup ke všem modulům.' },
  { keywords: ['incident', 'hlásit', 'nahlásit', 'problém', 'porucha'],
    answer: 'Incident nahlásíte přes worker view — tlačítko **"Nahlásit Incident"**. Typy: Chybí materiál, Kolize prací, Bezpečnostní riziko, Havárie. Koordinátor ihned dostane alert.' },
  { keywords: ['tým', 'team', 'přiřadit', 'firma', 'subdodavatel'],
    answer: 'Týmy přiřadíte do zón v **Coordinator dashboardu** pomocí drag & drop. Každý tým má specializaci, která ovlivňuje detekci kolizí.' },
  { keywords: ['postup', 'progress', 'procent', 'plnění'],
    answer: 'Postup projektu (%) se počítá z dokončených check-list položek v jednotlivých zónách. Celkový Index Postupu je průměr všech projektů viditelný v Owner dashboardu.' },
  { keywords: ['klávesa', 'zkratka', 'shortcut', 'keyboard'],
    answer: 'Centrix podporuje **klávesové zkratky**: `Ctrl+K` = Command Palette, `E` = Režim úprav, `?` = Nápověda zkratek, `Esc` = Zavřít panel. Zkratky fungují globálně.' },
  { keywords: ['pwa', 'mobil', 'instalace', 'offline', 'telefon'],
    answer: 'Centrix je **PWA (Progressive Web App)** — lze nainstalovat na home screen z mobilního prohlížeče. Optimalizováno pro terénní provoz s velkými tlačítky.' },
  { keywords: ['počasí', 'weather', 'vítr', 'déšť', 'teplota'],
    answer: 'Počasí vidíte přímo v **detailu projektu** — widget zobrazuje aktuální podmínky na staveništi s výstrahou při nepříznivých podmínkách pro práci.' },
  { keywords: ['help', 'pomoc', 'nápověda', 'dokumentace', 'návod'],
    answer: 'Kompletní **Help Center** najdete na `/help`. Obsahuje FAQ, video návody a dokumentaci kategorizovanou dle rolí (Zadavatel/Koordinátor/Dělník).' },
  { keywords: ['kontakt', 'podpora', 'podpořit', 'support', 'ticket'],
    answer: 'Technická podpora je dostupná přes tento chat nebo e-mailem na **support@centrix.cz**. Reakční doba je do 4 hodin v pracovní době (Po–Pá, 8–17h).' },
  { keywords: ['cena', 'plán', 'licence', 'tarif', 'faktura'],
    answer: 'Centrix nabízí 3 plány: **Starter** (1 projekt, zdarma), **Professional** (10 projektů, 1 499 Kč/měs), **Enterprise** (neomezeno, individuální cena). Faktura vždy na začátku měsíce.' },
];

const GREETINGS = [
  'Jak mohu pomoci?',
  'Mám dotaz ohledně...',
  'Jak funguje...',
  'Kde najdu...',
];

const SUGGESTED_QUESTIONS = [
  'Jak přidat novou zónu?',
  'Co znamená červená kolize?',
  'Jak vygenerovat QR kódy?',
  'Jaké jsou klávesové zkratky?',
];

const LOADING_PHRASES = [
  'Analyzuji dotaz...',
  'Prohledávám databázi...',
  'Připravuji odpověď...',
];

interface Message {
  id: string;
  role: 'user' | 'bot';
  text: string;
  time: number;
}

function getBotResponse(input: string): string {
  const q = input.toLowerCase();
  for (const kb of KNOWLEDGE_BASE) {
    if (kb.keywords.some(k => q.includes(k))) return kb.answer;
  }
  return 'Díky za dotaz. Tuto otázku jsem v databázi nenašel — zkuste přeformulovat nebo napište nám na **support@centrix.cz**. Můžete také navštívit stránku **/help** pro kompletní dokumentaci.';
}

function formatMd(text: string) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code class="bg-white/10 px-1 rounded text-xs">$1</code>');
}

function formatTime(ts: number) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

export function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'bot',
      text: 'Dobrý den! Jsem **Centrix AI Asistent**. Pomohu vám s navigací v systému, zodpovím dotazy o funkcích a poradím jak řešit situace na stavbě. Jak mohu pomoci?',
      time: Date.now(),
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [unread, setUnread] = useState(0);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) { setUnread(0); endRef.current?.scrollIntoView({ behavior: 'smooth' }); }
  }, [open, messages]);

  const handleSend = (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput('');

    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', text: msg, time: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    // Simulate typing delay
    let i = 0;
    const phrase = LOADING_PHRASES[Math.floor(Math.random() * LOADING_PHRASES.length)];
    setLoadingText(phrase);
    const delay = 800 + Math.random() * 1000;

    setTimeout(() => {
      const answer = getBotResponse(msg);
      setMessages(prev => [...prev, { id: `b-${Date.now()}`, role: 'bot', text: answer, time: Date.now() }]);
      setLoading(false);
      if (!open) setUnread(u => u + 1);
    }, delay);
  };

  const pulse = !open && unread === 0;

  return (
    <div className="fixed bottom-6 right-6 z-[300] flex flex-col items-end gap-3">
      {/* Chat window */}
      <AnimatePresence>
        {open && !minimized && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20, originX: 1, originY: 1 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            className="w-96 bg-card/95 backdrop-blur-2xl border border-border/60 rounded-3xl shadow-[0_0_80px_rgba(0,0,0,0.7),0_0_30px_rgba(34,211,238,0.05)] overflow-hidden flex flex-col"
            style={{ height: '520px' }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border/40 bg-gradient-to-r from-accent/10 to-transparent shrink-0">
              <div className="w-9 h-9 rounded-xl bg-accent/20 border border-accent/30 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
                <Sparkles className="w-4.5 h-4.5 text-accent" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-white">Centrix AI Asistent</p>
                <p className="text-[9px] text-emerald-400/70 font-mono flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
                  Online · odpovídá v &lt;2s
                </p>
              </div>
              <button onClick={() => setMinimized(true)} className="w-7 h-7 rounded-lg bg-secondary/60 flex items-center justify-center hover:bg-secondary transition-colors">
                <Minimize2 className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
              <button onClick={() => setOpen(false)} className="w-7 h-7 rounded-lg bg-secondary/60 flex items-center justify-center hover:bg-secondary transition-colors">
                <X className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-7 h-7 rounded-xl shrink-0 flex items-center justify-center mt-0.5 ${
                    msg.role === 'bot'
                      ? 'bg-accent/20 border border-accent/30'
                      : 'bg-secondary border border-border/50'
                  }`}>
                    {msg.role === 'bot'
                      ? <Bot className="w-3.5 h-3.5 text-accent" />
                      : <User className="w-3.5 h-3.5 text-muted-foreground" />
                    }
                  </div>
                  <div className={`max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                    <div className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                      msg.role === 'bot'
                        ? 'bg-secondary/60 border border-border/30 text-foreground rounded-tl-sm'
                        : 'bg-accent/20 border border-accent/30 text-white rounded-tr-sm'
                    }`}
                      dangerouslySetInnerHTML={{ __html: formatMd(msg.text) }}
                    />
                    <span className="text-[9px] font-mono text-muted-foreground/30">{formatTime(msg.time)}</span>
                  </div>
                </div>
              ))}

              {/* Loading bubble */}
              {loading && (
                <div className="flex gap-2.5">
                  <div className="w-7 h-7 rounded-xl bg-accent/20 border border-accent/30 flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5 text-accent" />
                  </div>
                  <div className="px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-secondary/60 border border-border/30 flex items-center gap-2">
                    <div className="flex gap-1">
                      {[0, 1, 2].map(i => (
                        <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-accent/50"
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.12 }}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] text-muted-foreground/50">{loadingText}</span>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Suggested questions */}
            {messages.length === 1 && (
              <div className="px-4 pb-3 flex flex-wrap gap-1.5 shrink-0">
                {SUGGESTED_QUESTIONS.map(q => (
                  <button key={q} onClick={() => handleSend(q)}
                    className="text-[10px] px-2.5 py-1 bg-accent/10 border border-accent/20 rounded-full text-accent/80 hover:bg-accent/20 transition-colors"
                  >{q}</button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="px-4 pb-4 shrink-0">
              <div className="flex items-center gap-2 bg-background/60 border border-border/50 rounded-2xl px-3.5 py-2.5 focus-within:border-accent/40 transition-colors">
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  placeholder="Napište dotaz..."
                  className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground/40 outline-none"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim() || loading}
                  className="w-7 h-7 rounded-xl bg-accent/20 border border-accent/30 flex items-center justify-center hover:bg-accent/30 disabled:opacity-30 transition-all"
                >
                  <Send className="w-3 h-3 text-accent" />
                </button>
              </div>
              <p className="text-[8px] text-muted-foreground/25 text-center mt-1.5 font-mono uppercase tracking-widest">Centrix AI · Powered by knowledge base</p>
            </div>
          </motion.div>
        )}

        {/* Minimized bar */}
        {open && minimized && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={() => setMinimized(false)}
            className="flex items-center gap-3 px-4 py-2.5 bg-card/95 border border-border/60 rounded-2xl cursor-pointer hover:border-accent/30 transition-colors shadow-2xl backdrop-blur-xl"
          >
            <Sparkles className="w-4 h-4 text-accent" />
            <span className="text-xs font-bold text-white">Centrix AI Asistent</span>
            <Maximize2 className="w-3.5 h-3.5 text-muted-foreground/50" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB button */}
      <motion.button
        onClick={() => { setOpen(o => !o); setMinimized(false); }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-cyan-600 flex items-center justify-center shadow-[0_0_30px_rgba(34,211,238,0.35)] hover:shadow-[0_0_50px_rgba(34,211,238,0.5)] transition-shadow relative"
      >
        <AnimatePresence mode="wait">
          {open
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                <X className="w-6 h-6 text-white" />
              </motion.div>
            : <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
                <MessageCircle className="w-6 h-6 text-white" />
              </motion.div>
          }
        </AnimatePresence>

        {/* Pulse ring animation */}
        {!open && (
          <motion.div
            className="absolute inset-0 rounded-2xl border-2 border-accent/50"
            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          />
        )}

        {/* Unread badge */}
        {unread > 0 && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 border-2 border-background flex items-center justify-center text-[9px] font-black text-white"
          >{unread}</motion.div>
        )}
      </motion.button>
    </div>
  );
}
