'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, AlertTriangle, CheckCircle2, Info, Zap, Trash2 } from 'lucide-react';
import { useCentrix } from '@/lib/CentrixContext';

const TYPE_CONFIG = {
  incident: { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
  task_completed: { icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20' },
  zone_blocked: { icon: Zap, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
  info: { icon: Info, color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
};

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'právě teď';
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  return `${h}h`;
}

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const { activities } = useCentrix();

  // Map activities to notifications
  const notifications = activities.slice(0, 20);
  const unreadCount = Math.min(notifications.length, 9);

  const getConfig = (type: string) => (TYPE_CONFIG as any)[type] ?? TYPE_CONFIG.info;

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(o => !o)}
        className="relative w-8 h-8 rounded-lg bg-secondary/70 border border-border/50 flex items-center justify-center hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
        title="Oznámení"
      >
        <Bell className="w-3.5 h-3.5" />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 border border-background text-[8px] font-black flex items-center justify-center text-white"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </button>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
            />

            {/* Slide-in panel */}
            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="absolute top-full right-0 mt-2 w-80 bg-card/95 backdrop-blur-xl border border-border/60 rounded-2xl shadow-[0_0_60px_rgba(0,0,0,0.6)] z-50 overflow-hidden"
              style={{ maxHeight: '480px' }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border/40 bg-accent/5">
                <div className="flex items-center gap-2">
                  <Bell className="w-3.5 h-3.5 text-accent" />
                  <h3 className="text-xs font-bold uppercase tracking-widest text-white">Oznámení</h3>
                  {unreadCount > 0 && (
                    <span className="text-[9px] bg-accent/20 text-accent px-1.5 py-0.5 rounded-full font-mono">{unreadCount}</span>
                  )}
                </div>
                <button onClick={() => setOpen(false)} className="w-6 h-6 rounded-lg bg-secondary/60 flex items-center justify-center hover:bg-secondary transition-colors">
                  <X className="w-3 h-3 text-muted-foreground" />
                </button>
              </div>

              {/* List */}
              <div className="overflow-y-auto" style={{ maxHeight: '380px' }}>
                {notifications.length === 0 ? (
                  <div className="text-center py-10">
                    <Bell className="w-8 h-8 text-muted-foreground/20 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground/50">Žádná oznámení</p>
                  </div>
                ) : (
                  <div className="p-2 space-y-1">
                    {notifications.map((notif, i) => {
                      const cfg = getConfig(notif.type);
                      const Icon = cfg.icon;
                      return (
                        <motion.div
                          key={notif.id ?? i}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.03 }}
                          className={`flex items-start gap-3 p-3 rounded-xl border ${cfg.bg} ${cfg.border} hover:brightness-110 transition-all cursor-default`}
                        >
                          <div className="w-7 h-7 rounded-lg bg-black/20 flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className={`w-3.5 h-3.5 ${cfg.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-white truncate">{notif.title}</p>
                            <p className="text-[10px] text-muted-foreground/60 leading-relaxed mt-0.5 line-clamp-2">{notif.description}</p>
                            {notif.actor && (
                              <p className="text-[9px] text-muted-foreground/40 mt-1 font-mono">{notif.actor}</p>
                            )}
                          </div>
                          <span className="text-[9px] font-mono text-muted-foreground/30 shrink-0 mt-0.5">{timeAgo(notif.timestamp)}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-4 py-2.5 border-t border-border/30 flex items-center justify-between">
                <span className="text-[9px] font-mono text-muted-foreground/30 uppercase tracking-widest">Live feed</span>
                <button className="flex items-center gap-1 text-[9px] text-muted-foreground/40 hover:text-muted-foreground/60 transition-colors">
                  <Trash2 className="w-2.5 h-2.5" /> Smazat vše
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
