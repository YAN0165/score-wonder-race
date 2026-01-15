import React from 'react';

// --- HERO ILLUSTRATIONS (Complex SVGs for Start Screen) ---

export const PigHero: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 200 200" className={className} xmlns="http://www.w3.org/2000/svg">
    <circle cx="100" cy="100" r="90" fill="#fce7f3" />
    <circle cx="100" cy="100" r="75" fill="#fbcfe8" />
    
    {/* Speed Lines */}
    <g opacity="0.4" stroke="#ec4899" strokeWidth="3" strokeLinecap="round" className="animate-[pulse_1s_infinite]">
        <path d="M 20 100 L 50 100" />
        <path d="M 10 80 L 40 80" />
        <path d="M 15 120 L 45 120" />
    </g>

    {/* The Pig Group */}
    <g transform="translate(40, 40) scale(0.6)">
        {/* Floating Animation Wrapper */}
        <g className="animate-[pig-bob_1s_ease-in-out_infinite_alternate]">
            
            {/* Cape */}
            <path d="M 40 60 Q 10 60 5 90 L 20 100 Q 30 70 60 70" fill="#3b82f6" className="animate-[cape-flap_0.5s_ease-in-out_infinite_alternate] origin-[60px_70px]" />
            
            {/* Body */}
            <ellipse cx="100" cy="90" rx="60" ry="45" fill="#f9a8d4" />
            <ellipse cx="100" cy="90" rx="60" ry="45" fill="url(#pigGradient)" opacity="0.5" />
            
            {/* Head */}
            <circle cx="140" cy="70" r="35" fill="#f9a8d4" />
            
            {/* Snout */}
            <ellipse cx="155" cy="75" rx="12" ry="10" fill="#f472b6" />
            <circle cx="152" cy="75" r="2" fill="#831843" />
            <circle cx="158" cy="75" r="2" fill="#831843" />

            {/* Ears */}
            <path d="M 120 45 L 130 20 L 145 40" fill="#f9a8d4" stroke="#f472b6" strokeWidth="2" />
            <path d="M 150 40 L 165 15 L 170 45" fill="#f9a8d4" stroke="#f472b6" strokeWidth="2" />

            {/* Sunglasses */}
            <g transform="translate(135, 60)">
                <path d="M 0 0 L 15 0 L 15 8 Q 7.5 12 0 8 Z" fill="#111" />
                <path d="M 20 0 L 35 0 L 35 8 Q 27.5 12 20 8 Z" fill="#111" />
                <line x1="15" y1="2" x2="20" y2="2" stroke="#111" strokeWidth="2" />
            </g>

            {/* Legs running - Animated */}
            <g className="animate-[leg-run_0.4s_linear_infinite_alternate] origin-[100px_130px]">
                 <path d="M 70 120 L 60 140" stroke="#f9a8d4" strokeWidth="8" strokeLinecap="round" />
            </g>
            <g className="animate-[leg-run_0.4s_linear_infinite_alternate-reverse] origin-[100px_130px]">
                 <path d="M 110 125 L 120 145" stroke="#f9a8d4" strokeWidth="8" strokeLinecap="round" />
            </g>
        </g>
    </g>

    {/* Stars */}
    <text x="160" y="40" fontSize="30" fill="#fbbf24" className="animate-pulse">★</text>
    <text x="180" y="80" fontSize="20" fill="#fcd34d">✦</text>

    <style>{`
        @keyframes pig-bob {
            0% { transform: translateY(0px); }
            100% { transform: translateY(-5px); }
        }
        @keyframes cape-flap {
            0% { transform: rotate(0deg) scale(1); }
            100% { transform: rotate(-5deg) scale(1.1); }
        }
        @keyframes leg-run {
            0% { transform: rotate(-15deg); }
            100% { transform: rotate(15deg); }
        }
    `}</style>
  </svg>
);

