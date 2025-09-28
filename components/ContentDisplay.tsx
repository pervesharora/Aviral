import React, { useState, useEffect } from 'react';
import type { Chapter, Content, ContentType, SubjectName, MCQ, Difficulty, KeyConcept, TimelineEvent, FlowchartNode } from '../types';
import { SummaryIcon, ConceptsIcon, QuizIcon, QuestionIcon, AskIcon, TimelineIcon } from './Icons';
import { AnswerSkeleton, FlowchartSkeleton, QuizSkeleton, ShortQuestionsSkeleton, TableSkeleton } from './Skeletons';


interface ContentDisplayProps {
  chapter: Chapter;
  subject: SubjectName;
  content: Record<ContentType, Content>;
  loadingStates: Record<string, boolean>;
  error: string | null;
  onFetchContent: (chapter: Chapter, contentType: ContentType, userQuestion?: string, forceRefetch?: boolean, difficulty?: Difficulty) => Promise<Content | null>;
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onReturnHome: () => void;
}

type Tab = 'summary' | 'key_concepts' | 'timeline' | 'mcqs' | 'short_questions' | 'qna';

const TABS: { id: Tab; label: string; icon: React.FC<React.SVGProps<SVGSVGElement>> }[] = [
  { id: 'summary', label: 'Summary', icon: SummaryIcon },
  { id: 'key_concepts', label: 'Key Concepts', icon: ConceptsIcon },
  { id: 'timeline', label: 'Timeline', icon: TimelineIcon },
  { id: 'mcqs', label: 'Quiz', icon: QuizIcon },
  { id: 'short_questions', label: 'Questions', icon: QuestionIcon },
  { id: 'qna', label: 'Ask a Doubt', icon: AskIcon },
];

const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];

interface DifficultySelectorProps {
  currentDifficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
}

