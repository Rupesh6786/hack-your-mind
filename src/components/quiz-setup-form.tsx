'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowRight, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/index';
import { useEffect, useState } from 'react';

const quizSetupSchema = z.object({
  category: z.enum(['Programming', 'General Knowledge'], {
    required_error: 'You need to select a category.',
  }),
  language: z.string().optional(),
  difficulty: z.enum(['Easy', 'Medium', 'Hard', 'Complex'], {
    required_error: 'You need to select a difficulty level.',
  }),
  type: z.enum(['questions', 'time'], {
    required_error: 'You need to select a quiz type.',
  }),
  limit: z.string(),
});

export function QuizSetupForm() {
  const router = useRouter();
  const user = useUser();
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    // user will be `undefined` on first render, then `null` or a `User` object.
    // We are done loading once it's not `undefined` anymore.
    if (user !== undefined) {
      setIsAuthLoading(false);
    }
  }, [user]);

  const form = useForm<z.infer<typeof quizSetupSchema>>({
    resolver: zodResolver(quizSetupSchema),
    defaultValues: {
      category: 'Programming',
      difficulty: 'Easy',
      type: 'questions',
      limit: '5',
      language: 'JavaScript',
    },
  });

  const quizType = form.watch('type');
  const category = form.watch('category');

  function onSubmit(data: z.infer<typeof quizSetupSchema>) {
    // This check is now robust. It only redirects if auth has loaded AND there is no user.
    if (!isAuthLoading && !user) {
      router.push('/login');
      return;
    }
    
    if (user) {
      const params = new URLSearchParams();
      params.set('category', data.category);
      params.set('difficulty', data.difficulty);
      params.set('type', data.type);
      params.set('limit', data.limit);
      if (data.category === 'Programming' && data.language) {
        params.set('language', data.language);
      }
      router.push(`/quiz?${params.toString()}`);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel className="font-semibold text-lg">Category</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex flex-col space-y-1"
                  >
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="Programming" />
                      </FormControl>
                      <FormLabel className="font-normal">Programming</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="General Knowledge" />
                      </FormControl>
                      <FormLabel className="font-normal">
                        General Knowledge
                      </FormLabel>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="difficulty"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel className="font-semibold text-lg">
                  Difficulty
                </FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="grid grid-cols-2 gap-2"
                  >
                    {['Easy', 'Medium', 'Hard', 'Complex'].map((level) => (
                      <FormItem
                        key={level}
                        className="flex items-center space-x-3 space-y-0"
                      >
                        <FormControl>
                          <RadioGroupItem value={level} />
                        </FormControl>
                        <FormLabel className="font-normal">{level}</FormLabel>
                      </FormItem>
                    ))}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        {category === 'Programming' && (
          <FormField
            control={form.control}
            name="language"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel className="font-semibold text-lg">
                  Language
                </FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a language" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="JavaScript">JavaScript</SelectItem>
                    <SelectItem value="Python">Python</SelectItem>
                    <SelectItem value="HTML">HTML</SelectItem>
                    <SelectItem value="CSS">CSS</SelectItem>
                    <SelectItem value="C++">C++</SelectItem>
                    <SelectItem value="SQL">SQL</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel className="font-semibold text-lg">Mode</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex flex-col space-y-1"
                  >
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="questions" />
                      </FormControl>
                      <FormLabel className="font-normal">
                        Number of Questions
                      </FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="time" />
                      </FormControl>
                      <FormLabel className="font-normal">Time Limit</FormLabel>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="limit"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel className="font-semibold text-lg">
                  {quizType === 'questions' ? 'Questions' : 'Minutes'}
                </FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select an option" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {quizType === 'questions' ? (
                      <>
                        <SelectItem value="5">5 Questions</SelectItem>
                        <SelectItem value="10">10 Questions</SelectItem>
                        <SelectItem value="20">20 Questions</SelectItem>
                        <SelectItem value="50">50 Questions</SelectItem>
                      </>
                    ) : (
                      <>
                        <SelectItem value="5">5 Minutes</SelectItem>
                        <SelectItem value="10">10 Minutes</SelectItem>
                        <SelectItem value="20">20 Minutes</SelectItem>
                        <SelectItem value="endless">Endless</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button type="submit" className="w-full text-lg py-6" size="lg" disabled={isAuthLoading}>
          {isAuthLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <>
              Start Quiz <ArrowRight className="ml-2" />
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
