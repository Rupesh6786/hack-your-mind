'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useCollection } from '@/firebase/index';
import { useMemo } from 'react';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useFirestore } from '@/firebase/index';
import { Crown, Star, Medal, Loader2 } from 'lucide-react';

interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  totalScore: number;
  averageAccuracy: number;
  photoURL?: string;
}

const RankIcon = ({ rank }: { rank: number }) => {
  if (rank === 1) return <Crown className="h-5 w-5 text-amber-400" />;
  if (rank === 2) return <Medal className="h-5 w-5 text-slate-400" />;
  if (rank === 3) return <Star className="h-5 w-5 text-amber-800" />;
  return <span className="font-mono text-sm">{rank}</span>;
};

export default function LeaderboardPage() {
  const { firestore } = useFirestore();

  const usersQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'users'), orderBy('totalScore', 'desc'), limit(10));
  }, [firestore]);

  const { data: leaderboardData, loading } = useCollection<UserProfile>(usersQuery);

  return (
    <div className="flex justify-center">
      <Card className="w-full max-w-4xl shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
            Hall of Fame
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
             <div className="flex justify-center items-center h-40">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
             </div>
          ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px] text-center">Rank</TableHead>
                <TableHead>Player</TableHead>
                <TableHead className="text-right">Score</TableHead>
                <TableHead className="text-right hidden sm:table-cell">Avg. Accuracy</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaderboardData.map((player, index) => {
                 const rank = index + 1;
                 return (
                  <TableRow key={player.id} className="hover:bg-primary/5 transition-colors duration-300">
                    <TableCell className="font-medium text-center">
                      <div className="flex justify-center items-center">
                        <RankIcon rank={rank} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <Avatar>
                          <AvatarImage src={player.photoURL ?? `https://avatar.vercel.sh/${player.email}.png`} alt={player.displayName} />
                          <AvatarFallback>{player.displayName?.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <span className="font-semibold">{player.displayName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono">{player.totalScore || 0}</TableCell>
                    <TableCell className="text-right font-mono text-primary hidden sm:table-cell">{player.averageAccuracy?.toFixed(0) || 0}%</TableCell>
                  </TableRow>
                )}
              )}
            </TableBody>
          </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
