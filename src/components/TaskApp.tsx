import React, { useState, useEffect } from 'react';
import { CheckSquare, Square, Trash2, Plus, Calendar, Flag, Award } from 'lucide-react';
import { Task, ThemePalette } from '../types';
import MobileRipple from './MobileRipple';

interface TaskAppProps {
  themeColor: ThemePalette;
}

export default function TaskApp({ themeColor }: TaskAppProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inputText, setInputText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [inputCategory, setInputCategory] = useState('Work');
  const [inputPriority, setInputPriority] = useState<'low' | 'medium' | 'high'>('medium');

  // Load from local storage
  useEffect(() => {
    const raw = localStorage.getItem('android_web_tasks');
    if (raw) {
      try {
        setTasks(JSON.parse(raw));
      } catch (e) {
        loadDefaultTasks();
      }
    } else {
      loadDefaultTasks();
    }
  }, []);

  const loadDefaultTasks = () => {
    const defaults: Task[] = [
      {
        id: '1',
        text: 'Review Android layout hierarchy with custom margins',
        isCompleted: false,
        createdAt: new Date().toLocaleDateString(),
        priority: 'high',
        category: 'Work',
      },
      {
        id: '2',
        text: 'Integrate dynamic Material You theme selectors',
        isCompleted: true,
        createdAt: new Date().toLocaleDateString(),
        priority: 'medium',
        category: 'Work',
      },
      {
        id: '3',
        text: 'Hydrate 3 Liters of Water 💧',
        isCompleted: false,
        createdAt: new Date().toLocaleDateString(),
        priority: 'low',
        category: 'Health',
      },
    ];
    setTasks(defaults);
    localStorage.setItem('android_web_tasks', JSON.stringify(defaults));
  };

  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem('android_web_tasks', JSON.stringify(newTasks));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newTask: Task = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isCompleted: false,
      createdAt: new Date().toLocaleDateString(),
      priority: inputPriority,
      category: inputCategory,
    };

    const updated = [newTask, ...tasks];
    saveTasks(updated);
    setInputText('');
  };

  const toggleTask = (id: string) => {
    const updated = tasks.map((t) => {
      if (t.id === id) {
        return { ...t, isCompleted: !t.isCompleted };
      }
      return t;
    });
    saveTasks(updated);

    // Optional haptic vibration tick
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([15, 10, 15]); // Completed Double-tap style accent
      } catch (e) {}
    }
  };

  const deleteTask = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = tasks.filter((t) => t.id !== id);
    saveTasks(updated);
  };

  const categories = ['All', 'Work', 'Personal', 'Health'];

  const filteredTasks = selectedCategory === 'All'
    ? tasks
    : tasks.filter((t) => t.category === selectedCategory);

  const completedCount = filteredTasks.filter((t) => t.isCompleted).length;
  const totalCount = filteredTasks.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const priorityColor = (p: string) => {
    switch (p) {
      case 'high': return 'text-red-400 bg-red-950/40 border-red-900/40';
      case 'medium': return 'text-amber-400 bg-amber-950/40 border-amber-900/40';
      case 'low': return 'text-emerald-400 bg-emerald-950/40 border-emerald-900/40';
      default: return 'text-zinc-400 bg-zinc-800 border-zinc-700';
    }
  };

  const btnBgMap: Record<ThemePalette, string> = {
    ocean: 'bg-indigo-600 hover:bg-indigo-500 text-indigo-100',
    iris: 'bg-purple-600 hover:bg-purple-500 text-purple-100',
    mint: 'bg-emerald-600 hover:bg-emerald-500 text-emerald-100',
    amber: 'bg-amber-600 hover:bg-amber-500 text-amber-100',
    crimson: 'bg-rose-600 hover:bg-rose-500 text-rose-100',
    slate: 'bg-zinc-600 hover:bg-zinc-500 text-zinc-100',
  };

  const textColMap: Record<ThemePalette, string> = {
    ocean: 'text-indigo-400',
    iris: 'text-purple-400',
    mint: 'text-emerald-400',
    amber: 'text-amber-400',
    crimson: 'text-rose-400',
    slate: 'text-zinc-400',
  };

  return (
    <div className="flex-1 flex flex-col bg-[#121315] select-none app-ui-no-select max-h-full overflow-hidden">
      
      {/* 1. Header with Stats Dashboard */}
      <div className="p-4 bg-zinc-900/40 border-b border-zinc-900 shrink-0">
        <div className="flex items-center justify-between mb-3 text-zinc-100">
          <div className="flex items-center gap-1.5">
            <Calendar className={`h-4 w-4 ${textColMap[themeColor]}`} />
            <h2 className="font-display font-extrabold text-lg tracking-tight">Task Planner</h2>
          </div>
          <span className="text-[10px] text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded-full font-semibold">
            {completedCount}/{totalCount} Resolved
          </span>
        </div>

        {/* Dynamic Mobile Progress Banner Widget */}
        <div className="bg-zinc-950/60 border border-zinc-850 p-4 rounded-3xl flex items-center justify-between mb-4 shadow-inner">
          <div className="flex-1">
            <h3 className="text-xs font-display font-bold text-zinc-200">Weekly Progress Milestone</h3>
            <p className="text-[10px] text-zinc-400 mt-0.5">Keep checking items to unlock achievements</p>
            <div className="w-full h-1.5 bg-zinc-900 rounded-full mt-2.5 overflow-hidden">
              <div
                className={`h-full ${btnBgMap[themeColor].split(' ')[0]} transition-all duration-500`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
          <div className="w-14 h-14 rounded-full border border-zinc-800 flex flex-col items-center justify-center bg-zinc-900/40 shrink-0 ml-4 font-mono select-none">
            <span className="text-[13px] font-extrabold text-zinc-100 leading-none">{progressPercent}%</span>
            <span className="text-[7px] text-zinc-500 uppercase font-black uppercase tracking-wider mt-1">Status</span>
          </div>
        </div>

        {/* Categories Tab Bar */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1.5 scroll-container -mx-1 px-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`py-1.5 px-3.5 rounded-full text-[10px] font-bold shrink-0 transition-colors leading-none ${
                selectedCategory === cat
                  ? `${btnBgMap[themeColor].split(' ')[0]} text-zinc-100`
                  : 'bg-zinc-950 border border-zinc-850/60 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Scrollable Task list container */}
      <div className="flex-1 overflow-y-auto scroll-container p-4 pb-48 space-y-2">
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <span className="text-2xl mb-2">🎯</span>
            <p className="text-zinc-400 font-display font-semibold text-xs">All caught up here!</p>
            <p className="text-[10px] text-zinc-500 mt-1">No pending tasks matching category {selectedCategory}.</p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              onClick={() => toggleTask(task.id)}
              className={`p-3 bg-zinc-900/50 border rounded-2xl flex items-center justify-between gap-3 cursor-pointer hover:bg-zinc-900 duration-100 select-none group transition-all ${
                task.isCompleted ? 'border-zinc-900/40 opacity-55' : 'border-zinc-800/80'
              }`}
            >
              <div className="flex items-center gap-3 flex-1 overflow-hidden">
                <button className="shrink-0 text-zinc-500 hover:text-zinc-100">
                  {task.isCompleted ? (
                    <CheckSquare className={`h-5 w-5 ${textColMap[themeColor]} stroke-[2.5]`} />
                  ) : (
                    <Square className="h-5 w-5 text-zinc-600 stroke-[2]" />
                  )}
                </button>
                
                <div className="flex flex-col overflow-hidden">
                  <span className={`text-[11.5px] font-medium tracking-wide text-zinc-200 truncate ${
                    task.isCompleted ? 'line-through text-zinc-500' : ''
                  }`}>
                    {task.text}
                  </span>
                  
                  <div className="flex items-center gap-1.5 mt-1 select-none scroll-container">
                    <span className="text-[8px] font-extrabold tracking-wider uppercase bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded leading-none">
                      {task.category}
                    </span>
                    <span className={`text-[8px] font-extrabold tracking-wider uppercase px-1.5 py-0.5 rounded border leading-none ${priorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={(e) => deleteTask(task.id, e)}
                className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-500 hover:text-red-400 group-hover:opacity-100 transition-colors"
                title="Remove task"
              >
                <Trash2 className="h-4 w-4 stroke-[2]" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* 3. Task Bottom Input Drawer (Clean outline) */}
      <div className="border-t border-zinc-900 bg-zinc-900/40 p-3 px-4 absolute bottom-0 left-0 right-0 z-10 shrink-0 pb-safe shadow-lg backdrop-blur-md select-none">
        
        <form onSubmit={handleAddTask} className="flex flex-col gap-2.5">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter new task..."
              className="flex-1 bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-zinc-200 placeholder-zinc-500 outline-none"
              maxLength={60}
            />
            
            <button
              type="submit"
              className={`p-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1 ${btnBgMap[themeColor]}`}
            >
              <Plus className="h-4 w-4 stroke-[3]" />
              <span>Add</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-[10px] text-zinc-500 px-0.5">
            <div className="flex items-center gap-1.5">
              <span>Label</span>
              <div className="flex border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950">
                {['Work', 'Personal', 'Health'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setInputCategory(c)}
                    className={`py-0.5 px-2 font-semibold text-[8px] tracking-wide transition-colors ${
                      inputCategory === c ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-500'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span>Priority</span>
              <div className="flex border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950">
                {(['low', 'medium', 'high'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setInputPriority(p)}
                    className={`py-0.5 px-2 font-semibold text-[8px] tracking-wide transition-colors uppercase ${
                      inputPriority === p
                        ? p === 'high' ? 'bg-red-900/40 text-red-300' : p === 'medium' ? 'bg-amber-900/40 text-amber-300' : 'bg-emerald-900/40 text-emerald-300'
                        : 'text-zinc-500'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </form>

      </div>

    </div>
  );
}
