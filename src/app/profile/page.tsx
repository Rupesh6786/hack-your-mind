'use client';

import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, BarChart2, CheckSquare, BrainCircuit } from 'lucide-react';
import { useUser } from '@/firebase/auth/use-user';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';

export default function ProfilePage() {
  const router = useRouter();
  const user = useUser();
  const auth = useAuth();

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    router.push('/');
  };

  if (user === null) {
     // router.push('/login'); // This causes a redirect loop
    return <div className="text-center p-10">Loading profile...</div>;
  }
  
  if (user === undefined) {
    router.push('/login');
    return <div className="text-center p-10">Redirecting to login...</div>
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
                <p className="text-2xl font-bold">12</p>
                <p className="text-sm text-muted-foreground">Quizzes Taken</p>
            </div>
            <div className="bg-card-foreground/5 dark:bg-card-foreground/10 p-4 rounded-lg text-center">
                <CheckSquare className="h-8 w-8 mx-auto text-green-500 mb-2" />
                <p className="text-2xl font-bold">108</p>
                <p className="text-sm text-muted-foreground">Correct Answers</p>
            </div>
            <div className="bg-card-foreground/5 dark:bg-card-foreground/10 p-4 rounded-lg text-center">
                <BarChart2 className="h-8 w-8 mx-auto text-accent mb-2" />
                <p className="text-2xl font-bold">85%</p>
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
