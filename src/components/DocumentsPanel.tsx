'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Upload, Download, Eye, Trash2, X, Plus, ChevronDown, ChevronUp,
  FileImage, File, FileCode, Sheet, Clock, CheckCircle2
} from 'lucide-react';

interface DocFile {
  id: string;
  name: string;
  type: 'pdf' | 'img' | 'dwg' | 'xlsx' | 'other';
  size: string;
  uploadedBy: string;
  uploadedAt: number;
  status: 'ok' | 'pending' | 'expired';
  category: 'plan' | 'permit' | 'cert' | 'photo' | 'other';
}

const MOCK_DOCS: DocFile[] = [
  { id: 'd1', name: 'Projektová dokumentace Fáze 1.pdf', type: 'pdf', size: '8.4 MB', uploadedBy: 'Ing. Kovář', uploadedAt: Date.now() - 86400000 * 3, status: 'ok', category: 'plan' },
  { id: 'd2', name: 'Stavební povolení — Praha 9.pdf',   type: 'pdf', size: '1.2 MB', uploadedBy: 'Admin',      uploadedAt: Date.now() - 86400000 * 7, status: 'ok', category: 'permit' },
  { id: 'd3', name: 'Elektro schéma Sektor B.dwg',        type: 'dwg', size: '3.7 MB', uploadedBy: 'ElektroNovák', uploadedAt: Date.now() - 86400000 * 1, status: 'ok', category: 'plan' },
  { id: 'd4', name: 'Certifikát požární ochrany.pdf',      type: 'pdf', size: '0.8 MB', uploadedBy: 'Admin',      uploadedAt: Date.now() - 86400000 * 14, status: 'expired', category: 'cert' },
  { id: 'd5', name: 'Foto dokumentace — stav 2.4.2026.zip', type: 'img', size: '42 MB', uploadedBy: 'Koordinátor Pavel', uploadedAt: Date.now() - 86400000 * 2, status: 'ok', category: 'photo' },
  { id: 'd6', name: 'Harmonogram prací Q2.xlsx',           type: 'xlsx', size: '0.3 MB', uploadedBy: 'Ing. Kovář', uploadedAt: Date.now() - 3600000 * 5, status: 'pending', category: 'other' },
];

