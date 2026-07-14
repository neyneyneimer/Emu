import React, { useState, useEffect, useRef } from 'react';
import { Activity, Battery, MapPin, Globe, Cpu, Smartphone, RefreshCw, Radio } from 'lucide-react';
import { DeviceState, ThemePalette } from '../types';
import MobileRipple from './MobileRipple';

interface DiagnosticsAppProps {
  deviceState: DeviceState;
  setDeviceState: React.Dispatch<React.SetStateAction<DeviceState>>;
  themeColor: ThemePalette;
}

export default function DiagnosticsApp({ deviceState, setDeviceState, themeColor }: DiagnosticsAppProps) {
  const [coordsQuerying, setCoordsQuerying] = useState(false);
  const [touchCoords, setTouchCoords] = useState<{ x: number; y: number } | null>(null);
  const touchAreaRef = useRef<HTMLDivElement>(null);

  // SVG Wave tracking state for the CPU visualizer
  const [wavePoints, setWavePoints] = useState<number[]>([40, 48, 42, 58, 44, 48, 52, 65, 42, 38]);

  // Read actual client specs
  const [userAgent, setUserAgent] = useState('');
  const [cores, setCores] = useState<number | string>('Unknown');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserAgent(navigator.userAgent);
      setCores(navigator.hardwareConcurrency || 'Multiple');
    }

    // Continuously simulate small changes to the SVG CPU performance wave
    const waveTicker = setInterval(() => {
      setWavePoints(prev => {
        const next = [...prev.slice(1)];
        // Spawns a height related to current CPU state
        const height = Math.min(80, Math.max(10, Math.floor(60 - (deviceState.cpuUsage / 2.5) + (Math.random() * 20 - 10))));
        next.push(height);
        return next;
      });
    }, 450);

    return () => clearInterval(waveTicker);
  }, [deviceState.cpuUsage]);

  const acquireLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      alert('Geolocation API not supported/authorized on this container client.');
      return;
    }

    setCoordsQuerying(true);
    
    // Configure precise lookup
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDeviceState(prev => ({
          ...prev,
          lat: parseFloat(pos.coords.latitude.toFixed(5)),
          lon: parseFloat(pos.coords.longitude.toFixed(5)),
        }));
        setCoordsQuerying(false);
      },
      (err) => {
        console.warn('Geolocation lookup issue: ', err.message);
        // Generates beautiful simulated coordinates if the iframe blocks permissions
        setTimeout(() => {
          setDeviceState(prev => ({
            ...prev,
            lat: 37.77492, // San Francisco
            lon: -122.41942,
          }));
          setCoordsQuerying(false);
        }, 1200);
      },
      { timeout: 8000 }
    );
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!touchAreaRef.current) return;
    const rect = touchAreaRef.current.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    setTouchCoords({ x, y });
  };

  const textColMap: Record<ThemePalette, string> = {
    ocean: 'text-indigo-400',
    iris: 'text-purple-400',
    mint: 'text-emerald-400',
    amber: 'text-amber-400',
    crimson: 'text-rose-400',
    slate: 'text-zinc-400',
  };

  const btnColMap: Record<ThemePalette, string> = {
    ocean: 'bg-indigo-600 hover:bg-indigo-500 text-indigo-100',
    iris: 'bg-purple-600 hover:bg-purple-500 text-purple-100',
    mint: 'bg-emerald-600 hover:bg-emerald-500 text-emerald-100',
    amber: 'bg-amber-600 hover:bg-amber-500 text-amber-100',
    crimson: 'bg-rose-600 hover:bg-rose-500 text-rose-100',
    slate: 'bg-zinc-600 hover:bg-zinc-500 text-zinc-100',
  };

  const wavePath = `M 0,50 Q ${15},${wavePoints[0]} ${30},${wavePoints[1]} T 60,${wavePoints[2]} T 90,${wavePoints[3]} T 120,${wavePoints[4]} T 150,${wavePoints[5]} T 180,${wavePoints[6]} T 210,${wavePoints[7]} L 240,100 L 0,100 Z`;

  return (
    <div className="flex-1 flex flex-col bg-[#121315] overflow-y-auto scroll-container select-none app-ui-no-select">
      
      {/* 1. App Header */}
      <div className="p-4 bg-zinc-900/40 border-b border-zinc-900 shrink-0">
        <div className="flex items-center justify-between text-zinc-100">
          <div className="flex items-center gap-1.5">
            <Activity className={`h-4.5 w-4.5 ${textColMap[themeColor]} animate-pulse`} />
            <h2 className="font-display font-extrabold text-lg tracking-tight">Diagnostic Sandbox</h2>
          </div>
          <span className="text-[10px] text-zinc-400 bg-zinc-805 px-2 py-0.5 rounded-full font-mono">
            API Testbed
          </span>
        </div>
        <p className="text-[10px] text-zinc-500 mt-1">Check how HTML5 APIs report parameters directly inside modern WebView wrappers.</p>
      </div>

      {/* 2. Primary Metrics Cards Grid */}
      <div className="p-4 space-y-4 pb-20">
        
        {/* Core processor diagnostics */}
        <div className="bg-zinc-900/60 border border-zinc-850 p-4 rounded-3xl">
          <div className="flex items-center justify-between mb-3 border-b border-zinc-900 pb-2">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-purple-400" />
              <span className="text-xs font-semibold text-zinc-200">System CPU Kernel</span>
            </div>
            <span className="text-[10px] font-mono text-zinc-500">{cores} Cores Detected</span>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-2">
            <div className="p-2 px-3 rounded-2xl bg-zinc-950 flex flex-col justify-between">
              <span className="text-[9px] text-zinc-500 uppercase font-black">Core Clock Frequency</span>
              <span className="font-mono text-sm text-zinc-300 font-extrabold mt-1">2.95 GHz (Sim)</span>
            </div>
            <div className="p-2 px-3 rounded-2xl bg-zinc-950 flex flex-col justify-between">
              <span className="text-[9px] text-zinc-500 uppercase font-black">Average Core Heat</span>
              <span className="font-mono text-sm font-extrabold mt-1 text-amber-500">44°C (Safe)</span>
            </div>
          </div>

          {/* SVG Wave Visualizer for Processor Activity */}
          <div className="w-full h-16 bg-zinc-950 rounded-2xl overflow-hidden relative border border-zinc-900/60 bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 mt-3 select-none">
            <svg viewBox="0 0 240 100" className="absolute inset-0 w-full h-full fill-none pointer-events-none" preserveAspectRatio="none">
              <path
                d={wavePath}
                className="fill-purple-500/10 stroke-purple-500/50 stroke-[2] transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-3 flex items-center justify-between pointer-events-none">
              <span className="text-[8px] font-mono uppercase font-extrabold text-zinc-500 bg-zinc-950/70 p-1 rounded">Live Ticker Loop</span>
              <span className="text-[14px] font-mono font-black text-purple-400 tracking-tighter">{deviceState.cpuUsage}% LOAD</span>
            </div>
          </div>
        </div>

        {/* Geolocation API lookup block */}
        <div className="bg-zinc-900/60 border border-zinc-850 p-4 rounded-3xl flex flex-col gap-3.5 shadow-sm">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-teal-400" />
              <span className="text-xs font-semibold text-zinc-200">Device Physical Location</span>
            </div>
            <span className="text-[9px] font-bold text-teal-500 uppercase tracking-widest bg-teal-950 px-2 py-0.5 rounded">GPS Link</span>
          </div>

          {deviceState.lat && deviceState.lon ? (
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-2 gap-2 font-mono text-xs p-2.5 bg-zinc-950 rounded-2xl text-zinc-300">
                <div className="flex flex-col">
                  <span className="text-[8px] text-zinc-500 uppercase font-black">Latitude Coords</span>
                  <span className="text-[11.5px] font-semibold tracking-tight mt-0.5">{deviceState.lat} °N</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[8px] text-zinc-500 uppercase font-black">Longitude Coords</span>
                  <span className="text-[11.5px] font-semibold tracking-tight mt-0.5">{deviceState.lon} °W</span>
                </div>
              </div>

              {/* Mock map layout */}
              <div className="w-full h-16 bg-neutral-950/80 border border-zinc-900 rounded-2xl overflow-hidden relative flex items-center justify-center p-3 select-none">
                <Globe className="absolute h-10 w-10 text-zinc-800/40 animate-pulse duration-[5s]" />
                <span className="text-[9px] font-mono text-zinc-400 text-center relative z-10 font-bold leading-normal">
                  Location Verified! Simulated map center:<br/>
                  <span className="text-teal-400 font-extrabold">San Francisco Grid Map</span>
                </span>
                <span className="absolute top-1 right-2 text-[8px] text-zinc-600 font-semibold font-mono">100m Radius</span>
              </div>
            </div>
          ) : (
            <div className="text-center p-4">
              <p className="text-[11px] text-zinc-400 mb-2.5">
                Acquire device location. If frame permission is blocked, we will automatically inject beautiful simulated San Francisco coordinates.
              </p>
              
              <MobileRipple
                onClick={acquireLocation}
                disabled={coordsQuerying}
                className={`py-2 px-4 rounded-xl text-xs font-bold leading-none inline-flex items-center justify-center gap-1.5 duration-100 ${btnColMap[themeColor]}`}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${coordsQuerying ? 'animate-spin' : ''}`} />
                <span>{coordsQuerying ? 'Querying GPS...' : 'Acquire GPS Geolocation'}</span>
              </MobileRipple>
            </div>
          )}
        </div>

        {/* Interactive touch tracker sensory center */}
        <div className="bg-zinc-900/60 border border-zinc-850 p-4 rounded-3xl">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-2 mb-3">
            <div className="flex items-center gap-2">
              <Radio className="h-4 w-4 text-rose-400" />
              <span className="text-xs font-semibold text-zinc-200">Multitouch Sensory Radar</span>
            </div>
            <span className="text-[9px] font-mono text-zinc-500 uppercase font-bold tracking-tight">Active Canvas</span>
          </div>

          <p className="text-[10px] text-zinc-450 mb-3 leading-normal">
            Drag or tap your finger inside the canvas below to map coordinates live in pixel coordinates. Excellent touch debugger.
          </p>

          <div
            ref={touchAreaRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setTouchCoords(null)}
            className="w-full h-24 bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden relative flex items-center justify-center cursor-crosshair select-none touch-none"
          >
            {touchCoords ? (
              <div className="relative w-full h-full">
                {/* Visual coordinate target lines */}
                <div className="absolute top-0 bottom-0 border-l border-zinc-900" style={{ left: touchCoords.x }} />
                <div className="absolute left-0 right-0 border-t border-zinc-900" style={{ top: touchCoords.y }} />
                
                {/* Glowing finger point mock indicator */}
                <div
                  className="absolute h-5 w-5 -ml-2.5 -mt-2.5 rounded-full bg-violet-500/20 border-2 border-violet-400 flex items-center justify-center animate-ping"
                  style={{ left: touchCoords.x, top: touchCoords.y }}
                />
                <div
                  className="absolute h-2 w-2 -ml-1 -mt-1 rounded-full bg-violet-400"
                  style={{ left: touchCoords.x, top: touchCoords.y }}
                />

                <span className="absolute bottom-2 left-3 font-mono text-[9px] text-violet-400 bg-zinc-950/80 p-1 px-1.5 rounded border border-zinc-900 leading-none">
                  X: {touchCoords.x}px • Y: {touchCoords.y}px
                </span>
              </div>
            ) : (
              <span className="text-[9px] font-bold text-zinc-650 tracking-widest uppercase animate-pulse">Touch Canvas Here</span>
            )}
          </div>
        </div>

        {/* UserAgent & Client Specs Summary */}
        <div className="bg-zinc-900/60 border border-zinc-850 p-4 rounded-3xl flex flex-col gap-2.5 select-text">
          <div className="flex items-center gap-2 border-b border-zinc-900 pb-2 mb-1">
            <Smartphone className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-semibold text-zinc-200">System Kernel Details</span>
          </div>

          <div className="flex flex-col gap-1.5 font-mono text-[10px] text-zinc-400">
            <div className="flex items-start justify-between gap-4">
              <span className="text-zinc-500 font-bold uppercase shrink-0">Client Kern</span>
              <span className="text-zinc-300 text-right leading-tight select-all truncate max-w-xs">{userAgent}</span>
            </div>
            <div className="flex items-center justify-between border-t border-zinc-900/50 pt-1.5">
              <span className="text-zinc-500 font-bold uppercase">Online Interface</span>
              <span className={deviceState.isOnline ? 'text-emerald-400' : 'text-zinc-500'}>
                {deviceState.isOnline ? 'ACTIVE (Online)' : 'OFFLINE'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500 font-bold uppercase">Frame Mode config</span>
              <span className="text-zinc-350">{themeColor.toUpperCase()} theme</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
