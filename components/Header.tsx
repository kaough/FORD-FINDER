import React from 'react';
import { Car, ShieldCheck } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <Car className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">LB Smith Ford Sales Assistant</h1>
            <p className="text-xs text-slate-500 font-medium">Camp Hill, PA • Powered by Gemini</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-sm font-medium text-slate-600">
          <div className="flex items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-green-600" />
            <span>Authorized Dealer</span>
          </div>
          <div className="h-4 w-px bg-slate-200"></div>
          <p>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>
    </header>
  );
};
