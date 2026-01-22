
import React, { useEffect, useState } from 'react';
import { motion, useAnimation, AnimatePresence } from 'framer-motion';
import { SpotIllustration } from './SpotIllustration';

interface SceneProps {
  imageUrl?: string;
  progress: number; // 0 to 1
  isComplete: boolean;
  punchCount: number; // Used to trigger animations
  isUpdating?: boolean;
}

export const Scene: React.FC<SceneProps> = ({ imageUrl, punchCount, isComplete, isUpdating = false }) => {
  const controls = useAnimation();
  const [lastPunch, setLastPunch] = useState(punchCount);

  useEffect(() => {
    if (punchCount > lastPunch) {
      controls.start({
        scale: [1, 1.02, 1],
        rotate: [0, -0.5, 0.5, 0],
        transition: { duration: 0.4, ease: "easeOut" }
      });
      setLastPunch(punchCount);
    }
  }, [punchCount, lastPunch, controls]);

  return (
    <div className="relative w-full aspect-square md:aspect-video max-h-[50vh] md:max-h-[70vh] bg-white rounded-[24px] overflow-hidden border-[3px] border-[#212344] mb-4 shadow-[0px_6px_0px_#212344]">
      {/* Grainy Texture Overlay */}
      <div className="absolute inset-0 pointer-events-none z-30 opacity-20 mix-blend-overlay" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/stardust.png")' }}></div>
      
      <AnimatePresence mode="wait">
        {imageUrl ? (
          <motion.img
            key={imageUrl}
            initial={{ opacity: 0.8, filter: 'grayscale(1) blur(5px)' }}
            animate={{ opacity: 1, filter: 'grayscale(0) blur(0px)' }}
            transition={{ duration: 0.8 }}
            src={imageUrl}
            alt="Focus scene"
            className="w-full h-full object-cover"
            style={{ filter: 'contrast(1.05) saturate(0.9)' }}
          />
        ) : (
          <div className="w-full h-full bg-[#FDF7ED] flex items-center justify-center">
             <SpotIllustration type="palette" animate className="w-24 h-24 md:w-32 md:h-32 opacity-20" />
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isUpdating && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-[#FDF7EDBB] backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center"
          >
            <SpotIllustration type="palette" animate className="w-16 h-16 md:w-32 md:h-32 mb-4" />
            <p className="text-[#212344] font-black uppercase tracking-widest text-[10px] md:text-sm">Adding a new detail...</p>
          </motion.div>
        )}
      </AnimatePresence>
      
      {isComplete && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute top-4 right-4 bg-[#EFA7B4] border-[3px] border-[#212344] rounded-full px-4 py-1.5 text-[10px] md:text-xs font-black text-[#212344] uppercase tracking-widest shadow-[0_4px_0_#212344] z-50"
        >
          COMPLETE ★
        </motion.div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-[#21234411] to-transparent pointer-events-none z-20"></div>
    </div>
  );
};
