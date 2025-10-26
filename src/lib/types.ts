export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Complex';
export type Category = 'Programming' | 'General Knowledge';
export type Language = 'JavaScript' | 'Python' | 'HTML' | 'CSS' | 'C++' | 'SQL';

export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: string;
  category: Category;
  difficulty: Difficulty;
  language?: Language | Language[];
}
