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
    // When auth state is definitively determined to be logged out, redirect.
    if (user === null) {
      router.push('/login');
    }
  }, [user, router]);

  // Render the page content only if the user state is determined.
  // user will be `undefined` on initial load, `null` if logged out, or a user object if logged in.
  const authStateDetermined = user !== undefined;

  return (
      <div className="flex justify-center items-center min-h-[calc(100vh-12rem)]">
        {!authStateDetermined && (
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
        )}
        
        {user && (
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
        )}
      </div>
  );
}
