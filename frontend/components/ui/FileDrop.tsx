import React, { useRef, useState } from 'react';
import { Upload, X, FileArchive, Image as ImageIcon } from 'lucide-react';

interface FileDropProps {
  accept: string;
  label: string;
  subLabel?: string;
  multiple?: boolean;
  onChange: (files: File[]) => void;
  value?: File[];
  icon?: React.ReactNode;
}

export const FileDrop: React.FC<FileDropProps> = ({
  accept,
  label,
  subLabel,
  multiple = false,
  onChange,
  value = [],
  icon
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFiles = (newFiles: File[]) => {
    if (multiple) {
      onChange([...value, ...newFiles]);
    } else {
      onChange([newFiles[0]]);
    }
  };

  const removeFile = (index: number) => {
    const newFiles = [...value];
    newFiles.splice(index, 1);
    onChange(newFiles);
  };

  return (
    <div className="space-y-3">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative group cursor-pointer border-4 border-dashed rounded-3xl p-8 text-center transition-all duration-300
          ${isDragging 
            ? 'border-vibe-gold bg-vibe-gold/20 scale-105 rotate-1' 
            : 'border-vibe-900/30 bg-white hover:border-vibe-accent hover:bg-vibe-accent/5 hover:-rotate-1'
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={accept}
          multiple={multiple}
          onChange={(e) => e.target.files && handleFiles(Array.from(e.target.files))}
        />
        
        <div className="flex flex-col items-center gap-3">
          <div className={`p-4 rounded-full border-2 transition-colors ${isDragging ? 'bg-vibe-gold border-vibe-gold text-vibe-900' : 'bg-vibe-100 border-vibe-200 text-vibe-400 group-hover:text-vibe-accent group-hover:border-vibe-accent'}`}>
            {icon || <Upload className="w-8 h-8" />}
          </div>
          <div>
            <p className="text-xl font-serif text-vibe-900 group-hover:text-vibe-accent transition-colors">
              {value.length > 0 && !multiple ? value[0].name : label}
            </p>
            {subLabel && <p className="text-m text-vibe-600 mt-1 font-medium">{subLabel}</p>}
          </div>
        </div>
      </div>

      {multiple && value.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {value.map((file, idx) => (
            <div key={idx} className="relative group p-2 bg-white rounded-xl border-2 border-vibe-900 flex items-center gap-2 overflow-hidden shadow-sm">
              <div className="p-1.5 bg-vibe-100 rounded-lg">
                {file.type.startsWith('image') ? <ImageIcon className="w-4 h-4 text-vibe-accent"/> : <FileArchive className="w-4 h-4 text-vibe-gold"/>}
              </div>
              <span className="text-m text-vibe-900 truncate flex-1 font-medium">{file.name}</span>
              <button
                onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
                className="p-1 hover:bg-vibe-accent hover:text-white text-vibe-accent rounded transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};