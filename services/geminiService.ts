import { GoogleGenAI, Type } from '@google/genai';
// FIX: Import Content type for strong typing
import type { Chapter, ContentType, MCQ, Content, Difficulty, KeyConcept, TimelineEvent, FlowchartNode } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `You are a friendly and brilliant tutor for an 11-year-old, 7th-grade student in a CBSE school in Noida, India. Your expertise is the NCERT Social Studies syllabus. Explain concepts in a simple, engaging, and encouraging way. Use clear language, bullet points, and relatable examples for a student in India. Your tone should always be positive, supportive, and fun.`;

const flowchartLeafSchema = {
    type: Type.OBJECT,
    properties: {
        topic: { type: Type.STRING, description: "A key detail or bullet point." },
    },
    required: ['topic'],
};

const flowchartSubNodeSchema = {
    type: Type.OBJECT,
    properties: {
        topic: { type: Type.STRING, description: "A sub-topic of the chapter." },
        children: {
            type: Type.ARRAY,
            description: "An optional array of key details or bullet points under this sub-topic.",
            items: flowchartLeafSchema,
        }
    },
    required: ['topic'],
};

const summarySchema = {
    type: Type.OBJECT,
    properties: {
        topic: { type: Type.STRING, description: "The main topic or title of the chapter summary." },
        children: {
            type: Type.ARRAY,
            description: "An array of main sub-topics.",
            items: flowchartSubNodeSchema,
        }
    },
    required: ['topic', 'children'],
    description: "The root node of a hierarchical summary of the chapter.",
};


const mcqsSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        question: {
          type: Type.STRING,
          description: "The multiple-choice question.",
        },
        options: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "An array of 4 possible answers.",
        },
        answer: {
          type: Type.STRING,
          description: "The correct answer from the options.",
        },
      },
      required: ['question', 'options', 'answer'],
    },
};

const shortQuestionsSchema = {
    type: Type.ARRAY,
    items: { type: Type.STRING },
    description: "An array of 3 short answer questions.",
};

const keyConceptsSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            term: { type: Type.STRING, description: "The key term or concept." },
            explanation: { type: Type.STRING, description: "A simple explanation of the term." },
        },
        required: ['term', 'explanation'],
    },
    description: "An array of key concepts with their explanations.",
};

const timelineSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            date: { type: Type.STRING, description: "The date or time period of the event." },
            event: { type: Type.STRING, description: "A brief description of the event." },
        },
        required: ['date', 'event'],
    },
    description: "An array of historical events forming a timeline.",
};

const getPrompt = (chapter: Chapter, contentType: ContentType, userQuestion?: string, difficulty: Difficulty = 'Medium'): string => {
  switch (contentType) {
    case 'summary':
      return `Generate a hierarchical summary for the chapter "${chapter.title}" as a tree map or flowchart. Start with a main topic, then key sub-topics, and under each sub-topic, provide 2-3 key details or bullet points. Structure this as a nested JSON object representing a tree, matching the requested schema.`;
    case 'key_concepts':
      return `List and explain the most important key terms and concepts from the chapter: "${chapter.title}". Provide a simple definition for each term in a tabular format.`;
    case 'mcqs':
      return `Create 5 multiple-choice questions (MCQs) of ${difficulty} difficulty for the chapter: "${chapter.title}". Each question should test a key concept from the chapter, have 4 options, and a clear correct answer.`;
    case 'short_questions':
      return `Create 3 short answer questions of ${difficulty} difficulty for the chapter: "${chapter.title}". These questions should make the student think about the chapter's content.`;
    case 'qna':
        return `Regarding the chapter "${chapter.title}", a student has a question: "${userQuestion}". Answer this question in a simple, clear, and encouraging way.`;
    case 'timeline':
        return `Generate a simple timeline with the most important dates and events for the history chapter: "${chapter.title}".`;
    default:
      throw new Error('Invalid content type');
  }
};

// FIX: Make generateContent non-generic and return a strongly-typed Promise<Content>.
export async function generateContent(chapter: Chapter, contentType: ContentType, userQuestion?: string, difficulty: Difficulty = 'Medium'): Promise<Content> {
  const prompt = getPrompt(chapter, contentType, userQuestion, difficulty);
  
  let responseMimeType: 'text/plain' | 'application/json' = 'text/plain';
  let responseSchema;

  if (contentType === 'summary') {
    responseMimeType = 'application/json';
    responseSchema = summarySchema;
  } else if (contentType === 'mcqs') {
    responseMimeType = 'application/json';
    responseSchema = mcqsSchema;
  } else if (contentType === 'short_questions') {
    responseMimeType = 'application/json';
    responseSchema = shortQuestionsSchema;
  } else if (contentType === 'key_concepts') {
    responseMimeType = 'application/json';
    responseSchema = keyConceptsSchema;
  } else if (contentType === 'timeline') {
    responseMimeType = 'application/json';
    responseSchema = timelineSchema;
  }
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType,
        ...(responseSchema && { responseSchema }),
        temperature: 0.5,
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    const text = response.text.trim();

    if (contentType === 'summary' || contentType === 'mcqs' || contentType === 'short_questions' || contentType === 'key_concepts' || contentType === 'timeline') {
      try {
        // FIX: Return strongly typed content based on contentType
        if (contentType === 'summary') {
            return JSON.parse(text) as FlowchartNode;
        }
        if (contentType === 'mcqs') {
            return JSON.parse(text) as MCQ[];
        }
        if (contentType === 'short_questions') {
            return JSON.parse(text) as string[];
        }
        if (contentType === 'key_concepts') {
            return JSON.parse(text) as KeyConcept[];
        }
        if (contentType === 'timeline') {
            return JSON.parse(text) as TimelineEvent[];
        }
      } catch (e) {
        console.error("Failed to parse JSON, returning null. Error:", e);
        // FIX: Fallback for malformed JSON, return null for graceful UI handling.
        return null;
      }
    }
    
    return text;
  } catch (error) {
    console.error(`Error fetching content from Gemini for ${contentType}:`, error);
    throw new Error('Failed to generate content from AI model.');
  }
}