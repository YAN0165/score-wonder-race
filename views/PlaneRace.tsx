import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Student } from '../types';
import { PlaneIcon } from '../components/Icons';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/soundManager';

interface Props {
  students: Student[];
  isRacing: boolean;
  onFinished: () => void;
  duration?: number;
  searchQuery?: string;
}

// --- DECORATIVE SVG COMPONENTS ---

const Moon = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full text-yellow-100 drop-shadow-[0_0_15px_rgba(255,255,200,0.6)]">
    <path d="M 50 10 A 40 40 0 1 0 50 90 A 30 30 0 1 1 50 10 Z" fill="currentColor" opacity="0.9" />
  </svg>
);

const Star = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className}>
    <path d="M12 0L14 9L23 12L14 15L12 24L10 15L1 12L10 9L12 0Z" fill="white" />
  </svg>
);

const CloudVariantA = ({ className, opacity }: { className?: string, opacity: number }) => (
  <svg viewBox="0 0 200 120" className={className} style={{ opacity }}>
     <path d="M 20 80 Q 5 80 5 65 Q 5 45 25 40 Q 30 15 65 15 Q 90 15 100 35 Q 120 20 145 35 Q 165 45 160 65 Q 185 65 185 85 Q 185 105 155 105 L 40 105 Q 10 105 20 80 Z" fill="white" />
  </svg>
);

const CloudVariantB = ({ className, opacity }: { className?: string, opacity: number }) => (
  <svg viewBox="0 0 200 80" className={className} style={{ opacity }}>
     <path d="M 10 60 Q 30 30 60 40 Q 80 10 120 25 Q 150 15 170 40 Q 190 45 190 60 L 10 60 Z" fill="white" />
  </svg>
);

const CloudVariantC = ({ className, opacity }: { className?: string, opacity: number }) => (
  <svg viewBox="0 0 100 60" className={className} style={{ opacity }}>
     <circle cx="20" cy="40" r="15" fill="white" />
     <circle cx="45" cy="30" r="20" fill="white" />
     <circle cx="75" cy="40" r="18" fill="white" />
     <rect x="20" y="45" width="55" height="15" fill="white" />
  </svg>
);

// --- VISUAL EFFECTS COMPONENTS ---