export const ChartHero: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 200 200" className={className} xmlns="http://www.w3.org/2000/svg">
    <rect x="20" y="20" width="160" height="160" rx="20" fill="#dbeafe" />
    <rect x="35" y="35" width="130" height="130" rx="10" fill="white" fillOpacity="0.5" />

    {/* Bars */}
    <g transform="translate(50, 140) scale(1, -1)">
        {/* Bar 1 */}
        <rect x="0" y="0" width="20" height="40" rx="4" fill="#60a5fa" className="animate-[height-1_2s_infinite]" />
        {/* Bar 2 */}
        <rect x="35" y="0" width="20" height="80" rx="4" fill="#3b82f6" className="animate-[height-2_2s_infinite]" />
        {/* Bar 3 (Winner) - Crown Removed */}
        <rect x="70" y="0" width="20" height="100" rx="4" fill="#2563eb" className="animate-[height-3_2s_infinite]" />
    </g>
    
    <style>{`
        @keyframes height-1 { 0%, 100% { height: 40px } 50% { height: 60px } }
        @keyframes height-2 { 0%, 100% { height: 80px } 50% { height: 50px } }
        @keyframes height-3 { 0%, 100% { height: 100px } 50% { height: 110px } }
    `}</style>
  </svg>
);

export const PlaneHero: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 200 200" className={className} xmlns="http://www.w3.org/2000/svg">
     <circle cx="100" cy="100" r="90" fill="#e0f2fe" />
     
     {/* Clouds - Moving */}
     <g className="animate-[cloud-drift_3s_linear_infinite_alternate]">
        <path d="M 20 100 Q 30 80 50 90 Q 70 80 90 100" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" opacity="0.8" />
        <path d="M 120 150 Q 140 130 160 150" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
     </g>

     {/* Rocket Plane - Hovering */}
     <g transform="translate(60, 60) rotate(-45 50 50)" className="animate-[plane-hover_2s_ease-in-out_infinite_alternate]">
        {/* Flame - Pulsing */}
        <path d="M 50 100 L 40 130 L 50 120 L 60 130 Z" fill="#ef4444" className="animate-[flame-pulse_0.2s_linear_infinite]" />
        
        {/* Body */}
        <path d="M 50 10 Q 20 60 20 90 L 80 90 Q 80 60 50 10 Z" fill="#0ea5e9" />
        <path d="M 50 10 Q 50 60 50 90" stroke="#0284c7" strokeWidth="1" fill="none" />
        
        {/* Wings */}
        <path d="M 20 80 L 0 100 L 20 90" fill="#0284c7" />
        <path d="M 80 80 L 100 100 L 80 90" fill="#0284c7" />
        
        {/* Window */}
        <circle cx="50" cy="50" r="10" fill="#bfdbfe" stroke="#fff" strokeWidth="2" />
     </g>

     <style>{`
        @keyframes plane-hover {
            0% { transform: translate(60px, 60px) rotate(-45deg); }
            100% { transform: translate(65px, 55px) rotate(-45deg); }
        }
        @keyframes cloud-drift {
            0% { transform: translateX(0px); }
            100% { transform: translateX(-10px); }
        }
        @keyframes flame-pulse {
            0% { opacity: 0.8; transform: scale(1); }
            50% { opacity: 1; transform: scale(1.1); }
            100% { opacity: 0.8; transform: scale(1); }
        }
     `}</style>
  </svg>
);

// --- EXISTING ICONS ---

