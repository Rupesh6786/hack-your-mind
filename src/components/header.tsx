'use client';

import Link from 'next/link';
import { BrainCircuit } from 'lucide-react';
import { AuthButton } from './auth-button';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ModeToggle } from './mode-toggle';

export function Header() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/leaderboard', label: 'Leaderboard' },
  ];

  return (
    <header className="bg-card shadow-md sticky top-0 z-50">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <BrainCircuit className="h-7 w-7 text-primary" style={{ filter: 'drop-shadow(0 0 4px hsl(var(--primary)))' }} />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">HackYourMind</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === link.href ? "text-primary" : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <ModeToggle />
          <AuthButton />
        </div>
      </div>
    </header>
  );
}
