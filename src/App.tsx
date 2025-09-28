
import React, { useState, useCallback, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { ContentDisplay } from './components/ContentDisplay';
import { Welcome } from './components/Welcome';
import { Header } from './components/Header';
import type { Chapter, Content, ContentType, SubjectName } from './types';
import { generateContent } from './services/geminiService';

export default function App() {
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<SubjectName | null>(null);
  const [contentCache, setContentCache] = useState<Record<string, Content>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChapterSelect = useCallback((chapter: Chapter, subject: SubjectName) => {
    setSelectedChapter(chapter);
    setSelectedSubject(subject);
  }, []);

  const fetchAndCacheContent = useCallback(async <T,>(chapter: Chapter, contentType: ContentType, userQuestion?: string): Promise<T | null> => {
    const cacheKey = `${chapter.id}-${contentType}`;
    if (contentCache[cacheKey]) {
      return contentCache[cacheKey] as T;
    }

    setIsLoading(true);
    setError(null);
    try {
      const result = await generateContent(chapter, contentType, userQuestion);
      setContentCache(prev => ({ ...prev, [cacheKey]: result }));
      return result as T;
    } catch (err) {
      console.error(`Error generating ${contentType}:`, err);
      setError(`Oops! Something went wrong while generating the ${contentType}. Please try again.`);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [contentCache]);
  
  const currentContent = useMemo(() => {
    // FIX: Ensure currentContent always has all keys required by ContentDisplay, defaulting to null.
    // This resolves the type error when passing content to ContentDisplay.
    const defaultContent: Record<ContentType, Content> = {
      summary: null,
      key_concepts: null,
      mcqs: null,
      short_questions: null,
      qna: null,
    };

    if (!selectedChapter) {
      return defaultContent;
    }

    const chapterId = selectedChapter.id;
    return Object.keys(contentCache)
      .filter(key => key.startsWith(`${chapterId}-`))
      .reduce((acc, key) => {
        const contentType = key.split('-')[1] as ContentType;
        acc[contentType] = contentCache[key];
        return acc;
      }, { ...defaultContent });
  }, [selectedChapter, contentCache]);

  return (
    <div className="min-h-screen font-sans bg-gradient-to-br from-blue-50 to-indigo-100 text-slate-800">
      <Header />
      <div className="flex flex-col md:flex-row max-w-7xl mx-auto p-4 md:p-6 gap-6">
        <Sidebar onChapterSelect={handleChapterSelect} selectedChapter={selectedChapter} />
        <main className="flex-1">
          {selectedChapter && selectedSubject ? (
            <ContentDisplay
              chapter={selectedChapter}
              subject={selectedSubject}
              content={currentContent}
              isLoading={isLoading}
              error={error}
              onFetchContent={fetchAndCacheContent}
            />
          ) : (
            <Welcome />
          )}
        </main>
      </div>
    </div>
  );
}
