'use server';
/**
 * @fileOverview A quiz generation AI flow.
 *
 * - generateQuiz - A function that handles the quiz generation process.
 * - GenerateQuizInput - The input type for the generateQuiz function.
 * - QuizQuestion - The schema for a single quiz question.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import type { Category, Difficulty, Language } from '@/lib/types';

export const GenerateQuizInputSchema = z.object({
  category: z.string().describe('The category of the quiz (e.g., "Programming", "General Knowledge")'),
  difficulty: z.string().describe('The difficulty of the quiz (e.g., "Easy", "Medium", "Hard", "Complex")'),
  language: z.string().optional().describe('The programming language for programming quizzes.'),
  limit: z.number().describe('The number of questions to generate.'),
});
export type GenerateQuizInput = z.infer<typeof GenerateQuizInputSchema>;

export const QuizQuestionSchema = z.object({
  id: z.number().describe("A unique ID for the question."),
  question: z.string().describe('The question text.'),
  options: z.array(z.string()).describe('An array of 4 possible answers.'),
  correctAnswer: z.string().describe('The correct answer from the options array.'),
  category: z.string().describe('The category of the question.'),
  difficulty: z.string().describe('The difficulty of the question.'),
  language: z.string().optional().describe('The programming language (if applicable).'),
});
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;

const QuizOutputSchema = z.array(QuizQuestionSchema);

export async function generateQuiz(input: GenerateQuizInput): Promise<QuizQuestion[]> {
  return generateQuizFlow(input);
}

const prompt = ai.definePrompt({
  name: 'quizGenerationPrompt',
  input: { schema: GenerateQuizInputSchema },
  output: { schema: QuizOutputSchema },
  prompt: `
    Generate a quiz with {{limit}} questions.
    
    Rules:
    - The category must be "{{category}}".
    - The difficulty must be "{{difficulty}}".
    {{#if language}}- The programming language must be "{{language}}".{{/if}}
    - Each question must have exactly 4 options.
    - One of the options must be the correct answer.
    - Ensure the 'id' for each question is unique.
    - Respond with a valid JSON array of questions matching the output schema.
  `,
});

const generateQuizFlow = ai.defineFlow(
  {
    name: 'generateQuizFlow',
    inputSchema: GenerateQuizInputSchema,
    outputSchema: QuizOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate quiz questions.');
    }
    // Ensure we return the correct number of questions, as the model might return more or less.
    return output.slice(0, input.limit);
  }
);
