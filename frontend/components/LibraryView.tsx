import React, { useEffect, useState, useMemo } from 'react';
import { RepoMeta } from '../types';
import { getRepoList, getRepoMeta } from '../services/repoService';
import { RepoCard } from './RepoCard';
import { Search, Database, X, Cpu, Cloud, Tag, Sparkles } from 'lucide-react';
import { Button } from './ui/Button';

interface LibraryViewProps {
  onSelectRepo: (id: string) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({ onSelectRepo }) => {
  const [repos, setRepos] = useState<RepoMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [search, setSearch] = useState('');
  
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedTechs, setSelectedTechs] = useState<string[]>([]);
  const [selectedApis, setSelectedApis] = useState<string[]>([]);

  useEffect(() => {
    const fetchRepos = async () => {
      console.log('\n' + '='.repeat(80));
      console.log('📚 [LibraryView] Fetching repository list');
      console.log('='.repeat(80));
      
      try {
        const { data, isOffline } = await getRepoList();
        setIsOffline(isOffline);
        
        console.log(`🌐 [LibraryView] Mode: ${isOffline ? 'OFFLINE' : 'ONLINE'}`);
        console.log('📦 [LibraryView] Raw data received:', {
          isArray: Array.isArray(data),
          hasRepos: !!data?.repos,
          hasRepoIds: !!data?.repo_ids,
          keys: data ? Object.keys(data) : []
        });
        
        // Handle different response formats from backend
        let repoArray: RepoMeta[] = [];
        
        if (Array.isArray(data)) {
          // Backend returns array of RepoMeta objects
          console.log(`📋 [LibraryView] Format: Direct array of ${data.length} repos`);
          repoArray = data;
        } else if (data?.repos) {
          // Backend returns { repos: [...] }
          console.log(`📋 [LibraryView] Format: Object with repos array (${data.repos.length} repos)`);
          repoArray = data.repos;
        } else if (data?.repo_ids && Array.isArray(data.repo_ids)) {
          // Backend returns { repo_ids: [...] } - need to fetch metadata for each
          console.log(`📋 [LibraryView] Format: repo_ids array (${data.repo_ids.length} IDs)`);
          console.log(`   Repo IDs: ${data.repo_ids.join(', ')}`);
          
          if (!isOffline) {
            console.log(`🔄 [LibraryView] Fetching metadata for ${data.repo_ids.length} repos...`);
            // Fetch metadata for each repo ID
            const metaPromises = data.repo_ids.map((id: string) => {
              console.log(`   📥 Fetching meta for: ${id}`);
              return getRepoMeta(id);
            });
            repoArray = await Promise.all(metaPromises);
            console.log(`✅ [LibraryView] Successfully fetched metadata for ${repoArray.length} repos`);
            
            // Log summary of fetched repos
            repoArray.forEach((repo, idx) => {
              console.log(`   ${idx + 1}. ${repo.name} (ID: ${repo.id})`);
              console.log(`      - Tech: ${repo.techStack?.join(', ') || '(none)'}`);
              console.log(`      - Tags: ${repo.tags?.join(', ') || '(none)'}`);
            });
          }
        } else {
          console.warn('⚠️  [LibraryView] Unexpected data format:', data);
        }
        
        const sortedRepos = repoArray.sort((a, b) => b.timestamp - a.timestamp);
        console.log(`✅ [LibraryView] Setting ${sortedRepos.length} repos in state`);
        setRepos(sortedRepos);
        console.log('='.repeat(80) + '\n');
      } catch (e) {
        console.error('\n' + '='.repeat(80));
        console.error('❌ [LibraryView] Failed to load library');
        console.error(e);
        console.error('='.repeat(80) + '\n');
      } finally {
        setLoading(false);
      }
    };
    fetchRepos();
  }, []);

  const { allTags, allTechs, allApis } = useMemo(() => {
    const tags = new Set<string>();
    const techs = new Set<string>();
    const apis = new Set<string>();

    repos.forEach(repo => {
      repo.tags?.forEach(t => tags.add(t));
      repo.techStack?.forEach(t => techs.add(t));
      repo.apisUsed?.forEach(a => apis.add(a));
    });

    return {
      allTags: Array.from(tags).sort(),
      allTechs: Array.from(techs).sort(),
      allApis: Array.from(apis).sort()
    };
  }, [repos]);

  const toggleFilter = (
    value: string, 
    selected: string[], 
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    if (selected.includes(value)) {
      setter(selected.filter(t => t !== value));
    } else {
      setter([...selected, value]);
    }
  };

