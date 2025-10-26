export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Complex';
export type Category = 'Programming' | 'General Knowledge';

export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: string;
  category: Category;
  difficulty: Difficulty;
}
