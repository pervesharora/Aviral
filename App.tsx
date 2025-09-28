import React, { useState, useCallback, useMemo, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { ContentDisplay } from './components/ContentDisplay';
import { Welcome } from './components/Welcome';
import { Header } from './components/Header';
import type { Chapter, Content, ContentType, SubjectName, Difficulty } from './types';
import { generateContent } from './services/geminiService';

export default function App() {
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<SubjectName | null>(null);
  const [contentCache, setContentCache] = useState<Record<string, Content>>({});
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const requestCounter = useRef(0);

  const fetchAndCacheContent = useCallback(async (
    chapter: Chapter,
    contentType: ContentType,
    userQuestion?: string,
    forceRefetch = false,
    fetchDifficulty: Difficulty = difficulty
  ): Promise<Content | null> => {
    const difficultyBasedTypes: ContentType[] = ['mcqs', 'short_questions'];
    const cacheKey = difficultyBasedTypes.includes(contentType)
        ? `${chapter.id}-${contentType}-${fetchDifficulty}`
        : `${chapter.id}-${contentType}`;

    if (!forceRefetch && !(contentType === 'qna' && userQuestion) && contentCache[cacheKey]) {
      return contentCache[cacheKey];
    }
    
    const requestId = ++requestCounter.current;

    setLoadingStates(prev => ({ ...prev, [cacheKey]: true }));
    setError(null);

    try {
      const result = await generateContent(chapter, contentType, userQuestion, fetchDifficulty);
      if (requestCounter.current !== requestId) {
          return null; // Abort if a new request has started
      }
      
      if (contentType === 'qna' && userQuestion) {
          return result; // Do not cache specific Q&A answers
      }
      setContentCache(prev => ({ ...prev, [cacheKey]: result }));
      return result;

    } catch (err) {
      if (requestCounter.current === requestId) {
        console.error(`Error generating ${contentType}:`, err);
        setError(`Oops! Something went wrong while generating the ${contentType}. Please try again.`);
      }
      return null;
    } finally {
      // Only stop loading if this is the most recent request for this key
      if (requestCounter.current === requestId) {
        setLoadingStates(prev => ({ ...prev, [cacheKey]: false }));
      }
    }
  }, [contentCache, difficulty]);
  
  const handleChapterSelect = useCallback((chapter: Chapter, subject: SubjectName) => {
    setSelectedChapter(chapter);
    setSelectedSubject(subject);
    // Proactively fetch content for the default tabs to improve perceived speed.
    fetchAndCacheContent(chapter, 'summary', undefined, false, difficulty);
    fetchAndCacheContent(chapter, 'key_concepts', undefined, false, difficulty);
  }, [fetchAndCacheContent, difficulty]);

  const handleReturnHome = useCallback(() => {
    setSelectedChapter(null);
    setSelectedSubject(null);
  }, []);

  const currentContent = useMemo(() => {
    const defaultContent: Record<ContentType, Content> = {
      summary: null,
      key_concepts: null,
      mcqs: null,
      short_questions: null,
      qna: null,
      timeline: null,
    };

    if (!selectedChapter) {
      return defaultContent;
    }

    const chapterId = selectedChapter.id;
    return Object.keys(contentCache)
      .filter(key => key.startsWith(`${chapterId}-`))
      .reduce((acc, key) => {
        const parts = key.split('-');
        const contentType = parts[1] as ContentType;
        if (acc[contentType] === null || !key.includes('Easy') && !key.includes('Medium') && !key.includes('Hard')) {
             acc[contentType] = contentCache[key];
        }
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
              loadingStates={loadingStates}
              error={error}
              onFetchContent={fetchAndCacheContent}
              difficulty={difficulty}
              onDifficultyChange={setDifficulty}
              onReturnHome={handleReturnHome}
            />
          ) : (
            <Welcome />
          )}
        </main>
      </div>
    </div>
  );
}