// 1. The Flapping Victory Banner (Positioned by Parent)
const VictoryBanner = () => (
    <div className="flex flex-col items-center origin-top animate-[sway-slow_3s_ease-in-out_infinite_alternate] z-[50]">
        {/* Rope - Lengthened to h-20 (80px) and made slightly more opaque */}
        <div className="w-0.5 h-20 bg-white/90 shadow-sm"></div>
        
        {/* The Banner */}
        <div className="origin-top animate-[flap-wind_0.15s_ease-in-out_infinite_alternate]">
            <div className="relative bg-gradient-to-r from-red-600 via-red-500 to-red-600 text-white font-black text-[13px] px-5 py-2 border-2 border-yellow-300 shadow-xl skew-x-[-5deg] overflow-hidden rounded-sm min-w-[120px] text-center">
                <span className="drop-shadow-md tracking-[0.25em] relative z-10">CHAMPION</span>
                
                {/* Glossy shine sweeping across */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12 animate-[shine-sweep_2.5s_linear_infinite]" />
                
                {/* Swallowtail cut at the bottom */}
                <div className="absolute -bottom-2 left-0 right-0 h-2 bg-red-600 [clip-path:polygon(0_0,50%_100%,100%_0)]"></div>
            </div>
        </div>
    </div>
);

// 2. The Rainbow Smoke Trail (Growing Trapezoid)
const RainbowSmoke = () => (
    <div className="pointer-events-none flex justify-center mt-[-10px] z-[-1]">
         <div 
            className="origin-top animate-[smoke-trapezoid_4s_ease-out_forwards]"
            style={{
                // CLIP PATH TRICK: 
                // Top points are calculated from center minus/plus fixed pixel amount (6px).
                // This ensures the "nozzle" size is constant while the container width grows.
                clipPath: 'polygon(calc(50% - 6px) 0, calc(50% + 6px) 0, 100% 100%, 0% 100%)',
                
                // MASK TRICK:
                // Softens the bottom edge so it doesn't look like a sharp cut rectangle
                maskImage: 'linear-gradient(to_bottom, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 100%)',
                WebkitMaskImage: 'linear-gradient(to_bottom, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 100%)'
            }}
         >
            {/* Inner Gradient */}
            <div className="w-full h-full bg-gradient-to-b from-red-500 via-yellow-400 via-green-400 via-blue-500 to-purple-500 opacity-90 blur-[10px]"></div>
            
            {/* Texture Overlay */}
            <div className="absolute inset-0 opacity-40 mix-blend-overlay bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuNSIvPgo8L3N2Zz4=')] bg-repeat"></div>
         </div>
    </div>
);

// 3. The Dazzling Aura
const DazzlingAura = () => (
    <div className="absolute inset-0 z-[-1] pointer-events-none">
        {/* Rotating Sunburst Spikes */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[160%] h-[160%] animate-[spin-slow_10s_linear_infinite]">
             <div className="w-full h-full rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(251,191,36,0.6)_20deg,transparent_40deg,rgba(251,191,36,0.6)_60deg,transparent_80deg,rgba(251,191,36,0.6)_100deg,transparent_120deg,rgba(251,191,36,0.6)_140deg,transparent_160deg,rgba(251,191,36,0.6)_180deg,transparent_200deg,rgba(251,191,36,0.6)_220deg,transparent_240deg,rgba(251,191,36,0.6)_260deg,transparent_280deg,rgba(251,191,36,0.6)_300deg,transparent_320deg,rgba(251,191,36,0.6)_340deg,transparent_360deg)] blur-[2px] opacity-70"></div>
        </div>
        
        {/* Core Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-yellow-200 rounded-full blur-xl opacity-40 animate-pulse"></div>
        
        {/* Inner Bright Ring */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[90%] border-4 border-white/50 rounded-full blur-[1px] opacity-80"></div>
    </div>
);

// Background Component
const SkyBackground = React.memo(() => {
    const stars = useMemo(() => {
        return Array.from({ length: 40 }).map((_, i) => ({
            id: i,
            left: Math.random() * 100,
            top: Math.random() * 60,
            scale: 0.2 + Math.random() * 0.4,
            animationDelay: Math.random() * 3,
            opacity: 0.4 + Math.random() * 0.6
        }));
    }, []);

    const clouds = useMemo(() => {
        return Array.from({ length: 12 }).map((_, i) => {
            const type = Math.floor(Math.random() * 3);
            return {
                id: i,
                type,
                left: Math.random() * 100,
                top: 20 + Math.random() * 80, 
                scale: 0.5 + Math.random() * 1.5,
                opacity: 0.2 + Math.random() * 0.5,
                speed: 15 + Math.random() * 25
            };
        });
    }, []);

    return (
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-[#1e3a8a] to-[#93c5fd]" />
             
             <div className="absolute inset-0 flex flex-col justify-between opacity-10 z-0">
                 {[...Array(10)].map((_, i) => (
                     <div key={i} className="w-full border-t border-white/20 text-white/40 text-[10px] px-2 pt-0.5 font-mono">
                         {10000 - i * 1000} ft
                     </div>
                 ))}
             </div>

             {stars.map((s) => (
                 <div 
                    key={`star-${s.id}`}
                    className="absolute animate-pulse"
                    style={{
                        left: `${s.left}%`,
                        top: `${s.top}%`,
                        transform: `scale(${s.scale})`,
                        opacity: s.opacity,
                        animationDuration: `${2 + s.animationDelay}s`
                    }}
                 >
                     <Star className="w-4 h-4" />
                 </div>
             ))}

             <div className="absolute top-[5%] right-[8%] w-16 h-16 opacity-80 z-0 animate-[pulse_8s_ease-in-out_infinite]">
                 <Moon />
             </div>

             {clouds.map((c) => {
                 let CloudComp;
                 if (c.type === 0) CloudComp = CloudVariantA;
                 else if (c.type === 1) CloudComp = CloudVariantB;
                 else CloudComp = CloudVariantC;

                 return (
                     <div 
                        key={`cloud-${c.id}`}
                        className="absolute text-white will-change-transform"
                        style={{
                            left: `${c.left}%`,
                            top: `${c.top}%`,
                            transform: `scale(${c.scale})`,
                            animation: `float-cloud ${c.speed}s linear infinite alternate` 
                        }}
                     >
                         <CloudComp className="w-32 h-20" opacity={c.opacity} />
                     </div>
                 );
             })}
             
             <style>{`
                @keyframes float-cloud {
                    0% { transform: translateX(-10%) scale(var(--scale, 1)); }
                    100% { transform: translateX(10%) scale(var(--scale, 1)); }
                }
             `}</style>
        </div>
    );
});

export const PlaneRace: React.FC<Props> = ({ students, isRacing, onFinished, duration = 10, searchQuery = '' }) => {
  const START_POS = 94; 

  const [positions, setPositions] = useState<Record<string, number>>({});
  const [isRaceCompleted, setIsRaceCompleted] = useState(false);
  
  const positionsRef = useRef<Record<string, number>>({});
  const requestRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const [activeHoverId, setActiveHoverId] = useState<string | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const handleMouseEnter = (id: string) => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => {
        setActiveHoverId(id);
    }, 500);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setActiveHoverId(null);
  };

  const studentSeeds = useMemo(() => {
    return students.reduce((acc, s) => ({
        ...acc,
        [s.id]: {
            offset: Math.random() * 1000, 
            speed: 0.002 + Math.random() * 0.004,
            amp: 0.05 + Math.random() * 0.08
        }
    }), {} as Record<string, { offset: number, speed: number, amp: number }>);
  }, [students]);

  const maxScore = Math.max(...students.map(s => s.score)) || 100;

  const { laneMap, targetAltitudes } = useMemo(() => {
    const indices = students.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    const lMap: Record<string, number> = {};
    const tAlt: Record<string, number> = {};

    students.forEach((s, i) => {
        const laneCount = students.length;
        const laneWidth = 90 / laneCount;
        lMap[s.id] = 5 + (indices[i] * laneWidth) + (laneWidth / 2);

        const scoreRatio = s.score / maxScore;
        const minTop = 2;  
        const maxTop = 85; 
        
        tAlt[s.id] = maxTop - (Math.pow(scoreRatio, 1.2) * (maxTop - minTop));
    });

    return { laneMap: lMap, targetAltitudes: tAlt };
  }, [students, maxScore]);

  useEffect(() => {
    const initialPos = students.reduce((acc, s) => ({ ...acc, [s.id]: START_POS }), {} as Record<string, number>);
    setPositions(initialPos);
    positionsRef.current = initialPos;
    setIsRaceCompleted(false);
    
    startTimeRef.current = null;
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
  }, [students]);

  const animate = (time: number) => {
      if (startTimeRef.current === null) startTimeRef.current = time;
      
      const elapsed = time - startTimeRef.current;
      const durationMs = duration * 1000;
      
      let progress = elapsed / durationMs;
      
      const nextPos: Record<string, number> = {};

      if (progress >= 1) {
          progress = 1;
          setIsRaceCompleted(true);
          students.forEach(s => {
              nextPos[s.id] = targetAltitudes[s.id];
          });
          
          positionsRef.current = nextPos;
          setPositions(nextPos);
          
          confetti({
               spread: 120,
               startVelocity: 60,
               origin: { y: 0.3 }
           });
          soundManager.playCelebration();
          onFinished();
          return;
      } else {
          const baseProgress = 1 - Math.pow(1 - progress, 1.5);

          students.forEach(s => {
              const start = START_POS;
              const target = targetAltitudes[s.id];
              const totalDistance = start - target; 
              
              const seed = studentSeeds[s.id];
              const noiseEnvelope = Math.sin(progress * Math.PI); 
              let wave = Math.sin(elapsed * seed.speed + seed.offset);
              if (wave < 0) {
                  wave *= 0.3;
              }
              const randomVariance = wave * seed.amp;
              let effectiveProgress = baseProgress + (randomVariance * noiseEnvelope);
              effectiveProgress = Math.max(0, Math.min(1, effectiveProgress));

              nextPos[s.id] = start - (totalDistance * effectiveProgress);
          });
          
          positionsRef.current = nextPos;
          setPositions(nextPos);
          requestRef.current = requestAnimationFrame(animate);
      }
  };

  useEffect(() => {
    if (!isRacing) return;
    soundManager.playEngine();
    requestRef.current = requestAnimationFrame(animate);
    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
  }, [isRacing, students, onFinished, duration, targetAltitudes, studentSeeds]);

  return (
    <div className="w-full h-full relative rounded-3xl border-4 border-blue-900 overflow-hidden shadow-2xl bg-black group/arena">
       <SkyBackground />

       <div className="absolute bottom-0 left-0 right-0 h-[8%] bg-slate-800 z-10 border-t-4 border-slate-600 shadow-[0_-10px_20px_rgba(0,0,0,0.5)]">
            <div className="w-full h-full flex justify-around items-center opacity-50 relative">
                {[...Array(10)].map((_, i) => (
                    <div key={i} className="w-4 h-full bg-yellow-500/40 transform -skew-x-12" />
                ))}
            </div>
       </div>

       <div className="absolute inset-0 z-20">
            {students.map((student) => {
                const pos = positions[student.id] ?? START_POS;
                const lane = laneMap[student.id];
                
                const isWinner = student.score === maxScore && isRaceCompleted;
                const hue = (parseInt(student.id.split('-')[1] || '0') * 137) % 360;
                const planeColor = isWinner ? '#fbbf24' : `hsl(${hue}, 85%, 60%)`;

                const isSearched = searchQuery && searchQuery.trim() !== '' && student.name.toLowerCase().includes(searchQuery.toLowerCase());
                const isHovered = activeHoverId === student.id;
                const isHighlighted = isSearched || isHovered;
                
                const showScore = isRaceCompleted || isHighlighted;
                const showStandardFlame = !isRaceCompleted;

                const zIndexValue = isHighlighted ? 10000 : (isWinner ? 9999 : Math.floor(100 - pos));

                return (
                    <div 
                        key={student.id} 
                        onMouseEnter={() => handleMouseEnter(student.id)}
                        onMouseLeave={handleMouseLeave}
                        className="absolute will-change-transform flex flex-col items-center justify-center cursor-pointer"
                        style={{ 
                            left: `${lane}%`, 
                            top: `${pos}%`, 
                            width: '60px', 
                            marginLeft: '-30px', 
                            zIndex: zIndexValue
                        }}
                    >
                         <div className={`flex flex-col items-center transition-transform duration-300 ${isHighlighted ? 'scale-150' : ''}`}>
                             
                             {/* Name Tag */}
                             <div 
                                className={`mb-1 px-2 py-0.5 rounded text-[10px] font-bold text-slate-900 bg-white/90 border shadow-sm whitespace-nowrap transition-all duration-300
                                    ${(showScore) ? 'scale-110 border-yellow-400 bg-yellow-50' : 'border-slate-300'}
                                    ${isHighlighted ? 'ring-2 ring-yellow-400 shadow-xl z-50' : ''}
                                `}
                             >
                                {student.name}
                                {(showScore) && <span className="ml-1 text-red-600 font-black">{student.score}</span>}
                             </div>

                             {/* Plane Container with Sway */}
                             <div className="relative animate-plane-sway flex flex-col items-center">
                                 
                                 {/* 1. ROTATED PLANE LAYER */}
                                 {/* This rotates the plane sprite to point UP, but keeps it in the same spot */}
                                 <div style={{ transform: 'rotate(-90deg)' }} className="relative z-20"> 
                                    {isWinner && <DazzlingAura />}
                                    <PlaneIcon className="w-14 h-14 drop-shadow-lg" color={planeColor} />
                                 </div>
                                 
                                 {/* Standard Engine Flame (Rotated with plane logic via parent?) 
                                     Actually standard flame needs to be below the plane body visually.
                                     If plane is rotated -90deg (points Up), the 'bottom' of the unrotated sprite is Left.
                                     So standard flame should also be rotated or handled carefully.
                                     Simplest is to put it inside the rotated div like before.
                                 */}
                                 {showStandardFlame && (
                                     <div className="absolute top-[80%] left-1/2 -translate-x-1/2 w-2 h-8 bg-gradient-to-b from-orange-500 via-yellow-400 to-transparent opacity-90 blur-[2px] animate-pulse z-10" />
                                 )}

                                 {/* 2. NON-ROTATED EFFECTS LAYER (Hanging Straight Down) */}
                                 {/* Positioned absolute relative to the swaying container (which is 0deg rotated) */}
                                 {isWinner && (
                                     <div className="absolute top-[85%] left-1/2 -translate-x-1/2 z-10 flex flex-col items-center w-0 h-0">
                                         
                                         {/* Smoke Layer - Behind Banner */}
                                         <div className="absolute top-0">
                                             <RainbowSmoke />
                                         </div>
                                         
                                         {/* Banner Layer - Connected via rope below smoke/tail */}
                                         {/* Adjusted top-8 to top-0 to close the gap */}
                                         <div className="absolute top-0"> 
                                             <VictoryBanner />
                                         </div>
                                     </div>
                                 )}
                             </div>
                         </div>
                    </div>
                );
            })}
       </div>
       
       <style>{`
          @keyframes plane-sway {
              0% { transform: translateX(-2px) rotate(-1deg); }
              100% { transform: translateX(2px) rotate(1deg); }
          }
          .animate-plane-sway {
              animation: plane-sway 2s ease-in-out infinite alternate;
          }
          @keyframes sway-slow {
              0% { transform: rotate(-3deg) translateX(-2px); }
              100% { transform: rotate(3deg) translateX(2px); }
          }
          @keyframes flap-wind {
              0% { transform: skewX(-5deg) scaleY(1); }
              100% { transform: skewX(5deg) scaleY(0.98); }
          }
          @keyframes shine-sweep {
              0% { transform: translateX(-150%) skewX(12deg); }
              100% { transform: translateX(150%) skewX(12deg); }
          }
          @keyframes spin-slow {
              0% { transform: translate(-50%, -50%) rotate(0deg); }
              100% { transform: translate(-50%, -50%) rotate(360deg); }
          }
          @keyframes smoke-trapezoid {
              0% { width: 12px; height: 0px; opacity: 0; }
              10% { width: 40px; height: 60px; opacity: 1; }
              80% { width: 140px; height: 250px; opacity: 0.9; }
              100% { width: 300px; height: 350px; opacity: 0; } /* Disperse and Fade */
          }
       `}</style>
    </div>
  );
};