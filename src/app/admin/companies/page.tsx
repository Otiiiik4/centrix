'use client';

import { useState } from "react";
import { useCentrix } from "@/lib/CentrixContext";
import { ChevronLeft, Building2, Save, KeyRound, Trash2, Users, Plus, X, AlertCircle } from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { Company } from "@/lib/mockData";

const SPECIALIZATIONS = [
  'Elektroinstalace', 'Betonáž & Základy', 'Vodoinstalace', 'Těžká technika',
  'Sádrokartony', 'Exteriéry & Fasády', 'Kovovýroba', 'Stolařství', 'Klimatizace',
];

const COMPANY_COLORS = [
  '#22d3ee', '#4ade80', '#f97316', '#a78bfa', '#fb923c',
  '#f43f5e', '#06b6d4', '#84cc16', '#eab308',
];

function generatePin(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export default function CompaniesManager() {
  const { companies, addCompany, deleteCompany, teams } = useCentrix();

  const [newName, setNewName] = useState("");
  const [newSpecialization, setNewSpecialization] = useState(SPECIALIZATIONS[0]);
  const [selectedColor, setSelectedColor] = useState(COMPANY_COLORS[0]);
  const [generatedPin, setGeneratedPin] = useState<string | null>(null);
  const [generatedCompanyName, setGeneratedCompanyName] = useState<string>("");
  const [deleteTarget, setDeleteTarget] = useState<Company | null>(null);
  const [deleteInput, setDeleteInput] = useState("");

  const handleCreate = () => {
    if (!newName.trim()) return;
    const pin = generatePin();
    const company: Company = {
      id: `c-${Date.now()}`,
      name: newName.trim(),
      pin,
      color: selectedColor,
      specialization: newSpecialization,
      activeTeamIds: [],
    };
    addCompany(company);
    setGeneratedPin(pin);
    setGeneratedCompanyName(newName.trim());
    setNewName("");
  };

  const confirmDelete = () => {
    if (!deleteTarget || deleteInput !== deleteTarget.name) return;
    deleteCompany(deleteTarget.id);
    setDeleteTarget(null);
    setDeleteInput("");
  };

  return (
    <div className="w-full min-h-screen bg-[#050505] text-foreground flex flex-col font-mono selection:bg-purple-500/40 relative">
      {/* BG grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(168,85,247,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(168,85,247,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0" />

      {/* Header */}
      <header className="h-16 flex-none border-b border-purple-900/30 bg-black/80 backdrop-blur-md flex items-center px-6 justify-between z-20">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="w-8 h-8 rounded shrink-0 bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
            <ChevronLeft className="w-4 h-4 text-purple-400" />
          </Link>
          <div className="w-8 h-8 rounded shrink-0 bg-purple-500/20 text-purple-400 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.3)]">
            <Building2 className="w-4 h-4" />
          </div>
          <h1 className="text-xl font-bold tracking-[0.2em] uppercase text-purple-100">
            Access <span className="text-purple-500/50">| Správa Firem</span>
          </h1>
        </div>
        <span className="text-xs font-mono text-purple-400/40 uppercase tracking-widest">{companies.length} registrovaných firem</span>
      </header>

      <main className="flex-1 z-10 px-6 py-10 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 text-white">

        {/* ── CREATE FORM ── */}
        <div>
          <h2 className="text-3xl font-bold tracking-widest uppercase mb-8">Registrace Subdodavatele</h2>

          <Card className="bg-black/50 border-purple-900/50">
            <CardContent className="p-8 space-y-6">
              <div>
                <label className="text-xs tracking-widest uppercase text-purple-400/60 mb-2 block">Název Společnosti</label>
                <Input
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && newName && handleCreate()}
                  className="h-12 bg-black border-purple-900/50 text-xl focus-visible:ring-purple-500 font-sans"
                  placeholder="Např. Vodáci a.s."
                  autoFocus
                />
              </div>

              <div>
                <label className="text-xs tracking-widest uppercase text-purple-400/60 mb-2 block">Specializace</label>
                <div className="grid grid-cols-3 gap-2">
                  {SPECIALIZATIONS.map(spec => (
                    <button
                      key={spec}
                      onClick={() => setNewSpecialization(spec)}
                      className={`px-3 py-2 text-xs rounded-lg border transition-all text-left ${
                        newSpecialization === spec
                          ? 'border-purple-500 bg-purple-500/20 text-purple-100'
                          : 'border-purple-900/30 text-purple-400/50 hover:border-purple-500/40'
                      }`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs tracking-widest uppercase text-purple-400/60 mb-2 block">Barva firmy v UI</label>
                <div className="flex gap-3 flex-wrap">
                  {COMPANY_COLORS.map(color => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        selectedColor === color ? 'border-white scale-110' : 'border-transparent hover:border-white/40'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <Button
                onClick={handleCreate}
                disabled={!newName.trim()}
                className="w-full h-12 bg-purple-600 hover:bg-purple-500 text-white font-bold uppercase tracking-wider gap-2"
              >
                <Plus className="w-4 h-4" /> Zaregistrovat a Vygenerovat PIN
              </Button>
            </CardContent>
          </Card>

          {/* Generated PIN reveal */}
          <AnimatePresence>
            {generatedPin && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-6 p-8 border border-green-500/50 bg-green-500/5 rounded-xl text-center relative"
              >
                <button
                  onClick={() => setGeneratedPin(null)}
                  className="absolute top-3 right-3 w-6 h-6 rounded bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
                <h3 className="text-green-400 font-bold uppercase tracking-widest mb-2">✓ Firma zaregistrována</h3>
                <p className="text-sm text-green-400/60 mb-6">
                  Předejte tento PIN koordinátorovi firmy <strong className="text-green-300">{generatedCompanyName}</strong>:
                </p>
                <div className="flex items-center justify-center gap-4 mb-4">
                  <KeyRound className="w-8 h-8 text-green-500" />
                  <span className="text-5xl font-black tracking-[0.5em] text-white font-mono">{generatedPin}</span>
                </div>
                <p className="text-[10px] text-green-400/30 uppercase tracking-widest">Tento PIN bude skryt po zavření. Nezapomeňte ho sdělit.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── COMPANIES LIST ── */}
        <div>
          <h2 className="text-3xl font-bold tracking-widest uppercase mb-8">Aktivní Přístupy</h2>

          <div className="space-y-3">
            <AnimatePresence>
              {companies.map((company, idx) => {
                const teamCount = teams.filter(t => t.companyId === company.id).length;
                return (
                  <motion.div
                    key={company.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <Card className="bg-black/50 border-purple-900/30 hover:border-purple-500/40 transition-colors group">
                      <CardContent className="p-5 flex items-center gap-4">
                        {/* Color dot */}
                        <div
                          className="w-3 h-12 rounded-full shrink-0"
                          style={{ backgroundColor: company.color ?? '#a78bfa', boxShadow: `0 0 12px ${company.color ?? '#a78bfa'}50` }}
                        />

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-lg text-white truncate">{company.name}</h4>
                          <p className="text-xs uppercase tracking-widest text-purple-400/50">{company.specialization}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <Users className="w-3 h-3 text-purple-400/40" />
                            <span className="text-[10px] text-purple-400/40">{teamCount} týmů</span>
                          </div>
                        </div>

                        {/* PIN */}
                        <div className="text-right shrink-0">
                          <p className="text-[9px] uppercase tracking-widest text-purple-400/40 mb-1">Access PIN</p>
                          <p className="font-mono text-2xl tracking-[0.3em] font-bold text-purple-100">{company.pin}</p>
                        </div>

                        {/* Delete */}
                        <button
                          onClick={() => { setDeleteTarget(company); setDeleteInput(""); }}
                          className="opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 rounded bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center text-red-400 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {companies.length === 0 && (
              <div className="text-center py-16">
                <Building2 className="w-12 h-12 text-purple-500/20 mx-auto mb-4" />
                <p className="text-purple-400/40">Žádné firmy nebyly zaregistrovány</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Delete confirmation modal */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-card border border-red-500/50 p-8 rounded-2xl shadow-[0_0_60px_rgba(248,113,113,0.15)]"
            >
              <div className="flex items-center gap-3 text-red-400 mb-4">
                <AlertCircle className="w-8 h-8" />
                <h2 className="text-2xl font-bold uppercase tracking-widest">Smazat Firmu</h2>
              </div>
              <p className="text-muted-foreground mb-6">
                Tato akce je nevratná. Firma <strong className="text-white">{deleteTarget.name}</strong> a všechny navázané přístupy budou smazány.
              </p>
              <div className="mb-6">
                <label className="text-xs font-mono text-muted-foreground uppercase mb-2 block">
                  Pro potvrzení opište: <span className="text-white font-bold">{deleteTarget.name}</span>
                </label>
                <Input
                  value={deleteInput}
                  onChange={e => setDeleteInput(e.target.value)}
                  className="border-red-500/30 focus-visible:ring-red-500"
                  autoFocus
                />
              </div>
              <div className="flex gap-4">
                <Button variant="outline" onClick={() => setDeleteTarget(null)} className="flex-1">Zrušit</Button>
                <Button
                  variant="destructive"
                  className="flex-1 bg-red-600 hover:bg-red-500 font-bold"
                  disabled={deleteInput !== deleteTarget.name}
                  onClick={confirmDelete}
                >
                  Trvale Odstranit
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
