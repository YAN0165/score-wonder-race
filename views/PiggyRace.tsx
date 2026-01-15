import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Student } from '../types';
import { PigIcon, CrownIcon, BarnIcon, WindmillIcon, ScarecrowIcon, RakeIcon, HayBaleIcon } from '../components/Icons';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/soundManager';

interface Props {
  students: Student[];
  isRacing: boolean;
  onFinished: () => void;
  duration?: number; // Duration in seconds
  searchQuery?: string; // New prop for searching
}

// Internal component for static background elements to avoid re-rendering
const FarmBackground = React.memo(() => {
  // Generate random positions for grass and straw only once
  const decor = useMemo(() => {
    const grass = Array.from({ length: 40 }).map((_, i) => ({
      id: `grass-${i}`,
      left: Math.random() * 100,
      top: Math.random() * 100,
      scale: 0.5 + Math.random() * 0.8,
      opacity: 0.2 + Math.random() * 0.3
    }));

    const straw = Array.from({ length: 20 }).map((_, i) => ({
      id: `straw-${i}`,
      left: Math.random() * 100,
      top: Math.random() * 100,
      rotation: Math.random() * 360,
    }));

    return { grass, straw };
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Base Grass Texture Pattern */}
      <div className="absolute inset-0 opacity-10" 
           style={{ 
             backgroundImage: 'radial-gradient(#4ade80 2px, transparent 2px)', 
             backgroundSize: '24px 24px' 
           }} 
      />

      {/* --- SCENIC DECORATIONS --- */}
      
      {/* Windmill - Bottom Left */}
      <div className="absolute bottom-[5%] left-[2%] w-32 h-32 opacity-90 z-0">
         <WindmillIcon className="w-full h-full drop-shadow-lg" />
      </div>

      {/* Barn - Top Right Corner (Tiny for distant perspective) */}
      <div className="absolute top-[8%] -right-[1%] w-24 h-16 opacity-90 z-0">
          <BarnIcon className="w-full h-full drop-shadow-sm" />
      </div>

      {/* Hay Bale - Top Right (Tiny, in front of Barn) */}
      <div className="absolute top-[14%] right-[6%] w-8 h-6 opacity-100 z-0">
          <HayBaleIcon className="w-full h-full drop-shadow-sm" />
      </div>

      {/* Scarecrow - Top Left of Finish Line (Finish is at ~82%) */}
      <div className="absolute top-[5%] left-[70%] w-24 h-24 opacity-90 z-0">
          <ScarecrowIcon className="w-full h-full drop-shadow-md" />
      </div>

      {/* Random Grass Tufts */}
      {decor.grass.map((g) => (
        <div 
          key={g.id}
          className="absolute text-green-700 font-black select-none"
          style={{
            left: `${g.left}%`,
            top: `${g.top}%`,
            transform: `scale(${g.scale})`,
            opacity: g.opacity,
          }}
        >
          wWw
        </div>
      ))}

      {/* Scattered Straw/Hay */}
      {decor.straw.map((s) => (
        <div 
          key={s.id}
          className="absolute bg-yellow-400/60 rounded-full"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: '12px',
            height: '3px',
            transform: `rotate(${s.rotation}deg)`,
          }}
        />
      ))}
    </div>
  );
});

