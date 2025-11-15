
import React from 'react';
import { User } from '../types';
import { logout } from '../services/authService';
import { Button } from './ui/Button';
import { User as UserIcon, LogOut, Calendar, Shield, CreditCard, Briefcase, Sparkles } from 'lucide-react';

interface ProfileViewProps {
  user: User;
  onLogout: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ user, onLogout }) => {
  const handleLogout = async () => {
    await logout();
    onLogout();
  };

  const formatDate = (timestamp?: number) => {
     if (!timestamp) return 'Unknown';
     return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in pb-20">
       <h1 className="text-4xl md:text-5xl font-bold text-vibe-900 mb-8 text-center">Member Identification</h1>

       <div className="bg-white rounded-[2rem] border-4 border-vibe-900 shadow-retro-xl overflow-hidden relative transform transition-transform hover:scale-[1.01] duration-500">
          {/* Holographic Top Strip */}
          <div className="h-32 bg-gradient-to-r from-vibe-gold via-vibe-accent to-vibe-blue opacity-80 relative overflow-hidden">
             <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')] opacity-30"></div>
             <div className="absolute bottom-4 left-8 text-white/90 font-bold tracking-[0.2em] text-lg uppercase drop-shadow-md">
               Museum Pass
             </div>
             <div className="absolute top-4 right-6 text-white/80 font-mono font-bold text-sm border-2 border-white/50 px-2 py-1 rounded">
                {user.role.toUpperCase()} ACCESS
             </div>
          </div>

          <div className="px-8 pb-8 relative">
             {/* Avatar */}
             <div className="absolute -top-16 left-8 w-32 h-32 rounded-full bg-white border-4 border-vibe-900 overflow-hidden shadow-md flex items-center justify-center z-10 group cursor-pointer">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                ) : (
                  <UserIcon className="w-16 h-16 text-vibe-300" />
                )}
             </div>

             <div className="pt-20 flex flex-col md:flex-row justify-between items-start gap-6">
                <div className="space-y-1">
                   <h2 className="text-4xl font-bold text-vibe-900 tracking-tight">{user.name}</h2>
                   
                   {/* Profession */}
                   {user.profession && (
                     <div className="flex items-center gap-2 text-vibe-600 text-lg font-medium">
                        <Briefcase className="w-4 h-4" />
                        <span>{user.profession}</span>
                     </div>
                   )}
                   
                   <p className="text-vibe-400 font-medium text-sm">{user.email}</p>
                   
                   <div className="flex flex-wrap gap-3 mt-6">
                      {/* Vibe Coding Since */}
                      {user.vibeCodingStartedAt && (
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-vibe-gold text-vibe-900 border border-vibe-900 shadow-[2px_2px_0px_black] font-bold text-sm">
                            <Sparkles className="w-4 h-4" />
                            Vibing Since {formatDate(user.vibeCodingStartedAt)}
                          </div>
                      )}
                      
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-vibe-100 text-vibe-700 border border-vibe-300 font-bold text-sm">
                         <Calendar className="w-4 h-4" />
                         Joined Museum {formatDate(user.joinedAt)}
                      </div>
                   </div>
                </div>

                <div className="w-full md:w-auto flex flex-col gap-3 mt-4 md:mt-0">
                  <Button 
                    variant="secondary" 
                    onClick={handleLogout}
                    className="flex items-center gap-2 w-full md:w-auto justify-center"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </Button>
                </div>
             </div>

             {/* Barcode Deco */}
             <div className="mt-12 pt-8 border-t-4 border-dashed border-vibe-200 flex items-end justify-between opacity-60">
               <div className="space-y-1">
                 <div className="h-8 w-48 bg-vibe-900/10 rounded flex items-center px-2 gap-1">
                    {[...Array(12)].map((_,i) => <div key={i} className={`h-full w-1 bg-vibe-900/30 ${i%3===0?'w-2':''}`}></div>)}
                 </div>
                 <p className="text-xs font-mono text-vibe-900 tracking-widest">ID: {user.id.toUpperCase().replace('U-', '')}</p>
               </div>
               <CreditCard className="w-10 h-10 text-vibe-900/20" />
             </div>
          </div>
       </div>
    </div>
  );
};
