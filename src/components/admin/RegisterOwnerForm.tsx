'use client';

import { useState } from 'react';
import { registerOwner } from '@/lib/actions';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Mail, Lock, UserPlus, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function RegisterOwnerForm() {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    const result = await registerOwner({ email, pass });

    setIsLoading(false);
    if (result.success) {
      setMessage({ type: 'success', text: `Zadavatel ${email} byl úspěšně registrován.` });
      setEmail('');
      setPass('');
    } else {
      setMessage({ type: 'error', text: result.error || 'Registrace selhala.' });
    }
  }

  return (
    <div className="bg-card/40 border border-white/5 rounded-2xl p-6 backdrop-blur-xl h-full shadow-2xl relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 blur-[40px] -mr-16 -mt-16 pointer-events-none" />
      
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
          <UserPlus className="w-5 h-5 text-purple-400" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-widest">Nový Zadavatel</h3>
          <p className="text-[10px] text-purple-400/40 uppercase font-mono">Registrace majitele projektu</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-[9px] uppercase font-mono tracking-widest text-muted-foreground/50 ml-1">E-mail Zadavatele</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-500/30" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="firma@seznam.cz"
              required
              className="w-full h-11 pl-10 pr-4 bg-black/40 border border-purple-900/20 rounded-xl text-sm focus:border-purple-500/40 transition-all outline-none text-white font-mono"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[9px] uppercase font-mono tracking-widest text-muted-foreground/50 ml-1">Provizorní Heslo</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-500/30" />
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full h-11 pl-10 pr-4 bg-black/40 border border-purple-900/20 rounded-xl text-sm focus:border-purple-500/40 transition-all outline-none text-white font-mono"
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {message && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className={`flex items-center gap-2 p-3 rounded-xl border text-[11px] font-medium leading-tight ${
                message.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
              }`}
            >
              {message.type === 'success' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              {message.text}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          disabled={isLoading}
          className="w-full h-11 bg-purple-600 hover:bg-purple-500 text-white font-black uppercase tracking-[0.2em] text-[11px] rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 group relative overflow-hidden"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              Vytvořit Účet
              <UserPlus className="w-3.5 h-3.5 group-hover:scale-125 transition-transform" />
            </>
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </button>
      </form>
    </div>
  );
}
