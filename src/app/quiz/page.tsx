import { QuizClient } from '@/components/quiz-client';
import { Suspense } from 'react';

export default function QuizPage() {
  return (
    <Suspense fallback={<QuizLoading />}>
      <QuizClient />
    </Suspense>
  );
}

function QuizLoading() {
  return (
    <div className="flex justify-center items-center min-h-[calc(100vh-12rem)]">
      <div className="w-full max-w-4xl space-y-8">
         <div className="animate-pulse rounded-lg bg-card p-8 shadow-2xl text-center text-xl font-semibold">
           Loading your challenge...
         </div>
      </div>
    </div>
  )
}
