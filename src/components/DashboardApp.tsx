import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Sun, Moon, CloudSun, Search, FileText, CheckSquare, Activity, Settings,
  Wifi, Bluetooth, Volume2, ShieldAlert, Navigation, Lightbulb, Battery
} from 'lucide-react';
import MobileRipple from './MobileRipple';
import { DeviceState, AppSettings } from '../types';

interface DashboardAppProps {
  deviceState: DeviceState;
  setDeviceState: React.Dispatch<React.SetStateAction<DeviceState>>;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  onLaunchApp: (appId: string) => void;
  quickSettingsOpen: boolean;
  setQuickSettingsOpen: (open: boolean) => void;
  notesCount: number;
  tasksCount: number;
}

export default function DashboardApp({
  deviceState,
  setDeviceState,
  settings,
  setSettings,
  onLaunchApp,
  quickSettingsOpen,
  setQuickSettingsOpen,
  notesCount,
  tasksCount,
}: DashboardAppProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [greeting, setGreeting] = useState('Welcome');
  
  // Custom weather simulator
  const [weatherCelsius, setWeatherCelsius] = useState(24);
  const [weatherCondition, setWeatherCondition] = useState<'sunny' | 'cloudy' | 'rainy'>('sunny');

  useEffect(() => {
    const hours = new Date().getHours();
    if (hours < 12) setGreeting('Good Morning ☀️');
    else if (hours < 18) setGreeting('Good Afternoon 🌤️');
    else setGreeting('Good Evening 🌙');

    // Simulate occasional performance variation (ram and cpu jumps slightly)
    const interval = setInterval(() => {
      setDeviceState((prev) => {
        const cpuAdj = Math.floor(Math.random() * 12) - 6;
        const ramAdj = Math.floor(Math.random() * 4) - 2;
        return {
          ...prev,
          cpuUsage: Math.max(10, Math.min(95, prev.cpuUsage + cpuAdj)),
          ramUsage: Math.max(30, Math.min(90, prev.ramUsage + ramAdj)),
        };
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [setDeviceState]);

  // Handle setting palette toggles
  const currentPalette = settings.themeColor;

  const colorConfig: Record<string, { bg: string, text: string, accent: string, gradient: string }> = {
    ocean: { bg: 'bg-indigo-600', text: 'text-indigo-400', accent: 'border-indigo-500/30', gradient: 'from-blue-600 to-indigo-900' },
    iris: { bg: 'bg-purple-600', text: 'text-purple-400', accent: 'border-purple-500/30', gradient: 'from-purple-600 to-indigo-950' },
    mint: { bg: 'bg-emerald-600', text: 'text-emerald-400', accent: 'border-emerald-500/30', gradient: 'from-teal-600 to-emerald-950' },
    amber: { bg: 'bg-amber-600', text: 'text-amber-400', accent: 'border-amber-500/30', gradient: 'from-amber-600 to-orange-950' },
    crimson: { bg: 'bg-rose-600', text: 'text-rose-400', accent: 'border-rose-500/30', gradient: 'from-rose-600 to-red-950' },
    slate: { bg: 'bg-zinc-600', text: 'text-zinc-400', accent: 'border-zinc-500/30', gradient: 'from-zinc-700 to-zinc-950' },
  };

  const palette = colorConfig[currentPalette] || colorConfig.iris;

  return (
    <div className="flex-1 flex flex-col justify-start px-4 pt-4 pb-2 bg-gradient-to-b from-zinc-950 via-[#101114] to-[#0a0a0c] overflow-y-auto scroll-container select-none app-ui-no-select relative">
      
      {/* Dynamic Background Flashlight Glow */}
      {flashlightOn && (
        <div className="absolute top-0 left-0 right-0 h-40 bg-white/5 blur-3xl rounded-full pointer-events-none z-0" />
      )}

      {/* 1. Android Header Search & Quick Settings Icon */}
      <div className="flex items-center gap-3 bg-zinc-900/40 border border-zinc-800/60 rounded-full py-1.5 px-4 z-10 shrink-0 mb-4 shadow-sm backdrop-blur-sm">
        <Search className="text-zinc-500 h-4 w-4" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search apps, notes, tasks..."
          className="flex-1 text-sm bg-transparent outline-none text-zinc-200 placeholder-zinc-500 selection:bg-purple-500/30"
        />
        <MobileRipple
          onClick={() => setQuickSettingsOpen(!quickSettingsOpen)}
          className="p-1 rounded-full text-zinc-400 hover:text-zinc-200"
        >
          <div className="h-6 w-6 flex items-center justify-center relative">
            <span className={`absolute h-2 w-2 rounded-full bg-violet-500 -top-0.5 -right-0.5 ${quickSettingsOpen ? 'hidden' : 'animate-ping'}`} />
            <span className={`absolute h-2 w-2 rounded-full bg-violet-500 -top-0.5 -right-0.5 ${quickSettingsOpen ? 'hidden' : ''}`} />
            <Settings className="h-4 w-4" />
          </div>
        </MobileRipple>
      </div>

      {/* 2. Quick Settings Drawer overlay panel */}
      {quickSettingsOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="p-3 bg-zinc-900 border border-zinc-800 rounded-3xl z-30 mb-4 shadow-2xl flex flex-col gap-3.5"
        >
          <div className="flex items-center justify-between px-1 border-b border-zinc-800/50 pb-2">
            <span className="text-[11px] uppercase font-bold text-zinc-500 tracking-wider">Quick Settings Panel</span>
            <span className="text-[10px] text-zinc-400 bg-zinc-800 py-0.5 px-2 rounded-full">Material You</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {/* Wi-Fi Control */}
            <MobileRipple
              onClick={() => {
                setDeviceState(prev => ({ ...prev, isOnline: !prev.isOnline, networkType: !prev.isOnline ? 'Wifi 6' : 'offline' }));
              }}
              className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                deviceState.isOnline
                  ? 'bg-violet-600/10 border-violet-500/40 text-violet-300'
                  : 'bg-zinc-950/40 border-zinc-800/80 text-zinc-600'
              }`}
            >
              <Wifi className="h-4.5 w-4.5" />
              <span className="text-[11px] font-semibold">Wi-Fi</span>
              <span className="text-[8px] opacity-75">{deviceState.isOnline ? 'Connected' : 'Disabled'}</span>
            </MobileRipple>

            {/* Flashlight Control */}
            <MobileRipple
              onClick={() => setFlashlightOn(!flashlightOn)}
              className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                flashlightOn
                  ? 'bg-amber-600/10 border-amber-500/40 text-amber-300'
                  : 'bg-zinc-950/40 border-zinc-800/80 text-zinc-600'
              }`}
            >
              <Lightbulb className="h-4.5 w-4.5" />
              <span className="text-[11px] font-semibold">Flashlight</span>
              <span className="text-[8px] opacity-75">{flashlightOn ? 'Glowing' : 'Off'}</span>
            </MobileRipple>

            {/* Haptics Switcher */}
            <MobileRipple
              onClick={() => {
                setSettings(prev => ({
                  ...prev,
                  soundTouchEffects: !prev.soundTouchEffects,
                  vibrationStrength: prev.soundTouchEffects ? 0 : 60,
                }));
              }}
              className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                settings.soundTouchEffects
                  ? 'bg-emerald-600/10 border-emerald-500/40 text-emerald-300'
                  : 'bg-zinc-950/40 border-zinc-800/80 text-zinc-600'
              }`}
            >
              <Volume2 className="h-4.5 w-4.5" />
              <span className="text-[11px] font-semibold">Tactile</span>
              <span className="text-[8px] opacity-75">{settings.soundTouchEffects ? 'Haptics ON' : 'Off'}</span>
            </MobileRipple>
          </div>
        </motion.div>
      )}

      {/* 3. Welcome Banner & System Status Metrics */}
      <div className="flex flex-col mb-4 z-10 shrink-0">
        <h1 className="text-2xl font-display font-extrabold text-zinc-100 tracking-tight leading-tight">
          {greeting}
        </h1>
        <p className="text-xs text-zinc-400 font-medium">
          Welcome to your high-fidelity Android web sandbox.
        </p>
      </div>

      {/* 4. Beautiful Material BENTO Widgets Grid */}
      <div className="grid grid-cols-2 gap-3 mb-5 z-10 shrink-0 select-none">
        
        {/* Weather Widget (Dynamic Gradient) */}
        <div
          onClick={() => {
            // Cycle weather status on clicking weather widget (fun gesture)
            if (weatherCondition === 'sunny') {
              setWeatherCondition('cloudy');
              setWeatherCelsius(19);
            } else if (weatherCondition === 'cloudy') {
              setWeatherCondition('rainy');
              setWeatherCelsius(14);
            } else {
              setWeatherCondition('sunny');
              setWeatherCelsius(28);
            }
          }}
          className={`col-span-1 rounded-[24px] p-4 bg-gradient-to-br ${
            weatherCondition === 'sunny'
              ? 'from-amber-500/20 to-orange-600/5 border border-amber-500/20 text-amber-200'
              : weatherCondition === 'cloudy'
              ? 'from-sky-500/10 to-indigo-900/10 border border-sky-800/30 text-sky-200'
              : 'from-blue-600/20 to-indigo-950/50 border border-blue-500/20 text-blue-300'
          } flex flex-col justify-between h-[104px] cursor-pointer hover:opacity-95 transition-all shadow-sm active:scale-[0.98] duration-100`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider uppercase opacity-75">San Francisco</span>
            {weatherCondition === 'sunny' ? (
              <Sun className="h-5 w-5 text-amber-400 stroke-[2.5] animate-spin" style={{ animationDuration: '20s' }} />
            ) : weatherCondition === 'cloudy' ? (
              <CloudSun className="h-5 w-5 text-sky-300 stroke-[2]" />
            ) : (
              <span className="text-xl animate-pulse">🌧️</span>
            )}
          </div>
          <div>
            <div className="text-2xl font-display font-extrabold tracking-tighter tabular-nums leading-none">
              {weatherCelsius}°C
            </div>
            <div className="text-[10px] opacity-80 font-medium tracking-tight mt-0.5">
              {weatherCondition === 'sunny' ? 'Mostly Sunny • Tap' : weatherCondition === 'cloudy' ? 'Cloudy Weather • Tap' : 'Rainy Showers • Tap'}
            </div>
          </div>
        </div>

        {/* Diagnostics Mini Health Widget */}
        <div
          onClick={() => onLaunchApp('diagnostics')}
          className="col-span-1 border border-zinc-800/80 bg-zinc-900/30 rounded-[24px] p-4 flex flex-col justify-between h-[104px] cursor-pointer hover:bg-zinc-900/40 active:scale-[0.98] transition-transform duration-100 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider uppercase text-zinc-500">System Activity</span>
            <Activity className={`h-4 w-4 ${palette.text}`} />
          </div>
          
          <div className="flex flex-col gap-1.5 mt-2">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-zinc-400 font-medium">RAM Usage</span>
              <span className="font-mono text-zinc-300 font-semibold">{deviceState.ramUsage}%</span>
            </div>
            <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className={`h-full ${palette.bg} transition-all duration-1000`}
                style={{ width: `${deviceState.ramUsage}%` }}
              />
            </div>
            
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-zinc-400 font-medium">CPU Core</span>
              <span className="font-mono text-zinc-300 font-semibold">{deviceState.cpuUsage}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Android Launcher Applications Drawer */}
      <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-3 z-10 shrink-0 px-1 select-none">
        Applications Directory
      </h3>

      <div className="grid grid-cols-4 gap-x-2 gap-y-4 mb-8 z-10 shrink-0 select-none">
        
        {/* APP 1: KEEP NOTES */}
        <div className="flex flex-col items-center">
          <MobileRipple
            onClick={() => onLaunchApp('notes')}
            className="h-14 w-14 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-md hover:scale-105 transition-transform"
          >
            <div className="relative">
              <FileText className="h-6 w-6 stroke-[2]" />
              {notesCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-zinc-950 font-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-mono leading-none border border-zinc-950">
                  {notesCount}
                </span>
              )}
            </div>
          </MobileRipple>
          <span className="text-[11px] font-semibold text-zinc-300 mt-2 tracking-wide text-center truncate w-full">Notes</span>
        </div>

        {/* APP 2: TASK PLANNER */}
        <div className="flex flex-col items-center">
          <MobileRipple
            onClick={() => onLaunchApp('tasks')}
            className="h-14 w-14 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-md hover:scale-105 transition-transform"
          >
            <div className="relative">
              <CheckSquare className="h-6 w-6 stroke-[2]" />
              {tasksCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-indigo-500 text-zinc-100 font-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-mono leading-none border border-zinc-950">
                  {tasksCount}
                </span>
              )}
            </div>
          </MobileRipple>
          <span className="text-[11px] font-semibold text-zinc-300 mt-2 tracking-wide text-center truncate w-full">Tasks</span>
        </div>

        {/* APP 3: DEVICE HEALTH */}
        <div className="flex flex-col items-center">
          <MobileRipple
            onClick={() => onLaunchApp('diagnostics')}
            className="h-14 w-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-md hover:scale-105 transition-transform"
          >
            <Activity className="h-6 w-6 stroke-[2]" />
          </MobileRipple>
          <span className="text-[11px] font-semibold text-zinc-300 mt-2 tracking-wide text-center truncate w-full">Device Stats</span>
        </div>

        {/* APP 4: SETTINGS */}
        <div className="flex flex-col items-center">
          <MobileRipple
            onClick={() => onLaunchApp('settings')}
            className="h-14 w-14 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shadow-md hover:scale-105 transition-transform"
          >
            <Settings className="h-6 w-6 stroke-[2]" />
          </MobileRipple>
          <span className="text-[11px] font-semibold text-zinc-300 mt-2 tracking-wide text-center truncate w-full">Settings</span>
        </div>
      </div>

      {/* 6. Dynamic System Logs / Mock Android Terminal Logging Container */}
      <div className="mt-auto border border-zinc-900 bg-zinc-950/40 p-3 rounded-2xl z-10 select-none pointer-events-none">
        <div className="flex items-center gap-1.5 text-[9px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-900 pb-1.5 mb-1.5 font-mono">
          <ShieldAlert className="h-3 w-3 text-violet-500" />
          <span>Active WebView Event Logger</span>
        </div>
        <div className="flex flex-col gap-0.5 font-mono text-[9px] text-zinc-500">
          <div className="flex items-center justify-between">
            <span>[info] render_target_mode</span>
            <span className="text-zinc-400">{settings.deviceFrameMode}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>[info] haptic_support</span>
            <span className={settings.soundTouchEffects ? 'text-emerald-500' : 'text-zinc-600'}>
              {settings.soundTouchEffects ? 'active' : 'idle'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>[info] viewport_dimensions</span>
            <span>{deviceState.width}x{deviceState.height} dp</span>
          </div>
        </div>
      </div>

    </div>
  );
}
