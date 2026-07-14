export interface Note {
  id: string;
  title: string;
  content: string;
  color: string; // Tailwind bg color class
  createdAt: string;
  category: string;
  isPinned: boolean;
}

export interface Task {
  id: string;
  text: string;
  isCompleted: boolean;
  createdAt: string;
  priority: 'low' | 'medium' | 'high';
  category: string;
}

export type ThemePalette = 'ocean' | 'iris' | 'mint' | 'amber' | 'crimson' | 'slate';

export interface AppSettings {
  themeColor: ThemePalette;
  isDarkMode: boolean;
  vibrationStrength: number; // 0 (off) to 100 (max)
  soundTouchEffects: boolean;
  deviceFrameMode: 'frame' | 'fullscreen';
}

export interface DeviceState {
  batteryLevel: number;
  isCharging: boolean;
  isOnline: boolean;
  networkType: 'Wifi 6' | '5G LTE' | 'offline';
  width: number;
  height: number;
  orientation: 'portrait' | 'landscape';
  lat: number | null;
  lon: number | null;
  ramUsage: number; // percentage
  cpuUsage: number; // percentage
}
