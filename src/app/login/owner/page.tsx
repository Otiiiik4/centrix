'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Mail, Shield, Zap, ChevronRight, Loader2, AlertCircle } from 'lucide-react';
import { loginOwner } from '@/lib/actions';
import { useRouter } from 'next/navigation';
import { useCentrix } from '@/lib/CentrixContext';

export default function OwnerLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { logActivity } = useCentrix();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const result = await loginOwner(email, password);

    if (result.success) {
      logActivity('system', 'Owner Login', `P&#345;ihl&#225;&#353;en&#237; k &#250;&#269;tu ${email} bylo &#250;sp&#283;&#353;n&#233;.`, 'normal');
      // Store session (manual for now to guarantee persistence in this demo)
      localStorage.setItem('centrix_session', JSON.stringify(result.user));
      router.push('/owner');
    } else {
      setError(result.error || 'N&#283;co se nepovedlo. Zkuste to znovu.');
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 relative overflow-hidden bg-[#050507]">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.05)_0%,transparent_70%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:60px_60px]" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo/Header */}
        <div className="text-center mb-10 space-y-2">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/20 border border-accent/40 shadow-[0_0_30px_rgba(34,211,238,0.2)] mb-4"
          >
            <Shield className="w-8 h-8 text-accent" />
          </motion.div>
          <h1 className="text-3xl font-bold text-white tracking-tighter uppercase">Centrix Node <span className="text-accent underline underline-offset-8 decoration-accent/30">Synapse</span></h1>
          <p className="text-muted-foreground/60 font-mono text-xs uppercase tracking-[0.3em]">Owner Access Terminal</p>
        </div>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-card/40 border border-white/5 rounded-3xl backdrop-blur-2xl p-8 shadow-2xl relative"
        >
          {/* Decorative Corner Glow */}
          <div className="absolute -top-px -left-px w-20 h-20 bg-gradient-to-br from-accent/20 to-transparent rounded-tl-3xl opacity-50" />

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono tracking-widest text-muted-foreground/60 ml-1">Váš E-mail</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@centrix.cz"
                  required
                  className="w-full h-12 pl-12 pr-4 bg-background/50 border border-white/5 rounded-xl text-sm focus:border-accent/40 focus:ring-1 focus:ring-accent/20 transition-all outline-none text-white placeholder:text-muted-foreground/20"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono tracking-widest text-muted-foreground/60 ml-1">Přístupové Heslo</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full h-12 pl-12 pr-4 bg-background/50 border border-white/5 rounded-xl text-sm focus:border-accent/40 focus:ring-1 focus:ring-accent/20 transition-all outline-none text-white placeholder:text-muted-foreground/20"
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl overflow-hidden"
                >
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <p className="text-[11px] text-red-400 font-medium leading-tight">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <button 
              disabled={isLoading}
              className="w-full h-12 group relative flex items-center justify-center gap-2 bg-accent text-accent-foreground font-bold rounded-xl hover:bg-accent/90 transition-all disabled:opacity-50 overflow-hidden"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span>Autorizovat Přístup</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
              {/* Button Shimmer */}
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            </button>
          </form>

          {/* Additional Links */}
          <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
            <button className="text-[10px] uppercase font-mono text-muted-foreground/40 hover:text-accent transition-colors">Zapomenuté heslo?</button>
            <div className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-accent/40" />
              <span className="text-[10px] uppercase font-mono text-muted-foreground/40">Secure Node</span>
            </div>
          </div>
        </motion.div>

        {/* Footer info */}
        <div className="mt-12 text-center flex items-center justify-center gap-6 opacity-40">
           <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest whitespace-nowrap">Core v5.2</span>
           <div className="w-1 h-1 rounded-full bg-white/20" />
           <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest whitespace-nowrap">Encrypted: AES-256</span>
           <div className="w-1 h-1 rounded-full bg-white/20" />
           <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest whitespace-nowrap">Global Sync</span>
        </div>
      </div>
    </div>
  );
}
