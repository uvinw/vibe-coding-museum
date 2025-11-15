import React, { useEffect, useState } from 'react';
import { RepoMeta } from '../types';
import { getRepoScreenshots } from '../services/repoService';
import { Image as ImageIcon, ChevronLeft, ChevronRight } from 'lucide-react';

interface RepoCardProps {
  meta: RepoMeta;
  onSelect: (id: string) => void;
}

export const RepoCard: React.FC<RepoCardProps> = ({ meta, onSelect }) => {
  const [screenshots, setScreenshots] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [autoCycle, setAutoCycle] = useState(true);

  useEffect(() => {
    let mounted = true;
    getRepoScreenshots(meta.id)
      .then(urls => {
        if (mounted) {
          setScreenshots(urls);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, [meta.id]);

  useEffect(() => {
    let interval: number;
    if (isHovered && autoCycle && screenshots.length > 1) {
      interval = window.setInterval(() => {
        setActiveImageIndex(prev => (prev + 1) % screenshots.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isHovered, autoCycle, screenshots.length]);

  const handleManualSelect = (index: number) => {
    setActiveImageIndex(index);
    setAutoCycle(false); 
  };

  const features = [...(meta.techStack || []), ...(meta.apisUsed || [])].slice(0, 5);

  return (
    <div 
      className={`group relative bg-white p-3 rounded-2xl flex flex-col transition-all duration-300 hover:scale-[1.02] hover:-rotate-1 border-2 border-vibe-900 shadow-retro hover:shadow-retro-hover cursor-pointer`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setAutoCycle(true); }}
      onClick={() => onSelect(meta.id)}
    >
      {/* Image Area - Polaroid Style */}
      <div className="relative aspect-[4/3] bg-vibe-100 overflow-hidden rounded-xl border-2 border-vibe-900 mb-4">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-vibe-gold border-t-transparent rounded-full animate-spin" />
          </div>
        ) : screenshots.length > 0 ? (
          <>
            <img 
              src={screenshots[activeImageIndex]} 
              alt={`${meta.name} screenshot ${activeImageIndex + 1}`}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            
            {/* Navigation */}
            {screenshots.length > 1 && (
              <div className="absolute inset-0 flex items-center justify-between px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                <button 
                  onClick={(e) => { e.stopPropagation(); handleManualSelect((activeImageIndex - 1 + screenshots.length) % screenshots.length); }}
                  className="p-1.5 rounded-full bg-white text-vibe-900 hover:bg-vibe-gold pointer-events-auto transition-colors shadow-lg border border-vibe-900"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleManualSelect((activeImageIndex + 1) % screenshots.length); }}
                  className="p-1.5 rounded-full bg-white text-vibe-900 hover:bg-vibe-gold pointer-events-auto transition-colors shadow-lg border border-vibe-900"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Dots */}
            {screenshots.length > 1 && (
              <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5 pointer-events-none">
                {screenshots.map((_, idx) => (
                  <div 
                    key={idx}
                    className={`w-1.5 h-1.5 rounded-full shadow-sm transition-all duration-300 ${idx === activeImageIndex ? 'bg-white scale-125' : 'bg-white/50'}`}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-vibe-800">
            <ImageIcon className="w-12 h-12 opacity-20" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col px-1">
        <div className="mb-3">
          <h3 className="text-xl font-bold text-vibe-900 leading-tight mb-1 group-hover:text-vibe-blue transition-colors">
            {meta.name}
          </h3>
          <div className="flex flex-col gap-1">
            <div className="text-xs font-bold uppercase tracking-wider text-vibe-600">
              <span>Emily Smith</span>
            </div>
            <div className="text-xs text-vibe-500 font-medium">
              Vibing for 2 weeks
            </div>
          </div>
        </div>

        {/* Tech Stickers */}
        <div className="flex flex-wrap gap-2 mt-auto">
          {features.length > 0 ? features.map((feature, idx) => {
             // Cycle through sticker colors
             const colors = ['bg-vibe-blue', 'bg-vibe-accent', 'bg-vibe-green'];
             const colorClass = colors[idx % colors.length];
             const rotateClass = idx % 2 === 0 ? '-rotate-1' : 'rotate-1';
             
             return (
              <span 
                key={idx} 
                className={`text-[10px] font-bold px-2 py-1 rounded-md text-white shadow-sm transform ${rotateClass} ${colorClass}`}
              >
                {feature}
              </span>
             )
          }) : (
             <span className="text-[10px] font-medium text-vibe-400 italic px-2">Raw Vibe</span>
          )}
        </div>
      </div>
    </div>
  );
};