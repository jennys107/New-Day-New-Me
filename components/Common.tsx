
import React from 'react';
import { motion } from 'framer-motion';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'navy';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ variant = 'primary', children, className = '', ...props }) => {
  const baseStyles = "px-8 py-3 rounded-[20px] font-bold text-lg transition-all duration-200 transform border-[3px] border-[#212344] shadow-[0px_5px_0px_#212344] active:shadow-[0px_2px_0px_#212344] active:translate-y-[3px] flex items-center justify-center gap-2 uppercase tracking-wide";
  
  const variants = {
    primary: "bg-[#87A99C] text-[#EFA7B4]",
    secondary: "bg-[#EFA7B4] text-[#212344]",
    navy: "bg-[#212344] text-[#FFFFFF]",
    ghost: "bg-transparent text-[#212344] border-transparent shadow-none active:translate-y-0 active:shadow-none hover:bg-[#87A99C22]"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
};

export const Card: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void; style?: React.CSSProperties }> = ({ children, className = '', onClick, style }) => {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      onClick={onClick}
      className={`bg-white p-6 rounded-[24px] border-[3px] border-[#212344] shadow-[0px_6px_0px_#212344] cursor-pointer ${className}`}
      style={style}
    >
      {children}
    </motion.div>
  );
};
