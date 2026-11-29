'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Megaphone, X, ChevronRight, Sparkles, Zap, Shield, BarChart3, Bell } from 'lucide-react';

interface ChangelogEntry {
  version: string;
  date: string;
  type: 'major' | 'minor' | 'fix';
  items: { icon: React.ElementType; text: string; tag: 'new' | 'improved' | 'fixed' }[];
}

const CHANGELOG: ChangelogEntry[] = [
  {
    version: '4.2.0',
    date: '6. 4. 2026',
    type: 'major',
    items: [
      { icon: Sparkles, text: 'AI Help Asistent — odpovídá na dotazy o systému', tag: 'new' },
      { icon: BarChart3, text: 'Gantt/Timeline zobrazení v detailu projektu', tag: 'new' },
      { icon: Bell, text: 'Notification Center s Live Activity feedem', tag: 'new' },
      { icon: Zap, text: 'Command Palette (Ctrl+K) pro rychlou navigaci', tag: 'new' },
      { icon: Shield, text: 'PWA instalace na mobilní zařízení', tag: 'new' },
    ],
  },
  {
    version: '4.1.0',
    date: '5. 4. 2026',
    type: 'minor',
    items: [
      { icon: BarChart3, text: 'Admin dashboard s live CPU/RAM/NET metrikami', tag: 'new' },
      { icon: Zap, text: 'Worker view kompletně přepracován pro mobilní operativu', tag: 'improved' },
      { icon: Sparkles, text: 'Klávesové zkratky pro owner dashboard', tag: 'new' },
      { icon: Shield, text: 'AddZone modál pro dynamické přidávání zón', tag: 'new' },
    ],
  },
  {
    version: '4.0.0',
    date: '4. 4. 2026',
    type: 'major',
    items: [
      { icon: Shield, text: 'Collision Detection Engine — automatická detekce kolizí prací', tag: 'new' },
      { icon: BarChart3, text: 'Coordinator dashboard s drag & drop týmů do zón', tag: 'new' },
      { icon: Zap, text: 'Real-time Activity Feed s kategorizací událostí', tag: 'new' },
      { icon: Sparkles, text: 'Boot sekvence s live system metrikami', tag: 'improved' },
    ],
  },
  {
    version: '3.5.2',
    date: '2. 4. 2026',
    type: 'fix',
    items: [
      { icon: Shield, text: 'Opravena detekce kolizí při více týmech v zóně', tag: 'fixed' },
      { icon: Zap, text: 'Stabilizace WebSocket připojení při nízké konektivitě', tag: 'fixed' },
      { icon: BarChart3, text: 'Optimalizace výkonu mapového editoru', tag: 'improved' },
    ],
  },
];

const TYPE_BADGE = {
  major:  { label: 'Major', bg: 'bg-cyan-500/20 border-cyan-500/40 text-cyan-400' },
  minor:  { label: 'Minor', bg: 'bg-green-500/20 border-green-500/40 text-green-400' },
  fix:    { label: 'Fix',   bg: 'bg-orange-500/20 border-orange-500/40 text-orange-400' },
};

const TAG_STYLE = {
  new:      'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  improved: 'bg-green-500/15 text-green-400 border-green-500/30',
  fixed:    'bg-orange-500/15 text-orange-400 border-orange-500/30',
};

export function ChangelogPanel() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Trigger */}
      <button
        onClick={() => setOpen(o => !o)}
        className="relative w-8 h-8 rounded-lg bg-secondary/70 border border-border/50 flex items-center justify-center hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
        title="Novinky & Changelog"
      >
        <Megaphone className="w-3.5 h-3.5" />
        {/* New badge */}
        <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-cyan-500 border border-background flex items-center justify-center">
          <motion.span className="w-1.5 h-1.5 rounded-full bg-white"
            animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2, repeat: Infinity }} />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40" onClick={() => setOpen(false)} />

            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="absolute top-full right-0 mt-2 w-96 bg-card/98 backdrop-blur-2xl border border-border/60 rounded-2xl shadow-[0_0_80px_rgba(0,0,0,0.7)] z-50 overflow-hidden"
              style={{ maxHeight: '560px' }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-border/40 bg-gradient-to-r from-cyan-500/5 to-transparent">
                <div className="flex items-center gap-2.5">
                  <Megaphone className="w-4 h-4 text-cyan-400" />
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-white">Co je nového</h3>
                    <p className="text-[9px] text-muted-foreground/40 font-mono">Release notes · Centrix Platform</p>
                  </div>
                </div>
                <button onClick={() => setOpen(false)} className="w-6 h-6 rounded-lg bg-secondary/60 flex items-center justify-center">
                  <X className="w-3 h-3 text-muted-foreground" />
                </button>
              </div>

              {/* Entries */}
              <div className="overflow-y-auto" style={{ maxHeight: '460px' }}>
                {CHANGELOG.map((entry, ei) => {
                  const typeBadge = TYPE_BADGE[entry.type];
                  return (
                    <div key={entry.version} className={`px-5 py-4 ${ei < CHANGELOG.length - 1 ? 'border-b border-border/20' : ''}`}>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-sm font-black text-white font-mono">v{entry.version}</span>
                        <span className={`text-[8px] px-1.5 py-0.5 rounded border uppercase font-bold ${typeBadge.bg}`}>{typeBadge.label}</span>
                        <span className="text-[9px] text-muted-foreground/40 ml-auto font-mono">{entry.date}</span>
                      </div>
                      <div className="space-y-2">
                        {entry.items.map((item, i) => {
                          const Icon = item.icon;
                          return (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.04 }}
                              className="flex items-start gap-2.5"
                            >
                              <Icon className="w-3.5 h-3.5 text-muted-foreground/40 shrink-0 mt-0.5" />
                              <p className="text-[11px] text-muted-foreground/70 leading-relaxed flex-1">{item.text}</p>
                              <span className={`text-[8px] px-1.5 py-0.5 rounded border uppercase font-bold shrink-0 ${TAG_STYLE[item.tag]}`}>{item.tag}</span>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="px-5 py-3 border-t border-border/30 flex items-center justify-between bg-secondary/10">
                <span className="text-[9px] font-mono text-muted-foreground/30 uppercase tracking-widest">Centrix Platform</span>
                <button className="text-[9px] text-accent/60 hover:text-accent transition-colors flex items-center gap-1 uppercase tracking-widest font-mono">
                  Celý changelog <ChevronRight className="w-2.5 h-2.5" />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
