'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useCollection, useFirestore } from '@/firebase/index';
import { useMemo } from 'react';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Crown, Medal, Star, Loader2, Trophy } from 'lucide-react';
import { UserProfile } from '@/lib/types';


const RankIcon = ({ rank }: { rank: number }) => {
  if (rank === 1) return <Crown className="h-6 w-6 text-amber-400" />;
  if (rank === 2) return <Medal className="h-6 w-6 text-slate-400" />;
  if (rank === 3) return <Star className="h-6 w-6 text-amber-800" />;
  return <span className="font-mono text-sm text-center w-6">{rank}</span>;
};

export default function LeaderboardPage() {
  const { firestore } = useFirestore();

  const usersQuery = useMemo(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'users'), 
      orderBy('totalScore', 'desc'), 
      limit(10)
    );
  }, [firestore]);

  const { data: leaderboardData, loading } = useCollection<UserProfile>(usersQuery);

  return (
    <div className="flex justify-center py-8">
      <Card className="w-full max-w-4xl shadow-lg">
        <CardHeader className="text-center space-y-2">
            <Trophy className="mx-auto h-12 w-12 text-primary" />
          <CardTitle className="text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
            Hall of Fame
          </CardTitle>
          <CardDescription>
            See who's topping the charts. Scores are updated in real-time.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
             <div className="flex flex-col justify-center items-center h-60 space-y-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-muted-foreground">Fetching the champions...</p>
             </div>
          ) : (
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px] text-center">Rank</TableHead>
                  <TableHead>Player</TableHead>
                  <TableHead className="text-right">Total Score</TableHead>
                  <TableHead className="text-right hidden sm:table-cell">Quizzes Taken</TableHead>
                  <TableHead className="text-right hidden md:table-cell">Avg. Accuracy</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leaderboardData && leaderboardData.map((player, index) => {
                   const rank = index + 1;
                   return (
                    <TableRow key={player.uid} className="hover:bg-primary/5 transition-colors duration-300">
                      <TableCell className="font-medium">
                        <div className="flex justify-center items-center h-full">
                           <RankIcon rank={rank} />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-4">
                          <Avatar>
                            <AvatarImage src={`https://avatar.vercel.sh/${player.email}.png`} alt={player.displayName} />
                            <AvatarFallback>{player.displayName?.charAt(0).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <span className="font-semibold">{player.displayName}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-lg font-bold text-primary">{player.totalScore || 0}</TableCell>
                      <TableCell className="text-right font-mono hidden sm:table-cell">{player.totalQuizzes || 0}</TableCell>
                      <TableCell className="text-right font-mono text-primary hidden md:table-cell">{player.averageAccuracy?.toFixed(0) || 0}%</TableCell>
                    </TableRow>
                  )}
                )}
              </TableBody>
            </Table>
          </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
