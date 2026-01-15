import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Student } from '../types';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { soundManager } from '../utils/soundManager';

interface Props {
  students: Student[];
  isRacing: boolean;
  onFinished: () => void;
  duration?: number;
  searchQuery?: string;
}

const BAR_COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', 
  '#ec4899', '#06b6d4', '#f97316', '#6366f1', '#84cc16', 
  '#d946ef', '#14b8a6', '#e11d48', '#0ea5e9',
];

export const BarRace: React.FC<Props> = ({ students, isRacing, onFinished, duration = 10, searchQuery = '' }) => {
  // State: Which subjects are currently included in the total
  const [activeSubjects, setActiveSubjects] = useState<Set<string>>(new Set());
  
  // State: Current displayed scores (interpolated)
  const [currentScores, setCurrentScores] = useState<Record<string, number>>({});
  
  // State: Display list (sorted)
  const [displayData, setDisplayData] = useState<Student[]>([]);
  
  // Hover State
  const [activeHoverId, setActiveHoverId] = useState<string | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  // Animation Refs
  const requestRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const startScoresRef = useRef<Record<string, number>>({});
  const targetScoresRef = useRef<Record<string, number>>({});
  
  // Randomness Refs
  const raceConfigRef = useRef<Record<string, { exponent: number, noiseFreq: number, noiseAmp: number, noiseOffset: number }>>({});

  // --- DATA PREP ---

  const studentColors = useMemo(() => {
    return students.reduce((acc, s, i) => {
       acc[s.id] = BAR_COLORS[i % BAR_COLORS.length];
       return acc;
    }, {} as Record<string, string>);
  }, [students]);

  // Extract all available subjects
  const allSubjects = useMemo(() => {
      if (students.length > 0 && students[0].subjects && students[0].subjects.length > 0) {
          const subs = new Set<string>();
          students.forEach(s => s.subjects.forEach(sub => subs.add(sub.name)));
          return Array.from(subs);
      }
      return ['总分']; 
  }, [students]);

  // Calculate Max Possible Score (Sum of all subjects)
  const maxPossibleScore = useMemo(() => {
      const max = Math.max(...students.map(s => s.score));
      return max > 0 ? max : 100;
  }, [students]);

  // Initialize
  useEffect(() => {
    const initialScores = students.reduce((acc, s) => ({...acc, [s.id]: 0}), {} as Record<string, number>);
    setCurrentScores(initialScores);
    startScoresRef.current = initialScores;
    targetScoresRef.current = initialScores;
    
    setDisplayData([...students]);
    setActiveSubjects(new Set());
  }, [students]);

  // --- INTERACTION HANDLERS ---

  const toggleSubject = (subjectName: string) => {
      const newSet = new Set(activeSubjects);
      if (newSet.has(subjectName)) {
          newSet.delete(subjectName);
      } else {
          newSet.add(subjectName);
      }
      setActiveSubjects(newSet);
      soundManager.playTick();
  };

  const handleMouseEnter = (id: string) => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => {
        setActiveHoverId(id);
    }, 200);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setActiveHoverId(null);
  };

  // --- ANIMATION LOOP ---
  useEffect(() => {
      if (!isRacing) return;

      soundManager.playWhoosh();

      const newTargets: Record<string, number> = {};
      const newConfigs: Record<string, any> = {};
      
      students.forEach(s => {
          let sum = 0;
          s.subjects.forEach(sub => {
              if (activeSubjects.has(sub.name)) {
                  sum += sub.score;
              }
          });
          newTargets[s.id] = sum;

          // Generate unique race characteristics for this segment
          // Exponent: > 1 means slow start, fast finish. < 1 means fast start, slow finish.
          // We mix them to ensure position swapping.
          // Range: 1.2 to 3.5
          newConfigs[s.id] = {
              exponent: 1.5 + Math.random() * 2.0, 
              noiseFreq: 3 + Math.random() * 5,
              noiseAmp: 0.02 + Math.random() * 0.03, // Small jitter
              noiseOffset: Math.random() * Math.PI * 2
          };
      });

      // 2. Setup Animation Params
      targetScoresRef.current = newTargets;
      startScoresRef.current = { ...currentScores }; 
      raceConfigRef.current = newConfigs;
      startTimeRef.current = null; 

      // 3. The Loop
      const animate = (timestamp: number) => {
          if (!startTimeRef.current) startTimeRef.current = timestamp;
          const elapsed = timestamp - startTimeRef.current;
          
          const durationMs = duration * 1000;
          let globalProgress = Math.min(elapsed / durationMs, 1);
          
          const nextScores: Record<string, number> = {};
          
          students.forEach(s => {
              const start = startScoresRef.current[s.id] || 0;
              const target = targetScoresRef.current[s.id] || 0;
              
              if (globalProgress === 1) {
                  nextScores[s.id] = target;
              } else {
                  const config = raceConfigRef.current[s.id] || { exponent: 1, noiseFreq: 1, noiseAmp: 0, noiseOffset: 0 };
                  
                  // 1. Non-linear Growth (The "Dark Horse" effect)
                  let p = Math.pow(globalProgress, config.exponent);

                  // 2. Jitter (Vibration/Struggle)
                  // Envelope to ensure endpoints are fixed
                  const envelope = Math.sin(globalProgress * Math.PI);
                  const noise = Math.sin(globalProgress * config.noiseFreq * Math.PI * 2 + config.noiseOffset) * config.noiseAmp * envelope;
                  
                  let effectiveProgress = p + noise;
                  
                  // Clamp strict boundaries
                  effectiveProgress = Math.max(0, Math.min(0.999, effectiveProgress));

                  const current = start + (target - start) * effectiveProgress;
                  nextScores[s.id] = current;
              }
          });

          setCurrentScores(nextScores);

          let previousDisplayData = displayData;
          let hasRankChanged = false;

          setDisplayData(prev => {
              const sorted = [...prev].sort((a, b) => {
                  const valA = nextScores[a.id] || 0;
                  const valB = nextScores[b.id] || 0;
                  return valB - valA; 
              });
              
              let changed = false;
              for(let i=0; i<prev.length; i++) {
                  if (prev[i].id !== sorted[i].id) {
                      changed = true;
                      break;
                  }
              }
              return changed ? sorted : prev;
          });

          if (globalProgress < 1) {
              requestRef.current = requestAnimationFrame(animate);
          } else {
              setCurrentScores(newTargets); 
          }
      };

      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      requestRef.current = requestAnimationFrame(animate);

      return () => {
          if (requestRef.current) cancelAnimationFrame(requestRef.current);
      };
  }, [activeSubjects, students, duration, isRacing]);


  const isAllSelected = activeSubjects.size === allSubjects.length && allSubjects.length > 0;
  
  const topStudentId = displayData.length > 0 ? displayData[0].id : null;
  const topScore = topStudentId ? (currentScores[topStudentId] || 0) : 0;
  
  const count = students.length;
  const isCrowded = count > 12;
  const isSuperCrowded = count > 25;
  const nameSizeClass = isSuperCrowded ? 'text-[10px] md:text-xs' : isCrowded ? 'text-xs md:text-sm' : 'text-sm md:text-base';
  const scoreSizeClass = isSuperCrowded ? 'text-sm' : isCrowded ? 'text-base' : 'text-lg md:text-xl';
  const gapClass = isSuperCrowded ? 'gap-[1px]' : isCrowded ? 'gap-1' : 'gap-3'; 

  return (
    <div className="w-full h-full bg-slate-50 rounded-3xl overflow-hidden relative flex flex-col pt-2 pb-2 px-3 shadow-inner border-4 border-slate-200">
        
        {/* --- HUGE BACKGROUND SCORE (Shocking!) --- */}
        <div className="absolute bottom-[-2%] right-[2%] flex flex-col items-end pointer-events-none select-none z-0 opacity-10">
            <div className="text-[12rem] leading-none font-black text-slate-900 tracking-tighter tabular-nums">
                {topScore.toFixed(0)}
            </div>
            <div className="text-3xl font-black text-slate-500 uppercase tracking-[0.5em] mr-4 mt-[-20px]">
                HIGHEST
            </div>
        </div>

        {/* --- CONTROLS (Floating Bottom Right - Beautified) --- */}
        <div className="absolute bottom-4 right-4 z-50 flex flex-col items-end gap-2">
            
            {/* Control Dock */}
            <div className="flex items-center gap-1.5 p-2 bg-white/80 backdrop-blur-xl rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-white/60 ring-1 ring-slate-900/5 transition-transform hover:scale-[1.02]">
                 
                 {/* Subject Toggles */}
                 <div className="flex items-center gap-1">
                     {allSubjects.map((sub) => {
                         const isActive = activeSubjects.has(sub);
                         return (
                             <button
                                key={sub}
                                onClick={() => toggleSubject(sub)}
                                className={`
                                    relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all duration-300 select-none text-xs font-bold
                                    ${isActive 
                                        ? 'bg-slate-800 text-white shadow-lg shadow-slate-800/20 scale-105' 
                                        : 'bg-slate-100/80 text-slate-500 hover:bg-slate-200 hover:text-slate-700'
                                    }
                                `}
                             >
                                <div className={`w-1.5 h-1.5 rounded-full transition-colors ${isActive ? 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.6)]' : 'bg-slate-300'}`} />
                                <span>{sub}</span>
                             </button>
                         );
                     })}
                 </div>

                 {/* Divider */}
                 <div className="w-px h-6 bg-slate-300/50 mx-1"></div>

                 {/* Finish Action */}
                 <div className="w-9 h-9 relative flex items-center justify-center">
                    <AnimatePresence mode="wait">
                        {isAllSelected ? (
                             <motion.button
                                key="finish"
                                initial={{ scale: 0, rotate: 180 }}
                                animate={{ scale: 1, rotate: 0 }}
                                exit={{ scale: 0, rotate: -180 }}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => {
                                    confetti({ origin: { y: 0.8 }, spread: 150 });
                                    soundManager.playCelebration();
                                    onFinished();
                                }}
                                className="w-9 h-9 flex items-center justify-center bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-500/30 hover:bg-blue-600 border border-blue-400"
                                title="查看最终结果"
                             >
                                <Trophy className="w-4 h-4" />
                             </motion.button>
                        ) : (
                            <motion.div
                                key="loading"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="w-full h-full flex items-center justify-center"
                                title="请选择所有科目"
                            >
                                <div className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-slate-500 animate-spin" />
                            </motion.div>
                        )}
                    </AnimatePresence>
                 </div>
            </div>
        </div>

        {/* --- RACE CHART --- */}
        <div className="flex-1 w-full relative z-10 overflow-hidden flex flex-col mt-2">
            <div className={`flex flex-col h-full justify-center w-full ${gapClass}`}>
                {displayData.map((student) => {
                    const score = currentScores[student.id] || 0;
                    const percent = (score / maxPossibleScore) * 100;
                    const color = studentColors[student.id];

                    const isSearched = searchQuery && searchQuery.trim() !== '' && student.name.toLowerCase().includes(searchQuery.toLowerCase());
                    const isHovered = activeHoverId === student.id;
                    const isHighlighted = isSearched || isHovered;
                    const isFocusMode = (searchQuery.trim() !== '') || (activeHoverId !== null);
                    const isDimmed = isFocusMode && !isHighlighted;

                    return (
                        <motion.div
                            key={student.id}
                            layout 
                            transition={{ type: "spring", damping: 25, stiffness: 120 }}
                            onMouseEnter={() => handleMouseEnter(student.id)}
                            onMouseLeave={handleMouseLeave}
                            className={`
                                flex items-center w-full flex-1 min-h-0 origin-left
                                ${isHighlighted ? 'z-50 py-1' : 'z-10'} 
                                ${isDimmed ? 'opacity-30 blur-[0.5px]' : 'opacity-100'}
                            `}
                        >
                            <div className={`w-16 md:w-24 text-right font-bold truncate mr-2 shrink-0 transition-all ${isHighlighted ? 'text-black text-lg scale-110 origin-right' : 'text-slate-600'} ${nameSizeClass}`}>
                                {student.name}
                            </div>

                            <div className="flex-1 flex items-center h-full">
                                <div className="h-full w-full flex items-center relative">
                                    <motion.div
                                        className={`rounded-r-md relative group h-[65%] min-h-[3px] max-h-[32px] ${isHighlighted ? 'shadow-lg ring-2 ring-offset-1 ring-slate-400' : 'shadow-sm'}`}
                                        initial={{ width: 0 }}
                                        animate={{ width: `${percent}%` }}
                                        transition={{ type: "tween", ease: "linear", duration: 0.1 }}
                                        style={{ 
                                            backgroundColor: color,
                                            minWidth: '4px' 
                                        }}
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent pointer-events-none"></div>
                                    </motion.div>

                                    <span className={`ml-2 font-black tabular-nums leading-none transition-all ${isHighlighted ? 'text-2xl text-black scale-110 origin-left' : 'text-slate-700'} ${scoreSizeClass}`}>
                                        {score.toFixed(0)}
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    </div>
  );
};