  const clearAllFilters = () => {
    setSelectedTags([]);
    setSelectedTechs([]);
    setSelectedApis([]);
    setSearch('');
  };

  const filteredRepos = repos.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.author?.toLowerCase().includes(search.toLowerCase());
    const matchesTags = selectedTags.length === 0 || selectedTags.every(tag => r.tags?.includes(tag));
    const matchesTech = selectedTechs.length === 0 || selectedTechs.every(tech => r.techStack?.includes(tech));
    const matchesApi = selectedApis.length === 0 || selectedApis.every(api => r.apisUsed?.includes(api));
    return matchesSearch && matchesTags && matchesTech && matchesApi;
  });

  const hasActiveFilters = selectedTags.length > 0 || selectedTechs.length > 0 || selectedApis.length > 0;

  const renderFilterSection = (
    title: string, 
    icon: React.ReactNode, 
    options: string[], 
    selected: string[], 
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    colorClass: string
  ) => {
    if (options.length === 0) return null;
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-lg font-bold text-vibe-900">
          {icon}
          <span>{title}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {options.map((opt, idx) => {
            const isSelected = selected.includes(opt);
            const rotateClass = idx % 2 === 0 ? 'hover:-rotate-1' : 'hover:rotate-1';
            
            return (
              <button
                key={opt}
                onClick={() => toggleFilter(opt, selected, setter)}
                className={`
                  px-3 py-1.5 rounded-md text-m font-bold transition-all duration-200 shadow-sm
                  ${isSelected 
                    ? `${colorClass} text-white transform -rotate-1 scale-105 shadow-md` 
                    : `bg-white text-vibe-900 border border-vibe-200 hover:bg-vibe-50 ${rotateClass}`
                  }
                `}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-10 animate-fade-in pb-20">
    

      {/* Header Section */}
      <div className="bg-white/80 backdrop-blur-md border-2 border-vibe-900 rounded-3xl p-8 shadow-retro-xl">
        <div className="flex flex-col md:flex-row items-end justify-between gap-6 mb-8">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold text-vibe-900 tracking-tight mb-2">The Collection</h1>
            <p className="text-vibe-600 text-xl font-medium">
              Curated artifacts from the Vibe Coding era.
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-96 group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-vibe-400 group-focus-within:text-vibe-900 transition-colors" />
            </div>
            <input
              type="text"
              placeholder="Search the archives..."
              className="block w-full pl-12 pr-4 py-3 border-2 border-vibe-900 rounded-xl bg-white text-vibe-900 placeholder-vibe-400 focus:outline-none focus:border-vibe-blue focus:shadow-retro transition-all font-medium"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="grid md:grid-cols-3 gap-8">
           {renderFilterSection("Technologies", <Cpu className="w-5 h-5 text-vibe-blue"/>, allTechs, selectedTechs, setSelectedTechs, "bg-vibe-blue")}
           {renderFilterSection("APIs & Services", <Cloud className="w-5 h-5 text-vibe-green"/>, allApis, selectedApis, setSelectedApis, "bg-vibe-green")}
           {renderFilterSection("Themes", <Tag className="w-5 h-5 text-vibe-accent"/>, allTags, selectedTags, setSelectedTags, "bg-vibe-accent")}
        </div>

        {hasActiveFilters && (
           <div className="flex justify-end mt-6">
             <button 
               onClick={clearAllFilters}
               className="text-m font-bold text-vibe-accent hover:text-vibe-900 flex items-center gap-2 transition-colors py-2 px-4 rounded-full hover:bg-vibe-100"
             >
               <X className="w-4 h-4" />
               Clear all filters
             </button>
           </div>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="aspect-[4/3] rounded-2xl bg-white animate-pulse border-2 border-vibe-900/10" />
          ))}
        </div>
      ) : filteredRepos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredRepos.map(repo => (
            <RepoCard key={repo.id} meta={repo} onSelect={onSelectRepo} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-vibe-900 border-4 border-dashed border-vibe-900/20 rounded-3xl bg-white/50">
          <Sparkles className="w-16 h-16 mb-4 text-vibe-400" />
          <p className="text-3xl font-bold text-vibe-900">No artifacts found</p>
          <p className="text-lg mt-2 text-vibe-600">Try adjusting your filters.</p>
          <Button 
             variant="outline" 
             className="mt-6"
             onClick={clearAllFilters}
          >
             Reset Search
          </Button>
        </div>
      )}
    </div>
  );
};