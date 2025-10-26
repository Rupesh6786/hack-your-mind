'use client';

import { useUser } from '@/firebase/index';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { QuizSetupForm } from '@/components/quiz-setup-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const user = useUser();
  const router = useRouter();

  useEffect(() => {
    // When auth state is determined, and there's no user, redirect to login.
    if (user === null) {
      router.push('/login');
    }
  }, [user, router]);

  // While checking for the user, show a loading state.
  if (user === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-12rem)]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // If the user is logged in, show the quiz setup form.
  if (user) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-12rem)]">
        <Card className="w-full max-w-2xl shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
              Choose Your Challenge
            </CardTitle>
          </CardHeader>
          <CardContent>
            <QuizSetupForm />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fallback for the brief moment user is null before redirect.
  return null;
}
