
import React, { useEffect, useState } from 'react';
import { RepoDetails, Reaction, Comment, User } from '../types';
import { getRepoDetails } from '../services/repoService';
import { getUserByName } from '../services/authService';
import { ArrowLeft, ExternalLink, Sparkles, Layers, MessageSquare, Image as ImageIcon, Plus, Github, FileText, Reply, Send, Lock, Users, Calendar, Briefcase } from 'lucide-react';
import { Button } from './ui/Button';

interface DetailsViewProps {
  repoId: string;
  onBack: () => void;
  currentUser: User | null;
}

// Recursive Comment Component
const CommentItem: React.FC<{ 
  comment: Comment; 
  onReply: (parentId: string, text: string, author: string) => void;
  depth?: number;
  currentUser: User | null;
}> = ({ comment, onReply, depth = 0, currentUser }) => {
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  // If logged in, use currentUser name, else require manual input
  const [replyAuthor, setReplyAuthor] = useState(currentUser ? currentUser.name : '');

  // Update author if user logs in while viewing
  useEffect(() => {
    if (currentUser) setReplyAuthor(currentUser.name);
  }, [currentUser]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (replyText.trim() && replyAuthor.trim()) {
      onReply(comment.id, replyText, replyAuthor);
      setReplyText('');
      setIsReplying(false);
    }
  };

  return (
    <div className={`space-y-3 ${depth > 0 ? 'ml-6 pl-4 border-l-2 border-vibe-200' : ''}`}>
       <div className="p-3 bg-vibe-50 rounded-lg border border-vibe-100 hover:border-vibe-300 transition-colors">
         <div className="flex justify-between items-start mb-1">
           <div className="text-m font-bold uppercase tracking-wider flex gap-2 items-center">
             <span className="text-vibe-900">{comment.author}</span>
             <span className="text-vibe-400">•</span>
             <span className="text-vibe-500">2d ago</span>
           </div>
         </div>
         <p className="text-m text-vibe-800 leading-snug font-medium mb-2">"{comment.text}"</p>
         
         <button 
           onClick={() => setIsReplying(!isReplying)}
           className="text-m font-bold text-vibe-500 hover:text-vibe-accent flex items-center gap-1 transition-colors"
         >
           <Reply className="w-3 h-3" /> Reply
         </button>
       </div>

       {/* Reply Input */}
       {isReplying && (
         <form onSubmit={handleSubmit} className="flex flex-col gap-2 animate-fade-in mt-2 bg-white p-3 rounded-xl border border-vibe-200">
           {!currentUser && (
             <input
               type="text"
               autoFocus
               value={replyAuthor}
               onChange={(e) => setReplyAuthor(e.target.value)}
               placeholder="Your Name"
               className="text-m px-3 py-2 rounded-lg border-2 border-vibe-200 focus:border-vibe-500 outline-none w-full md:w-1/2 bg-vibe-50"
               required
             />
           )}
           <div className="flex gap-2">
             <input
               type="text"
               value={replyText}
               onChange={(e) => setReplyText(e.target.value)}
               placeholder={`Reply to ${comment.author}...`}
               className="flex-1 text-m px-3 py-2 rounded-lg border-2 border-vibe-200 focus:border-vibe-500 outline-none bg-white"
               required
             />
             <button 
               type="submit"
               disabled={!replyText.trim() || !replyAuthor.trim()}
               className="p-2 bg-vibe-900 text-white rounded-lg disabled:opacity-50 hover:bg-vibe-800"
             >
               <Send className="w-4 h-4" />
             </button>
           </div>
         </form>
       )}

       {/* Recursive Replies */}
       {comment.replies && comment.replies.map(reply => (
         <CommentItem key={reply.id} comment={reply} onReply={onReply} depth={depth + 1} currentUser={currentUser} />
       ))}
    </div>
  );
};

