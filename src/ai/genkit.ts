import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [googleAI({apiKey: 'AIzaSyC2rvitDgFvs83jBp-K70-bS-Q0cH7ZcHc'})],
  model: 'googleai/gemini-2.5-flash',
});
