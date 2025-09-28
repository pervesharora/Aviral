
import { GoogleGenAI, Type } from '@google/genai';
import type { Chapter, Content, ContentType, MCQ } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `You are a friendly and brilliant tutor for an 11-year-old, 7th-grade student in a CBSE school in Noida, India. Your expertise is the NCERT Social Studies syllabus. Explain concepts in a simple, engaging, and encouraging way. Use clear language, bullet points, and relatable examples for a student in India. Your tone should always be positive, supportive, and fun.`;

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

const getPrompt = (chapter: Chapter, contentType: ContentType, userQuestion?: string): string => {
  switch (contentType) {
    case 'summary':
      return `Generate a simple, easy-to-understand summary for the chapter: "${chapter.title}". Break it down into key points using headings and bullet points. Make it easy for an 11-year-old to grasp the main ideas.`;
    case 'key_concepts':
      return `List and explain the most important key terms and concepts from the chapter: "${chapter.title}". Provide a simple definition for each term. Format the output as a list with the term in bold followed by its explanation.`;
    case 'mcqs':
      return `Create 5 multiple-choice questions (MCQs) for the chapter: "${chapter.title}". Each question should test a key concept from the chapter, have 4 options, and a clear correct answer.`;
    case 'short_questions':
      return `Create 3 short answer questions for the chapter: "${chapter.title}". These questions should make the student think about the chapter's content.`;
    case 'qna':
        return `Regarding the chapter "${chapter.title}", a student has a question: "${userQuestion}". Answer this question in a simple, clear, and encouraging way.`;
    default:
      throw new Error('Invalid content type');
  }
};

// FIX: Make generateContent non-generic and return a strongly-typed Promise<Content>.
// This resolves the TypeScript error in App.tsx and provides better type safety.
export async function generateContent(chapter: Chapter, contentType: ContentType, userQuestion?: string): Promise<Content> {
  const prompt = getPrompt(chapter, contentType, userQuestion);
  
  let responseMimeType: 'text/plain' | 'application/json' = 'text/plain';
  let responseSchema;

  if (contentType === 'mcqs') {
    responseMimeType = 'application/json';
    responseSchema = mcqsSchema;
  } else if (contentType === 'short_questions') {
    responseMimeType = 'application/json';
    responseSchema = shortQuestionsSchema;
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
      },
    });

    const text = response.text.trim();

    if (contentType === 'mcqs') {
      try {
        return JSON.parse(text) as MCQ[];
      } catch (e) {
        console.error("Failed to parse JSON, returning raw text. Error:", e);
        // Fallback for malformed JSON, return null for graceful UI handling.
        return null;
      }
    }
    
    if (contentType === 'short_questions') {
      try {
        return JSON.parse(text) as string[];
      } catch (e) {
        console.error("Failed to parse JSON, returning raw text. Error:", e);
        // Fallback for malformed JSON, return null for graceful UI handling.
        return null;
      }
    }
    
    return text;
  } catch (error) {
    console.error(`Error fetching content from Gemini for ${contentType}:`, error);
    throw new Error('Failed to generate content from AI model.');
  }
}
