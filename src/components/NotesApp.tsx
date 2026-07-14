import React, { useState, useEffect } from 'react';
import { Plus, Pin, Trash2, Search, CornerDownRight, Check, Heart, HelpCircle } from 'lucide-react';
import { Note, ThemePalette } from '../types';
import MobileRipple from './MobileRipple';
import BottomSheet from './BottomSheet';

interface NotesAppProps {
  themeColor: ThemePalette;
}

const PASTEL_COLORS = [
  { name: 'Default Dark', bg: 'bg-zinc-900 border-zinc-800' },
  { name: 'Ocean Blue', bg: 'bg-sky-950/40 border-sky-800/40' },
  { name: 'Iris Violet', bg: 'bg-purple-950/40 border-purple-800/40' },
  { name: 'Mint Sage', bg: 'bg-emerald-950/40 border-emerald-800/40' },
  { name: 'Amber Sand', bg: 'bg-amber-950/40 border-amber-800/40' },
  { name: 'Crimson Soil', bg: 'bg-rose-950/40 border-rose-800/40' },
];

export default function NotesApp({ themeColor }: NotesAppProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  
  // Create Note Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState('bg-zinc-900 border-zinc-800');
  const [category, setCategory] = useState('Ideas');

  // Load notes from local storage
  useEffect(() => {
    const raw = localStorage.getItem('android_web_notes');
    if (raw) {
      try {
        setNotes(JSON.parse(raw));
      } catch (e) {
        // Fallback default notes
        loadDefaultNotes();
      }
    } else {
      loadDefaultNotes();
    }
  }, []);

  const loadDefaultNotes = () => {
    const defaults: Note[] = [
      {
        id: '1',
        title: 'Android PWA Optimizations 📱',
        content: 'To make apps feel native inside WebView, add viewport scale locking, -webkit-tap-highlight-color transparent to get rid of grey boxes, and use physical haptic vibration loops.',
        color: 'bg-zinc-900 border-zinc-800',
        createdAt: new Date().toLocaleDateString(),
        category: 'Work',
        isPinned: true,
      },
      {
        id: '2',
        title: 'Ideas: Custom Navigation Drawer',
        content: 'Design modern side drawers with spring motion physics. Use standard Material 3 spacing guidelines: 56dp tall item lines and 28dp pill handles.',
        color: 'bg-purple-950/40 border-purple-800/40',
        createdAt: new Date().toLocaleDateString(),
        category: 'Ideas',
        isPinned: false,
      },
      {
        id: '3',
        title: 'Groceries 🛒',
        content: 'Green tea, fresh sourdough bread, organic honey, and almonds.',
        color: 'bg-amber-950/40 border-amber-800/40',
        createdAt: new Date().toLocaleDateString(),
        category: 'Personal',
        isPinned: false,
      }
    ];
    setNotes(defaults);
    localStorage.setItem('android_web_notes', JSON.stringify(defaults));
  };

  const saveNotes = (updatedNotes: Note[]) => {
    setNotes(updatedNotes);
    localStorage.setItem('android_web_notes', JSON.stringify(updatedNotes));
  };

  const handleAddNote = () => {
    if (!title && !content) return;

    const newNote: Note = {
      id: Date.now().toString(),
      title: title || 'Untitled Note',
      content: content || '',
      color,
      createdAt: new Date().toLocaleDateString(),
      category,
      isPinned: false,
    };

    const updated = [newNote, ...notes];
    saveNotes(updated);
    
    // Reset Form
    setTitle('');
    setContent('');
    setColor('bg-zinc-900 border-zinc-800');
    setCategory('Ideas');
    setIsSheetOpen(false);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = notes.filter((n) => n.id !== id);
    saveNotes(updated);
  };

  const togglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = notes.map((n) => {
      if (n.id === id) {
        return { ...n, isPinned: !n.isPinned };
      }
      return n;
    });
    saveNotes(updated);
  };

  // Filter notes
  const filteredNotes = notes.filter((n) => {
    const q = searchQuery.toLowerCase();
    return n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q) || n.category.toLowerCase().includes(q);
  });

  const pinnedNotes = filteredNotes.filter((n) => n.isPinned);
  const otherNotes = filteredNotes.filter((n) => !n.isPinned);

  const fabColorMap: Record<ThemePalette, string> = {
    ocean: 'bg-indigo-600 hover:bg-indigo-500 text-indigo-100 ring-4 ring-indigo-900/30',
    iris: 'bg-purple-600 hover:bg-purple-500 text-purple-100 ring-4 ring-purple-900/30',
    mint: 'bg-emerald-600 hover:bg-emerald-500 text-emerald-100 ring-4 ring-emerald-900/30',
    amber: 'bg-amber-600 hover:bg-amber-500 text-amber-100 ring-4 ring-amber-900/30',
    crimson: 'bg-rose-600 hover:bg-rose-500 text-rose-100 ring-4 ring-rose-900/30',
    slate: 'bg-zinc-600 hover:bg-zinc-500 text-zinc-100 ring-4 ring-zinc-900/30',
  };

  const renderNoteCard = (note: Note) => (
    <div
      key={note.id}
      className={`p-4 rounded-[20px] border relative group transition-all duration-200 outline-none flex flex-col justify-between ${note.color} ${
        note.isPinned ? 'ring-1 ring-amber-500/20' : ''
      }`}
    >
      <div>
        <div className="flex justify-between items-start gap-2 mb-1.5 scroll-container">
          <h4 className="font-display font-semibold text-zinc-100 text-sm leading-snug tracking-tight">
            {note.title}
          </h4>
          <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => togglePin(note.id, e)}
              className={`p-1 rounded-full hover:bg-white/10 ${note.isPinned ? 'text-amber-400' : 'text-zinc-500'}`}
              title="Pin note"
            >
              <Pin className="h-3.5 w-3.5 fill-transparent stroke-[2.5]" />
            </button>
            <button
              onClick={(e) => handleDelete(note.id, e)}
              className="p-1 rounded-full hover:bg-white/10 text-zinc-500 hover:text-red-400 transition-colors"
              title="Delete note"
            >
              <Trash2 className="h-3.5 w-3.5 stroke-[2]" />
            </button>
          </div>
        </div>

        <p className="text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed">
          {note.content}
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-zinc-800/50 mt-3 pt-2">
        <span className="text-[9px] font-bold tracking-wider uppercase bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded">
          {note.category}
        </span>
        <span className="text-[9px] font-mono text-zinc-500">{note.createdAt}</span>
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col bg-[#121315] relative overflow-hidden app-ui-no-select select-none">
      
      {/* 1. Subheader Navigation */}
      <div className="p-4 bg-zinc-900/40 border-b border-zinc-900 shrink-0">
        <div className="flex items-center justify-between mb-3 text-zinc-100">
          <div className="flex items-center gap-1.5">
            <Heart className={`h-4 w-4 ${themeColor === 'iris' ? 'text-purple-400' : 'text-zinc-400'}`} />
            <h2 className="font-display font-extrabold text-lg tracking-tight">Keep Notes</h2>
          </div>
          <span className="text-[10px] text-zinc-400 font-mono tracking-tight bg-zinc-800 px-2 py-0.5 rounded-full">
            Local Storage
          </span>
        </div>

        {/* Notes Search bar */}
        <div className="flex items-center bg-zinc-950/80 border border-zinc-800 rounded-2xl px-3 py-2 text-zinc-300">
          <Search className="h-4 w-4 text-zinc-500 mr-2 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search through notes..."
            className="flex-1 bg-transparent border-none outline-none text-xs"
          />
        </div>
      </div>

      {/* 2. Scrollable Notes Content */}
      <div className="flex-1 overflow-y-auto scroll-container px-4 py-4 space-y-5 pb-24">
        
        {/* Pinned Section */}
        {pinnedNotes.length > 0 && (
          <div>
            <div className="flex items-center gap-1 text-[10px] uppercase font-bold text-zinc-500 tracking-wider mb-2 px-1">
              <Pin className="h-3 w-3 text-amber-500" />
              <span>Pinned Notes</span>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {pinnedNotes.map(renderNoteCard)}
            </div>
          </div>
        )}

        {/* General Section */}
        <div>
          {pinnedNotes.length > 0 && otherNotes.length > 0 && (
            <div className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider mb-2 px-1">
              <span>All Notes</span>
            </div>
          )}
          
          {filteredNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center px-4">
              <span className="text-3xl mb-2 opacity-55">📝</span>
              <p className="text-zinc-400 font-display font-semibold text-sm">No notes found</p>
              <p className="text-xs text-zinc-500 mt-1">Tap the float button on bottom right to compose a note!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {otherNotes.map(renderNoteCard)}
            </div>
          )}
        </div>

      </div>

      {/* 3. Standard Android Floating Action Button (FAB) + Wrapper */}
      <div className="absolute bottom-6 right-6 z-40">
        <button
          onClick={() => setIsSheetOpen(true)}
          className={`h-14 w-14 rounded-full flex items-center justify-center transition-all duration-150 shadow-2xl active:scale-95 ${fabColorMap[themeColor]}`}
          title="Compose Note"
        >
          <Plus className="h-6 w-6 stroke-[3]" />
        </button>
      </div>

      {/* 4. Bottom Sheet Composer Drawer */}
      <BottomSheet
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        title="Compose New Keep Note"
      >
        <div className="flex flex-col gap-4">
          
          {/* Title Input */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-widest px-1">Note Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give note a title..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-200 outline-none text-xs focus:border-purple-500/30"
              maxLength={40}
            />
          </div>

          {/* Category SELECT Tags */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-widest px-1">Label Tag</label>
            <div className="flex gap-1.5 flex-wrap">
              {['Ideas', 'Work', 'Personal', 'Other'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`py-1 px-3.5 rounded-full text-[10px] font-bold transition-colors ${
                    category === cat ? 'bg-violet-600 text-zinc-100' : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Color Select Palette */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-widest px-1">Background Theme</label>
            <div className="grid grid-cols-6 gap-2">
              {PASTEL_COLORS.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setColor(c.bg)}
                  className={`h-7 rounded-lg border transition-all ${c.bg} ${
                    color === c.bg ? 'ring-2 ring-violet-500 border-transparent scale-105' : 'border-zinc-800'
                  }`}
                  title={c.name}
                >
                  {color === c.bg && <Check className="h-3 w-3 stroke-[3.5] mx-auto text-violet-300" />}
                </button>
              ))}
            </div>
          </div>

          {/* Content Body TextArea */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-widest px-1">Notes Content</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write anything down..."
              rows={4}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-200 outline-none text-xs focus:border-purple-500/30 resize-none"
            />
          </div>

          {/* Save Action Button */}
          <MobileRipple
            onClick={handleAddNote}
            className="w-full bg-violet-600 hover:bg-violet-500 text-zinc-100 py-3.5 rounded-2xl flex items-center justify-center text-xs font-bold leading-none select-none mt-2 shadow-sm"
          >
            <span>Save & Document Note</span>
          </MobileRipple>

        </div>
      </BottomSheet>

    </div>
  );
}
