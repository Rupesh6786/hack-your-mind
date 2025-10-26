/**
 * @fileOverview Schemas and types for the quiz generation AI flow.
 */
import { z } from 'genkit';

export const GenerateQuizInputSchema = z.object({
  category: z.string().describe('The category of the quiz (e.g., "Programming", "General Knowledge")'),
  difficulty: z.string().describe('The difficulty of the quiz (e.g., "Easy", "Medium", "Hard", "Complex")'),
  language: z.string().optional().describe('The programming language for programming quizzes.'),
  limit: z.number().describe('The number of questions to generate.'),
});
export type GenerateQuizInput = z.infer<typeof GenerateQuizInputSchema>;

export const QuizQuestionSchema = z.object({
  id: z.string().describe("A unique ID for the question from Firestore."),
  question: z.string().describe('The question text.'),
  options: z.array(z.string()).describe('An array of 4 possible answers.'),
  correctAnswer: z.string().describe('The correct answer from the options array.'),
  category: z.string().describe('The category of the question.'),
  difficulty: z.string().describe('The difficulty of the question.'),
  language: z.string().optional().describe('The programming language (if applicable).'),
});
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;

// This is the schema for the AI model output before it's processed and stored.
export const AIQuizQuestionOutputSchema = QuizQuestionSchema.omit({ id: true });
export const QuizOutputSchema = z.array(AIQuizQuestionOutputSchema);
