
import React from 'react';
import { SYLLABUS } from '../constants';
import type { Chapter, Subject, SubjectName } from '../types';

interface SidebarProps {
  onChapterSelect: (chapter: Chapter, subject: SubjectName) => void;
  selectedChapter: Chapter | null;
}

const colorVariants: Record<string, { bg: string; text: string; hoverBg: string, selectedBg: string }> = {
    orange: { bg: 'bg-orange-100', text: 'text-orange-800', hoverBg: 'hover:bg-orange-200', selectedBg: 'bg-orange-300' },
    green: { bg: 'bg-green-100', text: 'text-green-800', hoverBg: 'hover:bg-green-200', selectedBg: 'bg-green-300' },
    blue: { bg: 'bg-blue-100', text: 'text-blue-800', hoverBg: 'hover:bg-blue-200', selectedBg: 'bg-blue-300' },
};


export function Sidebar({ onChapterSelect, selectedChapter }: SidebarProps) {
  return (
    <aside className="w-full md:w-72 lg:w-80 flex-shrink-0 bg-white rounded-2xl shadow-lg p-4">
      <h2 className="text-xl font-bold font-display text-slate-700 mb-4 px-2">Syllabus</h2>
      <nav className="space-y-4">
        {SYLLABUS.map((subject) => (
          <SubjectAccordion 
            key={subject.name} 
            subject={subject} 
            onChapterSelect={onChapterSelect}
            selectedChapter={selectedChapter}
          />
        ))}
      </nav>
    </aside>
  );
}

interface SubjectAccordionProps {
    subject: Subject;
    onChapterSelect: (chapter: Chapter, subject: SubjectName) => void;
    selectedChapter: Chapter | null;
}

function SubjectAccordion({ subject, onChapterSelect, selectedChapter }: SubjectAccordionProps) {
    const [isOpen, setIsOpen] = React.useState(true);
    const { bg, text } = colorVariants[subject.color];
    const Icon = subject.icon;

    return (
        <div>
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full flex items-center justify-between p-3 rounded-lg font-bold font-display text-lg transition-colors ${bg} ${text}`}
            >
                <div className="flex items-center gap-3">
                    <Icon className="w-6 h-6"/>
                    <span>{subject.name}</span>
                </div>
                <svg className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </button>
            {isOpen && (
                <ul className="mt-2 space-y-1 pl-4">
                    {subject.chapters.map((chapter) => {
                        const isSelected = selectedChapter?.id === chapter.id;
                        const { hoverBg, selectedBg } = colorVariants[subject.color];
                        return (
                            <li key={chapter.id}>
                                <button 
                                    onClick={() => onChapterSelect(chapter, subject.name)}
                                    className={`w-full text-left px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                      isSelected ? `${selectedBg} ${text} font-semibold` : `text-slate-600 ${hoverBg}`
                                    }`}
                                >
                                    {chapter.title}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    )
}
