'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Cloud, Sun, CloudRain, CloudSnow, Wind, Droplets, Eye, 
  Thermometer, CloudLightning, AlertTriangle, ChevronDown, ChevronUp
} from 'lucide-react';

// Simulated weather for Czech construction sites
interface WeatherData {
  temp: number;
  feelsLike: number;
  condition: 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'snowy' | 'windy';
  windSpeed: number;
  humidity: number;
  visibility: number;
  uvIndex: number;
  description: string;
  constructionAlert: string | null;
  forecast: { day: string; icon: string; high: number; low: number }[];
}

const CONDITIONS = {
  sunny:  { label: 'Jasno',    Icon: Sun,          color: 'text-yellow-400', bg: 'from-yellow-950/30 to-transparent' },
  cloudy: { label: 'Oblačno',  Icon: Cloud,        color: 'text-gray-400',   bg: 'from-gray-900/30 to-transparent' },
  rainy:  { label: 'Déšť',     Icon: CloudRain,    color: 'text-blue-400',   bg: 'from-blue-950/30 to-transparent' },
  stormy: { label: 'Bouřka',   Icon: CloudLightning, color: 'text-purple-400', bg: 'from-purple-950/40 to-transparent' },
  snowy:  { label: 'Sněží',    Icon: CloudSnow,    color: 'text-blue-200',   bg: 'from-blue-950/30 to-transparent' },
  windy:  { label: 'Větrno',   Icon: Wind,         color: 'text-cyan-400',   bg: 'from-cyan-950/30 to-transparent' },
};

const WEATHER_PRESETS: WeatherData[] = [
  {
    temp: 14, feelsLike: 11, condition: 'cloudy', windSpeed: 18, humidity: 65, visibility: 8, uvIndex: 2,
    description: 'Proměnlivá oblačnost, místy přeháňky.',
    constructionAlert: null,
    forecast: [
      { day: 'Dnes', icon: '⛅', high: 14, low: 7 },
      { day: 'Zítra', icon: '🌧️', high: 11, low: 5 },
      { day: 'St', icon: '☀️', high: 16, low: 8 },
      { day: 'Čt', icon: '⛅', high: 13, low: 6 },
      { day: 'Pá', icon: '🌦️', high: 12, low: 7 },
    ],
  },
  {
    temp: 22, feelsLike: 22, condition: 'sunny', windSpeed: 8, humidity: 40, visibility: 15, uvIndex: 7,
    description: 'Jasno a slunečno, ideální podmínky pro stavbu.',
    constructionAlert: null,
    forecast: [
      { day: 'Dnes', icon: '☀️', high: 22, low: 12 },
      { day: 'Zítra', icon: '☀️', high: 24, low: 13 },
      { day: 'St', icon: '⛅', high: 20, low: 11 },
      { day: 'Čt', icon: '🌧️', high: 15, low: 8 },
      { day: 'Pá', icon: '⛅', high: 18, low: 9 },
    ],
  },
  {
    temp: 3, feelsLike: -1, condition: 'windy', windSpeed: 54, humidity: 80, visibility: 4, uvIndex: 0,
    description: 'Silný vítr s nárazy, snížená viditelnost.',
    constructionAlert: 'POZOR: Vítr nad 50 km/h — zakázat práce ve výškách!',
    forecast: [
      { day: 'Dnes', icon: '💨', high: 3, low: -2 },
      { day: 'Zítra', icon: '🌨️', high: 2, low: -4 },
      { day: 'St', icon: '⛅', high: 7, low: 1 },
      { day: 'Čt', icon: '☀️', high: 10, low: 2 },
      { day: 'Pá', icon: '☀️', high: 12, low: 3 },
    ],
  },
];

interface WeatherWidgetProps {
  location?: string;
  projectId?: string;
}

export function WeatherWidget({ location = 'Praha', projectId }: WeatherWidgetProps) {
  const [expanded, setExpanded] = useState(false);
  // Pick a stable preset per project
  const preset = WEATHER_PRESETS[
    projectId ? parseInt(projectId.replace(/\D/g, ''), 10) % WEATHER_PRESETS.length : 0
  ];

  const cond = CONDITIONS[preset.condition];
  const WeatherIcon = cond.Icon;

  return (
    <motion.div
      layout
      className={`rounded-2xl border overflow-hidden bg-gradient-to-b ${cond.bg} ${
        preset.constructionAlert ? 'border-orange-500/40' : 'border-border/30'
      }`}
    >
      {/* Construction alert */}
      <AnimatePresence>
        {preset.constructionAlert && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="flex items-center gap-2 px-3 py-2 bg-orange-500/15 border-b border-orange-500/30"
          >
            <motion.div
              animate={{ rotate: [0, -5, 5, 0] }}
              transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
            >
              <AlertTriangle className="w-4 h-4 text-orange-400 shrink-0" />
            </motion.div>
            <p className="text-[10px] font-bold text-orange-300 leading-tight">{preset.constructionAlert}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main row */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
      >
        <div className={`w-8 h-8 rounded-xl bg-black/20 flex items-center justify-center shrink-0`}>
          <WeatherIcon className={`w-5 h-5 ${cond.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-mono text-muted-foreground/50 uppercase tracking-widest">{location}</p>
          <div className="flex items-center gap-2">
            <span className="text-base font-black text-white">{preset.temp}°C</span>
            <span className={`text-xs ${cond.color}`}>{cond.label}</span>
          </div>
        </div>
        <div className="flex items-center gap-3 text-muted-foreground/50">
          <div className="flex items-center gap-1 text-[10px]">
            <Wind className="w-3 h-3" />
            <span className={preset.windSpeed > 50 ? 'text-orange-400 font-bold' : ''}>{preset.windSpeed} km/h</span>
          </div>
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {/* Expanded details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-3 border-t border-border/20 pt-3">
              {/* Description */}
              <p className="text-xs text-muted-foreground/60">{preset.description}</p>

              {/* Stats grid */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { icon: Thermometer, label: 'Pocitová', value: `${preset.feelsLike}°C`, warn: false },
                  { icon: Droplets,    label: 'Vlhkost',  value: `${preset.humidity}%`,   warn: preset.humidity > 85 },
                  { icon: Eye,         label: 'Viditelnost', value: `${preset.visibility} km`, warn: preset.visibility < 5 },
                  { icon: Wind,        label: 'Vítr',     value: `${preset.windSpeed} km/h`, warn: preset.windSpeed > 50 },
                ].map(({ icon: Icon, label, value, warn }) => (
                  <div key={label} className="flex items-center gap-2 bg-black/20 rounded-xl p-2">
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${warn ? 'text-orange-400' : 'text-muted-foreground/40'}`} />
                    <div>
                      <p className="text-[9px] text-muted-foreground/40 uppercase">{label}</p>
                      <p className={`text-xs font-bold ${warn ? 'text-orange-400' : 'text-white'}`}>{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* 5-day forecast */}
              <div>
                <p className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest mb-2">5denní předpověď</p>
                <div className="flex gap-2">
                  {preset.forecast.map((f) => (
                    <div key={f.day} className="flex-1 flex flex-col items-center gap-1 bg-black/20 rounded-xl p-2">
                      <p className="text-[8px] text-muted-foreground/40 uppercase">{f.day}</p>
                      <span className="text-base">{f.icon}</span>
                      <p className="text-[10px] font-bold text-white">{f.high}°</p>
                      <p className="text-[9px] text-muted-foreground/40">{f.low}°</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
