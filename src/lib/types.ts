export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Complex';
export type Category = 'Programming' | 'General Knowledge';
export type Language = 'JavaScript' | 'Python' | 'HTML' | 'CSS' | 'C++' | 'SQL';

export interface UserProfile {
    uid: string;
    displayName: string;
    email: string;
    totalScore: number;
    totalQuizzes: number;
    averageAccuracy: number;
}
