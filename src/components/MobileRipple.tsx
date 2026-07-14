import React, { useState, useLayoutEffect } from 'react';

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

interface MobileRippleProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  className?: string;
  disabled?: boolean;
}

export default function MobileRipple({ children, onClick, className = '', disabled = false }: MobileRippleProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const createRipple = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;

    const container = e.currentTarget;
    const rect = container.getBoundingClientRect();

    // Calculate click coordinates relative to the button
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Calculate maximum dimension to cover the button completely
    const size = Math.max(rect.width, rect.height) * 2;

    const newRipple: Ripple = {
      id: Date.now() + Math.random(),
      x,
      y,
      size,
    };

    setRipples((prev) => [...prev, newRipple]);

    // Optional: Simulate standard Android haptic click via navigator.vibrate
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(12); // Standard short Android-tap tick
      } catch (err) {
        // Ignored under WebView sandbox policies
      }
    }

    if (onClick) {
      onClick(e);
    }
  };

  // Cleanup after animation completes
  useLayoutEffect(() => {
    if (ripples.length > 0) {
      const timer = setTimeout(() => {
        setRipples((prev) => prev.slice(1));
      }, 550); // Matches the animation duration
      return () => clearTimeout(timer);
    }
  }, [ripples]);

  return (
    <div
      onClick={createRipple}
      className={`relative overflow-hidden cursor-pointer select-none active:scale-[0.98] transition-transform duration-100 ${className}`}
    >
      {/* Absolute overlay of ripple elements */}
      <span className="absolute inset-0 pointer-events-none z-10">
        {ripples.map((ripple) => (
          <span
            key={ripple.id}
            className="absolute rounded-full bg-white/20 animate-ping opacity-60 pointer-events-none scale-0"
            style={{
              left: ripple.x - ripple.size / 2,
              top: ripple.y - ripple.size / 2,
              width: ripple.size,
              height: ripple.size,
              transformOrigin: 'center',
              animation: 'mobile-ripple-anim 450ms cubic-bezier(0.1, 0.8, 0.3, 1) forwards',
            }}
          />
        ))}
      </span>
      {children}

      {/* Global CSS for the custom ripple animation inside components */}
      <style>{`
        @keyframes mobile-ripple-anim {
          from {
            transform: scale(0);
            opacity: 0.35;
          }
          to {
            transform: scale(1);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