export const PigIcon: React.FC<{ className?: string, isDead?: boolean, isWinner?: boolean, isTired?: boolean }> = ({ className, isDead = false, isWinner = false, isTired = false }) => (
  <svg viewBox="0 0 150 130" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="pigGradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ffdde1" />
        <stop offset="100%" stopColor="#ffc1cc" />
      </linearGradient>
    </defs>

    {/* Content Group with slight padding */}
    <g transform="translate(5, 5)">
        
        {isDead ? (
             // --- SPLOOTED (LYING DOWN - FINISHED/TRAPPED) ---
             <g>
                 {/* Back Leg Left */}
                 <path d="M 30 65 Q 20 75 10 70" fill="none" stroke="#ffb7c5" strokeWidth="6" strokeLinecap="round" />
                 {/* Back Leg Right */}
                 <path d="M 30 65 Q 20 55 10 60" fill="none" stroke="#ffb7c5" strokeWidth="6" strokeLinecap="round" />
                 
                 {/* Front Leg Left */}
                 <path d="M 90 65 Q 105 75 110 70" fill="none" stroke="#ffb7c5" strokeWidth="6" strokeLinecap="round" />
                 {/* Front Leg Right */}
                 <path d="M 90 65 Q 105 55 110 60" fill="none" stroke="#ffb7c5" strokeWidth="6" strokeLinecap="round" />
             </g>
        ) : (
            // --- UPRIGHT LEGS (RUNNING / STANDING) ---
            <g>
                <path d="M 10 50 Q 0 45 5 35 Q 10 30 7 33" fill="none" stroke="#ffb7c5" strokeWidth="3" strokeLinecap="round" /> {/* Tail */}
                {isWinner ? (
                    // Victory Stance
                    <g>
                         <path d="M 30 75 L 30 85" fill="none" stroke="#ffb7c5" strokeWidth="5" strokeLinecap="round" />
                         <path d="M 70 75 L 70 85" fill="none" stroke="#ffb7c5" strokeWidth="5" strokeLinecap="round" />
                         <path d="M 35 55 Q 20 40 15 35" fill="none" stroke="#ffc1cc" strokeWidth="5" strokeLinecap="round" />
                         <path d="M 65 55 Q 80 40 85 35" fill="none" stroke="#ffc1cc" strokeWidth="5" strokeLinecap="round" />
                    </g>
                ) : (
                    // Running or Standing
                    <g>
                        {isTired ? (
                            // Standing Still
                            <g>
                                <path d="M 30 70 L 30 85" fill="none" stroke="#ffb7c5" strokeWidth="5" strokeLinecap="round" />
                                <path d="M 70 70 L 70 85" fill="none" stroke="#ffb7c5" strokeWidth="5" strokeLinecap="round" />
                                <path d="M 35 70 L 35 80" fill="none" stroke="#ffc1cc" strokeWidth="5" strokeLinecap="round" />
                                <path d="M 65 70 L 65 80" fill="none" stroke="#ffc1cc" strokeWidth="5" strokeLinecap="round" />
                            </g>
                        ) : (
                            // Running Animation
                            <g>
                                <path d="M 25 65 Q 15 80 5 75" fill="none" stroke="#ffb7c5" strokeWidth="5" strokeLinecap="round" />
                                <path d="M 75 65 Q 90 70 95 60" fill="none" stroke="#ffb7c5" strokeWidth="5" strokeLinecap="round" />
                                <path d="M 35 70 Q 25 85 15 85" fill="none" stroke="#ffc1cc" strokeWidth="5" strokeLinecap="round" />
                                <path d="M 65 70 Q 80 85 90 80" fill="none" stroke="#ffc1cc" strokeWidth="5" strokeLinecap="round" />
                            </g>
                        )}
                    </g>
                )}
            </g>
        )}

        {/* Body */}
        <ellipse 
            cx="60" 
            cy={isDead ? 65 : 50} 
            rx={isDead ? 45 : 35} 
            ry={isDead ? 22 : 22} 
            fill="url(#pigGradient)" 
            stroke="#e11d48" 
            strokeWidth="2" 
        />

        {/* Head */}
        <circle 
            cx={isDead ? 95 : 82} 
            cy={isDead ? 70 : 40} 
            r="20" 
            fill="url(#pigGradient)" 
            stroke="#e11d48" 
            strokeWidth="2" 
        />

        {/* Ears */}
        {isDead ? (
             <g>
                <path d="M 85 58 Q 80 50 75 65" fill="#ffc1cc" stroke="#e11d48" strokeWidth="2" />
                <path d="M 100 58 Q 105 50 110 65" fill="#ffc1cc" stroke="#e11d48" strokeWidth="2" />
             </g>
        ) : (
             <g>
                <path d="M 75 22 Q 78 5 88 18" fill="#ffc1cc" stroke="#e11d48" strokeWidth="2" />
                <path d="M 68 25 Q 62 10 78 20" fill="#ffc1cc" stroke="#e11d48" strokeWidth="2" />
             </g>
        )}

        {/* Snout */}
        <ellipse 
            cx={isDead ? 108 : 98} 
            cy={isDead ? 75 : 42} 
            rx="7" 
            ry="5" 
            fill="#ff9aa2" 
            stroke="#e11d48" 
            strokeWidth="2" 
        />
        <circle cx={isDead ? 106 : 96} cy={isDead ? 75 : 42} r="1.2" fill="#7f1d1d" />
        <circle cx={isDead ? 110 : 100} cy={isDead ? 75 : 42} r="1.2" fill="#7f1d1d" />

        {/* Cheek */}
        <circle cx={isDead ? 98 : 86} cy={isDead ? 82 : 50} r="3.5" fill="#ff8fa3" opacity="0.6" />

        {/* Face Features */}
        {isDead ? (
             <g>
                {/* X Eyes (Dead/Fainted) */}
                <path d="M 88 65 L 96 73 M 96 65 L 88 73" stroke="#333" strokeWidth="2.5" strokeLinecap="round" />
             </g>
        ) : isWinner ? (
             <g>
                {/* Happy Victory Eyes (^ ^) */}
                <path d="M 75 38 Q 79 32 83 38" fill="none" stroke="#333" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 88 38 Q 92 32 96 38" fill="none" stroke="#333" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 80 50 Q 88 58 96 50" fill="none" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" />
             </g>
        ) : (
            <g>
                {/* Standard Eyes */}
                <ellipse cx="82" cy="36" rx="2.5" ry="4" fill="#333" />
                <circle cx="83" cy="35" r="1" fill="white" />
                
                {isTired ? (
                    // Tired Face
                    <g>
                        <path d="M 70 30 Q 68 25 70 20 Q 72 25 70 30" fill="#60a5fa" stroke="#2563eb" strokeWidth="0.5" />
                        <path d="M 85 52 Q 90 50 95 54" fill="none" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" />
                    </g>
                ) : (
                     // Normal Smile
                    <path d="M 85 52 Q 90 54 95 48" fill="none" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" />
                )}
            </g>
        )}

        {isDead && (
             <g transform="translate(95, 70)">
                 <g className="animate-[spin_3s_linear_infinite]">
                    <text x="0" y="-35" textAnchor="middle" dominantBaseline="middle" fontSize="24" fill="#fcd34d" stroke="#b45309" strokeWidth="1.5" transform="rotate(0)">★</text>
                    <text x="30" y="18" textAnchor="middle" dominantBaseline="middle" fontSize="24" fill="#fcd34d" stroke="#b45309" strokeWidth="1.5" transform="rotate(120)">★</text>
                    <text x="-30" y="18" textAnchor="middle" dominantBaseline="middle" fontSize="24" fill="#fcd34d" stroke="#b45309" strokeWidth="1.5" transform="rotate(240)">★</text>
                 </g>
             </g>
        )}

    </g>
  </svg>
);

