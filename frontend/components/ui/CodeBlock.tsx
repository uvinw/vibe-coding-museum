import React from 'react';
import { Terminal } from 'lucide-react';

interface CodeBlockProps {
  title: string;
  code: string;
  language?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ title, code, language = 'typescript' }) => {
  return (
    <div className="rounded-lg overflow-hidden border border-slate-800 bg-slate-950 my-4 font-mono text-sm shadow-lg">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2 text-slate-400">
          <Terminal className="w-3.5 h-3.5" />
          <span className="font-medium text-xs uppercase tracking-wider">{title}</span>
        </div>
        <div className="text-xs text-slate-600">{language}</div>
      </div>
      <div className="p-4 overflow-x-auto">
        <pre className="text-slate-300">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
};