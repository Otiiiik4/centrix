'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Book, Video, ChevronRight, Users, Building2, ShieldAlert,
  Zap, QrCode, Map, BarChart3, MessageCircle, HelpCircle, ChevronLeft,
  CheckCircle2, Play, ExternalLink, Star, RotateCcw
} from 'lucide-react';
import Link from 'next/link';
import { restartTour } from '@/components/OnboardingTour';

// ── DATA ──────────────────────────────────────────────────────────────────────

const CATEGORIES = [
  {
    id: 'owner', icon: Building2, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20',
    label: 'Zadavatel / Majitel', desc: 'Správa projektů, zakázek a přehled výkonnosti',
    articles: [
      { title: 'Jak vytvořit nový projekt', time: '3 min', popular: true },
      { title: 'Čtení metrik na Owner dashboardu', time: '5 min', popular: true },
      { title: 'Přehled kolizí a kritických situací', time: '4 min' },
      { title: 'Export reportu o projektu', time: '2 min' },
      { title: 'Gantt/Timeline zobrazení', time: '4 min' },
    ],
  },
  {
    id: 'coordinator', icon: Users, color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20',
    label: 'Koordinátor', desc: 'Správa týmů, zón a subdodavatelů',
    articles: [
      { title: 'Přiřazení týmu do zóny (drag & drop)', time: '3 min', popular: true },
      { title: 'Kolize prací — detektor a řešení', time: '6 min', popular: true },
      { title: 'Přidání nové zóny do projektu', time: '2 min' },
      { title: 'Komunikace s dělníky přes Zone Chat', time: '3 min' },
      { title: 'Nahrání projektové dokumentace', time: '2 min' },
    ],
  },
  {
    id: 'worker', icon: Zap, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20',
    label: 'Dělník / Operativa', desc: 'Pohled terénu, úkoly, incidenty, QR přihlášení',
    articles: [
      { title: 'Přihlášení přes QR kód na staveništi', time: '2 min', popular: true },
      { title: 'Splnění úkolu a check-list', time: '3 min' },
      { title: 'Nahlášení incidentu', time: '2 min' },
      { title: 'Nahrání foto z pracoviště', time: '2 min' },
      { title: 'Offline mód — jak funguje?', time: '4 min' },
    ],
  },
  {
    id: 'admin', icon: ShieldAlert, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20',
    label: 'Systémový Admin', desc: 'Správa firem, generování PINů a QR kódů',
    articles: [
      { title: 'Přidání nové firmy subdodavatele', time: '3 min', popular: true },
      { title: 'Generování přístupových PINů', time: '2 min' },
      { title: 'QR Code Station — tisk a export', time: '4 min' },
      { title: 'Monitoring systémových metrik', time: '5 min' },
      { title: 'Správa uživatelských oprávnění', time: '4 min' },
    ],
  },
];

const FAQ = [
  { q: 'Jak funguje detekce kolizí prací?', a: 'Centrix constantly monitors all teams assigned to each zone. When two teams with incompatible specializations (e.g., electrical + concrete pouring) are in the same zone, the system automatically raises a critical collision alert visible on the map and dashboards.' },
  { q: 'Co se stane při výpadku internetu?', a: 'Centrix funguje v PWA offline módu — data jsou cachována lokálně. Po obnovení konektivity se vše automaticky synchronizuje. Dělníci na telefonu vidí své úkoly i offline.' },
  { q: 'Jak bezpečné jsou přístupové PINy?', a: 'PINy jsou generovány kryptograficky a jsou jednorázové pro každého koordinátora. Systémový admin může PIN kdykoli invalidovat a vygenerovat nový. Data jsou šifrována end-to-end.' },
  { q: 'Mohu mít více aktivních projektů současně?', a: 'Ano, v rámci tarifu Professional a Enterprise je limit 10 nebo neomezený počet projektů. V plánu Starter je povolen 1 aktivní projekt.' },
  { q: 'Jak přidat QR kód na fyzické místo?', a: 'V Admin → QR Code Station vyberte zónu, vygenerujte kód a vytiskněte na standardní A4. Dělník naskenuje mobilem a přihlásí se do zóny.' },
  { q: 'Podporuje Centrix více jazyků?', a: 'Aktuálně je plně k dispozici čeština a angličtina. Slovenština a němčina jsou v plánu na v5.0. Jazyk se přepíná v nastavení profilu.' },
];

const VIDEOS = [
  { title: 'Rychlý start — 5 minut do provozu', duration: '5:12', category: 'Začátek' },
  { title: 'Collision Detection Engine v praxi', duration: '8:34', category: 'Koordinátor' },
  { title: 'Worker view na mobilu', duration: '3:45', category: 'Terén' },
  { title: 'Admin nastavení a QR generátor', duration: '6:20', category: 'Systém' },
];

