'use server';
/**
 * @fileOverview A quiz generation AI flow.
 *
 * - generateQuiz - A function that handles the quiz generation process.
 * It intelligently fetches questions from a Firestore database, and only
 * generates new ones via an AI model if needed.
 */

import { ai } from '@/ai/genkit';
import { GenerateQuizInputSchema, QuizOutputSchema, type GenerateQuizInput, type QuizQuestion } from './quiz-flow-schemas';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, where, getDocs, limit as firestoreLimit, writeBatch, doc } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
import { createHash } from 'crypto';

// Initialize a dedicated Firestore instance for this server-side flow.
const flowApp = initializeApp(firebaseConfig, 'quiz-flow-app');
const db = getFirestore(flowApp);
const questionsCollection = collection(db, 'questions');

// Helper to shuffle an array
const shuffleArray = <T>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
};

// Helper to create a consistent hash for a question
const createQuestionChecksum = (question: string): string => {
    return createHash('md5').update(question.trim().toLowerCase()).digest('hex');
}

export async function generateQuiz(input: GenerateQuizInput): Promise<QuizQuestion[]> {
    let existingQuestions: QuizQuestion[] = [];
    
    // 1. Query Firestore for existing questions matching the criteria
    const queryConstraints = [
        where('category', '==', input.category),
        where('difficulty', '==', input.difficulty),
    ];
    if (input.category === 'Programming' && input.language) {
        queryConstraints.push(where('language', '==', input.language));
    }

    const q = query(questionsCollection, ...queryConstraints, firestoreLimit(input.limit * 2)); // Fetch more to allow for randomization
    
    try {
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
            existingQuestions.push({ id: doc.id, ...doc.data() } as QuizQuestion);
        });
    } catch (e: any) {
        console.error(`Firestore query for existing questions failed: ${e.message}. This might be a security rule issue.`, e);
        // If the query fails (e.g., missing index or permission), we'll just rely on AI generation.
    }


    const questionsNeeded = input.limit - existingQuestions.length;

    let newQuestions: QuizQuestion[] = [];

    // 2. If not enough questions exist, generate new ones with the AI
    if (questionsNeeded > 0) {
        const aiInput = { ...input, limit: questionsNeeded };
        const generatedByAI = await generateNewQuestionsFlow(aiInput);

        const batch = writeBatch(db);
        const allQuestionChecksums = new Set(existingQuestions.map(q => createQuestionChecksum(q.question)));

        generatedByAI.forEach(qData => {
            const checksum = createQuestionChecksum(qData.question);
            if (!allQuestionChecksums.has(checksum)) {
                const docRef = doc(collection(db, 'questions')); // Auto-generate ID
                batch.set(docRef, { ...qData, checksum });
                newQuestions.push({ id: docRef.id, ...qData });
                allQuestionChecksums.add(checksum);
            }
        });

        if (newQuestions.length > 0) {
           try {
               await batch.commit();
           } catch(e: any) {
                // This will provide a more detailed error in the server logs.
                console.error(`PERMISSION_DENIED: Failed to write new questions to the 'questions' collection. Check your firestore.rules. Details: ${e.message}`);
                // We can continue without the new questions, but the quiz may be shorter than requested.
           }
        }
    }
    
    // 3. Combine and return the final list of questions
    const combinedQuestions = [...existingQuestions, ...newQuestions];
    
    if (combinedQuestions.length === 0) {
        throw new Error("Could not fetch or generate any quiz questions. This may be due to a strict security rule or an AI model issue.");
    }

    // 4. Shuffle the combined list and slice to the requested limit
    return shuffleArray(combinedQuestions).slice(0, input.limit);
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
    - Ensure the question is unique and not a trivial variation of common questions.
    - Respond with a valid JSON array of questions matching the output schema.
  `,
});

const generateNewQuestionsFlow = ai.defineFlow(
  {
    name: 'generateNewQuestionsFlow',
    inputSchema: GenerateQuizInputSchema,
    outputSchema: QuizOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate quiz questions.');
    }
    return output;
  }
);
