import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, Trash2, X, Smartphone, Play } from 'lucide-react';

import AndroidFrame from './components/AndroidFrame';
import DashboardApp from './components/DashboardApp';
import NotesApp from './components/NotesApp';
import TaskApp from './components/TaskApp';
import DiagnosticsApp from './components/DiagnosticsApp';
import SettingsApp from './components/SettingsApp';

import { DeviceState, AppSettings, ThemePalette } from './types';

export default function App() {
  // Current app routing state: 'home' | 'notes' | 'tasks' | 'diagnostics' | 'settings'
  const [currentAppId, setCurrentAppId] = useState<string>('home');
  const [quickSettingsOpen, setQuickSettingsOpen] = useState(false);
  const [recentsOpen, setRecentsOpen] = useState(false);

  // Notes and Tasks counts for homescreen dynamic badges
  const [notesCount, setNotesCount] = useState(0);
  const [tasksCount, setTasksCount] = useState(0);

  // App History stack for standard Back button transitions
  const [appHistory, setAppHistory] = useState<string[]>(['home']);

  // Dynamic Device simulation states
  const [deviceState, setDeviceState] = useState<DeviceState>({
    batteryLevel: 92,
    isCharging: false,
    isOnline: true,
    networkType: 'Wifi 6',
    width: 360,
    height: 740,
    orientation: 'portrait',
    lat: null,
    lon: null,
    ramUsage: 48,
    cpuUsage: 14,
  });

  // Material You Custom User settings persistence
  const [settings, setSettings] = useState<AppSettings>({
    themeColor: 'iris',
    isDarkMode: true,
    vibrationStrength: 60,
    soundTouchEffects: true,
    deviceFrameMode: 'frame',
  });

  // Load baseline settings & monitor dimensions
  useEffect(() => {
    // 1. Initial screen properties
    const updateDimensions = () => {
      setDeviceState((prev) => ({
        ...prev,
        width: window.innerWidth,
        height: window.innerHeight,
        orientation: window.innerHeight > window.innerWidth ? 'portrait' : 'landscape',
      }));
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);

    // 2. Battery Status API integration
    if (typeof navigator !== 'undefined' && 'getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        const updateBattery = () => {
          setDeviceState((prev) => ({
            ...prev,
            batteryLevel: Math.round(battery.level * 100),
            isCharging: battery.charging,
          }));
        };
        updateBattery();
        battery.addEventListener('levelchange', updateBattery);
        battery.addEventListener('chargingchange', updateBattery);
      });
    } else {
      // Offline fallback: simulate active slow discharge & power link
      const batterySim = setInterval(() => {
        setDeviceState((prev) => {
          const nextLevel = prev.isCharging
            ? Math.min(100, prev.batteryLevel + 1)
            : Math.max(1, prev.batteryLevel - 1);
          return { ...prev, batteryLevel: nextLevel };
        });
      }, 60000);
      return () => clearInterval(batterySim);
    }

    // 3. Online/Offline status hooks
    const goOnline = () => setDeviceState(prev => ({ ...prev, isOnline: true, networkType: 'Wifi 6' }));
    const goOffline = () => setDeviceState(prev => ({ ...prev, isOnline: false, networkType: 'offline' }));

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);

    // 4. Initial load of settings from standard storage
    const localSet = localStorage.getItem('android_web_settings');
    if (localSet) {
      try {
        setSettings(JSON.parse(localSet));
      } catch (err) {}
    }

    // Refresh dynamic badges
    updateBadges();

    return () => {
      window.removeEventListener('resize', updateDimensions);
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  // Save settings whenever changed
  useEffect(() => {
    localStorage.setItem('android_web_settings', JSON.stringify(settings));
  }, [settings]);

  // Hook to pull counts for home screen icons
  const updateBadges = () => {
    try {
      const rawNotes = localStorage.getItem('android_web_notes');
      if (rawNotes) {
        setNotesCount(JSON.parse(rawNotes).length);
      } else {
        setNotesCount(3); // Default notes count
      }

      const rawTasks = localStorage.getItem('android_web_tasks');
      if (rawTasks) {
        setTasksCount(JSON.parse(rawTasks).filter((t: any) => !t.isCompleted).length);
      } else {
        setTasksCount(2); // Default count
      }
    } catch (e) {}
  };

  // Observe localStorage changes on page focus to keep launcher counts in lockstep sync
  useEffect(() => {
    const handleFocus = () => updateBadges();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const handleLaunchApp = (appId: string) => {
    if (appId === currentAppId) return;
    
    // Register to history trail for back support
    setAppHistory(prev => [...prev, appId]);
    setCurrentAppId(appId);
    setQuickSettingsOpen(false);
    setRecentsOpen(false);

    // Audio touch simulated feedback
    triggerHapticTap();
  };

  const triggerHapticTap = () => {
    if (settings.soundTouchEffects && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(settings.vibrationStrength || 15);
      } catch (err) {}
    }
  };

  // Operational System buttons triggers
  const handleHomePress = () => {
    triggerHapticTap();
    if (currentAppId === 'home') {
      setRecentsOpen(false);
      setQuickSettingsOpen(false);
      return;
    }
    setCurrentAppId('home');
    setRecentsOpen(false);
    setAppHistory(['home']);
    updateBadges();
  };

  const handleBackPress = () => {
    triggerHapticTap();
    if (recentsOpen) {
      setRecentsOpen(false);
      return;
    }
    if (quickSettingsOpen) {
      setQuickSettingsOpen(false);
      return;
    }
    if (appHistory.length > 1) {
      const parentStack = [...appHistory];
      parentStack.pop(); // Remove current screen
      const prevScreen = parentStack[parentStack.length - 1] || 'home';
      setAppHistory(parentStack);
      setCurrentAppId(prevScreen);
      updateBadges();
    } else {
      // Already on home screen, do nothing
      setCurrentAppId('home');
    }
  };

  const handleRecentsPress = () => {
    triggerHapticTap();
    setRecentsOpen(!recentsOpen);
    setQuickSettingsOpen(false);
  };

  const handleClearData = () => {
    localStorage.removeItem('android_web_notes');
    localStorage.removeItem('android_web_tasks');
    localStorage.removeItem('android_web_settings');
    updateBadges();
    setCurrentAppId('home');
  };

  // Render proper sub-application based on state ID
  const renderAppContent = () => {
    switch (currentAppId) {
      case 'home':
        return (
          <DashboardApp
            deviceState={deviceState}
            setDeviceState={setDeviceState}
            settings={settings}
            setSettings={setSettings}
            onLaunchApp={handleLaunchApp}
            quickSettingsOpen={quickSettingsOpen}
            setQuickSettingsOpen={setQuickSettingsOpen}
            notesCount={notesCount}
            tasksCount={tasksCount}
          />
        );
      case 'notes':
        return <NotesApp themeColor={settings.themeColor} />;
      case 'tasks':
        return <TaskApp themeColor={settings.themeColor} />;
      case 'diagnostics':
        return (
          <DiagnosticsApp
            deviceState={deviceState}
            setDeviceState={setDeviceState}
            themeColor={settings.themeColor}
          />
        );
      case 'settings':
        return (
          <SettingsApp
            settings={settings}
            setSettings={setSettings}
            onClearData={handleClearData}
          />
        );
      default:
        return (
          <div className="flex-1 flex items-center justify-center bg-zinc-950">
            <span className="text-zinc-600 text-xs">Error: Application fault</span>
          </div>
        );
    }
  };

  // Define names of applications for Recents panel metadata representation
  const getAppName = (id: string) => {
    switch (id) {
      case 'home': return 'Android System Launcher';
      case 'notes': return 'Keep Notes';
      case 'tasks': return 'Task Planner';
      case 'diagnostics': return 'Diagnostics API Center';
      case 'settings': return 'System Settings';
      default: return 'Android App Instance';
    }
  };

  const getAppEmoji = (id: string) => {
    switch (id) {
      case 'home': return '📱';
      case 'notes': return '📝';
      case 'tasks': return '🎯';
      case 'diagnostics': return '⚡';
      case 'settings': return '⚙️';
      default: return '📁';
    }
  };

  return (
    <div className="w-full h-full relative" style={{ colorScheme: 'dark' }}>
      
      {/* Absolute Master Wrapper loading the compliant Android chassis */}
      <AndroidFrame
        deviceState={deviceState}
        settings={settings}
        setSettings={setSettings}
        onHomePress={handleHomePress}
        onBackPress={handleBackPress}
        onRecentsPress={handleRecentsPress}
        currentAppId={currentAppId}
      >
        <div className="flex-1 flex flex-col h-full w-full relative overflow-hidden">
          
          {/* Main active sub-application with Framer Motion transitions */}
          <div className="flex-1 flex flex-col h-full w-full overflow-hidden relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentAppId}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="flex-1 flex flex-col h-full w-full overflow-hidden"
              >
                {renderAppContent()}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Spectacular High-Fidelity Recents Multitasking Overlay Screen */}
          <AnimatePresence>
            {recentsOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col justify-between p-6 app-ui-no-select select-none"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">Multitasking Switcher</span>
                  <button
                    onClick={() => setRecentsOpen(false)}
                    className="p-1 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Horizontal App carousel */}
                <div className="flex-1 flex flex-col items-center justify-center py-6">
                  {/* Recents App card mock */}
                  <motion.div
                    initial={{ scale: 0.85, y: 30 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.85, y: 30 }}
                    transition={{ type: 'spring', damping: 20 }}
                    className="w-full max-w-[260px] bg-zinc-900 border border-zinc-800 rounded-[28px] overflow-hidden shadow-2xl flex flex-col h-[340px] relative hover:border-violet-500/30 transition-colors"
                  >
                    <div className="p-3 bg-zinc-950 border-b border-zinc-900 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{getAppEmoji(currentAppId)}</span>
                        <span className="text-xs font-bold text-zinc-300 tracking-tight truncate max-w-[130px]">
                          {getAppName(currentAppId)}
                        </span>
                      </div>
                      <span className="text-[7.5px] font-bold tracking-widest uppercase bg-violet-950 text-violet-300 border border-violet-800/40 py-0.5 px-2 rounded-full">
                        ACTIVE RAM
                      </span>
                    </div>

                    {/* Screenshot view simulator representing mini status of current sub-app */}
                    <div className="flex-1 bg-zinc-950/80 m-3 rounded-2xl border border-zinc-900 p-3 h-full overflow-hidden flex flex-col justify-center items-center text-center opacity-75 relative">
                      <Smartphone className={`h-10 w-10 mb-2 opacity-50 text-indigo-400`} />
                      <span className="text-[10.5px] font-semibold text-zinc-200">{getAppName(currentAppId)}</span>
                      <p className="text-[8px] text-zinc-500 mt-1 max-w-[150px]">Current thread matches device state successfully. Ready for hot swapping.</p>
                      
                      <div className="absolute inset-0 bg-transparent cursor-pointer" onClick={() => setRecentsOpen(false)} />
                    </div>

                    {/* Quick Launch Action Button inside card */}
                    <div className="p-3.5 pt-0">
                      <button
                        onClick={() => setRecentsOpen(false)}
                        className="w-full bg-zinc-805 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 py-2 rounded-xl text-[10px] font-bold leading-none flex items-center justify-center gap-1 transition-transform active:scale-95"
                      >
                        <Play className="h-3 w-3 fill-zinc-300 text-transparent" />
                        <span>Resume Application</span>
                      </button>
                    </div>
                  </motion.div>
                </div>

                {/* Footer Controls */}
                <div className="grid grid-cols-2 gap-3 mt-auto">
                  
                  {/* Clear apps */}
                  <button
                    onClick={() => {
                      triggerHapticTap();
                      setCurrentAppId('home');
                      setRecentsOpen(false);
                      setAppHistory(['home']);
                    }}
                    className="p-3.5 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-100 flex items-center justify-center text-xs font-semibold leading-none gap-1.5 active:scale-95 transition-transform"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Clear All Tasks</span>
                  </button>

                  <button
                    onClick={() => {
                      triggerHapticTap();
                      setSettings(prev => ({
                        ...prev,
                        deviceFrameMode: prev.deviceFrameMode === 'frame' ? 'fullscreen' : 'frame'
                      }));
                    }}
                    className="p-3.5 rounded-2xl bg-violet-600 hover:bg-violet-500 text-zinc-100 flex items-center justify-center text-xs font-semibold leading-none gap-1.5 active:scale-95 transition-transform shadow-md"
                  >
                    <Smartphone className="h-4 w-4" />
                    <span>Toggle Framer</span>
                  </button>

                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </AndroidFrame>

    </div>
  );
}
