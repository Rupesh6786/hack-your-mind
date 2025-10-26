'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Award, BarChart, Check, Clock, RotateCcw } from 'lucide-react';
import { ScoreChart } from './score-chart';
import { useUser, useFirestore } from '@/firebase/index';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function ResultsClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const user = useUser();
  const { firestore } = useFirestore();

  const score = parseInt(searchParams.get('score') || '0');
  const total = parseInt(searchParams.get('total') || '0');
  const time = parseInt(searchParams.get('time') || '0');
  const category = searchParams.get('category') || 'Unknown';
  const difficulty = searchParams.get('difficulty') || 'Unknown';

  const accuracy = total > 0 ? (score / total) * 100 : 0;

  useEffect(() => {
    if (user && firestore && total > 0) {
      const saveResult = () => {
        const resultsCollection = collection(firestore, 'users', user.uid, 'quizResults');
        const resultData = {
          score,
          total,
          accuracy,
          time,
          category,
          difficulty,
          createdAt: serverTimestamp(),
        };

        addDoc(resultsCollection, resultData)
          .catch(() => {
            const permissionError = new FirestorePermissionError({
              path: resultsCollection.path,
              operation: 'create',
              requestResourceData: resultData,
            });
            errorEmitter.emit('permission-error', permissionError);
          });
      };
      saveResult();
    }
  }, [user, firestore, score, total, accuracy, time, category, difficulty]);


  const formatTime = (seconds: number) => {
    if (seconds === 0) return "N/A"
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  const getPerformanceMessage = () => {
    if (accuracy === 100) return "Flawless Victory! A perfect score!";
    if (accuracy >= 80) return "Excellent Job! You're a true mastermind!";
    if (accuracy >= 60) return "Great Effort! You're getting there!";
    if (accuracy >= 40) return "Good Try! Keep practicing!";
    return "Keep trying! Every master was once a beginner.";
  };

  return (
    <div className="flex justify-center items-center min-h-[calc(100vh-12rem)]">
      <Card className="w-full max-w-2xl text-center shadow-2xl animate-fade-in">
        <CardHeader>
          <Award className="mx-auto h-16 w-16 text-amber-400" style={{ filter: 'drop-shadow(0 0 10px #facc15)' }} />
          <CardTitle className="text-3xl font-bold mt-4">Quiz Completed!</CardTitle>
          <p className="text-muted-foreground pt-2">{getPerformanceMessage()}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="w-48 h-48 mx-auto">
             <ScoreChart score={accuracy} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="bg-card-foreground/5 dark:bg-card-foreground/10 p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">Correct Answers</p>
              <p className="text-2xl font-bold flex items-center justify-center gap-2"><Check className="text-green-500" /> {score}/{total}</p>
            </div>
             <div className="bg-card-foreground/5 dark:bg-card-foreground/10 p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">Accuracy</p>              <p className="text-2xl font-bold flex items-center justify-center gap-2"><BarChart className="text-primary" /> {accuracy.toFixed(0)}%</p>
            </div>
            <div className="bg-card-foreground/5 dark:bg-card-foreground/10 p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">Time Taken</p>
              <p className="text-2xl font-bold flex items-center justify-center gap-2"><Clock className="text-accent" /> {formatTime(time)}</p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" onClick={() => router.push('/')}>
            <RotateCcw className="mr-2" /> Play Again
          </Button>
          <Button size="lg" variant="outline" onClick={() => router.push('/leaderboard')}>
            <Award className="mr-2" /> View Leaderboard
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