// ── COMPONENT ─────────────────────────────────────────────────────────────────

export default function HelpCenter() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const filteredCategories = search
    ? CATEGORIES.map(cat => ({
        ...cat,
        articles: cat.articles.filter(a => a.title.toLowerCase().includes(search.toLowerCase())),
      })).filter(cat => cat.articles.length > 0)
    : CATEGORIES;

  const selectedCat = CATEGORIES.find(c => c.id === selectedCategory);

  return (
    <div className="min-h-screen bg-[#070709] text-foreground font-sans relative overflow-x-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0" />
      <div className="fixed top-0 left-1/2 w-[600px] h-[300px] -translate-x-1/2 opacity-8 blur-[120px] bg-accent pointer-events-none z-0" />

      {/* Header */}
      <header className="h-16 flex-none border-b border-border/20 bg-black/30 backdrop-blur-xl flex items-center px-6 gap-4 z-20 relative">
        <Link href="/owner" className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
          <ChevronLeft className="w-4 h-4 text-white/60" />
        </Link>
        <div className="w-8 h-8 rounded-xl bg-accent/20 border border-accent/30 flex items-center justify-center font-black text-[10px] text-accent">CX</div>
        <h1 className="text-sm font-black uppercase tracking-widest">Help Center <span className="opacity-40 font-normal">| Centrix Docs</span></h1>
        <div className="flex-1 max-w-md ml-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Hledat v dokumentaci..."
              className="w-full h-9 bg-secondary/50 border border-border/40 rounded-xl pl-9 pr-4 text-sm placeholder:text-muted-foreground/40 focus:border-accent/40 focus:outline-none transition-colors"
            />
          </div>
        </div>
      </header>

      <main className="z-10 relative max-w-6xl mx-auto px-6 py-10">

        {/* Hero */}
        {!search && !selectedCategory && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-accent/15 border border-accent/30 flex items-center justify-center shadow-[0_0_40px_rgba(34,211,238,0.15)]">
              <HelpCircle className="w-8 h-8 text-accent" />
            </div>
            <h2 className="text-4xl font-black uppercase tracking-widest mb-3">Help Center</h2>
            <p className="text-muted-foreground/60 text-sm max-w-lg mx-auto leading-relaxed">
              Kompletní dokumentace platformy Centrix — návody, FAQ a video tutoriály kategorizované podle role.
            </p>
            <div className="flex items-center justify-center gap-4 mt-6">
              <button
                onClick={restartTour}
                className="flex items-center gap-2 px-4 py-2 bg-accent/10 border border-accent/30 rounded-xl text-xs font-bold text-accent hover:bg-accent/20 transition-colors uppercase tracking-wider"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Spustit Průvodce
              </button>
              <Link href="mailto:support@centrix.cz"
                className="flex items-center gap-2 px-4 py-2 bg-secondary/50 border border-border/40 rounded-xl text-xs font-bold text-muted-foreground hover:text-white transition-colors uppercase tracking-wider"
              >
                <MessageCircle className="w-3.5 h-3.5" /> Kontaktovat podporu
              </Link>
            </div>
          </motion.div>
        )}

        {/* Category detail */}
        {selectedCategory && selectedCat && !search && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <button onClick={() => setSelectedCategory(null)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-white transition-colors mb-6">
              <ChevronLeft className="w-4 h-4" /> Zpět
            </button>
            <div className={`flex items-center gap-3 mb-6 px-5 py-4 ${selectedCat.bg} border ${selectedCat.border} rounded-2xl`}>
              <selectedCat.icon className={`w-6 h-6 ${selectedCat.color}`} />
              <div>
                <h3 className="text-lg font-black text-white">{selectedCat.label}</h3>
                <p className="text-sm text-muted-foreground/60">{selectedCat.desc}</p>
              </div>
            </div>
            <div className="space-y-2">
              {selectedCat.articles.map((article, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4 p-4 bg-card/40 border border-border/30 rounded-xl hover:border-border/60 cursor-pointer transition-all group"
                >
                  <CheckCircle2 className="w-5 h-5 text-muted-foreground/20 group-hover:text-accent/40 transition-colors shrink-0" />
                  <span className="flex-1 text-sm text-white">{article.title}</span>
                  {article.popular && (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-yellow-400/70 bg-yellow-500/10 border border-yellow-500/20 px-2 py-0.5 rounded-full">
                      <Star className="w-2.5 h-2.5" /> Populární
                    </span>
                  )}
                  <span className="text-[10px] font-mono text-muted-foreground/40">⏱ {article.time}</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-muted-foreground/60 transition-colors" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Main grid */}
        {(!selectedCategory || search) && (
          <div className="space-y-10">
            {/* Category cards */}
            <div>
              {/* Category title only shown when searching */}
              {search && <p className="text-[10px] font-mono text-muted-foreground/40 uppercase tracking-widest mb-4">Výsledky hledání</p>}
              {!search && <p className="text-[10px] font-mono text-muted-foreground/40 uppercase tracking-widest mb-4">Navigace dle role</p>}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCategories.map((cat, ci) => (
                  <motion.button
                    key={cat.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: ci * 0.07 }}
                    onClick={() => !search && setSelectedCategory(cat.id)}
                    whileHover={{ scale: 1.015 }}
                    className={`text-left p-5 ${cat.bg} border ${cat.border} rounded-2xl hover:brightness-110 transition-all group`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-xl ${cat.bg} border ${cat.border} flex items-center justify-center shrink-0`}>
                        <cat.icon className={`w-5 h-5 ${cat.color}`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-sm font-black text-white mb-1">{cat.label}</h3>
                        <p className="text-[11px] text-muted-foreground/60 mb-3 leading-relaxed">{cat.desc}</p>
                        <div className="space-y-1.5">
                          {cat.articles.slice(0, search ? cat.articles.length : 3).map((a, i) => (
                            <p key={i} className="flex items-center gap-2 text-[11px] text-muted-foreground/70">
                              <ChevronRight className="w-3 h-3 text-muted-foreground/30 shrink-0" />
                              {a.title}
                            </p>
                          ))}
                          {!search && cat.articles.length > 3 && (
                            <p className={`text-[10px] font-bold ${cat.color} mt-1`}>
                              + {cat.articles.length - 3} dalších článků →
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Video tutorials */}
            {!search && (
              <div>
                <p className="text-[10px] font-mono text-muted-foreground/40 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Video className="w-3.5 h-3.5" /> Video Návody
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {VIDEOS.map((video, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.06 }}
                      className="relative bg-card/40 border border-border/30 rounded-2xl overflow-hidden cursor-pointer hover:border-border/60 transition-all group"
                    >
                      <div className="h-24 bg-gradient-to-br from-accent/10 to-purple-500/10 flex items-center justify-center">
                        <motion.div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors"
                          whileHover={{ scale: 1.1 }}>
                          <Play className="w-5 h-5 text-white" />
                        </motion.div>
                      </div>
                      <div className="p-3">
                        <p className="text-[10px] text-muted-foreground/40 mb-1 font-mono">{video.category}</p>
                        <p className="text-xs font-bold text-white leading-tight">{video.title}</p>
                        <p className="text-[9px] text-muted-foreground/40 mt-1.5 font-mono">{video.duration}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* FAQ */}
            {!search && (
              <div>
                <p className="text-[10px] font-mono text-muted-foreground/40 uppercase tracking-widest mb-4">Nejčastější dotazy (FAQ)</p>
                <div className="space-y-2">
                  {FAQ.map((item, i) => (
                    <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 + i * 0.04 }}
                      className="bg-card/30 border border-border/30 rounded-xl overflow-hidden"
                    >
                      <button
                        onClick={() => setOpenFaq(openFaq === i ? null : i)}
                        className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-card/60 transition-colors"
                      >
                        <HelpCircle className="w-4 h-4 text-accent/50 shrink-0" />
                        <span className="flex-1 text-sm font-bold text-white">{item.q}</span>
                        <ChevronRight className={`w-4 h-4 text-muted-foreground/40 transition-transform ${openFaq === i ? 'rotate-90' : ''}`} />
                      </button>
                      <AnimatePresence>
                        {openFaq === i && (
                          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
                            className="overflow-hidden"
                          >
                            <p className="px-4 pb-4 text-sm text-muted-foreground/70 leading-relaxed border-t border-border/20 pt-3">{item.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Contact card */}
            {!search && (
              <div className="bg-gradient-to-r from-accent/10 to-purple-500/5 border border-accent/20 rounded-2xl p-6 flex items-center gap-6">
                <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-6 h-6 text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-black text-white mb-1">Nenašli jste odpověď?</h3>
                  <p className="text-xs text-muted-foreground/60">Náš tím podpory je k dispozici Po–Pá 8–17h. Odpovídáme do 4 hodin.</p>
                </div>
                <div className="flex flex-col gap-2">
                  <Link href="mailto:support@centrix.cz"
                    className="px-4 py-2 bg-accent/20 border border-accent/40 rounded-xl text-xs font-bold text-accent hover:bg-accent/30 transition-colors flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3 h-3" /> support@centrix.cz
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}
