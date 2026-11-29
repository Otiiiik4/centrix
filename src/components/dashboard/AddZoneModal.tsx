'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, MapPin, Building2, Clock, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCentrix } from '@/lib/CentrixContext';
import { ZoneStatus } from '@/lib/mockData';

interface AddZoneModalProps {
  open: boolean;
  onClose: () => void;
  projectId: string;
  projectName: string;
}

export function AddZoneModal({ open, onClose, projectId, projectName }: AddZoneModalProps) {
  const { companies, addZone, zones } = useCentrix();
  const [name, setName] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [status, setStatus] = useState<ZoneStatus>('ready');
  const [deadlineHours, setDeadlineHours] = useState(48);
  const [submitted, setSubmitted] = useState(false);

  const isValid = name.trim().length >= 2 && selectedCompanyId;

  const handleSubmit = () => {
    if (!isValid) return;
    const company = companies.find(c => c.id === selectedCompanyId);
    const existingCount = zones.filter(z => z.projectId === projectId).length;
    addZone({
      id: `z-${Date.now()}`,
      projectId,
      name: name.trim(),
      status,
      company: company?.name ?? '',
      companyId: selectedCompanyId,
      deadline: Date.now() + deadlineHours * 3600000,
      x: 100 + (existingCount % 3) * 220,
      y: 100 + Math.floor(existingCount / 3) * 170,
    });
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setName('');
      setSelectedCompanyId('');
      setStatus('ready');
      setDeadlineHours(48);
      onClose();
    }, 1200);
  };

  const statusOptions: { value: ZoneStatus; label: string; color: string; bg: string }[] = [
    { value: 'ready',   label: 'Připraveno', color: 'text-green-400',  bg: 'bg-green-500/10 border-green-500/40' },
    { value: 'waiting', label: 'Čeká se',   color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/40' },
    { value: 'blocked', label: 'Blokováno', color: 'text-red-400',    bg: 'bg-red-500/10 border-red-500/40' },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.92, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 24, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
            className="w-full max-w-md bg-card/95 backdrop-blur-xl border border-border/70 rounded-2xl shadow-[0_0_80px_rgba(34,211,238,0.08)] overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/50 bg-accent/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-accent/15 flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-accent" />
                </div>
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-widest text-white">Přidat Zónu</h2>
                  <p className="text-[10px] text-muted-foreground font-mono">{projectName}</p>
                </div>
              </div>
              <button onClick={onClose} className="w-8 h-8 rounded-lg bg-secondary/80 flex items-center justify-center hover:bg-secondary transition-colors">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Success state */}
            <AnimatePresence>
              {submitted && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-card/98 gap-4"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                    className="w-16 h-16 rounded-full bg-green-500/10 border-2 border-green-500/40 flex items-center justify-center shadow-[0_0_40px_rgba(74,222,128,0.2)]"
                  >
                    <CheckCircle2 className="w-8 h-8 text-green-400" />
                  </motion.div>
                  <p className="text-green-400 font-bold uppercase tracking-widest">Zóna přidána!</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <div className="p-6 space-y-5">
              {/* Zone name */}
              <div>
                <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-2 block">
                  Název zóny *
                </label>
                <Input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="např. Sektor E (Střecha)"
                  className="bg-background/60 border-border/60 focus-visible:ring-accent"
                  autoFocus
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                />
              </div>

              {/* Company */}
              <div>
                <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <Building2 className="w-3 h-3" /> Zodpovědná firma *
                </label>
                <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto pr-1">
                  {companies.map(company => (
                    <button
                      key={company.id}
                      onClick={() => setSelectedCompanyId(company.id)}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                        selectedCompanyId === company.id
                          ? 'bg-accent/10 border-accent/50 text-white'
                          : 'bg-card/40 border-border/30 text-muted-foreground hover:border-border'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: company.color }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">{company.name}</p>
                        <p className="text-[10px] font-mono opacity-60">{company.specialization}</p>
                      </div>
                      {selectedCompanyId === company.id && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-2 block">
                  Počáteční stav
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {statusOptions.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setStatus(opt.value)}
                      className={`p-2.5 rounded-xl border text-xs font-bold uppercase tracking-wider transition-all ${
                        status === opt.value ? `${opt.bg} ${opt.color}` : 'bg-card/40 border-border/30 text-muted-foreground hover:border-border'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Deadline */}
              <div>
                <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <Clock className="w-3 h-3" /> Deadline (hodiny od teď): <span className="text-white ml-1">{deadlineHours}h</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={240}
                  value={deadlineHours}
                  onChange={e => setDeadlineHours(Number(e.target.value))}
                  className="w-full accent-cyan-400 h-1.5 rounded-full bg-secondary cursor-pointer"
                />
                <div className="flex justify-between text-[9px] font-mono text-muted-foreground/40 mt-1">
                  <span>1h</span><span>120h</span><span>240h</span>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-1">
                <Button variant="outline" onClick={onClose} className="flex-1">Zrušit</Button>
                <Button
                  disabled={!isValid}
                  onClick={handleSubmit}
                  className="flex-1 bg-accent text-accent-foreground hover:bg-accent/80 font-bold gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Přidat zónu
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
