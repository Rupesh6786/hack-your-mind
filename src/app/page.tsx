import { QuizSetupForm } from '@/components/quiz-setup-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Home() {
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
