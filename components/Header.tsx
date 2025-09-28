
import React from 'react';
import { BookIcon } from './Icons';

export function Header() {
  return (
    <header className="bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3">
          <BookIcon className="w-8 h-8 text-indigo-600"/>
          <h1 className="text-2xl font-bold font-display text-slate-800">
            SST Study Buddy
            <span className="text-sm font-sans font-medium text-slate-500 ml-2">Class 7</span>
          </h1>
        </div>
      </div>
    </header>
  );
}
