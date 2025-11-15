
import React, { useState } from 'react';
import { UploadPayload } from '../types';
import { uploadRepo } from '../services/repoService';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { FileDrop } from './ui/FileDrop';
import { FileArchive, ImagePlus, Sparkles, Info, Users, Plus, X } from 'lucide-react';

interface UploadViewProps {
  onViewChange: (view: 'library' | 'upload') => void;
}

export const UploadView: React.FC<UploadViewProps> = ({ onViewChange }) => {
  const [formData, setFormData] = useState<Partial<UploadPayload>>({
    screenshots: [],
    contributors: []
  });
  const [contributorInput, setContributorInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addContributor = () => {
    if (contributorInput.trim()) {
      setFormData(prev => ({
        ...prev,
        contributors: [...(prev.contributors || []), contributorInput.trim()]
      }));
      setContributorInput('');
    }
  };

  const removeContributor = (index: number) => {
    setFormData(prev => ({
      ...prev,
      contributors: prev.contributors?.filter((_, i) => i !== index)
    }));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addContributor();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('\n' + '='.repeat(80));
    console.log('📤 [UploadView] Form submission started');
    console.log('='.repeat(80));
    
    setError(null);

    // Only require the essentials - name, URL, and zip file
    if (!formData.name || !formData.aiStudioUrl || !formData.zipFile) {
      console.error('❌ [UploadView] Validation failed - missing required fields');
      console.error(`   - Name: ${formData.name ? '✅' : '❌ MISSING'}`);
      console.error(`   - AI Studio URL: ${formData.aiStudioUrl ? '✅' : '❌ MISSING'}`);
      console.error(`   - Zip file: ${formData.zipFile ? '✅' : '❌ MISSING'}`);
      setError("Please provide: Project Name, AI Studio URL, and Code Zip file.");
      return;
    }

    console.log('✅ [UploadView] Validation passed');
    console.log('📋 Form data summary:');
    console.log(`   - Name: ${formData.name}`);
    console.log(`   - AI Studio URL: ${formData.aiStudioUrl}`);
    console.log(`   - Zip file: ${formData.zipFile.name} (${formData.zipFile.size} bytes)`);
    console.log(`   - Screenshots: ${formData.screenshots?.length || 0} files`);
    console.log(`   - Contributors: ${formData.contributors?.length || 0} people`);

    setIsSubmitting(true);
    try {
      // Ensure we have defaults for optional fields
      const payload: UploadPayload = {
        name: formData.name,
        aiStudioUrl: formData.aiStudioUrl,
        zipFile: formData.zipFile,
        screenshots: formData.screenshots || [],
        contributors: formData.contributors || []
      };
      
      console.log('🚀 [UploadView] Calling uploadRepo service...');
      const result = await uploadRepo(payload);
      console.log('✅ [UploadView] Upload successful!');
      console.log(`   - Repo ID: ${result.repo_id}`);
      console.log('🔄 [UploadView] Redirecting to library in 500ms...');
      console.log('='.repeat(80) + '\n');
      
      setTimeout(() => {
        onViewChange('library');
      }, 500);
    } catch (err) {
      console.error('\n' + '='.repeat(80));
      console.error('❌ [UploadView] Upload failed with error:');
      console.error(err);
      console.error('='.repeat(80) + '\n');
      setError("Donation failed. The museum archives are temporarily sealed.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in pb-20">
      <div className="mb-10 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-vibe-gold border-4 border-vibe-900 mb-6 shadow-retro-hover">
          <Sparkles className="w-10 h-10 text-vibe-900" />
        </div>
        <h1 className="text-5xl md:text-6xl font-serif font-bold text-vibe-900 drop-shadow-sm">
          Submit to the Collection
        </h1>
        <p className="text-vibe-600 mt-4 text-xl font-medium max-w-lg mx-auto">
          Preserve your vibe-coded prototype in the permanent archives.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-white border-4 border-vibe-900 p-8 rounded-[2.5rem] shadow-retro-xl relative overflow-hidden">
        
        {/* Basic Info */}
        <div className="space-y-6 relative z-10">
          <div className="flex items-center gap-4 border-b-4 border-vibe-100 pb-4 mb-4">
            <span className="flex items-center justify-center w-10 h-10 rounded-full bg-vibe-500 text-white text-lg font-serif border-2 border-vibe-900 shadow-sm">01</span>
            <h2 className="text-3xl font-serif text-vibe-900">Artifact Details</h2>
          </div>
          
          <div className="space-y-6">
            <Input
              label="Project Name"
              placeholder="e.g. Neon Weather Dashboard"
              value={formData.name || ''}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
            />
            
            <div>
              <Input
                label="Google AI Studio URL"
                placeholder="https://aistudio.google.com/..."
                type="url"
                value={formData.aiStudioUrl || ''}
                onChange={e => setFormData({ ...formData, aiStudioUrl: e.target.value })}
              />
              <div className="mt-2 flex items-start gap-2 text-sm text-vibe-500 font-medium">
                <Info className="w-4 h-4 mt-0.5 shrink-0 text-vibe-gold" />
                <p>The original prompt URL where this artifact was forged.</p>
              </div>
            </div>

            {/* Contributors Section */}
            <div>
               <label className="block text-lg font-bold text-vibe-900 tracking-wide ml-1 mb-2">
                 Project Team <span className="text-vibe-400 font-medium text-sm">(Optional)</span>
               </label>
               <div className="flex gap-2 mb-3">
                 <div className="relative flex-1">
                   <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-vibe-400" />
                   <input
                     className="w-full pl-10 pr-4 py-3 bg-white border-2 border-vibe-900 rounded-xl text-vibe-900 placeholder-vibe-900/40 font-sans font-medium focus:outline-none focus:border-vibe-500 focus:shadow-retro transition-all"
                     placeholder="Add contributing member..."
                     value={contributorInput}
                     onChange={e => setContributorInput(e.target.value)}
                     onKeyDown={handleKeyDown}
                   />
                 </div>
                 <button
                   type="button"
                   onClick={addContributor}
                   className="px-4 bg-vibe-100 text-vibe-900 border-2 border-vibe-900 rounded-xl hover:bg-vibe-200 transition-colors"
                 >
                   <Plus className="w-6 h-6" />
                 </button>
               </div>
               
               {/* Contributors List */}
               {formData.contributors && formData.contributors.length > 0 && (
                 <div className="flex flex-wrap gap-2">
                   {formData.contributors.map((contributor, idx) => (
                     <div key={idx} className="flex items-center gap-2 pl-3 pr-2 py-1 bg-vibe-blue text-white rounded-lg border-2 border-vibe-900 shadow-[2px_2px_0px_black]">
                       <span className="font-bold text-sm">{contributor}</span>
                       <button
                         type="button"
                         onClick={() => removeContributor(idx)}
                         className="hover:bg-white/20 rounded-md p-0.5 transition-colors"
                       >
                         <X className="w-3 h-3" />
                       </button>
                     </div>
                   ))}
                 </div>
               )}
            </div>
          </div>
        </div>

        {/* Files */}
        <div className="space-y-6 relative z-10">
           <div className="flex items-center gap-4 border-b-4 border-vibe-100 pb-4 mb-4">
            <span className="flex items-center justify-center w-10 h-10 rounded-full bg-vibe-green text-white text-lg font-serif border-2 border-vibe-900 shadow-sm">02</span>
            <h2 className="text-3xl font-serif text-vibe-900">Digital Assets</h2>
          </div>

          <div className="grid gap-8">
            <FileDrop
              label="Code Archive"
              subLabel="Upload your project's .zip file"
              accept=".zip"
              icon={<FileArchive className="w-8 h-8 text-vibe-900" />}
              value={formData.zipFile ? [formData.zipFile] : []}
              onChange={(files) => setFormData({ ...formData, zipFile: files[0] })}
            />

            <FileDrop
              label="Gallery Screenshots (Optional)"
              subLabel="Upload up to 5 images - we'll use placeholders if skipped"
              accept="image/*"
              multiple
              icon={<ImagePlus className="w-8 h-8 text-vibe-900" />}
              value={formData.screenshots}
              onChange={(files) => setFormData({ ...formData, screenshots: files })}
            />
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-vibe-accent text-white font-bold border-4 border-vibe-900 shadow-[4px_4px_0px_black] flex items-center gap-3 animate-fade-in">
            <div className="w-3 h-3 rounded-full bg-white animate-pulse" />
            {error}
          </div>
        )}

        <div className="pt-6">
          <Button 
            type="submit" 
            className="w-full py-5 text-2xl shadow-retro-hover" 
            isLoading={isSubmitting}
          >
            {isSubmitting ? 'Processing Donation...' : 'Donate Artifact'}
          </Button>
        </div>
      </form>
    </div>
  );
};
