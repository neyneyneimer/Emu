import React from 'react';
import { Settings, ShieldAlert, Palette, Sliders, Smartphone, Check, Trash2 } from 'lucide-react';
import { AppSettings, ThemePalette } from '../types';
import MobileRipple from './MobileRipple';

interface SettingsAppProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  onClearData: () => void;
}

const PALETTES: { id: ThemePalette; name: string; color: string; bg: string }[] = [
  { id: 'iris', name: 'Iris Flower', color: 'bg-purple-500', bg: 'bg-purple-950/20 border-purple-800/30' },
  { id: 'ocean', name: 'Ocean Sky', color: 'bg-indigo-500', bg: 'bg-indigo-950/20 border-indigo-800/30' },
  { id: 'mint', name: 'Mint Sage', color: 'bg-emerald-500', bg: 'bg-emerald-950/20 border-emerald-800/30' },
  { id: 'amber', name: 'Amber Sand', color: 'bg-amber-500', bg: 'bg-amber-950/20 border-amber-800/30' },
  { id: 'crimson', name: 'Crimson Soil', color: 'bg-rose-500', bg: 'bg-rose-950/20 border-rose-800/30' },
  { id: 'slate', name: 'Slate Gray', color: 'bg-zinc-500', bg: 'bg-zinc-950/20 border-zinc-800/30' },
];

