import React, { useEffect, useState } from 'react';
import { Wifi, Battery, BatteryCharging, Signal, ChevronLeft, Circle, Square } from 'lucide-react';
import { DeviceState, AppSettings } from '../types';

interface AndroidFrameProps {
  children: React.ReactNode;
  deviceState: DeviceState;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  onHomePress: () => void;
  onBackPress: () => void;
  onRecentsPress: () => void;
  currentAppId: string;
}

export default function AndroidFrame({
  children,
  deviceState,
  settings,
  setSettings,
  onHomePress,
  onBackPress,
  onRecentsPress,
  currentAppId,
}: AndroidFrameProps) {
  const [time, setTime] = useState('');

  // Update status bar system clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // conversion of 0 to 12
      setTime(`${hours}:${minutes} ${ampm}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  const isFullscreen = settings.deviceFrameMode === 'fullscreen';

  // Helper inside frame or fullscreen
  const layoutContent = (
    <div className="flex flex-col h-full w-full bg-zinc-950 text-zinc-100 overflow-hidden relative">
      {/* 1. Android Top Status Bar */}
      <div className="h-7 px-4 pt-1 flex items-center justify-between text-[11px] font-medium tracking-wide bg-zinc-950/90 text-zinc-300 border-b border-zinc-900/40 select-none z-40 app-ui-no-select shrink-0">
        <div className="flex items-center gap-1 font-semibold text-zinc-200">
          <span>{time}</span>
        </div>
        
        {/* Notch Punch hole for high-fidelity phone mock when in frame mode */}
        {!isFullscreen && (
          <div className="absolute left-1/2 -translate-x-1/2 top-1.5 w-3.5 h-3.5 rounded-full bg-zinc-900 border border-zinc-800 pointer-events-none z-50 shadow-inner" />
        )}

        <div className="flex items-center gap-1.5 text-zinc-300">
          {deviceState.isOnline ? (
            <span className="text-[9px] px-1 bg-violet-950 text-violet-300 ring-1 ring-violet-800 rounded font-bold uppercase tracking-tighter">
              {deviceState.networkType}
            </span>
          ) : (
            <span className="text-[9px] px-1 bg-red-950 text-red-300 ring-1 ring-red-800 rounded font-bold uppercase tracking-tighter">
              Offline
            </span>
          )}
          <Signal className="h-3.5 w-3.5 stroke-[2.5]" />
          <Wifi className="h-3.5 w-3.5 stroke-[2.5]" />
          <div className="flex items-center gap-0.5 ml-1">
            <span className="text-[10px] tabular-nums font-semibold">{deviceState.batteryLevel}%</span>
            {deviceState.isCharging ? (
              <BatteryCharging className="h-4 w-4 text-emerald-400 stroke-[2.5]" />
            ) : (
              <Battery className="h-4 w-4 text-zinc-300 stroke-[2]" />
            )}
          </div>
        </div>
      </div>

      {/* 2. Primary App Container */}
      <div className="flex-1 overflow-hidden relative flex flex-col">
        {children}
      </div>

      {/* 3. Operational Android System 3-Button Nav bar */}
      <div className="h-12 bg-zinc-950/95 border-t border-zinc-900/60 flex items-center justify-around select-none z-40 app-ui-no-select shrink-0 pb-safe">
        {/* Back Button */}
        <button
          onClick={onBackPress}
          className="p-3 text-zinc-400 hover:text-zinc-100 active:scale-90 transition-transform flex items-center justify-center rounded-full hover:bg-zinc-900 duration-100"
          title="Back"
        >
          <ChevronLeft className="h-5 w-5 stroke-[2.5]" />
        </button>

        {/* Home Button */}
        <button
          onClick={onHomePress}
          className="p-3 text-zinc-400 hover:text-zinc-100 active:scale-90 transition-transform flex items-center justify-center rounded-full hover:bg-zinc-900 duration-100"
          title="Home"
        >
          <Circle className="h-4 w-4 fill-zinc-400 stroke-[3]" />
        </button>

        {/* Recents Button */}
        <button
          onClick={onRecentsPress}
          className="p-3 text-zinc-400 hover:text-zinc-100 active:scale-90 transition-transform flex items-center justify-center rounded-full hover:bg-zinc-900 duration-100"
          title="Apps Overview"
        >
          <Square className="h-4 w-4 stroke-[3]" />
        </button>
      </div>
    </div>
  );

  if (isFullscreen) {
    return (
      <div className="h-screen w-screen overflow-hidden bg-zinc-950/50">
        {layoutContent}
      </div>
    );
  }

  // Desktop Android physical chassis rendering
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 overflow-y-auto scroll-container select-none app-ui-no-select">
      
      {/* Wrapper containing the responsive phone and toggle info */}
      <div className="max-w-md w-full flex flex-col items-center">
        
        {/* Phone Frame */}
        <div className="relative w-full max-w-[375px] h-[780px] bg-zinc-950 rounded-[48px] p-2.5 shadow-[0_0_80px_rgba(0,0,0,0.85)] border-[8px] border-zinc-800 ring-2 ring-zinc-700/50 outline outline-4 outline-zinc-900/20 overflow-hidden flex flex-col">
          
          {/* External Left Volume Keys */}
          <div className="absolute left-[-11px] top-32 w-1.5 h-16 bg-zinc-700 rounded-l" />
          <div className="absolute left-[-11px] top-52 w-1.5 h-12 bg-zinc-700 rounded-l" />

          {/* External Right Power Key */}
          <div className="absolute right-[-11px] top-40 w-1.5 h-14 bg-zinc-700 rounded-r" />

          {/* Core Embedded Display screen */}
          <div className="flex-1 w-full h-full rounded-[38px] overflow-hidden relative flex flex-col bg-zinc-900 border border-zinc-900">
            {layoutContent}
          </div>
        </div>

        {/* Under-device status switcher bar */}
        <div className="mt-5 w-full max-w-[360px] bg-zinc-900/80 border border-zinc-800 rounded-2xl p-3 px-4 flex items-center justify-between text-xs text-zinc-400 shadow-xl">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-zinc-300">Android 14 (API 34)</span>
          </div>

          <button
            onClick={() => {
              setSettings((prev) => ({
                ...prev,
                deviceFrameMode: 'fullscreen',
              }));
            }}
            className="text-[10px] font-semibold py-1 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 rounded-lg active:scale-95 transition-transform"
          >
            Switch to Fullscreen
          </button>
        </div>
      </div>
    </div>
  );
}