// DETAILED CARTOON JET PLANE (Pointing RIGHT)
// viewBox 0 0 100 100
export const PlaneIcon: React.FC<{ className?: string, color?: string }> = ({ className, color = '#60a5fa' }) => (
  <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
       {/* Simple shine gradient for fuselage */}
       <linearGradient id="fuselageShine" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="white" stopOpacity="0.4" />
          <stop offset="50%" stopColor="white" stopOpacity="0" />
          <stop offset="100%" stopColor="black" stopOpacity="0.1" />
       </linearGradient>
    </defs>

    {/* Group center transform if needed, but we draw relative to 0,0-100,100 */}
    
    {/* 1. Rear Wings (Stabilizers) */}
    <path d="M 10 50 L 5 25 L 25 45 L 25 55 L 5 75 L 10 50 Z" fill={color} stroke="black" strokeWidth="0.5" strokeOpacity="0.2"/>

    {/* 2. Main Wings (Large Triangles) */}
    {/* Left/Top Wing */}
    <path d="M 40 40 L 25 5 L 60 40 Z" fill={color} stroke="black" strokeWidth="0.5" strokeOpacity="0.2"/>
    {/* Right/Bottom Wing */}
    <path d="M 40 60 L 25 95 L 60 60 Z" fill={color} stroke="black" strokeWidth="0.5" strokeOpacity="0.2"/>

    {/* 3. Main Fuselage (Body) */}
    {/* Round nose at right, tapered tail at left */}
    <path d="M 10 50 Q 10 35 40 35 L 70 35 Q 95 35 95 50 Q 95 65 70 65 L 40 65 Q 10 65 10 50 Z" fill={color} />
    
    {/* Fuselage Shine Overlay */}
    <path d="M 10 50 Q 10 35 40 35 L 70 35 Q 95 35 95 50 Q 95 65 70 65 L 40 65 Q 10 65 10 50 Z" fill="url(#fuselageShine)" />

    {/* 4. Engine / Exhaust Details (at back) */}
    <path d="M 10 45 L 5 42 L 5 58 L 10 55 Z" fill="#333" />

    {/* 5. Cockpit (Glass) */}
    <ellipse cx="75" cy="50" rx="12" ry="8" fill="#e0f2fe" stroke="#0ea5e9" strokeWidth="1" />
    <path d="M 70 46 L 80 54" stroke="white" strokeWidth="2" opacity="0.7" />

    {/* 6. Wing Highlights */}
    <path d="M 42 40 L 30 15" stroke="white" strokeWidth="1" opacity="0.3" />
    <path d="M 42 60 L 30 85" stroke="white" strokeWidth="1" opacity="0.3" />
  </svg>
);

