import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Crown, Star, Medal } from 'lucide-react';

const leaderboardData = [
  { rank: 1, name: 'CyberNinja', score: 2500, accuracy: 98, avatarId: 'avatar-1' },
  { rank: 2, name: 'CodeWizard', score: 2450, accuracy: 95, avatarId: 'avatar-2' },
  { rank: 3, name: 'LogicQueen', score: 2300, accuracy: 99, avatarId: 'avatar-3' },
  { rank: 4, name: 'SyntaxSlayer', score: 2200, accuracy: 92, avatarId: 'avatar-4' },
  { rank: 5, name: 'DevDuchess', score: 2150, accuracy: 96, avatarId: 'avatar-5' },
  { rank: 6, name: 'ByteBard', score: 2000, accuracy: 90, avatarId: 'avatar-1' },
  { rank: 7, name: 'ScriptSavvy', score: 1950, accuracy: 88, avatarId: 'avatar-2' },
  { rank: 8, name: 'GlitchGoddess', score: 1800, accuracy: 91, avatarId: 'avatar-3' },
];

const RankIcon = ({ rank }: { rank: number }) => {
  if (rank === 1) return <Crown className="h-5 w-5 text-amber-400" />;
  if (rank === 2) return <Medal className="h-5 w-5 text-slate-400" />;
  if (rank === 3) return <Star className="h-5 w-5 text-amber-800" />;
  return <span className="font-mono text-sm">{rank}</span>;
};

export default function LeaderboardPage() {
  return (
    <div className="flex justify-center">
      <Card className="w-full max-w-4xl shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
            Hall of Fame
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px] text-center">Rank</TableHead>
                <TableHead>Player</TableHead>
                <TableHead className="text-right">Score</TableHead>
                <TableHead className="text-right">Accuracy</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaderboardData.map((player) => {
                 const avatar = PlaceHolderImages.find(p => p.id === player.avatarId);
                 return (
                  <TableRow key={player.rank} className="hover:bg-primary/5 transition-colors duration-300">
                    <TableCell className="font-medium text-center">
                      <div className="flex justify-center items-center">
                        <RankIcon rank={player.rank} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <Avatar>
                          <AvatarImage src={avatar?.imageUrl} data-ai-hint={avatar?.imageHint} />
                          <AvatarFallback>{player.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="font-semibold">{player.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono">{player.score}</TableCell>
                    <TableCell className="text-right font-mono text-primary">{player.accuracy}%</TableCell>
                  </TableRow>
                )}
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