const TYPE_ICON = {
  pdf:   { Icon: FileText, color: 'text-red-400', bg: 'bg-red-500/10' },
  img:   { Icon: FileImage, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  dwg:   { Icon: FileCode, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  xlsx:  { Icon: Sheet || File, color: 'text-green-400', bg: 'bg-green-500/10' },
  other: { Icon: File, color: 'text-gray-400', bg: 'bg-gray-500/10' },
};

const CATEGORY_LABELS = { plan: 'Plány', permit: 'Povolení', cert: 'Certifikáty', photo: 'Fotodokumentace', other: 'Ostatní' };
const CATEGORIES = ['all', 'plan', 'permit', 'cert', 'photo', 'other'] as const;

const STATUS_CONF = {
  ok:      { label: 'Platný',  color: 'text-green-400', icon: CheckCircle2 },
  pending: { label: 'Čeká',   color: 'text-orange-400', icon: Clock },
  expired: { label: 'Expiroval', color: 'text-red-400', icon: X },
};

function timeAgo(ts: number) {
  const d = Math.floor((Date.now() - ts) / 86400000);
  if (d === 0) return 'dnes';
  if (d === 1) return 'včera';
  return `před ${d} dny`;
}

interface DocumentsPanelProps {
  projectId?: string;
  compact?: boolean;
}

export function DocumentsPanel({ projectId, compact = false }: DocumentsPanelProps) {
  const [docs, setDocs] = useState(MOCK_DOCS);
  const [activeCategory, setActiveCategory] = useState<typeof CATEGORIES[number]>('all');
  const [collapsed, setCollapsed] = useState(compact);
  const [dragOver, setDragOver] = useState(false);

  const filtered = activeCategory === 'all' ? docs : docs.filter(d => d.category === activeCategory);

  const handleDelete = (id: string) => setDocs(prev => prev.filter(d => d.id !== id));

  const simulateUpload = () => {
    const newDoc: DocFile = {
      id: `d-${Date.now()}`, name: 'Nový dokument.pdf', type: 'pdf', size: '1.1 MB',
      uploadedBy: 'Vy', uploadedAt: Date.now(), status: 'pending', category: 'other',
    };
    setDocs(prev => [newDoc, ...prev]);
  };

  return (
    <div className={`flex flex-col bg-card/50 border border-border/40 rounded-2xl overflow-hidden ${compact ? '' : 'h-full'}`}>
      {/* Header */}
      <button
        onClick={() => compact && setCollapsed(c => !c)}
        className="flex items-center gap-2.5 px-3.5 py-3 border-b border-border/30 bg-background/30 shrink-0 hover:bg-background/50 transition-colors"
      >
        <div className="w-7 h-7 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center shrink-0">
          <FileText className="w-3.5 h-3.5 text-cyan-400" />
        </div>
        <div className="flex-1 text-left">
          <p className="text-xs font-bold text-white uppercase tracking-wider">Dokumenty & Plány</p>
          <p className="text-[9px] text-muted-foreground/40 font-mono">{docs.length} souborů</p>
        </div>
        <button
          onClick={e => { e.stopPropagation(); simulateUpload(); }}
          className="flex items-center gap-1 px-2 py-1 bg-cyan-500/15 border border-cyan-500/30 rounded-lg text-[9px] font-bold text-cyan-400 hover:bg-cyan-500/25 transition-colors uppercase tracking-wider"
        >
          <Plus className="w-3 h-3" /> Nahrát
        </button>
        {compact && (collapsed ? <ChevronDown className="w-3.5 h-3.5 text-muted-foreground/50" /> : <ChevronUp className="w-3.5 h-3.5 text-muted-foreground/50" />)}
      </button>

      <AnimatePresence>
        {!collapsed && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="flex flex-col overflow-hidden">
            {/* Category filter */}
            <div className="flex gap-1.5 px-3.5 py-2.5 overflow-x-auto shrink-0 border-b border-border/20">
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setActiveCategory(cat)}
                  className={`shrink-0 text-[9px] px-2.5 py-1 rounded-lg font-bold uppercase tracking-wider transition-all ${
                    activeCategory === cat ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'text-muted-foreground/40 hover:text-muted-foreground'
                  }`}
                >
                  {cat === 'all' ? 'Vše' : CATEGORY_LABELS[cat as keyof typeof CATEGORY_LABELS]}
                </button>
              ))}
            </div>

            {/* Drag drop zone */}
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); simulateUpload(); }}
              className={`mx-3 mt-2.5 flex items-center justify-center gap-2 p-2.5 border border-dashed rounded-xl transition-all text-[10px] font-mono cursor-pointer ${
                dragOver ? 'border-cyan-500/60 bg-cyan-500/10 text-cyan-400' : 'border-border/30 text-muted-foreground/30 hover:border-border/50 hover:text-muted-foreground/50'
              }`}
              onClick={simulateUpload}
            >
              <Upload className="w-3.5 h-3.5" />
              Přetáhněte soubory nebo klikněte pro nahrání
            </div>

            {/* File list */}
            <div className="overflow-y-auto px-3 pb-3 space-y-1.5 mt-2" style={{ maxHeight: compact ? '250px' : '350px' }}>
              {filtered.map((doc, i) => {
                const typeConf = TYPE_ICON[doc.type] ?? TYPE_ICON.other;
                const TypeIcon = typeConf.Icon;
                const statusConf = STATUS_CONF[doc.status];
                const StatusIcon = statusConf.icon;

                return (
                  <motion.div
                    key={doc.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="flex items-center gap-2.5 p-2.5 bg-background/40 border border-border/20 rounded-xl hover:border-border/40 transition-all group"
                  >
                    <div className={`w-7 h-7 rounded-lg ${typeConf.bg} flex items-center justify-center shrink-0`}>
                      <TypeIcon className={`w-3.5 h-3.5 ${typeConf.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-bold text-white truncate">{doc.name}</p>
                      <p className="text-[9px] text-muted-foreground/40 font-mono">{doc.size} · {doc.uploadedBy} · {timeAgo(doc.uploadedAt)}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <StatusIcon className={`w-3 h-3 ${statusConf.color}`} />
                    </div>
                    {/* Actions */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="w-6 h-6 rounded-lg bg-secondary/60 flex items-center justify-center hover:bg-secondary transition-colors">
                        <Download className="w-2.5 h-2.5 text-muted-foreground" />
                      </button>
                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="w-6 h-6 rounded-lg bg-red-500/10 flex items-center justify-center hover:bg-red-500/20 transition-colors"
                      >
                        <Trash2 className="w-2.5 h-2.5 text-red-400" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
              {filtered.length === 0 && (
                <p className="text-center text-[11px] text-muted-foreground/30 py-6 font-mono">Žádné dokumenty v kategorii</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
