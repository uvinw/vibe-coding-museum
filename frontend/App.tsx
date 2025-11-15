
import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { LibraryView } from './components/LibraryView';
import { UploadView } from './components/UploadView';
import { DetailsView } from './components/DetailsView';
import { ProfileView } from './components/ProfileView';
import { AuthModal } from './components/AuthModal';
import { User } from './types';
import { getCurrentUser } from './services/authService';
import { deleteAllRepos } from './services/repoService';
import { Trash2 } from 'lucide-react';

type ViewState = 'library' | 'upload' | 'details' | 'profile';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('library');
  const [selectedRepoId, setSelectedRepoId] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    // Check for existing session on mount
    const existingUser = getCurrentUser();
    if (existingUser) {
      setUser(existingUser);
    }
  }, []);

  const handleNavigate = (view: ViewState) => {
    // Protect routes - Only profile requires login now, upload is open to all
    if (view === 'profile' && !user) {
      setAuthModalOpen(true);
      return;
    }

    setCurrentView(view);
    if (view !== 'details') {
      setSelectedRepoId(null);
    }
  };

  const handleSelectRepo = (id: string) => {
    setSelectedRepoId(id);
    setCurrentView('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    // If they were trying to access a protected route, send them there, else stay
    if (currentView === 'library') {
       // Optional: redirect to profile? No, stay on library is better UX.
    }
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('library');
  };

  const handleDeleteAll = async () => {
    console.log('\n' + '='.repeat(80));
    console.log('🚨 [App] Delete All button clicked');
    console.log('='.repeat(80));
    
    const confirmed = window.confirm('⚠️ Are you sure you want to delete ALL repos? This cannot be undone!');
    console.log(`📝 User confirmation: ${confirmed ? 'YES' : 'NO'}`);
    
    if (confirmed) {
      console.log('🚀 Starting delete operation...');
      
      try {
        await deleteAllRepos();
        console.log('✅ Delete operation completed successfully!');
        console.log('🔄 Reloading page to refresh repo list...');
        
        // Force refresh by navigating to library view
        setCurrentView('library');
        
        // Force a page reload to refresh the repo list
        window.location.reload();
      } catch (e) {
        console.error('❌ [App] Failed to delete all repos:', e);
        console.error('Stack trace:', e);
        alert('Failed to delete repos. Please check the console for details and try again.');
      }
    } else {
      console.log('❌ Delete operation cancelled by user');
      console.log('='.repeat(80) + '\n');
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case 'upload':
        return <UploadView onViewChange={handleNavigate as any} />;
      case 'profile':
        return user ? <ProfileView user={user} onLogout={handleLogout} /> : null;
      case 'details':
        return selectedRepoId ? (
          <DetailsView 
            repoId={selectedRepoId} 
            onBack={() => handleNavigate('library')}
            currentUser={user}
          />
        ) : (
          <LibraryView onSelectRepo={handleSelectRepo} />
        );
      case 'library':
      default:
        return <LibraryView onSelectRepo={handleSelectRepo} />;
    }
  };

  return (
    <div className="min-h-screen bg-vibe-cream text-vibe-900 selection:bg-vibe-accent selection:text-white flex flex-col relative overflow-hidden font-sans">
      {/* Psychedelic Background Pattern for Light Theme */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-30">
        <div className="absolute top-[-10%] left-[-10%] w-[70vw] h-[70vw] bg-vibe-gold rounded-full mix-blend-multiply filter blur-[80px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-vibe-accent rounded-full mix-blend-multiply filter blur-[100px]" />
        <div className="absolute top-[20%] right-[10%] w-[40vw] h-[40vw] bg-white rounded-full mix-blend-overlay filter blur-[90px]" />
        <div className="absolute bottom-[20%] left-[10%] w-[50vw] h-[50vw] bg-vibe-green rounded-full mix-blend-multiply filter blur-[90px]" />
      </div>

      <Navbar 
        currentView={currentView} 
        onViewChange={handleNavigate as any} 
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      <main className="relative z-10 flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8">
        {renderContent()}
      </main>
      
      <footer className="relative z-10 py-8 text-center text-vibe-900/60 text-sm font-bold tracking-wider">
        <p>The Museum of Vibe Coding &copy; {new Date().getFullYear()}</p>
        <button
          onClick={handleDeleteAll}
          className="mt-4 text-xs text-vibe-900/40 hover:text-red-500 transition-colors flex items-center gap-1 mx-auto group"
          title="Delete all repos"
        >
          <Trash2 className="w-3 h-3 group-hover:animate-pulse" />
          <span>Delete All</span>
        </button>
      </footer>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
};

export default App;
