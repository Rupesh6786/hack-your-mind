'use client';

import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, BarChart2, CheckSquare, BrainCircuit, Loader2 } from 'lucide-react';
import { useUser, useAuth, useCollection, useFirestore } from '@/firebase/index';
import { signOut } from 'firebase/auth';
import { useEffect, useMemo, useRef } from 'react';
import { collection, doc, writeBatch } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { UserProfile } from '@/lib/types';

interface QuizResult {
    id: string;
    score: number;
    total: number;
    accuracy: number;
}

export default function ProfilePage() {
  const router = useRouter();
  const user = useUser();
  const { firestore } = useFirestore(); 
  const userProfileRef = useMemo(() => user && firestore ? doc(firestore, 'users', user.uid) : null, [user, firestore]);
  
  const quizResultsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'quizResults');
  }, [user, firestore]);

  const { data: quizResults, loading } = useCollection<QuizResult>(quizResultsQuery);

  const stats = useMemo(() => {
    if (!quizResults || quizResults.length === 0) {
      return {
        totalQuizzes: 0,
        totalScore: 0,
        averageAccuracy: 0,
      };
    }

    const totalQuizzes = quizResults.length;
    const totalScore = quizResults.reduce((sum, result) => sum + result.score, 0);
    const totalQuestions = quizResults.reduce((sum, result) => sum + result.total, 0);
    const averageAccuracy = totalQuestions > 0 ? (totalScore / totalQuestions) * 100 : 0;

    return { totalQuizzes, totalScore, averageAccuracy };
  }, [quizResults]);

  const prevStatsRef = useRef(stats);

  useEffect(() => {
    if (user === null) {
      router.push('/login');
    }
  }, [user, router]);
  
  useEffect(() => {
      // This effect runs when the calculated stats change.
      // NOTE: This will fail if firestore.rules do not allow `update` on the user document.
      if (userProfileRef && firestore && quizResults && JSON.stringify(stats) !== JSON.stringify(prevStatsRef.current)) {
          const batch = writeBatch(firestore);
          const updatedStats: Partial<UserProfile> = {
              totalScore: stats.totalScore,
              totalQuizzes: stats.totalQuizzes,
              averageAccuracy: stats.averageAccuracy,
          };

          batch.update(userProfileRef, updatedStats);
          
          batch.commit().catch(() => {
            const permissionError = new FirestorePermissionError({
              path: userProfileRef.path,
              operation: 'update',
              requestResourceData: updatedStats,
            });
            errorEmitter.emit('permission-error', permissionError);
          });

          prevStatsRef.current = stats;
      }
  }, [userProfileRef, firestore, quizResults, stats]);

  const { auth } = useAuth();

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    router.push('/');
  };

  if (user === undefined || loading) {
    return <div className="flex justify-center items-center min-h-[calc(100vh-12rem)]"><Loader2 className="h-10 w-10 animate-spin text-primary"/></div>;
  }

  if (user === null) {
    return null; // Redirecting...
  }

  return (
    <div className="flex justify-center items-center min-h-[calc(100vh-12rem)]">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="items-center text-center">
          <Avatar className="h-24 w-24 mb-4 border-4 border-primary">
            <AvatarImage src={user.photoURL ?? `https://avatar.vercel.sh/${user.email}.png`} alt={user.displayName ?? ""} />
            <AvatarFallback className="text-3xl">{user.displayName?.charAt(0).toUpperCase() ?? user.email?.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <CardTitle className="text-3xl font-bold">{user.displayName}</CardTitle>
          <CardDescription>{user.email}</CardDescription>
        </CardHeader>
        <CardContent>
          <h3 className="text-xl font-semibold mb-4 text-center">Your Stats</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-card-foreground/5 dark:bg-card-foreground/10 p-4 rounded-lg text-center">
                <BrainCircuit className="h-8 w-8 mx-auto text-primary mb-2" />
                <p className="text-2xl font-bold">{stats.totalQuizzes}</p>
                <p className="text-sm text-muted-foreground">Quizzes Taken</p>
            </div>
            <div className="bg-card-foreground/5 dark:bg-card-foreground/10 p-4 rounded-lg text-center">
                <CheckSquare className="h-8 w-8 mx-auto text-green-500 mb-2" />
                <p className="text-2xl font-bold">{stats.totalScore}</p>
                <p className="text-sm text-muted-foreground">Total Score</p>
            </div>
            <div className="bg-card-foreground/5 dark:bg-card-foreground/10 p-4 rounded-lg text-center">
                <BarChart2 className="h-8 w-8 mx-auto text-accent mb-2" />
                <p className="text-2xl font-bold">{stats.averageAccuracy.toFixed(0)}%</p>
                <p className="text-sm text-muted-foreground">Average Accuracy</p>
            </div>
          </div>
          <div className="mt-8 flex justify-center">
            <Button variant="destructive" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
