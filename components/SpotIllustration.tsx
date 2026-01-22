
import React from 'react';
import { motion } from 'framer-motion';

export type SpotType = 'couch' | 'palette' | 'journal' | 'sparkle' | 'star-large';

interface SpotIllustrationProps {
  type: SpotType;
  className?: string;
  animate?: boolean;
}

export const SpotIllustration: React.FC<SpotIllustrationProps> = ({ type, className = '', animate = false }) => {
  const navy = "#212344";
  const teal = "#87A99C";
  const pink = "#EFA7B4";
  const cream = "#FDF7ED";

  const renderIllustration = () => {
    switch (type) {
      case 'couch':
        return (
          <svg viewBox="0 0 120 100" fill="none" className="w-full h-full">
            {/* Hand-drawn couch path */}
            <path d="M10 70C10 70 12 55 20 55C28 55 30 70 30 70H90C90 70 92 55 100 55C108 55 110 70 110 70V85C110 85 105 90 60 90C15 90 10 85 10 85V70Z" fill={teal} stroke={navy} strokeWidth="3" />
            <path d="M30 70V45C30 45 35 30 60 30C85 30 90 45 90 45V70" stroke={navy} strokeWidth="3" fill={cream} />
            <path d="M45 40C45 40 50 35 60 35C70 35 75 40 75 40" stroke={navy} strokeWidth="3" strokeLinecap="round" />
          </svg>
        );
      case 'palette':
        return (
          <motion.svg 
            viewBox="0 0 100 100" fill="none" className="w-full h-full"
            animate={animate ? { rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] } : {}}
            transition={{ repeat: Infinity, duration: 3 }}
          >
            <path d="M20 50C20 30 40 15 65 20C90 25 95 50 85 75C75 100 35 95 25 85C15 75 10 60 20 50Z" fill={cream} stroke={navy} strokeWidth="3" />
            <circle cx="40" cy="40" r="8" fill={pink} stroke={navy} strokeWidth="2" />
            <circle cx="70" cy="45" r="8" fill={teal} stroke={navy} strokeWidth="2" />
            <circle cx="60" cy="75" r="8" fill="#F9D98C" stroke={navy} strokeWidth="2" />
            <path d="M30 60C30 60 25 55 25 50" stroke={navy} strokeWidth="3" strokeLinecap="round" />
          </motion.svg>
        );
      case 'journal':
        return (
          <svg viewBox="0 0 100 120" fill="none" className="w-full h-full">
            <path d="M20 15C20 15 25 10 85 10V105C85 105 25 110 20 105V15Z" fill={cream} stroke={navy} strokeWidth="3" />
            <path d="M15 15C15 15 20 10 25 15V105C25 110 20 105 15 105V15Z" fill={pink} stroke={navy} strokeWidth="3" />
            <path d="M40 35H70M40 50H70M40 65H60" stroke={navy} strokeWidth="2" strokeLinecap="round" />
            <path d="M55 85L58 92L68 93L61 98L63 108L55 103L47 108L49 98L42 93L52 92L55 85Z" fill="#F9D98C" stroke={navy} strokeWidth="2" />
          </svg>
        );
      case 'sparkle':
        return (
          <motion.svg 
            viewBox="0 0 100 100" fill="none" className="w-full h-full"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <path d="M50 10L55 40L85 45L55 50L50 80L45 50L15 45L45 40L50 10Z" fill="#F9D98C" stroke={navy} strokeWidth="3" />
            <path d="M80 20L82 28L90 30L82 32L80 40L78 32L70 30L78 28L80 20Z" fill={pink} stroke={navy} strokeWidth="2" />
            <path d="M20 70L22 78L30 80L22 82L20 90L18 82L10 80L18 78L20 70Z" fill={teal} stroke={navy} strokeWidth="2" />
          </motion.svg>
        );
      case 'star-large':
        return (
          <motion.svg 
            viewBox="0 0 100 100" fill="none" className="w-full h-full"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 5 }}
          >
             <path d="M50 5L62 38H96L68 58L79 92L50 72L21 92L32 58L4 38H38L50 5Z" fill={pink} stroke={navy} strokeWidth="4" strokeLinejoin="round" />
          </motion.svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      {renderIllustration()}
    </div>
  );
};
