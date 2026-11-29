'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Keyboard } from 'lucide-react';

interface ShortcutGroup {
  category: string;
  items: { key: string; description: string }[];
}

interface KeyboardShortcutsOverlayProps {
  open: boolean;
  onClose: () => void;
  shortcuts: { key: string; description: string; category: string }[];
}

export function KeyboardShortcutsOverlay({ open, onClose, shortcuts }: KeyboardShortcutsOverlayProps) {
  // Group shortcuts by category
  const groups = shortcuts.reduce<ShortcutGroup[]>((acc, s) => {
    const group = acc.find(g => g.category === s.category);
    if (group) {
      group.items.push({ key: s.key, description: s.description });
    } else {
      acc.push({ category: s.category, items: [{ key: s.key, description: s.description }] });
    }
    return acc;
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.92, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
            className="w-full max-w-lg bg-card/95 backdrop-blur-xl border border-border/70 rounded-2xl shadow-[0_0_80px_rgba(34,211,238,0.1)] overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/50 bg-accent/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-accent/15 flex items-center justify-center">
                  <Keyboard className="w-4 h-4 text-accent" />
                </div>
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-widest text-white">Klávesové zkratky</h2>
                  <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">Keyboard Shortcuts</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg bg-secondary/80 flex items-center justify-center hover:bg-secondary transition-colors"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Shortcut list */}
            <div className="p-6 space-y-5">
              {groups.map(group => (
                <div key={group.category}>
                  <p className="text-[9px] font-mono uppercase tracking-[0.25em] text-muted-foreground/50 mb-3">
                    {group.category}
                  </p>
                  <div className="space-y-2">
                    {group.items.map(item => (
                      <div key={item.key} className="flex items-center justify-between gap-4">
                        <span className="text-sm text-muted-foreground">{item.description}</span>
                        <kbd className="shrink-0 min-w-[2rem] h-7 px-2.5 bg-secondary border border-border/60 rounded-md text-xs font-mono font-bold text-foreground flex items-center justify-center shadow-[inset_0_-2px_0_rgba(0,0,0,0.3)] uppercase">
                          {item.key}
                        </kbd>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-6 pb-5">
              <div className="pt-4 border-t border-border/30 flex items-center justify-between text-[10px] font-mono text-muted-foreground/40 uppercase tracking-widest">
                <span>Stiskni <kbd className="px-1.5 py-0.5 bg-secondary rounded text-[9px] not-italic">Esc</kbd> nebo klikni mimo pro zavření</span>
                <span>CENTRIX v4.2</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
