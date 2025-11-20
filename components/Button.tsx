import React from 'react';
import { twMerge } from 'tailwind-merge';
import { Spinner } from './Spinner';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  className, 
  variant = 'primary', 
  isLoading, 
  icon,
  disabled,
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center rounded-lg px-6 py-3 text-sm font-semibold tracking-wide transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#05050A] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none relative overflow-hidden group";
  
  const variants = {
    // Neon Cyan Glow
    primary: "bg-cyan-950/20 text-cyan-400 border border-cyan-500/40 shadow-[0_0_15px_-3px_rgba(34,211,238,0.15)] hover:bg-cyan-500/10 hover:border-cyan-400 hover:shadow-[0_0_25px_-5px_rgba(34,211,238,0.4)] hover:text-cyan-300 focus:ring-cyan-500/50",
    
    // Neon Purple/Pink Glow
    secondary: "bg-fuchsia-950/20 text-fuchsia-400 border border-fuchsia-500/40 shadow-[0_0_15px_-3px_rgba(217,70,239,0.15)] hover:bg-fuchsia-500/10 hover:border-fuchsia-400 hover:shadow-[0_0_25px_-5px_rgba(217,70,239,0.4)] hover:text-fuchsia-300 focus:ring-fuchsia-500/50",
    
    // Subtle Outline
    outline: "bg-transparent border border-white/10 text-slate-400 hover:border-white/30 hover:text-white hover:bg-white/5 focus:ring-slate-500",
    
    // Ghost
    ghost: "text-slate-500 hover:text-white hover:bg-white/5"
  };

  return (
    <button 
      className={twMerge(baseStyles, variants[variant], className)}
      disabled={disabled || isLoading}
      {...props}
    >
      {/* Scanline effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] z-0" />
      
      <div className="relative z-10 flex items-center">
        {isLoading && <Spinner className="mr-2 h-4 w-4" />}
        {!isLoading && icon && <span className="mr-2">{icon}</span>}
        {children}
      </div>
    </button>
  );
};