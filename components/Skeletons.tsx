import React from 'react';

const Shimmer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="relative overflow-hidden">
    {children}
    <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-gray-200/50 to-transparent"></div>
    {/* FIX: Removed non-standard 'jsx' and 'global' props from the style tag to resolve TypeScript error. Using a standard <style> tag makes the keyframes globally available as intended. */}
    <style>{`
      @keyframes shimmer {
        100% {
          transform: translateX(100%);
        }
      }
    `}</style>
  </div>
);

const SkeletonBlock: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`bg-gray-200 rounded ${className}`} />
);

export const FlowchartSkeleton = () => (
    <Shimmer>
        <div className="space-y-4">
            <SkeletonBlock className="h-8 w-3/4 mb-6" />
            <div className="pl-8 space-y-4">
                {[...Array(2)].map((_, i) => (
                    <div key={i}>
                        <div className="flex items-center gap-3">
                            <SkeletonBlock className="w-4 h-4 rounded-full" />
                            <SkeletonBlock className="h-5 w-1/2" />
                        </div>
                        <div className="pl-8 pt-2 space-y-3">
                            <div className="flex items-center gap-3">
                                <SkeletonBlock className="w-4 h-4 rounded-full" />
                                <SkeletonBlock className="h-4 w-2/3" />
                            </div>
                            <div className="flex items-center gap-3">
                                <SkeletonBlock className="w-4 h-4 rounded-full" />
                                <SkeletonBlock className="h-4 w-3/5" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </Shimmer>
);


export const TableSkeleton = () => (
  <Shimmer>
    <div className="overflow-x-auto">
      <div className="min-w-full border border-slate-200/50 rounded-lg">
        <div className="bg-slate-50/50 px-6 py-3">
          <div className="flex justify-between">
            <SkeletonBlock className="h-4 w-1/4" />
            <SkeletonBlock className="h-4 w-1/2" />
          </div>
        </div>
        <div className="divide-y divide-slate-200/50">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex justify-between items-center px-6 py-4">
              <SkeletonBlock className="h-5 w-1/3" />
              <SkeletonBlock className="h-5 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </Shimmer>
);

export const QuizSkeleton = () => (
    <Shimmer>
        <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
            <div key={i} className="p-4 border border-slate-200/50 rounded-lg">
                <SkeletonBlock className="h-5 w-4/5 mb-4" />
                <div className="space-y-2">
                    <SkeletonBlock className="h-8 w-full" />
                    <SkeletonBlock className="h-8 w-full" />
                    <SkeletonBlock className="h-8 w-full" />
                    <SkeletonBlock className="h-8 w-full" />
                </div>
            </div>
        ))}
        </div>
    </Shimmer>
);

export const ShortQuestionsSkeleton = () => (
    <Shimmer>
        <div className="space-y-4">
            <SkeletonBlock className="h-5 w-full" />
            <SkeletonBlock className="h-5 w-5/6" />
            <SkeletonBlock className="h-5 w-full" />
        </div>
    </Shimmer>
);

export const AnswerSkeleton = () => (
  <Shimmer>
    <div className="mt-6 p-4 bg-blue-50/50 border-l-4 border-blue-400/30 rounded-r-lg">
      <div className="space-y-2">
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-5/6" />
      </div>
    </div>
  </Shimmer>
);