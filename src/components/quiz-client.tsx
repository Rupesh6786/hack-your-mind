'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { generateQuiz } from '@/ai/quiz-flow';
import type { QuizQuestion } from '@/ai/quiz-flow-schemas';
import type { Category, Difficulty } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { AlertCircle, CheckCircle, Clock, XCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase/index';

// Fisher-Yates shuffle algorithm
const shuffleArray = <T>(array: T[]): T[] => {
  if (!array) return [];
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export function QuizClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const user = useUser();

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const quizParams = useMemo(() => ({
    category: searchParams.get('category') as Category,
    difficulty: searchParams.get('difficulty') as Difficulty,
    type: searchParams.get('type'),
    limit: parseInt(searchParams.get('limit') || '5', 10),
    language: searchParams.get('language') || undefined,
  }), [searchParams]);
  
  useEffect(() => {
    if (user === undefined) {
      return;
    }
    if (user === null) {
      router.push('/login');
      return;
    }

    const fetchQuestions = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const generatedQuestions = await generateQuiz(quizParams);
        if (generatedQuestions && generatedQuestions.length > 0) {
            const questionsWithOptionsShuffled = generatedQuestions.map(q => ({
                ...q,
                options: shuffleArray(q.options)
            })) as QuizQuestion[]
            setQuizQuestions(shuffleArray(questionsWithOptionsShuffled));
        } else {
            setError("We couldn't generate any questions for the selected criteria.");
        }
      } catch (err) {
        console.error(err);
        setError("An error occurred while generating the quiz. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuestions();

    if (quizParams.type === 'time' && quizParams.limit && quizParams.limit !== Infinity) {
      setTimeLeft(quizParams.limit * 60);
    }
  }, [quizParams, router, user]);

  const endQuiz = useCallback(() => {
    const timeTaken = quizParams.type === 'time' && quizParams.limit && timeLeft !== null ? (quizParams.limit * 60) - timeLeft : 0;
    const params = new URLSearchParams({
        score: score.toString(),
        total: quizQuestions.length.toString(),
        time: timeTaken.toString(),
        category: quizParams.category,
        difficulty: quizParams.difficulty,
    });
    router.push(`/results?${params.toString()}`);
  }, [score, quizQuestions.length, router, timeLeft, quizParams]);

  useEffect(() => {
    if (quizParams.type !== 'time' || timeLeft === null || !quizParams.limit || quizParams.limit === Infinity) return;

    if (timeLeft <= 0) {
      endQuiz();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => (prevTime ? prevTime - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, quizParams.type, endQuiz, quizParams.limit]);

  const handleAnswer = (answer: string) => {
    if (isAnswered) return;
    setSelectedAnswer(answer);
    setIsAnswered(true);
    if (answer === currentQuestion.correctAnswer) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      endQuiz();
    }
  };

  if (isLoading || user === undefined) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[calc(100vh-12rem)] text-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
        <p className="text-lg font-semibold">Generating your challenge...</p>
        <p className="text-muted-foreground">This may take a few seconds.</p>
      </div>
    );
  }

  if (error || quizQuestions.length === 0) {
    return (
       <div className="flex flex-col justify-center items-center min-h-[calc(100vh-12rem)] text-center">
        <AlertCircle className="w-16 h-16 text-destructive mb-4"/>
        <h2 className="text-2xl font-bold mb-2">Oops! Something went wrong.</h2>
        <p className="text-muted-foreground mb-4">{error || "We couldn't find any questions for the selected criteria."}</p>
        <Button onClick={() => router.push('/')}>Go Back</Button>
      </div>
    );
  }

  const currentQuestion = quizQuestions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex justify-center items-start min-h-[calc(100vh-12rem)]">
      <Card className="w-full max-w-4xl shadow-2xl animate-fade-in">
        <CardHeader>
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm font-semibold text-primary">Question {currentQuestionIndex + 1} of {quizQuestions.length}</span>
            {timeLeft !== null && quizParams.limit && quizParams.limit !== Infinity && (
              <div className="flex items-center gap-2 font-semibold text-accent">
                <Clock className="h-5 w-5" />
                <span>{formatTime(timeLeft)}</span>
              </div>
            )}
          </div>
          <Progress value={progress} className="w-full" />
          <CardTitle className="text-2xl font-semibold text-center pt-6">{currentQuestion.question}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentQuestion.options.map((option, index) => {
            const isCorrect = option === currentQuestion.correctAnswer;
            const isSelected = option === selectedAnswer;

            return (
              <Button
                key={index}
                variant="outline"
                size="lg"
                className={cn(
                  'h-auto py-4 justify-start text-left whitespace-normal',
                  'transition-all duration-300 transform hover:scale-105',
                  isAnswered && isCorrect && 'bg-green-500/20 border-green-500 text-foreground',
                  isAnswered && isSelected && !isCorrect && 'bg-red-500/20 border-red-500 text-foreground',
                  !isAnswered && 'hover:bg-primary/10 hover:border-primary'
                )}
                onClick={() => handleAnswer(option)}
                disabled={isAnswered}
              >
                {isAnswered && isCorrect && <CheckCircle className="mr-3 h-5 w-5 text-green-500 flex-shrink-0" />}
                {isAnswered && isSelected && !isCorrect && <XCircle className="mr-3 h-5 w-5 text-red-500 flex-shrink-0" />}
                <span className="font-mono text-primary mr-3">{String.fromCharCode(65 + index)}.</span>
                {option}
              </Button>
            );
          })}
        </CardContent>
        <CardFooter className="flex justify-end">
          {isAnswered && (
            <Button onClick={handleNext} className="animate-fade-in" size="lg">
              {currentQuestionIndex < quizQuestions.length - 1 ? 'Next Question' : 'Finish Quiz'}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