export const PiggyRace: React.FC<Props> = ({ students, isRacing, onFinished, duration = 10, searchQuery = '' }) => {
  const [positions, setPositions] = useState<Record<string, number>>({});
  const positionsRef = useRef<Record<string, number>>({});
  const speedsRef = useRef<Record<string, number>>({});
  const requestRef = useRef<number | null>(null);
  const previousTimeRef = useRef<number | null>(null);
  
  // State for delayed hover effect
  const [activeHoverId, setActiveHoverId] = useState<string | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  // Mood Ref: Stores current speed multiplier and how much TIME (ms) it lasts
  const moodRef = useRef<Record<string, { factor: number, timeLeft: number }>>({});
  const trapTriggeredRef = useRef<Record<string, boolean>>({});
  
  const maxScore = Math.max(...students.map(s => s.score)) || 100;

  // Pre-calculate ranks to determine behavior and TARGET positions
  const { rankMap, targetPositions, verticalAssignments, animDelays, trapMap } = useMemo(() => {
    // 1. Sort & Rank
    const sorted = [...students].sort((a, b) => b.score - a.score);
    const rMap: Record<string, number> = {};
    sorted.forEach((s, idx) => { rMap[s.id] = idx; });

    // 2. Calculate Targets
    const tPositions: Record<string, number> = {};
    const finishLineX = 82;
    const maxScreenLimit = 91; 

    // 3. TRAP LOGIC: Determine who steps on a rake
    const traps: Record<string, boolean> = {};

    students.forEach(s => {
        const rank = rMap[s.id];
        
        // Trap Probability
        if (rank > 3 && Math.random() < 0.20) {
            traps[s.id] = true;
        }

        if (rank < 5) {
            // Top 5: Target is PAST the finish line
            const baseBonus = (5 - rank) * 1.5; 
            const calcPos = finishLineX + 2 + baseBonus + Math.random() * 2;
            tPositions[s.id] = Math.min(calcPos, maxScreenLimit);
        } else {
            // Others: Target is BEFORE the finish line
            const ratio = s.score / maxScore;
            // Add jitter to avoid straight vertical lines for same scores
            const jitter = Math.random() * 3; 
            tPositions[s.id] = Math.min(finishLineX - 4, (ratio * (finishLineX - 6)) + jitter);
        }
    });

    // 3. Vertical Tracks (Shuffled)
    const indices = students.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const assignments: Record<string, number> = {};
    const delays: Record<string, string> = {};

    students.forEach((s, i) => {
        assignments[s.id] = indices[i];
        delays[s.id] = `${Math.random() * -0.5}s`;
    });

    return { rankMap: rMap, targetPositions: tPositions, verticalAssignments: assignments, animDelays: delays, trapMap: traps };
  }, [students, maxScore]);

  useEffect(() => {
    // Reset positions
    const initialPos = students.reduce((acc, s) => ({ 
        ...acc, 
        [s.id]: Math.random() * 4
    }), {} as Record<string, number>);
    
    setPositions(initialPos);
    positionsRef.current = initialPos;
    speedsRef.current = students.reduce((acc, s) => ({ ...acc, [s.id]: 0 }), {} as Record<string, number>);
    
    moodRef.current = students.reduce((acc, s) => ({
        ...acc,
        [s.id]: { factor: 1.0, timeLeft: 0 }
    }), {} as Record<string, { factor: number, timeLeft: number }>);

    trapTriggeredRef.current = {};

    previousTimeRef.current = null;
    if (requestRef.current) cancelAnimationFrame(requestRef.current);

  }, [students]);

  const animate = (time: number) => {
    if (previousTimeRef.current !== null) {
      const deltaTime = time - previousTimeRef.current;
      
      // Calculate physics based on deltaTime
      const currentPositions = positionsRef.current;
      const nextPositions = { ...currentPositions };
      let allFinished = true;

      // Base speed calculation: Distance / (Duration * 1000ms)
      // We want to cover ~82% in `duration` seconds
      // Speed per ms
      const avgDistance = 82; 
      const speedPerMs = avgDistance / (duration * 1000);

      students.forEach(s => {
          const target = targetPositions[s.id];
          const current = currentPositions[s.id] || 0;
          let currentSpeed = speedsRef.current[s.id] || 0;

          // Mood Logic
          let mood = moodRef.current[s.id];
          if (!mood || mood.timeLeft <= 0) {
              const rand = Math.random();
              let newFactor = 1.0;
              let durationMs = 500; 

              if (rand < 0.25) { // Tired
                  newFactor = 0.3 + Math.random() * 0.3; 
                  durationMs = 400 + Math.random() * 600; 
              } else if (rand < 0.5) { // Sprint
                  newFactor = 1.6 + Math.random() * 1.2; 
                  durationMs = 600 + Math.random() * 800; 
              } else { // Normal
                  newFactor = 0.9 + Math.random() * 0.3; 
                  durationMs = 400 + Math.random() * 600;
              }
              moodRef.current[s.id] = { factor: newFactor, timeLeft: durationMs };
              mood = moodRef.current[s.id];
          }
          mood.timeLeft -= deltaTime;

          if (current < target) {
             allFinished = false;
             
             // Check if pig hits a trap (around 60% position)
             if (trapMap[s.id] && !trapTriggeredRef.current[s.id] && current > 50 && current < 55) {
                 trapTriggeredRef.current[s.id] = true;
                 soundManager.playBonk();
                 currentSpeed = currentSpeed * 0.3;
             }
             
             // Target speed for this frame (units per ms)
             let targetVelocity = speedPerMs * mood.factor;
             
             // Calculate movement for this frame: velocity * deltaTime
             // We convert currentSpeed (which was per-tick in old code) to velocity-ish concept
             // For smoothness, let's keep currentSpeed as "units per ms"
             
             const inertia = 0.95; // Higher inertia for smoother transitions
             currentSpeed = (currentSpeed * inertia) + (targetVelocity * (1 - inertia));

             // Move amount
             const moveAmount = currentSpeed * deltaTime;

             // Clamping logic adjusted for time-based movement
             const remaining = target - current;
             if (remaining < 8) {
                 const slowdownFactor = Math.max(0.1, remaining / 8);
                 // Apply brake
                 if (currentSpeed > speedPerMs * slowdownFactor) {
                    currentSpeed = speedPerMs * slowdownFactor;
                 }
             }

             // Absolute movement limit to prevent teleporting on lag spikes
             const maxMove = remaining > 0 ? Math.min(moveAmount, remaining) : 0;
             
             speedsRef.current[s.id] = currentSpeed;
             nextPositions[s.id] = current + maxMove;
          } else {
             nextPositions[s.id] = target;
          }
      });

      positionsRef.current = nextPositions;
      setPositions(nextPositions);

      if (allFinished) { 
            confetti({
               particleCount: 200,
               spread: 150,
               origin: { y: 0.6 },
               colors: ['#ff0000', '#ffd700', '#ffffff']
            });
            soundManager.playCelebration();
            onFinished();
            return; // Stop loop
      }
    }
    
    previousTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    if (!isRacing) return;

    soundManager.playWhoosh();
    requestRef.current = requestAnimationFrame(animate);

    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isRacing, students, onFinished, duration, targetPositions]);

  // Delayed Hover Handlers
  const handleMouseEnter = (id: string) => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => {
        setActiveHoverId(id);
    }, 1000);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setActiveHoverId(null);
  };

  // Determine density
  const isCrowded = students.length > 15;
  const isSuperCrowded = students.length > 30;
  
  return (
    <div className="w-full h-full bg-[#aadd6e] rounded-3xl border-4 border-[#86c253] relative shadow-inner overflow-hidden select-none group/arena">
      
      <FarmBackground />
      
      {/* Start Line */}
      <div className="absolute top-[12%] bottom-[12%] left-[6%] w-2 z-10 flex flex-col justify-center items-center pointer-events-none">
           <div className="h-full w-2 bg-white/70 opacity-80 blur-[0.5px]"></div>
           <div className="absolute -top-2 -left-10 bg-[#8d6e63] border-2 border-[#5d4037] p-1 px-3 rounded-lg shadow-lg transform -rotate-6">
                <span className="text-white font-black text-xs tracking-widest drop-shadow-md">START</span>
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-1.5 h-6 bg-[#5d4037] -z-10"></div>
           </div>
      </div>

      {/* Finish Line */}
      <div className="absolute top-2 bottom-2 left-[82%] w-0 z-10 flex flex-col justify-center items-center pointer-events-none">
          <div className="absolute -top-1 w-4 h-12 bg-[#8d6e63] border-2 border-[#5d4037] rounded-sm shadow-md z-20"></div>
          <div className="h-full w-1 border-r-4 border-red-500/80 border-dashed z-0 opacity-60"></div>
          <div className="absolute -bottom-1 w-4 h-12 bg-[#8d6e63] border-2 border-[#5d4037] rounded-sm shadow-md z-20"></div>
          <div className="absolute top-1/2 -translate-y-1/2 -right-8 transform -rotate-90">
               <div className="bg-red-500 text-white font-black text-xs px-4 py-1 tracking-[0.3em] shadow-lg border-2 border-white/30 rounded-full opacity-90">
                  FINISH
               </div>
          </div>
      </div>

      {/* Racing Area */}
      <div className="relative w-full h-full z-20">
            {students.map((student) => {
                const targetPos = targetPositions[student.id] || 0;
                const currentPos = positions[student.id] || 0;
                const hasFinished = currentPos >= targetPos - 0.1;

                const rank = rankMap[student.id];
                const isWinner = rank === 0;
                const isTop5 = rank < 5; 

                // TRAP CHECK
                const isTrapped = trapMap[student.id];

                // Status Logic
                const isSplooted = (hasFinished && !isTop5) || (hasFinished && isTrapped);
                
                const isTired = hasFinished && isTop5 && !isWinner && !isTrapped; 
                const isVictorious = hasFinished && isWinner;

                const vIndex = verticalAssignments[student.id] ?? 0;
                
                // Vertical Calculation
                const minHeightPercent = 8.5; 
                const naturalHeightPercent = 100 / students.length;
                const heightPercent = Math.max(naturalHeightPercent, minHeightPercent);
                
                const minTop = 12; 
                const bottomBuffer = 6;
                const maxTop = 100 - heightPercent - bottomBuffer;

                const topPosPercent = students.length > 1 
                    ? minTop + (vIndex / (students.length - 1)) * (maxTop - minTop) 
                    : (50 - heightPercent / 2);

                const speed = speedsRef.current[student.id] || 0;
                // isMoving check: if speed (units/ms) is significant
                const isMoving = speed > 0.0001 && !hasFinished && isRacing;
                
                // Check Search Match
                const isSearched = searchQuery && searchQuery.trim() !== '' && student.name.toLowerCase().includes(searchQuery.toLowerCase());
                
                // Check Active Hover (delayed)
                const isHoveredActive = activeHoverId === student.id;

                // UNIFIED HIGHLIGHT LOGIC
                const isHighlighted = isSearched || isHoveredActive;

                let moveClass = '';
                if (isVictorious) moveClass = 'animate-bounce';
                else if (isTired) moveClass = 'animate-wobble-slow';
                else if (isMoving) moveClass = 'animate-run-bounce';

                // --- STAGGERED LABEL LOGIC ---
                // 'isEven' helps avoid collisions for neighbors.
                const isEven = vIndex % 2 === 0;
                
                // Determine Name Tag Bottom Position to ensure it floats ABOVE the pig
                // If Victorious, push it higher (160%) to clear the Crown.
                // Otherwise stagger between 105% and 130%.
                const nameTagBottom = isVictorious ? '160%' : (isEven ? '130%' : '105%');
                
                const zIndexValue = isHighlighted ? 1000 : vIndex + 30;

                return (
                    <React.Fragment key={student.id}>
                        {/* THE PIG CONTAINER */}
                        <div 
                            className="absolute will-change-transform flex items-center pl-2"
                            onMouseEnter={() => handleMouseEnter(student.id)}
                            onMouseLeave={handleMouseLeave}
                            style={{ 
                                left: `${currentPos}%`, 
                                top: `${topPosPercent}%`,
                                height: `${heightPercent}%`, 
                                zIndex: zIndexValue, 
                                // Removing 'left' transition to let React/rAF handle updates directly for smoothness
                                // Keeping z-index transition 0s
                                transition: 'z-index 0s' 
                            }}
                        >
                            <div className={`relative flex items-center h-full w-auto transition-all duration-300 ${isHighlighted ? 'scale-125' : ''}`}>
                                
                                {/* Pig Model - Contains Icon, Crown AND NameTag so they move together */}
                                <div 
                                    className={`relative transition-transform duration-500 origin-bottom flex items-center justify-center ${moveClass}`}
                                    style={{
                                        height: '100%', 
                                        width: 'auto',
                                        aspectRatio: '150 / 130', 
                                        animationDelay: isMoving ? animDelays[student.id] : '0s'
                                    }}
                                >
                                    <PigIcon 
                                        className={`w-full h-full drop-shadow-md transition-all duration-300 ${isHighlighted ? 'drop-shadow-2xl' : ''}`} 
                                        isDead={isSplooted} 
                                        isWinner={isVictorious}
                                        isTired={isTired}
                                    />
                                    
                                    {isVictorious && (
                                        <div className="absolute right-[12%] -top-[55%] animate-bounce z-10 w-[60%] h-[60%]">
                                            <CrownIcon className="w-full h-full drop-shadow-sm" />
                                        </div>
                                    )}

                                    {/* Name Tag: Moved inside Pig Model for sync movement */}
                                    <div 
                                        className={`absolute left-1/2 -translate-x-1/2
                                        font-black text-gray-800 whitespace-nowrap transition-all duration-300
                                        flex items-center justify-center gap-1
                                        ${isHighlighted 
                                            ? 'bg-yellow-100 border-2 border-yellow-500 shadow-xl ring-4 ring-yellow-200 opacity-100' // Highlighted Style
                                            : hasFinished 
                                                ? 'bg-yellow-100 border-2 border-yellow-400 shadow-md opacity-100' // Finished but not highlighted
                                                : 'bg-white/90 backdrop-blur-[2px] border-2 border-green-600/30 shadow-sm opacity-90' // Default
                                        }
                                        rounded-xl`}
                                        style={{ 
                                            // Dynamic bottom to float above pig and crown
                                            bottom: nameTagBottom,
                                            fontSize: isHighlighted 
                                                ? '1.1rem' 
                                                : (isSuperCrowded ? '0.6rem' : isCrowded ? '0.75rem' : '0.9rem'),
                                            padding: isHighlighted ? '6px 14px' : '3px 8px', 
                                            maxWidth: 'none'
                                        }}
                                    >
                                        {student.name}
                                        {hasFinished && <span className={`text-red-600 font-black ml-1 ${isHighlighted ? 'text-[1.2em]' : 'text-[1.1em]'}`}>{student.score}</span>}
                                    </div>

                                </div>
                            </div>
                        </div>

                        {/* THE TRAP */}
                        {isTrapped && (
                            <div 
                                className="absolute pointer-events-none transition-transform origin-bottom"
                                style={{
                                    left: `${targetPos}%`,
                                    marginLeft: '2.5%', 
                                    top: `${topPosPercent + (heightPercent * 0.4)}%`,
                                    height: `${heightPercent * 0.8}%`,
                                    width: 'auto',
                                    aspectRatio: '1/1',
                                    zIndex: 100,
                                    opacity: hasFinished ? 0 : 1,
                                    transform: hasFinished ? 'rotate(-10deg)' : 'rotate(90deg)',
                                    transition: hasFinished ? 'transform 0.1s ease-out, opacity 0.3s ease-in 0.4s' : 'none'
                                }}
                            >
                                <RakeIcon className="w-full h-full drop-shadow-sm opacity-90" />
                            </div>
                        )}
                    </React.Fragment>
                );
            })}
      </div>
    </div>
  );
};