import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, GripHorizontal } from 'lucide-react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export default function BottomSheet({ isOpen, onClose, title, children }: BottomSheetProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-50 flex items-end justify-center pointer-events-none">
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.65 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black pointer-events-auto"
            transition={{ duration: 0.25, ease: 'easeOut' }}
          />

          {/* Draggable Drawer Custom Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.85 }}
            onDragEnd={(e, info) => {
              // If dragged down past a threshold (e.g. 100px velocity or distance), dismiss it
              if (info.offset.y > 115 || info.velocity.y > 500) {
                onClose();
              }
            }}
            className="relative w-full bg-zinc-900 border-t border-zinc-800 rounded-t-[28px] max-w-lg shadow-2xl pointer-events-auto flex flex-col max-h-[85%] pb-safe overflow-hidden"
          >
            {/* Grab Handle Header */}
            <div className="flex flex-col items-center pt-3 pb-2 select-none cursor-grab active:cursor-grabbing">
              <GripHorizontal className="text-zinc-600 h-6 w-10 stroke-[3]" />
              
              <div className="flex items-center justify-between w-full px-6 mt-1">
                {title ? (
                  <h3 className="text-zinc-100 font-display font-semibold text-lg tracking-tight">
                    {title}
                  </h3>
                ) : (
                  <div />
                )}
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-full bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Content Body */}
            <div className="px-6 pb-8 pt-2 overflow-y-auto scroll-container flex-1 max-h-[60vh] text-zinc-300">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