export const DetailsView: React.FC<DetailsViewProps> = ({ repoId, onBack, currentUser }) => {
  const [details, setDetails] = useState<RepoDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [localReactions, setLocalReactions] = useState<Reaction[]>([]);
  const [newRootComment, setNewRootComment] = useState('');
  const [newRootAuthor, setNewRootAuthor] = useState(currentUser ? currentUser.name : '');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await getRepoDetails(repoId);
        setDetails(data);
        setLocalReactions(data.reactions || []);
        if (data.screenshots.length > 0) {
          setActiveImage(data.screenshots[0]);
        }
      } catch (e) {
        console.warn("Details load fallback active");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [repoId]);

  useEffect(() => {
    if (currentUser) setNewRootAuthor(currentUser.name);
  }, [currentUser]);

  const handleReactionToggle = (index: number) => {
    setLocalReactions(prev => prev.map((r, i) => {
      if (i === index) {
        const isActive = !!r.userReacted;
        return {
          ...r,
          count: isActive ? r.count - 1 : r.count + 1,
          userReacted: !isActive
        };
      }
      return r;
    }));
  };

  const handleAddReaction = () => {
    const newEmojis = ['🚀', '💎', '🎨', '💡', '🌈', '⚡️'];
    const randomEmoji = newEmojis[Math.floor(Math.random() * newEmojis.length)];
    
    const existingIndex = localReactions.findIndex(r => r.emoji === randomEmoji);
    if (existingIndex >= 0) {
      handleReactionToggle(existingIndex);
    } else {
      setLocalReactions(prev => [
        ...prev, 
        { emoji: randomEmoji, label: 'Vibe', count: 1, userReacted: true }
      ]);
    }
  };

  // Helper to recursively find parent and add reply
  const addReplyToTree = (comments: Comment[], parentId: string, newReply: Comment): Comment[] => {
    return comments.map(c => {
      if (c.id === parentId) {
        return { ...c, replies: [...(c.replies || []), newReply] };
      }
      if (c.replies && c.replies.length > 0) {
        return { ...c, replies: addReplyToTree(c.replies, parentId, newReply) };
      }
      return c;
    });
  };

  const handleReply = (parentId: string, text: string, author: string) => {
    if (!details) return;
    
    const newReply: Comment = {
      id: `reply-${Date.now()}`,
      author: author, 
      text: text,
      timestamp: Date.now(),
      replies: []
    };

    const updatedComments = addReplyToTree(details.comments, parentId, newReply);
    setDetails({ ...details, comments: updatedComments });
  };

  const handleRootComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRootComment.trim() || !newRootAuthor.trim() || !details) return;

    const newComment: Comment = {
       id: `c-${Date.now()}`,
       author: newRootAuthor,
       text: newRootComment,
       timestamp: Date.now(),
       replies: []
    };

    setDetails({ ...details, comments: [...details.comments, newComment] });
    setNewRootComment('');
    if (!currentUser) setNewRootAuthor('');
  };

  const getVibeMonths = (timestamp?: number) => {
    if (!timestamp) return 0;
    const diff = Date.now() - timestamp;
    return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24 * 30.44)));
  };

  const creators = details ? [details.author, ...(details.contributors || [])].filter(Boolean) : [];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-16 h-16 border-8 border-vibe-gold border-t-transparent rounded-full animate-spin mb-6" />
        <p className="text-vibe-900 font-bold text-2xl">Summoning Artifact...</p>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <h2 className="text-4xl font-bold text-vibe-900 mb-6">Artifact Lost in Time</h2>
        <Button onClick={onBack} variant="secondary">Return to Collection</Button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-10 pb-20">
      {/* Header */}
      <header className="bg-white rounded-3xl p-8 border-2 border-vibe-900 shadow-retro-xl relative overflow-hidden">
         <div className="absolute -top-10 -right-10 w-64 h-64 bg-vibe-accent rounded-full blur-3xl opacity-10"></div>

         <h1 className="text-5xl md:text-7xl font-bold text-vibe-900 mb-4 relative z-10 tracking-tight">
           {details.name}
         </h1>
         <p className="text-2xl text-vibe-700 font-medium max-w-3xl leading-relaxed relative z-10">
           {details.description}
         </p>
         
         <div className="flex flex-wrap gap-y-4 items-center pt-6 relative z-10">
            <div className="flex flex-wrap gap-3 mr-6">
              {details.tags.map((tag, idx) => (
                <span key={tag} className={`px-4 py-1.5 rounded-md text-white text-sm font-bold uppercase tracking-wide shadow-sm transform ${idx % 2 === 0 ? '-rotate-1' : 'rotate-1'} bg-vibe-500`}>
                  {tag}
                </span>
              ))}
            </div>
         </div>
      </header>

      {/* Hero Visuals */}
      <section className="space-y-4">
        <div className="relative aspect-video bg-vibe-100 rounded-2xl overflow-hidden border-2 border-vibe-900 shadow-lg">
            {activeImage ? (
              <img 
                src={activeImage} 
                alt="Exhibit visual" 
                className="w-full h-full object-contain bg-white/50"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-vibe-300">
                <ImageIcon className="w-24 h-24 opacity-20" />
              </div>
            )}
        </div>
        
        {/* Thumbnail Strip */}
        {details.screenshots.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2 px-1">
              {details.screenshots.map((src, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(src)}
                  className={`
                    relative h-16 aspect-video rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 shadow-sm
                    ${activeImage === src ? 'border-vibe-500 scale-105 -translate-y-1 ring-2 ring-vibe-100' : 'border-vibe-200 bg-white opacity-80 hover:opacity-100 hover:border-vibe-500'}
                  `}
                >
                  <img src={src} alt={`View ${idx}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

        {/* Reactions Bar */}
        <div className="flex items-center gap-2 pt-2 overflow-x-auto">
           {localReactions.map((reaction, idx) => (
             <button 
               key={idx}
               onClick={() => handleReactionToggle(idx)}
               className={`
                 group flex items-center gap-1.5 px-3 py-1.5 rounded-full border shadow-sm transition-all active:scale-95
                 ${reaction.userReacted 
                    ? 'bg-vibe-100 border-vibe-500 text-vibe-900 shadow-md' 
                    : 'bg-white border-vibe-200 text-vibe-700 hover:bg-vibe-50 hover:border-vibe-300'
                 }
               `}
             >
               <span className={`text-lg leading-none transition-transform origin-bottom ${reaction.userReacted ? 'scale-110' : 'group-hover:scale-110'}`}>
                 {reaction.emoji}
               </span>
               <span className={`text-m font-bold ${reaction.userReacted ? 'text-vibe-900' : 'text-vibe-600'}`}>
                 {reaction.count}
               </span>
             </button>
           ))}
           <button 
             onClick={handleAddReaction}
             className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-vibe-50 border border-transparent text-vibe-600 hover:bg-vibe-200 transition-colors"
           >
              <Plus className="w-3 h-3" />
           </button>
        </div>
      </section>

      {/* 2-Column Content Layout */}
      <div className="grid lg:grid-cols-12 gap-10">
        
        {/* LEFT: Main Narrative (8 cols) */}
        <div className="lg:col-span-8 space-y-10">

           {/* Description - Structured */}
           <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-vibe-blue p-2 rounded-lg border border-black shadow-[2px_2px_0px_black] transform -rotate-1">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-vibe-900">Project Overview</h2>
              </div>
              
              <div className="bg-white rounded-xl border-2 border-vibe-900 p-8 shadow-retro space-y-8">
                 <div>
                    <h3 className="text-lg font-bold text-vibe-900 uppercase tracking-wide mb-2 border-l-4 border-vibe-accent pl-3">The Problem</h3>
                    <p className="text-vibe-800 leading-relaxed text-lg">{details.structuredDescription?.problem || 'N/A'}</p>
                 </div>
                 
                 <div>
                    <h3 className="text-lg font-bold text-vibe-900 uppercase tracking-wide mb-2 border-l-4 border-vibe-gold pl-3">The Solution</h3>
                    <p className="text-vibe-800 leading-relaxed text-lg">{details.structuredDescription?.solution || 'N/A'}</p>
                 </div>

                 <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-vibe-50 p-4 rounded-lg border border-vibe-100">
                        <h3 className="text-base font-bold text-vibe-900 mb-2">Key Features</h3>
                        <p className="text-vibe-700 text-m leading-relaxed">{details.structuredDescription?.features || 'N/A'}</p>
                    </div>
                    <div className="bg-vibe-50 p-4 rounded-lg border border-vibe-100">
                        <h3 className="text-base font-bold text-vibe-900 mb-2">Outcomes</h3>
                        <p className="text-vibe-700 text-m leading-relaxed">{details.structuredDescription?.outcome || 'N/A'}</p>
                    </div>
                 </div>
              </div>
           </section>
          
          

          {/* The Core Prompt */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-vibe-accent p-2 rounded-lg border border-black shadow-[2px_2px_0px_black] transform -rotate-2">
                 <Sparkles className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-vibe-900">The Core Prompt</h2>
            </div>
            <div className="bg-white rounded-xl border-2 border-vibe-500 p-8 shadow-retro relative overflow-hidden group">
               <p className="font-mono text-base text-vibe-900 leading-relaxed whitespace-pre-wrap relative z-10">
                 {details.prompts[0]}
               </p>
               <div className="mt-8 flex flex-wrap gap-4">
                 <a 
                  href={details.ai_studio_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-vibe-900 text-white font-bold rounded-lg hover:bg-vibe-800 transition-colors shadow-md hover:-translate-y-0.5"
                 >
                   Build in AI Studio <ExternalLink className="w-4 h-4" />
                 </a>
                 <a 
                  href={details.githubUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-vibe-900 font-bold rounded-lg border-2 border-vibe-900 hover:bg-vibe-50 transition-colors shadow-md hover:-translate-y-0.5"
                 >
                   View Source on GitHub <Github className="w-4 h-4" />
                 </a>
               </div>
            </div>
          </section>
        </div>

        {/* RIGHT: Sidebar (4 cols) */}
        <div className="lg:col-span-4 space-y-8">
          
           {/* Creators Section (New) */}
           <div className="bg-white rounded-xl border-2 border-vibe-900 p-6 shadow-retro">
              <h3 className="text-lg font-bold text-vibe-900 flex items-center gap-2 mb-6">
                <Users className="w-5 h-5 text-vibe-400" />
                Creators
              </h3>

              <div className="space-y-6">
                 {creators.map((creatorName, idx) => {
                    const user = getUserByName(creatorName as string);
                    return (
                       <div key={idx} className="flex items-start gap-4 p-3 rounded-xl hover:bg-vibe-50 transition-colors">
                          <div className="w-12 h-12 rounded-full border-2 border-vibe-900 overflow-hidden bg-vibe-100 flex-shrink-0">
                             {user?.avatarUrl ? (
                                <img src={user.avatarUrl} alt={creatorName as string} className="w-full h-full object-cover" />
                             ) : (
                                <div className="w-full h-full flex items-center justify-center text-vibe-400 font-bold">?</div>
                             )}
                          </div>
                          <div className="flex-1 min-w-0">
                             <p className="text-vibe-900 font-bold text-lg leading-tight truncate">
                               {user ? user.name : creatorName}
                             </p>
                             {user?.profession && (
                               <p className="text-vibe-600 text-sm font-medium flex items-center gap-1 mt-0.5">
                                 <Briefcase className="w-3 h-3" /> {user.profession}
                               </p>
                             )}
                             {user?.vibeCodingStartedAt && (
                               <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 bg-vibe-gold/20 text-vibe-900 text-xs font-bold rounded-md border border-vibe-gold/50">
                                  <Calendar className="w-3 h-3" />
                                  <span>Vibing for {getVibeMonths(user.vibeCodingStartedAt)} months</span>
                               </div>
                             )}
                          </div>
                       </div>
                    );
                 })}
              </div>
           </div>

          {/* Guestbook Threaded */}
           <div className="bg-white rounded-xl border-2 border-vibe-900 p-6 shadow-retro">
             <h3 className="text-lg font-bold text-vibe-900 flex items-center gap-2 mb-4">
               <MessageSquare className="w-5 h-5 text-vibe-400" />
               Guestbook <span className="text-m bg-vibe-100 text-vibe-900 px-2 py-0.5 rounded-full border border-vibe-200 font-bold">{details.comments.length}</span>
             </h3>
             
             <div className="space-y-6">
               {details.comments.map(c => (
                 <CommentItem key={c.id} comment={c} onReply={handleReply} currentUser={currentUser} />
               ))}
               
               <form onSubmit={handleRootComment} className="pt-4 border-t-2 border-vibe-100 space-y-3">
                 {!currentUser && (
                   <input 
                      value={newRootAuthor}
                      onChange={(e) => setNewRootAuthor(e.target.value)}
                      placeholder="Your Name"
                      className="w-full bg-vibe-50 border-2 border-vibe-200 rounded-lg px-3 py-2 text-sm text-vibe-900 focus:border-vibe-500 focus:outline-none placeholder-vibe-400 font-medium transition-colors"
                      required
                   />
                 )}
                 <div className="flex gap-2">
                    <input 
                      value={newRootComment}
                      onChange={(e) => setNewRootComment(e.target.value)}
                      placeholder={currentUser ? `Sign as ${currentUser.name}...` : "Sign the guestbook..."}
                      className="flex-1 bg-vibe-50 border-2 border-vibe-200 rounded-lg px-3 py-2 text-sm text-vibe-900 focus:border-vibe-500 focus:outline-none placeholder-vibe-400 font-medium transition-colors"
                      required
                    />
                    <button 
                      type="submit" 
                      disabled={!newRootComment.trim() || !newRootAuthor.trim()}
                      className="p-2 bg-vibe-900 text-white rounded-lg shadow-sm disabled:opacity-50 hover:bg-vibe-800"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                 </div>
               </form>
             </div>
           </div>

        </div>
      </div>
    </div>
  );
};
