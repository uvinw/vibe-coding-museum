import React, { ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading, 
  className = '',
  disabled,
  ...props 
}) => {
  const baseStyles = "relative inline-flex items-center justify-center px-6 py-3 text-lg font-bold tracking-wide rounded-xl transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed active:translate-y-1 active:shadow-none";
  
  const variants = {
    primary: "bg-vibe-500 hover:bg-vibe-400 text-white border-b-4 border-r-4 border-vibe-900 shadow-retro hover:shadow-retro-hover hover:-translate-y-0.5",
    secondary: "bg-white hover:bg-vibe-100 text-vibe-900 border-2 border-vibe-900 shadow-retro",
    outline: "bg-transparent hover:bg-white/50 text-vibe-900 border-2 border-vibe-900"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
      {children}
    </button>
  );
};