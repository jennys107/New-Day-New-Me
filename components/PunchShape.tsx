
import React from 'react';
import { motion } from 'framer-motion';
import { ShapeType } from '../types';

interface PunchShapeProps {
  type: ShapeType;
  isFilled: boolean;
  fillColor: string;
  size?: number;
}

export const PunchShape: React.FC<PunchShapeProps> = ({ type, isFilled, fillColor, size = 64 }) => {
  const strokeColor = "#212344";
  
  const getPath = () => {
    switch (type) {
      case 'star':
        return "M32 4L38 22H58L42 34L48 54L32 42L16 54L22 34L6 22H26L32 4Z";
      case 'flower':
        return "M32 20C32 20 40 4 52 12C64 20 48 28 48 28C48 28 64 36 52 48C40 60 32 44 32 44C32 44 24 60 12 48C0 36 16 28 16 28C16 28 0 20 12 12C24 4 32 20 32 20Z";
      case 'heart':
        return "M32 54C32 54 4 42 4 20C4 8 20 4 32 16C44 4 60 8 60 20C60 42 32 54 32 54Z";
      case 'sparkle':
        return "M32 4L36 24L56 28L36 32L32 52L28 32L8 28L28 24L32 4Z";
      default:
        return "";
    }
  };

  return (
    <motion.svg 
      width={size} 
      height={size} 
      viewBox="0 0 64 64" 
      className="drop-shadow-[0_4px_0_rgba(33,35,68,0.2)]"
    >
      <motion.path
        d={getPath()}
        fill={isFilled ? fillColor : "#FDF7ED"}
        stroke={strokeColor}
        strokeWidth="3"
        strokeLinejoin="round"
        initial={false}
        animate={{
          scale: isFilled ? [1, 1.2, 1.1] : 1,
          rotate: isFilled ? [0, 5, 0] : 0,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
      />
      {isFilled && (
        <motion.path
          d={getPath()}
          fill="none"
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
        />
      )}
    </motion.svg>
  );
};
