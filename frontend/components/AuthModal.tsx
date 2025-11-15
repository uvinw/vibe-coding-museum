
import React, { useState } from 'react';
import { User } from '../types';
import { login, signup } from '../services/authService';
import { X, Ticket, Sparkles, User as UserIcon } from 'lucide-react';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { FileDrop } from './ui/FileDrop';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  
  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [profession, setProfession] = useState('');
  const [startDate, setStartDate] = useState('');
  const [avatar, setAvatar] = useState<File[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      let user: User;
      if (mode === 'signup') {
        if (!name || !email || !password || !profession || !startDate) {
           throw new Error('Please fill all fields');
        }
        user = await signup(name, email, profession, startDate, avatar[0]);
      } else {
        if (!email || !password) throw new Error('Please fill all fields');
        user = await login(email);
      }
      onLoginSuccess(user);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-vibe-900/50 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative bg-white w-full max-w-md rounded-[2rem] border-4 border-vibe-900 shadow-retro-xl flex flex-col max-h-[90vh] animate-fade-in">
        {/* Header */}
        <div className="bg-vibe-gold p-6 border-b-4 border-vibe-900 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <Ticket className="w-6 h-6 text-vibe-900" />
            <h2 className="text-2xl font-bold text-vibe-900">
              {mode === 'login' ? 'Member Entry' : 'Mint Member Pass'}
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/20 text-vibe-900 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 overflow-y-auto scrollbar-hide">
           <div className="mb-6 text-center">
             <div className="inline-block p-3 rounded-full bg-vibe-100 border-2 border-vibe-900 mb-3">
                <Sparkles className="w-8 h-8 text-vibe-accent" />
             </div>
             <p className="text-vibe-600 font-medium">
               {mode === 'login' 
                 ? 'Welcome back to the archives.' 
                 : 'Join the collective of vibe coders.'}
             </p>
           </div>

           <form onSubmit={handleSubmit} className="space-y-4">
             {mode === 'signup' && (
               <>
                 {/* Profile Image Upload */}
                 <div className="flex justify-center mb-4">
                    <div className="w-32">
                        <FileDrop 
                            accept="image/*" 
                            label="Photo"
                            subLabel="" 
                            value={avatar}
                            onChange={setAvatar}
                            icon={<UserIcon className="w-6 h-6" />}
                        />
                    </div>
                 </div>

                 <Input 
                   label="Full Name" 
                   placeholder="e.g. Vibe Coder"
                   value={name}
                   onChange={(e) => setName(e.target.value)}
                 />
                 
                 <Input 
                   label="Profession" 
                   placeholder="e.g. Creative Technologist"
                   value={profession}
                   onChange={(e) => setProfession(e.target.value)}
                 />

                 <Input 
                    label="When did you start vibe coding?"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                 />
               </>
             )}
             
             <Input 
               label="Email Address" 
               type="email"
               placeholder="coder@vibe.museum"
               value={email}
               onChange={(e) => setEmail(e.target.value)}
             />

             <Input 
               label="Password" 
               type="password"
               placeholder="••••••••"
               value={password}
               onChange={(e) => setPassword(e.target.value)}
             />

             {error && (
               <p className="text-vibe-accent font-bold text-sm animate-pulse text-center">{error}</p>
             )}

             <div className="pt-4">
               <Button type="submit" className="w-full text-xl" isLoading={isLoading}>
                 {mode === 'login' ? 'Enter Museum' : 'Mint Pass'}
               </Button>
             </div>
           </form>

           <div className="mt-6 text-center">
             <button 
               onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(null); }}
               className="text-vibe-600 font-bold hover:text-vibe-900 underline decoration-2 decoration-vibe-accent/30 hover:decoration-vibe-accent"
             >
               {mode === 'login' ? "Don't have a pass? Get one." : "Already a member? Sign in."}
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};
