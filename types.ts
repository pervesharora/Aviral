export interface Chapter {
  id: string;
  title: string;
}

export interface Subject {
  name: SubjectName;
  chapters: Chapter[];
  icon: (props: React.SVGProps<SVGSVGElement>) => JSX.Element;
  color: string;
}

export type SubjectName = 'History' | 'Geography' | 'Civics';

export type ContentType = 'summary' | 'key_concepts' | 'mcqs' | 'short_questions' | 'qna' | 'timeline';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface MCQ {
  question: string;
  options: string[];
  answer: string;
}

export interface KeyConcept {
  term: string;
  explanation: string;
}

export interface TimelineEvent {
  date: string;
  event: string;
}

export interface FlowchartNode {
  topic: string;
  children?: FlowchartNode[];
}


export type Content = string | string[] | MCQ[] | KeyConcept[] | TimelineEvent[] | FlowchartNode | null;