export const BombIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="13" r="8" fill="#1f2937"/>
    <path d="M12 5v-2" stroke="#1f2937" strokeWidth="2"/>
    <path d="M12 3a2 2 0 100-4 2 2 0 000 4z" fill="#ef4444"/>
    <path d="M15 10l2-2" stroke="white" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

export const CrownIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M2 20h20" stroke="#ca8a04" strokeWidth="2" strokeLinecap="round"/>
    <path d="M5 17L3 7l6 3 3-5 3 5 6-3-2 10H5z" fill="#facc15" stroke="#ca8a04" strokeWidth="2" strokeLinejoin="round"/>
  </svg>
);

export const CloudIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
     <path d="M17.5,19c-3.037,0-5.5-2.463-5.5-5.5c0-0.106,0.016-0.207,0.027-0.311C11.663,13.062,11.341,13,11,13 c-2.209,0-4,1.791-4,4c0,0.188,0.027,0.368,0.063,0.545C6.732,17.202,6.377,17,6,17c-1.657,0-3,1.343-3,3s1.343,3,3,3 h11.5c2.485,0,4.5-2.015,4.5-4.5S19.985,14,17.5,14z" opacity="0.9" />
  </svg>
);

// --- FARM DECORATION ICONS ---

// Modified Barn: Wider/Squatter
export const BarnIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 140 100" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Main Body - Wider */}
    <path d="M 20 100 L 20 50 L 70 15 L 120 50 L 120 100 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
    {/* Roof */}
    <path d="M 10 50 L 70 8 L 130 50" fill="none" stroke="#fca5a5" strokeWidth="5" strokeLinecap="round" />
    {/* Door */}
    <path d="M 55 100 L 55 60 Q 70 50 85 60 L 85 100" fill="#3f3f46" stroke="#fff" strokeWidth="2" />
    {/* Cross Pattern on Door */}
    <path d="M 55 60 L 85 100 M 85 60 L 55 100" stroke="#fff" strokeWidth="1" />
    {/* Window */}
    <circle cx="70" cy="35" r="8" fill="#fef08a" stroke="#fff" strokeWidth="2" />
  </svg>
);

export const WindmillIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
     <path d="M 40 100 L 45 50 L 55 50 L 60 100 Z" fill="#f5f5f4" stroke="#78716c" strokeWidth="2" />
     <path d="M 45 50 A 5 5 0 0 1 55 50" fill="#ef4444" stroke="#78716c" strokeWidth="2" />
     <g className="animate-[spin_4s_linear_infinite] origin-center" style={{ transformBox: 'fill-box' }}>
         <path d="M 50 50 L 50 20 L 55 20 L 55 50 Z" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1" />
         <path d="M 50 50 L 50 80 L 45 80 L 45 50 Z" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1" />
         <path d="M 50 50 L 80 50 L 80 55 L 50 55 Z" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1" />
         <path d="M 50 50 L 20 50 L 20 45 L 50 45 Z" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1" />
         <circle cx="50" cy="50" r="2" fill="#78716c" />
     </g>
  </svg>
);