const DifficultySelector: React.FC<DifficultySelectorProps> = ({ currentDifficulty, onDifficultyChange }) => {
  return (
    <div className="flex items-center gap-2 my-4 bg-slate-50 p-2 rounded-lg border border-slate-200 w-full sm:w-auto sm:inline-flex">
      <span className="font-semibold text-sm text-slate-600 px-2">Difficulty:</span>
      <div className="flex gap-1 rounded-lg bg-slate-200 p-1">
        {DIFFICULTIES.map((level) => (
          <button
            key={level}
            onClick={() => onDifficultyChange(level)}
            className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${
              currentDifficulty === level
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-700 hover:bg-white'
            }`}
          >
            {level}
          </button>
        ))}
      </div>
    </div>
  );
};


export function ContentDisplay({ chapter, subject, content, loadingStates, error, onFetchContent, difficulty, onDifficultyChange, onReturnHome }: ContentDisplayProps) {
  const [activeTab, setActiveTab] = useState<Tab>('summary');

  useEffect(() => {
    if (activeTab === 'timeline' && subject !== 'History') {
        setActiveTab('summary');
    } else {
        onFetchContent(chapter, activeTab, undefined, false, difficulty);
    }
  }, [chapter, activeTab, difficulty, onFetchContent, subject]);

  useEffect(() => {
    setActiveTab('summary');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter]);

  const handleRetryQuiz = () => {
    onFetchContent(chapter, 'mcqs', undefined, true, difficulty);
  };

  const showDifficultySelector = activeTab === 'mcqs' || activeTab === 'short_questions';

  const visibleTabs = TABS.filter(tab => {
    if (tab.id === 'timeline') {
      return subject === 'History';
    }
    return true;
  });

  const cacheKey = (activeTab === 'mcqs' || activeTab === 'short_questions')
        ? `${chapter.id}-${activeTab}-${difficulty}`
        : `${chapter.id}-${activeTab}`;
  const isCurrentTabLoading = loadingStates[cacheKey] ?? false;


  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 min-h-[70vh]">
      <h1 className="text-3xl font-bold font-display text-slate-800">{chapter.title}</h1>
      <p className="text-md text-slate-500 mb-6">{subject}</p>

      <div className="border-b border-slate-200 mb-2">
        <nav className="-mb-px flex space-x-2 sm:space-x-4 overflow-x-auto">
          {visibleTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap flex items-center gap-2 py-3 px-2 sm:px-4 border-b-2 font-semibold text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <tab.icon className="w-5 h-5"/>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
      
      {showDifficultySelector && (
        <DifficultySelector
          currentDifficulty={difficulty}
          onDifficultyChange={onDifficultyChange}
        />
      )}
      
      <div className="pt-4">
        {error && <div className="text-red-500 bg-red-100 p-4 rounded-lg mb-4">{error}</div>}
        
        <TabContent
            activeTab={activeTab}
            content={content}
            chapter={chapter}
            onFetchContent={onFetchContent}
            isLoading={isCurrentTabLoading}
            onRetryQuiz={handleRetryQuiz}
            onReturnHome={onReturnHome}
        />
      </div>
    </div>
  );
}

interface TabContentProps {
  activeTab: Tab;
  content: Record<ContentType, Content>;
  chapter: Chapter;
  onFetchContent: ContentDisplayProps['onFetchContent'];
  isLoading: boolean;
  onRetryQuiz: () => void;
  onReturnHome: () => void;
}

const TabContent: React.FC<TabContentProps> = ({ activeTab, content, chapter, onFetchContent, isLoading, onRetryQuiz, onReturnHome }) => {
    switch (activeTab) {
        case 'summary':
            return <FlowchartView data={content.summary as FlowchartNode} isLoading={isLoading} />;
        case 'key_concepts':
            return <KeyConceptsTableView concepts={content.key_concepts as KeyConcept[]} isLoading={isLoading} />;
        case 'timeline':
            return <TimelineView events={content.timeline as TimelineEvent[]} isLoading={isLoading} />;
        case 'mcqs':
            return <MCQView mcqs={content.mcqs as MCQ[]} onRetry={onRetryQuiz} onReturnHome={onReturnHome} isLoading={isLoading} />;
        case 'short_questions':
            return <ShortQuestionsView questions={content.short_questions as string[]} isLoading={isLoading} />;
        case 'qna':
            return <QnAView chapter={chapter} onFetchContent={onFetchContent} initialAnswer={content.qna} />;
        default:
            return null;
    }
}

const ContentView: React.FC<{ content: string | null }> = ({ content }) => {
  if (content === null) return null;
  return <div className="prose prose-indigo max-w-none" dangerouslySetInnerHTML={{ __html: content.replace(/\n/g, '<br />') }} />;
};

const FlowchartNodeView: React.FC<{ node: FlowchartNode }> = ({ node }) => {
  const hasChildren = node.children && node.children.length > 0;

  return (
    <li className="relative pl-8 before:absolute before:left-2 before:top-0 before:h-full before:w-0.5 before:bg-indigo-200 last:before:h-4">
      {/* Horizontal line */}
      <span className="absolute left-2 top-4 -mt-px h-0.5 w-6 bg-indigo-200" aria-hidden="true"></span>
      
      {/* Node circle and text */}
      <div className="flex items-center gap-3">
        <div className={`z-10 flex-shrink-0 w-4 h-4 rounded-full ${hasChildren ? 'bg-indigo-500' : 'bg-white border-2 border-indigo-500'}`}></div>
        <p className="font-semibold text-slate-800">{node.topic}</p>
      </div>

      {/* Children */}
      {hasChildren && (
        <ul className="pt-2">
          {node.children.map((child, index) => (
            <FlowchartNodeView key={index} node={child} />
          ))}
        </ul>
      )}
    </li>
  );
};

const FlowchartView: React.FC<{ data: FlowchartNode | null, isLoading: boolean }> = ({ data, isLoading }) => {
    if (isLoading) return <FlowchartSkeleton />;
    if (!data || !data.topic) return <p className="text-slate-500">No summary could be generated for this chapter.</p>;

    return (
        <div>
            <h3 className="text-2xl font-bold font-display text-indigo-700 mb-4">{data.topic}</h3>
            {data.children && data.children.length > 0 && (
                <ul className="space-y-2">
                    {data.children.map((child, index) => (
                        <FlowchartNodeView key={index} node={child} />
                    ))}
                </ul>
            )}
        </div>
    );
};

const KeyConceptsTableView: React.FC<{ concepts: KeyConcept[] | null, isLoading: boolean }> = ({ concepts, isLoading }) => {
    if (isLoading) return <TableSkeleton />;
    if (!concepts || concepts.length === 0) return <p className="text-slate-500">No key concepts found for this chapter.</p>;
    
    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 border border-slate-200 rounded-lg">
                <thead className="bg-slate-50">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-1/3">
                            Term
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                            Explanation
                        </th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                    {concepts.map((concept, index) => (
                        <tr key={index} className="hover:bg-slate-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900">{concept.term}</td>
                            <td className="px-6 py-4 whitespace-pre-wrap text-sm text-slate-600">{concept.explanation}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const TimelineView: React.FC<{ events: TimelineEvent[] | null, isLoading: boolean }> = ({ events, isLoading }) => {
    if (isLoading) return <TableSkeleton />;
    if (!events || events.length === 0) return <p className="text-slate-500">No key events found for this chapter.</p>;
    
    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 border border-slate-200 rounded-lg">
                <thead className="bg-slate-50">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-1/3">
                            Date / Period
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                            Event
                        </th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                    {events.map((event, index) => (
                        <tr key={index} className="hover:bg-slate-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900">{event.date}</td>
                            <td className="px-6 py-4 whitespace-pre-wrap text-sm text-slate-600">{event.event}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

interface MCQViewProps {
  mcqs: MCQ[] | null;
  onRetry: () => void;
  onReturnHome: () => void;
  isLoading: boolean;
}

const MCQView: React.FC<MCQViewProps> = ({ mcqs, onRetry, onReturnHome, isLoading }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    setSelectedAnswers({});
    setShowResults(false);
  }, [mcqs]);

  if (isLoading) return <QuizSkeleton />;
  if (!mcqs) return <p className="text-slate-500">No quiz could be generated. Please try again.</p>;

  const handleSelectAnswer = (qIndex: number, option: string) => {
    setSelectedAnswers(prev => ({ ...prev, [qIndex]: option }));
  };
  
  const calculateScore = () => {
    return mcqs.reduce((score, mcq, index) => {
      return selectedAnswers[index] === mcq.answer ? score + 1 : score;
    }, 0);
  }

  const score = calculateScore();
  const isPerfectScore = showResults && mcqs && score === mcqs.length;

  return (
    <div className="space-y-6">
      {mcqs.map((mcq, qIndex) => (
        <div key={qIndex} className="p-4 border border-slate-200 rounded-lg">
          <p className="font-semibold mb-3">{qIndex + 1}. {mcq.question}</p>
          <div className="space-y-2">
            {mcq.options.map((option, oIndex) => {
              const isSelected = selectedAnswers[qIndex] === option;
              let bgColor = 'bg-slate-100 hover:bg-slate-200';
              if (showResults) {
                if (option === mcq.answer) {
                  bgColor = 'bg-green-200 text-green-900';
                } else if (isSelected && option !== mcq.answer) {
                  bgColor = 'bg-red-200 text-red-900';
                }
              } else if (isSelected) {
                bgColor = 'bg-indigo-200';
              }
              
              return (
                <button
                  key={oIndex}
                  onClick={() => !showResults && handleSelectAnswer(qIndex, option)}
                  className={`w-full text-left p-2 rounded-md transition-colors text-sm ${bgColor}`}
                  disabled={showResults}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="mt-6">
        {showResults ? (
          isPerfectScore ? (
            <div className="text-center p-4 bg-green-100 border border-green-200 rounded-lg">
              <p className="text-2xl font-bold font-display text-green-800">Excellent!</p>
              <p className="text-lg font-semibold text-slate-700 mt-1">Your Score: {score} / {mcqs.length}</p>
              <p className="mt-4 text-slate-600">Do you want to try more?</p>
              <div className="flex justify-center gap-4 mt-4">
                <button onClick={onRetry} className="px-5 py-2 bg-indigo-500 text-white font-semibold rounded-lg hover:bg-indigo-600 transition-colors">
                  Yes, New Quiz!
                </button>
                <button onClick={onReturnHome} className="px-5 py-2 bg-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-300 transition-colors">
                  No, Go Home
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center p-4 bg-yellow-100 rounded-lg">
              <p className="text-xl font-bold font-display">Your Score: {score} / {mcqs.length}</p>
              <button onClick={onRetry} className="mt-4 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600">Try Again</button>
            </div>
          )
        ) : (
          <button onClick={() => setShowResults(true)} className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors w-full sm:w-auto">
            Check Answers
          </button>
        )}
      </div>
    </div>
  );
};

const ShortQuestionsView: React.FC<{ questions: string[] | null, isLoading: boolean }> = ({ questions, isLoading }) => {
    if (isLoading) return <ShortQuestionsSkeleton />;
    if (!questions || questions.length === 0) return <p className="text-slate-500">No questions could be generated.</p>;
    
    return (
        <ul className="space-y-4 list-disc list-inside">
            {questions.map((q, i) => (
                <li key={i} className="text-slate-700">{q}</li>
            ))}
        </ul>
    );
};

interface QnAViewProps {
    chapter: Chapter;
    onFetchContent: ContentDisplayProps['onFetchContent'];
    initialAnswer: Content;
}

const QnAView: React.FC<QnAViewProps> = ({ chapter, onFetchContent, initialAnswer }) => {
    const [question, setQuestion] = useState('');
    const [currentAnswer, setCurrentAnswer] = useState<string | null>(null);
    const [isAnswerLoading, setIsAnswerLoading] = useState(false);

    useEffect(() => {
        if (typeof initialAnswer === 'string') {
            setCurrentAnswer(initialAnswer);
        }
    }, [initialAnswer]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!question.trim() || isAnswerLoading) return;
        
        setIsAnswerLoading(true);
        const newAnswer = await onFetchContent(chapter, 'qna', question);
        
        if (typeof newAnswer === 'string') {
            setCurrentAnswer(newAnswer);
        } else {
            setCurrentAnswer("Sorry, I couldn't find an answer for that. Please try rephrasing your question.");
        }
        setIsAnswerLoading(false);
        setQuestion('');
    };

    return (
        <div>
            <p className="text-slate-600 mb-4">Have a doubt about "{chapter.title}"? Ask away!</p>
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 mb-4">
                <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="e.g., What was the tripartite struggle?"
                    className="flex-grow p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
                <button
                    type="submit"
                    disabled={isAnswerLoading || !question.trim()}
                    className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed"
                >
                    {isAnswerLoading ? 'Thinking...' : 'Ask'}
                </button>
            </form>
            
            {isAnswerLoading && <AnswerSkeleton />}
            
            {!isAnswerLoading && currentAnswer && (
                <div className="mt-6 p-4 bg-blue-50 border-l-4 border-blue-400 rounded-r-lg">
                    <ContentView content={currentAnswer} />
                </div>
            )}
        </div>
    );
};