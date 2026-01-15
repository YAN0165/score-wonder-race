import React, { useState, useMemo } from 'react';
import { Upload, Play, RefreshCw, BarChart2, Plane, Timer, Settings, X, Trophy, List, RotateCcw, ArrowRight, ArrowUp, ArrowDown, Search, FileSpreadsheet } from 'lucide-react';
import { GameMode, GameState, Student } from './types';
import { parseExcelFile, generateMockData } from './utils/excelParser';
import { Button } from './components/Button';
import { PiggyRace } from './views/PiggyRace';
import { BarRace } from './views/BarRace';
import { PlaneRace } from './views/PlaneRace';
import { PigIcon, PlaneIcon, CloudIcon, PigHero, ChartHero, PlaneHero } from './components/Icons';
import { soundManager } from './utils/soundManager';

const App = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [mode, setMode] = useState<GameMode>('piggy');
  const [gameState, setGameState] = useState<GameState>('setup');
  const [fileError, setFileError] = useState<string>('');
  const [raceDuration, setRaceDuration] = useState<number>(10);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Modal states
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  
  // Leaderboard sorting
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  // Game Mode Configuration for UI
  const MODE_CONFIG = {
    piggy: { label: '小猪快跑', icon: '🐷', color: 'bg-pink-100 text-pink-700 border-pink-200' },
    bars:  { label: '动态排行', icon: '📊', color: 'bg-blue-100 text-blue-700 border-blue-200' },
    planes:{ label: '冲上云霄', icon: '✈️', color: 'bg-sky-100 text-sky-700 border-sky-200' }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const data = await parseExcelFile(file);
        setStudents(data);
        setFileError('');
        soundManager.playClick();
      } catch (err: any) {
        setFileError(err.message || '读取文件出错，请上传有效的Excel文件。');
        console.error(err);
      }
    }
  };

  const useMockData = () => {
    setStudents(generateMockData());
    soundManager.playClick();
  };

  // Step 1: Go to Ready State (Show static elements)
  const enterArena = async () => {
    if (students.length === 0) return;
    await soundManager.initialize();
    setGameState('ready');
    setIsResultModalOpen(false);
    setShowLeaderboard(false);
    soundManager.playClick();
  };

  // Step 2: Actually Start the Animation
  const startRace = () => {
      setGameState('racing');
  };

  const resetGame = () => {
    setGameState('setup');
    setIsResultModalOpen(false);
    setShowLeaderboard(false);
    setSearchQuery('');
    soundManager.playClick();
  };

  const handleFinish = () => {
    setGameState('finished');
    // Delay 3 seconds before showing the modal so users can celebrate the finish
    setTimeout(() => {
        setIsResultModalOpen(true);
    }, 3000);
  };

  // Compute leaderboard data: Assign ranks based on Descending scores, then sort for display
  const displayStudents = useMemo(() => {
    // 1. Calculate true rank based on descending score
    const withRank = [...students]
        .sort((a, b) => b.score - a.score)
        .map((s, idx) => ({ ...s, trueRank: idx + 1 }));
    
    // 2. Sort based on user selection
    if (sortOrder === 'asc') {
        return withRank.sort((a, b) => a.score - b.score);
    }
    return withRank;
  }, [students, sortOrder]);

  const currentModeConfig = MODE_CONFIG[mode];

  // Logic to determine if we are in "Game View" vs "Setup View" to adjust layout constraints
  const isGameView = gameState !== 'setup';

  return (
    <div className={`h-screen w-full font-cartoon text-gray-800 flex flex-col overflow-hidden ${isGameView ? 'p-2 bg-sky-50' : 'p-0 md:p-0'}`}>
      
      {/* Background for Setup Mode - more dynamic */}
      {!isGameView && (
          <div className="absolute inset-0 z-0 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
             <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_20%_20%,#a5b4fc_0,transparent_20%),radial-gradient(circle_at_80%_80%,#f9a8d4_0,transparent_20%)] animate-pulse" />
             <div className="absolute top-0 left-0 w-full h-full" style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
          </div>
      )}

      {/* Header */}
      <header className={`flex-none flex flex-col md:flex-row justify-between items-center gap-4 bg-white/90 backdrop-blur-md shadow-sm border-b-4 border-indigo-100 relative z-20 transition-all ${isGameView ? 'rounded-2xl p-3 md:p-4 mb-4' : 'p-4 md:px-8 w-full'}`}>
        <h1 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 tracking-wider uppercase drop-shadow-sm flex items-center gap-2 transform hover:scale-105 transition-transform cursor-default">
           🚀 成绩大竞速
        </h1>

        {/* Current Mode Display (Visible when not in setup) */}
        {gameState !== 'setup' && (
            <div className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-full border-2 font-black shadow-sm animate-fade-in ${currentModeConfig.color}`}>
                <span className="text-xl">{currentModeConfig.icon}</span>
                <span>{currentModeConfig.label}</span>
            </div>
        )}
        
        {/* Controls */}
        <div className="flex gap-2 items-center">
            {gameState !== 'setup' && (
                <>
                  {/* Search Input */}
                  <div className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-2 border border-gray-200 focus-within:bg-white focus-within:ring-2 focus-within:ring-sky-200 transition-all mr-2">
                      <Search className="w-4 h-4 text-gray-400" />
                      <input 
                          type="text" 
                          placeholder="查找..." 
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="bg-transparent border-none outline-none text-sm w-24 md:w-32 text-gray-700 placeholder-gray-400"
                      />
                      {searchQuery && (
                          <button onClick={() => {
                              setSearchQuery('');
                              soundManager.playClick();
                          }} className="text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-200 p-0.5">
                              <X className="w-3 h-3" />
                          </button>
                      )}
                  </div>

                  <Button onClick={resetGame} variant="secondary" size="sm">
                      <RefreshCw className="w-4 h-4" /> <span className="hidden md:inline">重置</span>
                  </Button>
                </>
            )}
            {/* Show specific control in header if we are paused/ready, though main button is center screen */}
            {gameState === 'ready' && (
                 <div className="text-sm font-bold text-gray-400 flex items-center gap-2 px-2">
                    等待开始...
                 </div>
            )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className={`flex-1 flex flex-col relative z-10 w-full min-h-0 ${isGameView ? '' : 'max-w-7xl mx-auto w-full'}`}>
        
        {/* SETUP SCREEN - Centered and Contained (Scrollable) */}
        {gameState === 'setup' && (
            <div className="flex-1 w-full h-full overflow-y-auto pr-2 custom-scrollbar p-4">
                <div className="flex flex-col items-center w-full animate-fade-in relative pb-12">
                    
                    {/* Hero Section */}
                    <div className="text-center mb-10 mt-8 relative">
                        <div className="inline-block relative flex flex-col items-center">
                            {/* Main Chinese Title */}
                            <h2 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 tracking-wider mb-2 drop-shadow-sm animate-bounce-slow">
                                成绩大竞速
                            </h2>
                            {/* Sub English Title */}
                            <h3 className="text-xl md:text-3xl font-black text-slate-300 tracking-[0.2em] uppercase">
                                Score Wonder Race
                            </h3>
                            
                            <span className="absolute -top-4 -right-12 rotate-12 bg-yellow-400 text-yellow-900 text-xs font-black px-3 py-1 rounded-full shadow-lg border-2 border-yellow-200 animate-pulse">
                                NEW!
                            </span>
                        </div>
                        <p className="text-slate-500 font-bold text-lg md:text-xl max-w-2xl mx-auto mt-6">
                            让每一次成绩展示都变成一场 <span className="text-indigo-600 underline decoration-wavy decoration-indigo-300">史诗级的大冒险</span>！
                        </p>
                    </div>
                    
                    {/* Game Cartridge Grid (Upload & Settings) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl mb-12">
                        
                        {/* Mission 1: Data Upload */}
                        <div className="group relative bg-white/80 backdrop-blur-sm rounded-3xl p-1 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgba(79,70,229,0.15)] transition-all duration-300 hover:-translate-y-1">
                            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-3xl opacity-0 group-hover:opacity-10 transition-opacity"></div>
                            <div className="h-full bg-white rounded-[20px] p-6 border border-indigo-50 flex flex-col items-center relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <FileSpreadsheet className="w-32 h-32 text-indigo-600 -rotate-12" />
                                </div>
                                
                                <div className="z-10 w-full flex flex-col items-center">
                                    <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-full text-xs font-black tracking-wide uppercase mb-4">
                                        Mission 01
                                    </div>
                                    <h3 className="text-2xl font-black text-slate-800 mb-2">加载数据核心</h3>
                                    
                                    <div className="w-full mt-4">
                                        <label className="w-full cursor-pointer group/btn relative block">
                                            <div className="absolute inset-0 bg-indigo-600 rounded-xl translate-y-1 transition-transform group-hover/btn:translate-y-2"></div>
                                            <div className="relative bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-4 px-6 rounded-xl border-2 border-indigo-400 flex items-center justify-center gap-3 active:translate-y-1 transition-all">
                                                <Upload className="w-5 h-5" />
                                                <span className="tracking-wide">选择 Excel 文件</span>
                                            </div>
                                            <input type="file" accept=".xlsx, .xls, .csv" onChange={handleFileUpload} className="hidden" />
                                        </label>
                                    </div>

                                    {fileError && (
                                        <div className="mt-4 bg-red-50 text-red-500 text-xs font-bold px-3 py-2 rounded-lg border border-red-100 w-full text-center">
                                            {fileError}
                                        </div>
                                    )}
                                    {students.length > 0 ? (
                                        <div className="mt-4 text-green-600 text-sm font-black flex items-center gap-1 animate-bounce">
                                            <span>✅ {students.length} 位选手已就位</span>
                                        </div>
                                    ) : (
                                         <button onClick={useMockData} className="mt-4 text-slate-400 text-xs font-bold hover:text-indigo-500 underline decoration-dashed">
                                            没有数据？试用演示档案
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Mission 2: Time Settings */}
                        <div className="group relative bg-white/80 backdrop-blur-sm rounded-3xl p-1 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgba(249,115,22,0.15)] transition-all duration-300 hover:-translate-y-1">
                             <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-red-400 rounded-3xl opacity-0 group-hover:opacity-10 transition-opacity"></div>
                             <div className="h-full bg-white rounded-[20px] p-6 border border-orange-50 flex flex-col items-center relative overflow-hidden">
                                {/* Moved Timer Icon to Top-Right to avoid overlap with Slider at bottom */}
                                <div className="absolute top-0 left-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <Timer className="w-32 h-32 text-orange-600 rotate-12" />
                                </div>

                                <div className="z-10 w-full flex flex-col items-center">
                                    <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 px-4 py-1.5 rounded-full text-xs font-black tracking-wide uppercase mb-4">
                                        Mission 02
                                    </div>
                                    <h3 className="text-2xl font-black text-slate-800 mb-2">设定时间流速</h3>
                                    
                                    <div className="w-full mt-4 bg-orange-50 rounded-xl p-4 border border-orange-100">
                                        <div className="flex justify-between items-baseline mb-2">
                                            <span className="text-orange-900 font-bold text-sm">比赛时长</span>
                                            <span className="text-3xl font-black text-orange-500 tabular-nums">
                                                {raceDuration}<span className="text-sm ml-1">s</span>
                                            </span>
                                        </div>
                                        <input 
                                            type="range" 
                                            min="5" 
                                            max="60" 
                                            step="1" 
                                            value={raceDuration}
                                            onChange={(e) => setRaceDuration(parseInt(e.target.value))}
                                            className="w-full h-2 bg-orange-200 rounded-full appearance-none cursor-pointer accent-orange-500 hover:accent-orange-600"
                                        />
                                    </div>
                                </div>
                             </div>
                        </div>
                    </div>

                    {/* Mission 3: Character Select */}
                    {students.length > 0 && (
                        <div className="w-full max-w-5xl animate-slide-up">
                            {/* BILINGUAL SECTION DIVIDER */}
                            <div className="flex items-center justify-center gap-4 mb-8">
                                <div className="h-px bg-slate-300 w-12 md:w-20"></div>
                                <div className="flex flex-col items-center">
                                    <span className="text-slate-600 font-black text-xl tracking-widest">选择竞赛场景</span>
                                    <span className="text-slate-400 font-bold text-[0.65rem] tracking-[0.3em] uppercase mt-1">Choose Your World</span>
                                </div>
                                <div className="h-px bg-slate-300 w-12 md:w-20"></div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Theme: Piggy */}
                                <button 
                                    onClick={() => {
                                        setMode('piggy');
                                        soundManager.playClick();
                                    }}
                                    className={`relative group rounded-[2rem] p-6 transition-all duration-300 hover:-translate-y-2 text-center overflow-hidden border-4
                                        ${mode === 'piggy' 
                                            ? 'bg-gradient-to-b from-pink-50 to-white border-pink-400 shadow-[0_20px_50px_-12px_rgba(236,72,153,0.3)] scale-105 z-10' 
                                            : 'bg-white border-slate-100 hover:border-pink-200 hover:shadow-xl opacity-80 hover:opacity-100'
                                        }`}
                                >
                                    <div className="h-40 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500">
                                        <PigHero className="w-full h-full drop-shadow-md" />
                                    </div>
                                    <h4 className={`font-black text-xl mb-1 ${mode === 'piggy' ? 'text-pink-600' : 'text-slate-600'}`}>农场大暴走</h4>
                                    <p className="text-xs font-bold text-slate-400 uppercase">Cute Farm Race</p>
                                    
                                    {mode === 'piggy' && (
                                        <div className="absolute top-4 right-4 text-pink-500 animate-pulse">
                                            <div className="w-3 h-3 bg-pink-500 rounded-full" />
                                        </div>
                                    )}
                                </button>

                                {/* Theme: Bars */}
                                <button 
                                    onClick={() => {
                                        setMode('bars');
                                        soundManager.playClick();
                                    }}
                                    className={`relative group rounded-[2rem] p-6 transition-all duration-300 hover:-translate-y-2 text-center overflow-hidden border-4
                                        ${mode === 'bars' 
                                            ? 'bg-gradient-to-b from-blue-50 to-white border-blue-400 shadow-[0_20px_50px_-12px_rgba(59,130,246,0.3)] scale-105 z-10' 
                                            : 'bg-white border-slate-100 hover:border-blue-200 hover:shadow-xl opacity-80 hover:opacity-100'
                                        }`}
                                >
                                    <div className="h-40 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500">
                                        <ChartHero className="w-full h-full drop-shadow-md" />
                                    </div>
                                    <h4 className={`font-black text-xl mb-1 ${mode === 'bars' ? 'text-blue-600' : 'text-slate-600'}`}>数据城堡</h4>
                                    <p className="text-xs font-bold text-slate-400 uppercase">Bar Chart Kingdom</p>
                                    
                                    {mode === 'bars' && (
                                        <div className="absolute top-4 right-4 text-blue-500 animate-pulse">
                                            <div className="w-3 h-3 bg-blue-500 rounded-full" />
                                        </div>
                                    )}
                                </button>

                                {/* Theme: Planes */}
                                <button 
                                    onClick={() => {
                                        setMode('planes');
                                        soundManager.playClick();
                                    }}
                                    className={`relative group rounded-[2rem] p-6 transition-all duration-300 hover:-translate-y-2 text-center overflow-hidden border-4
                                        ${mode === 'planes' 
                                            ? 'bg-gradient-to-b from-sky-50 to-white border-sky-400 shadow-[0_20px_50px_-12px_rgba(14,165,233,0.3)] scale-105 z-10' 
                                            : 'bg-white border-slate-100 hover:border-sky-200 hover:shadow-xl opacity-80 hover:opacity-100'
                                        }`}
                                >
                                    <div className="h-40 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500">
                                        <PlaneHero className="w-full h-full drop-shadow-md" />
                                    </div>
                                    <h4 className={`font-black text-xl mb-1 ${mode === 'planes' ? 'text-sky-600' : 'text-slate-600'}`}>星际穿越</h4>
                                    <p className="text-xs font-bold text-slate-400 uppercase">Space Jet Race</p>
                                    
                                    {mode === 'planes' && (
                                        <div className="absolute top-4 right-4 text-sky-500 animate-pulse">
                                            <div className="w-3 h-3 bg-sky-500 rounded-full" />
                                        </div>
                                    )}
                                </button>
                            </div>

                            {/* BIG START BUTTON (BILINGUAL) */}
                            <div className="mt-12 flex justify-center pb-8">
                                <button 
                                    onClick={enterArena}
                                    className="group relative inline-flex items-center justify-center gap-6 bg-slate-900 text-white font-black py-6 px-24 rounded-3xl shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)] hover:shadow-[0_25px_60px_-10px_rgba(0,0,0,0.6)] transform hover:-translate-y-2 active:translate-y-0 transition-all duration-300 overflow-hidden ring-4 ring-white/20"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                    
                                    <div className="relative z-10 flex flex-col items-start leading-none">
                                        <span className="text-3xl tracking-widest drop-shadow-md">开始游戏</span>
                                        <span className="text-[0.6rem] tracking-[0.4em] opacity-80 font-bold mt-1.5 ml-1 uppercase">Start Game</span>
                                    </div>
                                    
                                    <ArrowRight className="relative z-10 w-9 h-9 group-hover:translate-x-2 transition-transform" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* GAME SCREEN - Full Bleed (Expanded for gameplay) */}
        {gameState !== 'setup' && (
            <div className="flex-1 w-full h-full relative overflow-hidden rounded-3xl shadow-lg">
                {/* The components render in waiting mode if isRacing is false */}
                {mode === 'piggy' && <PiggyRace students={students} isRacing={gameState === 'racing'} onFinished={handleFinish} duration={raceDuration} searchQuery={searchQuery} />}
                {mode === 'bars' && <BarRace students={students} isRacing={gameState === 'racing'} onFinished={handleFinish} duration={raceDuration} searchQuery={searchQuery} />}
                {mode === 'planes' && <PlaneRace students={students} isRacing={gameState === 'racing'} onFinished={handleFinish} duration={raceDuration} searchQuery={searchQuery} />}
                
                {/* READY STATE OVERLAY - BIG START BUTTON */}
                {gameState === 'ready' && (
                    <div className="absolute inset-0 z-[80] flex flex-col items-center justify-center bg-black/10 backdrop-blur-[1px]">
                        <Button 
                            onClick={startRace} 
                            size="lg" 
                            variant="primary"
                            className="scale-150 shadow-[0_0_50px_rgba(59,130,246,0.5)] animate-pulse border-white/50 border-4"
                        >
                            <Play className="w-6 h-6 fill-current" /> 开始动画
                        </Button>
                        <p className="mt-8 text-white font-black text-2xl drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] stroke-black tracking-widest">
                            准备就绪...
                        </p>
                    </div>
                )}

                {/* Result Overlay */}
                {gameState === 'finished' && isResultModalOpen && (
                   <div className="absolute inset-0 bg-black/50 z-[100] flex items-center justify-center backdrop-blur-sm animate-fade-in p-4">
                      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-2xl text-center w-full max-w-lg animate-bounce-in relative flex flex-col max-h-[85vh]">
                          
                          {/* Close Button */}
                          <button 
                             onClick={() => {
                                 setIsResultModalOpen(false);
                                 soundManager.playClick();
                             }}
                             className="absolute top-4 right-4 p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors text-gray-500"
                          >
                             <X className="w-5 h-5" />
                          </button>

                          {!showLeaderboard ? (
                              // SUMMARY VIEW
                              <>
                                <div className="text-6xl mb-4">🏆</div>
                                <h2 className="text-3xl font-black text-yellow-500 mb-2">比赛结束！</h2>
                                <p className="text-gray-500 mb-8">大家的表现都很棒！</p>
                                
                                <div className="flex flex-col gap-3">
                                    <Button onClick={() => {
                                        setShowLeaderboard(true);
                                        soundManager.playClick();
                                    }} variant="secondary" className="w-full justify-center text-indigo-600 border-indigo-200 bg-indigo-50 hover:bg-indigo-100">
                                        <List className="w-5 h-5" /> 查看总榜
                                    </Button>
                                    <Button onClick={resetGame} size="lg" className="w-full justify-center">
                                        <RotateCcw className="w-5 h-5" /> 再玩一次
                                    </Button>
                                </div>
                              </>
                          ) : (
                              // LEADERBOARD VIEW
                              <div className="flex flex-col h-full overflow-hidden">
                                  <div className="flex items-center justify-between mb-4 px-2">
                                      <div className="flex items-center gap-2 text-yellow-500">
                                          <Trophy className="w-6 h-6 fill-current" />
                                          <h2 className="text-2xl font-black">荣誉排行榜</h2>
                                      </div>
                                      <button 
                                          onClick={() => {
                                              setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
                                              soundManager.playClick();
                                          }}
                                          className="flex items-center gap-1 text-sm font-bold text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg hover:bg-gray-200 transition-colors"
                                      >
                                          {sortOrder === 'desc' ? (
                                              <>
                                                  <span>分数降序</span>
                                                  <ArrowDown className="w-4 h-4" />
                                              </>
                                          ) : (
                                              <>
                                                  <span>分数升序</span>
                                                  <ArrowUp className="w-4 h-4" />
                                              </>
                                          )}
                                      </button>
                                  </div>
                                  
                                  {/* Scrollable List */}
                                  <div className="flex-1 overflow-y-auto pr-2 space-y-2 text-left mb-6 border-t border-b border-gray-100 py-4 custom-scrollbar">
                                      {displayStudents.map((s) => {
                                          const rank = s.trueRank;
                                          let rankIcon = <span className="w-8 text-center font-bold text-gray-400">#{rank}</span>;
                                          let bgClass = "bg-gray-50 border-gray-100";
                                          
                                          if (rank === 1) {
                                              rankIcon = <span className="text-2xl">🥇</span>;
                                              bgClass = "bg-yellow-50 border-yellow-200";
                                          } else if (rank === 2) {
                                              rankIcon = <span className="text-2xl">🥈</span>;
                                              bgClass = "bg-gray-100 border-gray-300";
                                          } else if (rank === 3) {
                                              rankIcon = <span className="text-2xl">🥉</span>;
                                              bgClass = "bg-orange-50 border-orange-200";
                                          }

                                          return (
                                              <div key={s.id} className={`flex items-center p-3 rounded-xl border-2 ${bgClass}`}>
                                                  <div className="w-10 flex justify-center">{rankIcon}</div>
                                                  <div className="flex-1 font-bold text-gray-700">{s.name}</div>
                                                  <div className="font-black text-gray-800">{s.score}</div>
                                              </div>
                                          );
                                      })}
                                  </div>

                                  <div className="flex gap-3 mt-auto">
                                      <Button onClick={() => {
                                          setShowLeaderboard(false);
                                          soundManager.playClick();
                                      }} variant="secondary" size="sm" className="flex-1 justify-center">
                                          返回
                                      </Button>
                                      <Button onClick={resetGame} size="sm" className="flex-1 justify-center">
                                          再玩一次
                                      </Button>
                                  </div>
                              </div>
                          )}
                      </div>
                   </div>
                )}
            </div>
        )}

      </main>
    </div>
  );
};

export default App;