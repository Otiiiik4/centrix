'use client';

import React, { createContext, useContext, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";

type ToastType = "success" | "warning" | "error" | "info";

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

interface ToastContextType {
  toast: (type: ToastType, title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

const iconMap = {
  success: <CheckCircle2 className="w-5 h-5 text-green-400" />,
  warning: <AlertTriangle className="w-5 h-5 text-orange-400" />,
  error: <XCircle className="w-5 h-5 text-red-400" />,
  info: <Info className="w-5 h-5 text-accent" />,
};

const borderMap = {
  success: "border-green-500/40 shadow-[0_0_20px_rgba(74,222,128,0.1)]",
  warning: "border-orange-500/40 shadow-[0_0_20px_rgba(251,146,60,0.1)]",
  error: "border-red-500/40 shadow-[0_0_20px_rgba(248,113,113,0.15)] animate-pulse",
  info: "border-accent/40 shadow-[0_0_20px_rgba(34,211,238,0.1)]",
};

import { useSoundFX } from "./useSoundFX";

const soundMap: Record<ToastType, 'success' | 'delete' | 'incident' | 'notify'> = {
  success: 'success',
  warning: 'delete',
  error: 'incident',
  info: 'notify',
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const { play } = useSoundFX();

  const addToast = useCallback((type: ToastType, title: string, message?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setToasts(prev => [...prev, { id, type, title, message }]);

    // Play sound effect
    play(soundMap[type]);

    // Auto remove after 4s (error stays 6s)
    const duration = type === "error" ? 6000 : 4000;
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, [play]);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      {children}

      {/* Toast Container - Fixed bottom-right corner */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none max-w-sm w-full">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 80, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 80, scale: 0.95 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className={`pointer-events-auto bg-card/95 border rounded-lg p-4 flex items-start gap-3 ${borderMap[t.type]}`}
            >
              <div className="shrink-0 mt-0.5">{iconMap[t.type]}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white uppercase tracking-wider">{t.title}</p>
                {t.message && (
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{t.message}</p>
                )}
              </div>
              <button
                onClick={() => removeToast(t.id)}
                className="shrink-0 text-muted-foreground/50 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