export default function SettingsApp({ settings, setSettings, onClearData }: SettingsAppProps) {
  
  const handleToggleFrame = (mode: 'frame' | 'fullscreen') => {
    setSettings(prev => ({ ...prev, deviceFrameMode: mode }));
  };

  const handleToggleHaptics = () => {
    setSettings(prev => ({
      ...prev,
      soundTouchEffects: !prev.soundTouchEffects,
      vibrationStrength: !prev.soundTouchEffects ? 60 : 0
    }));
  };

  const handlePaletteSelect = (pal: ThemePalette) => {
    setSettings(prev => ({ ...prev, themeColor: pal }));
    
    // Quick haptic pulse to confirm theme swap
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(35);
      } catch (err) {}
    }
  };

  const themeTextCol = {
    ocean: 'text-indigo-400',
    iris: 'text-purple-400',
    mint: 'text-emerald-400',
    amber: 'text-amber-400',
    crimson: 'text-rose-400',
    slate: 'text-zinc-400',
  }[settings.themeColor];

  return (
    <div className="flex-1 flex flex-col bg-[#121315] select-none app-ui-no-select max-h-full overflow-y-auto scroll-container">
      
      {/* 1. Header */}
      <div className="p-4 bg-zinc-900/40 border-b border-zinc-900 shrink-0">
        <div className="flex items-center gap-1.5 text-zinc-100">
          <Settings className={`h-4.5 w-4.5 ${themeTextCol}`} />
          <h2 className="font-display font-extrabold text-lg tracking-tight">System Settings</h2>
        </div>
        <p className="text-[10px] text-zinc-500 mt-1">Adjust haptic triggers, layout viewports, and custom colors.</p>
      </div>

      {/* 2. Options Block */}
      <div className="p-4 space-y-4 pb-20">
        
        {/* Dynamic Theme Color Picker */}
        <div className="bg-zinc-900/60 border border-zinc-850 p-4 rounded-3xl">
          <div className="flex items-center gap-2 border-b border-zinc-900 pb-2 mb-3.5">
            <Palette className="h-4 w-4 text-purple-400" />
            <span className="text-xs font-semibold text-zinc-200">Material You Theme</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {PALETTES.map((pal) => (
              <button
                key={pal.id}
                onClick={() => handlePaletteSelect(pal.id)}
                className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                  settings.themeColor === pal.id
                    ? 'bg-zinc-900 border-violet-500/30'
                    : 'bg-zinc-950/40 border-zinc-805 hover:bg-zinc-900'
                }`}
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <span className={`h-4.5 w-4.5 rounded-full shrink-0 ${pal.color}`} />
                  <span className="text-[10.5px] font-semibold text-zinc-300 truncate">{pal.name}</span>
                </div>
                
                {settings.themeColor === pal.id && (
                  <Check className="h-4 w-4 text-violet-400 shrink-0 stroke-[3.5]" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Viewport Frame Mode Options */}
        <div className="bg-zinc-900/60 border border-zinc-850 p-4 rounded-3xl">
          <div className="flex items-center gap-2 border-b border-zinc-900 pb-2 mb-3">
            <Smartphone className="h-4 w-4 text-rose-400" />
            <span className="text-xs font-semibold text-zinc-200">Screen Layout Wrapper</span>
          </div>

          <p className="text-[10px] text-zinc-540 mb-3 leading-normal">
            Toggle framing behavior: rendering the Android device model around the workspace, or expanding standalone edge-to-edge.
          </p>

          <div className="grid grid-cols-2 gap-2 bg-zinc-950 border border-zinc-850 p-1 rounded-2xl">
            <button
              onClick={() => handleToggleFrame('frame')}
              className={`py-2 px-3 rounded-xl font-bold text-[10px] transition-all leading-none ${
                settings.deviceFrameMode === 'frame'
                  ? 'bg-zinc-800 text-zinc-100 shadow'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Device Mockup
            </button>
            <button
              onClick={() => handleToggleFrame('fullscreen')}
              className={`py-2 px-3 rounded-xl font-bold text-[10px] transition-all leading-none ${
                settings.deviceFrameMode === 'fullscreen'
                  ? 'bg-zinc-800 text-zinc-100 shadow'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Standalone Page
            </button>
          </div>
        </div>

        {/* Tactile and Audio controls */}
        <div className="bg-zinc-900/60 border border-zinc-850 p-4 rounded-3xl select-none">
          <div className="flex items-center gap-2 border-b border-zinc-900 pb-2 mb-3.5">
            <Sliders className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-semibold text-zinc-200">Device Tactile Simulation</span>
          </div>

          <div className="flex items-center justify-between text-xs py-1">
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold text-zinc-200">Sensory Tap Feedback (Haptics)</span>
              <span className="text-[9px] text-zinc-500 mt-0.5">Vibrates the frame elements upon mouse events</span>
            </div>

            <button
              onClick={handleToggleHaptics}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors relative duration-200 ${
                settings.soundTouchEffects ? 'bg-violet-600' : 'bg-zinc-800'
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-zinc-100 shadow transition-transform duration-200 ${
                  settings.soundTouchEffects ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {settings.soundTouchEffects && (
            <div className="mt-3.5 pt-3 border-t border-zinc-900 flex flex-col gap-1.5 self-center">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-zinc-500 uppercase font-black tracking-tight">Vibration Intensity</span>
                <span className="font-mono text-zinc-300 font-extrabold">{settings.vibrationStrength} ms pulse</span>
              </div>
              <input
                type="range"
                min="10"
                max="150"
                value={settings.vibrationStrength}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setSettings(prev => ({ ...prev, vibrationStrength: val }));
                }}
                className="w-full accent-violet-500 h-1 bg-zinc-950 rounded-lg cursor-pointer outline-none"
              />
            </div>
          )}
        </div>

        {/* Database Clean / Wipe settings */}
        <div className="bg-rose-950/15 border border-rose-900/30 p-4 rounded-3xl">
          <div className="flex items-center gap-2 border-b border-rose-950/30 pb-2 mb-3">
            <ShieldAlert className="h-4 w-4 text-rose-400" />
            <span className="text-xs font-semibold text-rose-300">Hard Memory Diagnostics</span>
          </div>

          <p className="text-[10px] text-rose-400/80 mb-3 leading-normal">
            Caution: Wiping sandbox parameters deletes all Keep Notes, checklists, priority tasks and resets settings to default value.
          </p>

          <MobileRipple
            onClick={() => {
              if (confirm('Verify that you wish to wipe out the database sandbox completely?')) {
                onClearData();
                alert('Database completely formatted!');
              }
            }}
            className="rounded-2xl bg-red-600 hover:bg-red-500 text-zinc-100 py-3 flex items-center justify-center text-xs font-bold leading-none gap-1.5 select-none"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Format Database Keys</span>
          </MobileRipple>
        </div>

      </div>

    </div>
  );
}
