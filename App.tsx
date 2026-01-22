
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleGenAI } from "@google/genai";
import { Screen, Chapter, UserState, ChapterSize, ShapeType } from './types';
import { CHAPTER_OPTIONS, REASSURANCES, THEME_COLORS, COMPLETION_PHRASES, SUCCESS_FEEDBACK, COLORS } from './constants';
import { Button, Card } from './components/Common';
import { Scene } from './components/Scene';
import { PunchShape } from './components/PunchShape';
import { SpotIllustration } from './components/SpotIllustration';

const STORAGE_KEY = 'new_day_new_me_state_v11';
const SHAPES: ShapeType[] = ['star', 'flower', 'heart', 'sparkle'];

const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>(Screen.WELCOME);
  const [userState, setUserState] = useState<UserState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : { currentChapterId: null, chapters: [], collectionName: "My Focus Files" };
  });
  
  const [encouragement, setEncouragement] = useState(REASSURANCES[0]);
  const [completionText, setCompletionText] = useState(COMPLETION_PHRASES[0]);
  const [feedbackText, setFeedbackText] = useState("");
  const [animatingPunch, setAnimatingPunch] = useState(false);
  const [isUpdatingScene, setIsUpdatingScene] = useState(false);
  const [isEditingCollection, setIsEditingCollection] = useState(false);

  const [pendingSize, setPendingSize] = useState<ChapterSize | null>(null);
  const [pendingGoal, setPendingGoal] = useState("");
  const [pendingColor, setPendingColor] = useState(THEME_COLORS[0].value);

  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [editGoalName, setEditGoalName] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userState));
  }, [userState]);

  useEffect(() => {
    const active = userState.chapters.filter(c => !c.isComplete);
    if (active.length > 0 && screen === Screen.WELCOME) {
      setScreen(Screen.DASHBOARD);
    }
  }, []);

  const currentChapter = userState.chapters.find(c => c.id === userState.currentChapterId);

  const generateArtwork = async (goal: string, punchCount: number = 0) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const progressDetail = punchCount > 0 
      ? `Include exactly ${punchCount} extra tiny cute objects in the background (like a steaming mug, a small plant, a stack of books, or a hanging star) to show progress.`
      : `Keep the background very clean and simple for the first step.`;

    const prompt = `A professional, clean 2D chibi/kawaii scenery illustration in a "cozy life" art style.
    - VISUAL STYLE: Flat 2D vector art with smooth, bold, consistent navy outlines (#212344). No gradients, no complex shading. Everything is clean and minimalist.
    - PALETTE: Background is creamy off-white (#FDF7ED). Use soft orange (#F48C52), muted navy (#212344), and soft pink/yellow for accents.
    - CHARACTERS: 
        1. A cute chibi girl with a short orange bob hairstyle, wearing round glasses and a simple navy outfit.
        2. A small, round, pill-shaped white bunny with tiny dot eyes.
    - SCENE: The girl and the bunny are together in a cozy environment: "${goal}".
    - PROGRESSION: ${progressDetail}
    - SETTING: A minimalist but full scenery (e.g., at a small wooden desk, on a simple couch, walking through a minimalist park with one tree).
    - TONE: Peaceful, quiet, and charming.
    - IMPORTANT: Smooth lines only. No text, no captions, no numbers. High contrast and very clean shapes.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
      });
      const base64 = response.candidates[0].content.parts.find(p => p.inlineData)?.inlineData?.data;
      return base64 ? `data:image/png;base64,${base64}` : "";
    } catch (e) {
      console.error("Art generation failed", e);
      return "";
    }
  };

  const startNewChapter = async () => {
    if (!pendingSize || !pendingGoal.trim()) return;
    setScreen(Screen.LOADING_ART);
    const imageUrl = await generateArtwork(pendingGoal, 0);
    const randomShape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    
    const newChapter: Chapter = {
      id: crypto.randomUUID(),
      size: pendingSize,
      goal: pendingGoal,
      color: pendingColor,
      shapeType: randomShape,
      sceneImageUrl: imageUrl,
      punchesCompleted: 0,
      isComplete: false,
      createdAt: Date.now()
    };
    setUserState(prev => ({
      ...prev,
      currentChapterId: newChapter.id,
      chapters: [...prev.chapters, newChapter]
    }));
    setPendingGoal("");
    setPendingSize(null);
    setScreen(Screen.CHAPTER);
    setEncouragement(REASSURANCES[Math.floor(Math.random() * REASSURANCES.length)]);
  };

  const renameChapter = (id: string, newName: string) => {
    setUserState(prev => ({
      ...prev,
      chapters: prev.chapters.map(c => c.id === id ? { ...c, goal: newName } : c)
    }));
    setEditingChapterId(null);
  };

  const handlePunch = async () => {
    if (!currentChapter || currentChapter.isComplete) return;
    setAnimatingPunch(true);
    setFeedbackText(SUCCESS_FEEDBACK[Math.floor(Math.random() * SUCCESS_FEEDBACK.length)]);
    
    const nextPunchCount = currentChapter.punchesCompleted + 1;
    const isNowComplete = nextPunchCount >= currentChapter.size;

    setUserState(prev => {
      const updated = prev.chapters.map(c => {
        if (c.id === currentChapter.id) {
          return { ...c, punchesCompleted: nextPunchCount, isComplete: isNowComplete };
        }
        return c;
      });
      return { ...prev, chapters: updated };
    });

    setTimeout(async () => {
      setIsUpdatingScene(true);
      const newImageUrl = await generateArtwork(currentChapter.goal, nextPunchCount);
      
      setUserState(prev => {
        const updated = prev.chapters.map(c => {
          if (c.id === currentChapter.id) {
            return { ...c, sceneImageUrl: newImageUrl || c.sceneImageUrl };
          }
          return c;
        });
        return { ...prev, chapters: updated };
      });

      setIsUpdatingScene(false);
      setAnimatingPunch(false);
      setFeedbackText("");
      setEncouragement(REASSURANCES[Math.floor(Math.random() * REASSURANCES.length)]);

      if (isNowComplete) {
        setScreen(Screen.COMPLETION);
        setCompletionText(COMPLETION_PHRASES[Math.floor(Math.random() * COMPLETION_PHRASES.length)]);
      }
    }, 800);
  };

  const renderWelcome = () => (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <div className="mb-6 w-48 h-48 md:w-64 md:h-64 bg-[#FDF7ED] border-[4px] border-[#212344] shadow-[0px_10px_0px_#212344] rounded-[40px] flex items-center justify-center relative group">
        <SpotIllustration type="star-large" className="w-32 h-32 md:w-44 md:h-44 relative z-10" />
        <div className="absolute -bottom-4 -right-4 text-4xl md:text-6xl transform rotate-12 group-hover:scale-125 transition-transform duration-300 drop-shadow-[0_4px_0_#212344]">🐰</div>
      </div>
      <h1 className="text-3xl md:text-5xl font-bold text-[#212344] mb-3 uppercase tracking-tighter">New Day, New Me</h1>
      <p className="text-base md:text-lg text-[#212344] mb-8 max-w-xs font-medium opacity-80">
        "One tiny step at a time."
      </p>
      <Button variant="primary" onClick={() => setScreen(Screen.SELECTION)}>Let's PLAY</Button>
    </motion.div>
  );

  const renderDashboard = () => {
    const active = userState.chapters.filter(c => !c.isComplete).sort((a,b) => b.createdAt - a.createdAt);
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto py-6 md:py-12 px-4 md:px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div className="flex items-center gap-3 w-full">
            {isEditingCollection ? (
              <input 
                autoFocus
                className="text-2xl md:text-3xl font-bold text-[#212344] bg-transparent border-b-[3px] border-[#212344] outline-none w-full max-w-xs uppercase"
                value={userState.collectionName}
                onBlur={() => setIsEditingCollection(false)}
                onChange={e => setUserState(prev => ({ ...prev, collectionName: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && setIsEditingCollection(false)}
              />
            ) : (
              <h2 onClick={() => setIsEditingCollection(true)} className="text-2xl md:text-3xl font-bold text-[#212344] cursor-pointer hover:opacity-70 group flex items-center gap-2 uppercase tracking-tight">
                {userState.collectionName} <span className="text-[8px] md:text-[10px] opacity-0 group-hover:opacity-40 uppercase tracking-widest font-black">EDIT</span>
              </h2>
            )}
          </div>
          <Button variant="secondary" onClick={() => setScreen(Screen.SELECTION)} className="!px-6 !py-2 !text-xs md:!text-sm w-full md:w-auto">NEW FOCUS</Button>
        </div>

        {active.length === 0 ? (
          <div className="text-center py-12 md:py-20 bg-white rounded-[32px] border-[3px] border-[#212344] shadow-[0px_6px_0px_#212344] flex flex-col items-center">
             <SpotIllustration type="couch" className="w-24 h-24 md:w-32 md:h-32 mb-6" />
             <p className="text-[#212344] font-bold italic mb-8 max-w-[200px] md:max-w-xs mx-auto">Ready to pick a mini goal? The bunny is waiting.</p>
             <Button variant="primary" onClick={() => setScreen(Screen.SELECTION)}>I'm Ready</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
            {active.map(chapter => (
              <Card key={chapter.id} onClick={() => {
                setUserState(prev => ({ ...prev, currentChapterId: chapter.id }));
                setScreen(Screen.CHAPTER);
              }} style={{ backgroundColor: chapter.color + '22' }}>
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg md:text-xl font-bold text-[#212344] uppercase tracking-tight line-clamp-1">{chapter.goal}</h3>
                  <div className="bg-[#212344] px-2 py-0.5 rounded-full shrink-0">
                    <span className="text-[8px] md:text-[10px] font-bold text-white uppercase tracking-widest">{chapter.punchesCompleted}/{chapter.size}</span>
                  </div>
                </div>
                {chapter.sceneImageUrl && (
                  <div className="w-full h-24 md:h-32 rounded-[16px] overflow-hidden mb-4 border-[3px] border-[#212344]">
                    <img src={chapter.sceneImageUrl} className="w-full h-full object-cover" alt="Current scene" />
                  </div>
                )}
                <div className="relative h-4 md:h-6 bg-[#87A99C] rounded-full border-[3px] border-[#212344] overflow-hidden flex items-center">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(chapter.punchesCompleted / chapter.size) * 100}%` }}
                    className="h-full bg-[#EFA7B4]"
                  />
                  <div 
                    className="absolute h-6 w-6 md:h-8 md:w-8 bg-[#EFA7B4] rounded-full border-[3px] border-[#212344] -ml-3 md:-ml-4"
                    style={{ left: `${(chapter.punchesCompleted / chapter.size) * 100}%` }}
                  />
                </div>
              </Card>
            ))}
          </div>
        )}
      </motion.div>
    );
  };

  const renderSelection = () => (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="max-w-4xl mx-auto py-8 md:py-12 px-4 md:px-6">
      <h2 className="text-2xl md:text-3xl font-bold text-[#212344] text-center mb-8 md:mb-10 uppercase tracking-tighter">How long is this path?</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
        {CHAPTER_OPTIONS.map(opt => (
          <Card key={opt.size} onClick={() => { setPendingSize(opt.size); setScreen(Screen.GOAL_INPUT); }}>
            <h3 className="text-xl md:text-2xl font-bold text-[#212344] mb-1 md:mb-2 uppercase">{opt.label}</h3>
            <p className="text-sm md:text-base text-[#212344] opacity-60 font-medium leading-tight">"{opt.description}"</p>
          </Card>
        ))}
      </div>
      <div className="text-center mt-8 md:mt-12">
        <Button variant="ghost" onClick={() => setScreen(Screen.DASHBOARD)}>Cancel</Button>
      </div>
    </motion.div>
  );

  const renderGoalInput = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto py-8 md:py-12 px-4 md:px-6">
      <h2 className="text-2xl md:text-3xl font-bold text-[#212344] text-center mb-8 md:mb-10 uppercase tracking-tighter">What's your focus?</h2>
      
      <div className="bg-white rounded-[32px] p-6 md:p-10 border-[3px] border-[#212344] shadow-[0px_8px_0px_#212344] mb-8">
        <div className="mb-8 md:mb-10">
          <label className="block text-[10px] font-black uppercase tracking-widest text-[#212344] mb-3 opacity-40">GOAL NAME</label>
          <input 
            autoFocus
            className="w-full text-xl md:text-3xl font-bold bg-[#87A99C22] border-[3px] border-[#212344] rounded-[16px] p-3 md:p-4 outline-none focus:bg-[#87A99C44] transition-colors"
            value={pendingGoal}
            onChange={e => setPendingGoal(e.target.value)}
            placeholder="E.G. WATERING FERNS"
          />
        </div>

        <div className="mb-2">
          <label className="block text-[10px] font-black uppercase tracking-widest text-[#212344] mb-4 md:mb-6 opacity-40">SELECT VIBE</label>
          <div className="flex gap-3 md:gap-5 justify-center flex-wrap">
            {THEME_COLORS.map(c => (
              <button 
                key={c.value}
                onClick={() => setPendingColor(c.value)}
                className={`w-10 h-10 md:w-14 md:h-14 rounded-full border-[3px] border-[#212344] transition-all relative ${pendingColor === c.value ? 'scale-110 shadow-[0px_4px_0px_#212344]' : 'scale-90 opacity-60'}`}
                style={{ backgroundColor: c.value }}
              >
                {pendingColor === c.value && <div className="absolute inset-0 flex items-center justify-center text-[#212344] font-black text-xs">★</div>}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-center gap-3 md:gap-6">
        <Button variant="primary" onClick={startNewChapter} disabled={!pendingGoal.trim()} className="order-1 md:order-2">Let's Go</Button>
        <Button variant="ghost" onClick={() => setScreen(Screen.SELECTION)} className="order-2 md:order-1">Back</Button>
      </div>
    </motion.div>
  );

  const renderLoadingArt = () => (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <SpotIllustration type="palette" animate className="w-32 h-32 md:w-48 md:h-48 mb-6 md:mb-10" />
      <h2 className="text-2xl md:text-4xl font-black text-[#212344] uppercase mb-3 tracking-tighter">Drawing your world...</h2>
      <p className="text-sm md:text-base text-[#212344] font-bold opacity-60">Wait a moment while we sketch this chibi memory.</p>
    </div>
  );

  const renderChapter = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-[1400px] mx-auto py-4 md:py-8 px-4 md:px-6">
      <div className="flex justify-start mb-4 md:mb-6">
        <Button variant="ghost" className="!px-3 !py-1 !text-xs md:!text-sm" onClick={() => setScreen(Screen.DASHBOARD)}>← BACK TO COLLECTION</Button>
      </div>

      <div className="flex flex-col md:grid md:grid-cols-12 gap-6 md:gap-10 items-start">
        <div className="w-full md:col-span-7 p-2 bg-white rounded-[32px] border-[3px] border-[#212344] shadow-[0px_8px_0px_#212344]">
          <Scene 
            imageUrl={currentChapter?.sceneImageUrl} 
            progress={currentChapter!.punchesCompleted / currentChapter!.size} 
            punchCount={currentChapter!.punchesCompleted}
            isComplete={false} 
            isUpdating={isUpdatingScene}
          />
        </div>

        <div className="w-full md:col-span-5 flex flex-col gap-4 md:gap-6 md:sticky md:top-8">
          <div className="text-left group">
            {editingChapterId === currentChapter?.id ? (
              <input 
                autoFocus
                className="text-2xl md:text-4xl font-black text-[#212344] bg-transparent border-b-[4px] border-[#212344] outline-none text-left uppercase w-full"
                value={editGoalName}
                onChange={e => setEditGoalName(e.target.value)}
                onBlur={() => renameChapter(currentChapter!.id, editGoalName)}
                onKeyDown={e => e.key === 'Enter' && renameChapter(currentChapter!.id, editGoalName)}
              />
            ) : (
              <h3 onClick={() => { setEditGoalName(currentChapter!.goal); setEditingChapterId(currentChapter!.id); }} className="text-2xl md:text-4xl font-black text-[#212344] cursor-pointer hover:opacity-70 flex items-center gap-2 text-left uppercase tracking-tight leading-tight">
                {currentChapter?.goal}
                <span className="text-[8px] md:text-[10px] opacity-0 group-hover:opacity-40 uppercase font-black ml-2">Edit</span>
              </h3>
            )}
          </div>

          <div className="text-left min-h-[3rem] md:min-h-[4rem] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {feedbackText ? (
                <motion.p 
                  key="feedback"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1.1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="text-xl md:text-3xl font-black text-[#EFA7B4] uppercase tracking-widest drop-shadow-[0_4px_0_#212344]"
                >
                  {feedbackText}
                </motion.p>
              ) : (
                <motion.p 
                  key={encouragement}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="text-sm md:text-xl font-bold text-[#212344] italic opacity-80 leading-relaxed"
                >
                  {encouragement}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="bg-white rounded-[32px] md:rounded-[40px] p-6 md:p-8 border-[3px] md:border-[4px] border-[#212344] shadow-[0px_6px_0px_#212344] md:shadow-[0px_10px_0px_#212344]">
            <div className="flex flex-wrap gap-3 md:gap-6 justify-center md:justify-start mb-6 md:mb-10">
              {[...Array(currentChapter?.size)].map((_, i) => (
                <PunchShape 
                  key={i}
                  type={currentChapter!.shapeType}
                  isFilled={i < currentChapter!.punchesCompleted}
                  fillColor={currentChapter!.color}
                  size={window.innerWidth < 768 ? 44 : 64}
                />
              ))}
            </div>
            
            <Button 
              onClick={handlePunch} 
              disabled={animatingPunch || isUpdatingScene} 
              variant="primary"
              className="w-full py-3 md:py-5 text-lg md:text-xl"
            >
              {isUpdatingScene ? 'SKETCHING...' : 'I SHOWED UP TODAY'}
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderCompletion = () => (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-xl mx-auto py-8 md:py-12 px-4 md:px-6 text-center">
      <div className="mb-6 flex justify-center">
        <SpotIllustration type="sparkle" className="w-32 h-32 md:w-48 md:h-48" />
      </div>
      <div className="p-3 bg-white rounded-[32px] border-[3px] border-[#212344] shadow-[0px_8px_0px_#212344] mb-8">
        <Scene 
          imageUrl={currentChapter?.sceneImageUrl} 
          progress={1} 
          punchCount={currentChapter!.punchesCompleted}
          isComplete={true} 
        />
      </div>
      <h2 className="text-2xl md:text-4xl font-black text-[#212344] mb-4 uppercase tracking-tight">{completionText}</h2>
      <p className="text-base md:text-xl font-bold text-[#212344] opacity-60 mb-8 italic">" {currentChapter?.goal} "</p>
      
      <div className="flex flex-col gap-4 max-w-[280px] mx-auto">
        <Button variant="primary" onClick={() => setScreen(Screen.SELECTION)}>START ANOTHER</Button>
        <Button variant="ghost" className="!text-sm" onClick={() => setScreen(Screen.DASHBOARD)}>BACK TO COLLECTION</Button>
      </div>
    </motion.div>
  );

  const renderHistory = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-6xl mx-auto py-6 md:py-12 px-4 md:px-6">
      <div className="flex justify-between items-center mb-8 md:mb-12">
        <div className="flex items-center gap-3">
          <h2 className="text-xl md:text-3xl font-bold text-[#212344] uppercase tracking-tighter">WIN GALLERY</h2>
          <SpotIllustration type="palette" className="w-8 h-8 md:w-10 md:h-10" />
        </div>
        <Button variant="ghost" className="!text-xs md:!text-sm" onClick={() => setScreen(Screen.DASHBOARD)}>BACK</Button>
      </div>
      
      {userState.chapters.filter(c => c.isComplete).length === 0 ? (
        <div className="text-center py-20 md:py-32 bg-white rounded-[32px] border-[3px] border-[#212344] shadow-[0px_6px_0px_#212344] flex flex-col items-center">
          <SpotIllustration type="journal" className="w-24 h-24 md:w-32 md:h-32 mb-6" />
          <p className="text-xs md:text-sm text-[#212344] opacity-40 font-black uppercase">Your story is just starting.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-10">
          {userState.chapters.filter(c => c.isComplete).map(c => (
            <Card key={c.id} className="!p-3 md:!p-4 relative hover:scale-105 transition-transform">
              <div className="absolute top-4 md:top-6 right-4 md:right-6 z-10 text-[6px] md:text-[10px] font-black text-white bg-[#212344] px-2 md:px-3 py-0.5 md:py-1 rounded-full uppercase tracking-tighter shadow-[0_2px_0_#000]">
                {new Date(c.createdAt).toLocaleDateString()}
              </div>
              <img src={c.sceneImageUrl} className="w-full aspect-square object-cover rounded-[12px] md:rounded-[16px] mb-3 md:mb-4 border-[2px] md:border-[3px] border-[#212344]" alt="Completed memory" />
              <h3 className="text-[10px] md:text-sm font-black uppercase truncate text-[#212344] mb-1">{c.goal}</h3>
              <div className="flex gap-1 md:gap-2">
                 {[...Array(c.size)].map((_, i) => (
                   <PunchShape 
                    key={i}
                    type={c.shapeType}
                    isFilled={true}
                    fillColor={c.color}
                    size={window.innerWidth < 768 ? 12 : 16}
                   />
                 ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </motion.div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF7ED]">
      <header className="p-4 md:p-8 flex justify-between items-center max-w-6xl mx-auto w-full shrink-0">
        <div className="flex items-center gap-2 md:gap-4 cursor-pointer group" onClick={() => setScreen(Screen.DASHBOARD)}>
          <div className="w-10 h-10 md:w-12 md:h-12 bg-white rounded-[12px] md:rounded-[14px] border-[2px] md:border-[3px] border-[#212344] shadow-[0px_4px_0px_#212344] flex items-center justify-center text-xl md:text-2xl group-hover:rotate-6 transition-transform">🐰</div>
          <span className="font-black text-lg md:text-2xl text-[#212344] tracking-tighter uppercase">New Day</span>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setScreen(Screen.HISTORY)}
            className="text-[10px] md:text-xs font-black text-[#212344] uppercase tracking-widest transition-opacity hover:opacity-60 flex items-center gap-1 md:gap-2 group"
          >
            HISTORY <SpotIllustration type="palette" className="w-6 h-6 md:w-8 md:h-8 group-hover:scale-125 transition-transform" />
          </button>
        </div>
      </header>

      <main className="flex-1 w-full overflow-y-auto overflow-x-hidden">
        <AnimatePresence mode="wait">
          {screen === Screen.WELCOME && renderWelcome()}
          {screen === Screen.DASHBOARD && renderDashboard()}
          {screen === Screen.SELECTION && renderSelection()}
          {screen === Screen.GOAL_INPUT && renderGoalInput()}
          {screen === Screen.LOADING_ART && renderLoadingArt()}
          {screen === Screen.CHAPTER && renderChapter()}
          {screen === Screen.COMPLETION && renderCompletion()}
          {screen === Screen.HISTORY && renderHistory()}
        </AnimatePresence>
      </main>
      
      {/* Safe area padding for mobile browsers with bars */}
      <div className="h-6 md:h-12 shrink-0"></div>
    </div>
  );
};

export default App;
