import React, { useState } from 'react';
import { Copy, Check, Share2 } from 'lucide-react';

interface ContentCardProps {
  title: string;
  content: string;
  icon?: React.ReactNode;
  isMarkdown?: boolean; // Simple flag if we want to render newlines differently
  className?: string;
  colorTheme?: 'blue' | 'indigo' | 'slate';
}

export const ContentCard: React.FC<ContentCardProps> = ({ 
  title, 
  content, 
  icon, 
  isMarkdown = false,
  className = "",
  colorTheme = 'slate'
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getThemeClasses = () => {
    switch (colorTheme) {
      case 'blue': return 'border-blue-200 bg-blue-50/50';
      case 'indigo': return 'border-indigo-200 bg-indigo-50/50';
      default: return 'border-slate-200 bg-white';
    }
  };

  return (
    <div className={`rounded-xl border shadow-sm flex flex-col h-full ${getThemeClasses()} ${className}`}>
      <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white/50 rounded-t-xl backdrop-blur-sm">
        <div className="flex items-center gap-2 font-semibold text-gray-800">
          {icon}
          <span>{title}</span>
        </div>
        <button
          onClick={handleCopy}
          className="p-2 hover:bg-white rounded-lg transition-colors text-gray-500 hover:text-gray-700 active:scale-95"
          title="Copy to clipboard"
        >
          {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
      <div className="p-5 flex-grow overflow-auto">
        {isMarkdown ? (
          <div className="prose prose-sm max-w-none whitespace-pre-line text-gray-700">
            {content}
          </div>
        ) : (
          <p className="whitespace-pre-wrap text-gray-700 leading-relaxed text-sm">
            {content}
          </p>
        )}
      </div>
    </div>
  );
};
