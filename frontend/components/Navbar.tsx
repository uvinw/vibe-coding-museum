
import React from 'react';
import { LayoutGrid, UploadCloud, Landmark, ArrowLeft, User as UserIcon, LogIn } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  currentView: 'library' | 'upload' | 'details' | 'profile';
  onViewChange: (view: 'library' | 'upload' | 'profile') => void;
  user: User | null;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onViewChange, user, onOpenAuth }) => {
  return (
    <nav className="sticky top-4 z-50 w-full px-4 max-w-7xl mx-auto">
      <div className="bg-white/90 backdrop-blur-xl border-2 border-vibe-900 rounded-full shadow-retro-xl px-6 h-20 flex items-center justify-between transition-all">
        
        {/* Logo */}
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => onViewChange('library')}>
          <div className="w-12 h-12 rounded-full bg-vibe-gold border-2 border-vibe-900 flex items-center justify-center shadow-retro group-hover:translate-y-1 transition-transform">
            <Landmark className="w-6 h-6 text-vibe-900" />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-bold text-vibe-900 tracking-tight drop-shadow-sm group-hover:text-vibe-accent transition-colors leading-none">
              The Museum
            </span>
            <span className="text-[10px] uppercase tracking-widest text-vibe-accent font-extrabold ml-0.5">
              of Vibe Coding
            </span>
          </div>
        </div>

        {/* Nav Buttons */}
        <div className="flex items-center gap-3">
           {currentView === 'details' ? (
              <button
              onClick={() => onViewChange('library')}
              className="hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-full text-lg font-bold bg-white text-vibe-900 border-2 border-vibe-900 shadow-retro hover:shadow-retro-hover hover:-translate-y-0.5 transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Collection
            </button>
           ) : (
             <div className="flex items-center gap-2">
              <button
                onClick={() => onViewChange('library')}
                className={`hidden sm:flex items-center gap-2 px-5 py-2 rounded-full text-lg font-bold transition-all border-2 ${
                  currentView === 'library'
                    ? 'bg-vibe-500 border-vibe-900 text-white shadow-retro transform -translate-y-1'
                    : 'bg-transparent border-transparent text-vibe-900 hover:bg-vibe-100'
                }`}
              >
                <LayoutGrid className="w-5 h-5" />
                <span className="hidden lg:inline">Collection</span>
              </button>
              <button
                onClick={() => onViewChange('upload')}
                className={`hidden sm:flex items-center gap-2 px-5 py-2 rounded-full text-lg font-bold transition-all border-2 ${
                  currentView === 'upload'
                    ? 'bg-vibe-accent border-vibe-900 text-white shadow-retro transform -translate-y-1'
                    : 'bg-transparent border-transparent text-vibe-900 hover:bg-vibe-100'
                }`}
              >
                <UploadCloud className="w-5 h-5" />
                <span className="hidden lg:inline">Submit</span>
              </button>
             </div>
           )}

           {/* Auth Section Separator */}
           <div className="h-8 w-0.5 bg-vibe-200 mx-1 hidden sm:block" />

           {user ? (
             <button
               onClick={() => onViewChange('profile')}
               className={`flex items-center gap-2 pl-2 pr-4 py-1.5 rounded-full border-2 transition-all ${
                 currentView === 'profile'
                   ? 'bg-vibe-blue border-vibe-900 shadow-retro transform -translate-y-1 text-white'
                   : 'bg-white border-transparent hover:bg-vibe-50 hover:border-vibe-200 text-vibe-900'
               }`}
             >
                <div className="w-8 h-8 rounded-full bg-vibe-gold border border-vibe-900 overflow-hidden">
                   <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                </div>
                <span className="font-bold max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
             </button>
           ) : (
             <button
               onClick={onOpenAuth}
               className="flex items-center gap-2 px-5 py-2.5 rounded-full text-lg font-bold bg-vibe-900 text-white border-2 border-vibe-900 shadow-retro hover:shadow-retro-hover hover:-translate-y-0.5 transition-all"
             >
               <LogIn className="w-4 h-4" />
               <span className="hidden sm:inline">Sign In</span>
             </button>
           )}
        </div>
      </div>
    </nav>
  );
};
