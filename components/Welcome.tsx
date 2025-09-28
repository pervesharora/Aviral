
import React from 'react';
import { SYLLABUS } from '../constants';

export function Welcome() {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 text-center flex flex-col items-center justify-center min-h-[70vh]">
      <div className="max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-bold font-display text-indigo-600 mb-4">
          Welcome to Your SST Study Buddy!
        </h1>
        <p className="text-slate-600 text-lg mb-8">
          Ready to become an expert in Social Studies? Just pick a chapter from the syllabus on the left to get started. I'm here to help you with summaries, quizzes, and answers to your questions!
        </p>
        <div className="flex justify-center gap-4 mb-8">
            {SYLLABUS.map(subject => {
                const Icon = subject.icon;
                return (
                    <div key={subject.name} className={`p-4 rounded-full bg-${subject.color}-100`}>
                        <Icon className={`w-10 h-10 text-${subject.color}-600`} />
                    </div>
                )
            })}
        </div>
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="font-semibold text-yellow-800">
            <span className="font-bold">Pro Tip:</span> After reading a summary, try the quiz to check your understanding!
          </p>
        </div>
      </div>
    </div>
  );
}
