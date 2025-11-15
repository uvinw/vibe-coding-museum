import React, { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className = '', ...props }) => {
  return (
    <div className="w-full space-y-2">
      {label && (
        <label className="block text-lg font-bold text-vibe-900 tracking-wide ml-1">
          {label}
        </label>
      )}
      <input
        className={`
          w-full px-4 py-3 bg-white border-2 rounded-xl text-vibe-900 placeholder-vibe-900/40 font-sans font-medium
          transition-all duration-200
          focus:outline-none focus:ring-0 focus:shadow-retro focus:-translate-y-1
          ${error ? 'border-vibe-accent focus:border-vibe-accent' : 'border-vibe-900 focus:border-vibe-500'}
          ${className}
        `}
        {...props}
      />
      {error && (
        <p className="text-sm font-bold text-vibe-accent animate-bounce ml-1">{error}</p>
      )}
    </div>
  );
};