export const ScarecrowIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 120 120" className={className} xmlns="http://www.w3.org/2000/svg">
     <path d="M 60 110 L 60 20" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
     <path d="M 30 45 L 90 45" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
     <path d="M 50 110 L 50 80 L 60 70 L 70 80 L 70 110" stroke="#a16207" strokeWidth="8" />
     <path d="M 45 110 L 42 115 M 50 110 L 50 116 M 55 110 L 58 115" stroke="#fcd34d" strokeWidth="2" />
     <path d="M 65 110 L 62 115 M 70 110 L 70 116 M 75 110 L 78 115" stroke="#fcd34d" strokeWidth="2" />
     <path d="M 35 45 L 85 45 L 80 80 L 40 80 Z" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="1" />
     <path d="M 35 45 L 20 55 L 25 65 L 40 55" fill="#3b82f6" />
     <path d="M 85 45 L 100 55 L 95 65 L 80 55" fill="#3b82f6" />
     <rect x="45" y="60" width="8" height="8" fill="#eab308" transform="rotate(10 49 64)" stroke="#ca8a04" strokeWidth="0.5" />
     <rect x="65" y="50" width="6" height="6" fill="#ef4444" transform="rotate(-15 68 53)" stroke="#b91c1c" strokeWidth="0.5" />
     <path d="M 18 60 L 15 65 M 20 62 L 18 68 M 25 60 L 26 66" stroke="#fcd34d" strokeWidth="2" />
     <path d="M 98 60 L 102 65 M 95 62 L 98 68 M 92 60 L 92 66" stroke="#fcd34d" strokeWidth="2" />
     <circle cx="60" cy="35" r="14" fill="#fcd34d" stroke="#d97706" strokeWidth="1" />
     <circle cx="55" cy="32" r="1.5" fill="#333" />
     <circle cx="65" cy="32" r="1.5" fill="#333" />
     <path d="M 54 40 Q 60 45 66 40" fill="none" stroke="#333" strokeWidth="1.5" strokeLinecap="round" />
     <path d="M 56 39 L 56 42 M 60 41 L 60 43 M 64 39 L 64 42" stroke="#333" strokeWidth="0.5" />
     <path d="M 40 28 L 80 28 L 60 5 Z" fill="#a16207" stroke="#713f12" strokeWidth="1" />
     <path d="M 45 28 L 35 30 L 85 30 L 75 28" fill="#a16207" />
     <g transform="translate(80, 42) scale(0.6)">
        <path d="M 0 0 Q 5 -10 15 0 Q 15 10 5 10 Z" fill="#111" />
        <circle cx="12" cy="-2" r="4" fill="#111" />
        <path d="M 15 -2 L 20 0 L 15 2" fill="#fbbf24" />
        <path d="M 5 5 L 5 15 M 10 5 L 10 15" stroke="#333" strokeWidth="2" />
     </g>
  </svg>
);

export const RakeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 60 100" className={className} xmlns="http://www.w3.org/2000/svg">
        {/* Handle (Stick) - Goes Up */}
        <rect x="28" y="0" width="4" height="90" fill="#a16207" stroke="#713f12" strokeWidth="0.5" />
        
        {/* Metal Head - At Bottom */}
        <g transform="translate(5, 88)">
            {/* Horizontal Bar */}
            <rect x="0" y="0" width="50" height="4" fill="#4b5563" />
            {/* Tines */}
            <path d="M 2 4 L 2 12 M 11 4 L 11 12 M 20 4 L 20 12 M 29 4 L 29 12 M 38 4 L 38 12 M 48 4 L 48 12" stroke="#4b5563" strokeWidth="2.5" strokeLinecap="round" />
        </g>
    </svg>
);

export const HayBaleIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 100 80" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <pattern id="strawPattern" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
                 <path d="M 2 2 L 8 8 M 8 2 L 2 8" stroke="#d97706" strokeWidth="0.5" opacity="0.3" />
            </pattern>
        </defs>

        {/* Side Face (Darker) */}
        <path d="M 70 20 L 90 10 L 90 50 L 70 65 Z" fill="#ca8a04" stroke="#a16207" strokeWidth="1" />
        
        {/* Top Face (Lighter) */}
        <path d="M 10 20 L 30 10 L 90 10 L 70 20 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="1" />
        
        {/* Front Face (Main) */}
        <rect x="10" y="20" width="60" height="45" fill="#facc15" stroke="#ca8a04" strokeWidth="1" />
        <rect x="10" y="20" width="60" height="45" fill="url(#strawPattern)" opacity="0.5" />

        {/* Binding Ropes */}
        <path d="M 25 20 L 25 65" stroke="#713f12" strokeWidth="2" opacity="0.8" />
        <path d="M 55 20 L 55 65" stroke="#713f12" strokeWidth="2" opacity="0.8" />
        
        {/* Top Ropes */}
        <path d="M 25 20 L 42 10" stroke="#713f12" strokeWidth="2" opacity="0.8" />
        <path d="M 55 20 L 72 10" stroke="#713f12" strokeWidth="2" opacity="0.8" />

        {/* Pitchfork leaning */}
        <g transform="translate(60, 5) rotate(15)">
            <path d="M 10 0 L 10 60" stroke="#713f12" strokeWidth="3" strokeLinecap="round" />
            <path d="M 10 60 Q 10 70 0 70 M 10 60 Q 10 70 20 70" fill="none" stroke="#9ca3af" strokeWidth="2" />
            <path d="M 0 70 L 0 85 M 10 70 L 10 85 M 20 70 L 20 85" stroke="#9ca3af" strokeWidth="2" />
        </g>
    </svg>
);