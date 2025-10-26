'use server';
/**
 * @fileOverview A quiz generation AI flow.
 *
 * - generateQuiz - A function that handles the quiz generation process.
 */

import { ai } from '@/ai/genkit';
import { GenerateQuizInputSchema, QuizOutputSchema, type GenerateQuizInput, type QuizQuestion } from './quiz-flow-schemas';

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
