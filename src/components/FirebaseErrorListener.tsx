'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { useToast } from '@/hooks/use-toast';
import { FirestorePermissionError } from '@/firebase/errors';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useState } from 'react';

function isFirestorePermissionError(error: any): error is FirestorePermissionError {
    return error instanceof FirestorePermissionError;
}

export function FirebaseErrorListener() {
  const { toast } = useToast();
  const [error, setError] = useState<FirestorePermissionError | null>(null);

  useEffect(() => {
    const handleError = (error: Error) => {
        if (isFirestorePermissionError(error)) {
            console.error("Caught Firestore Permission Error:", error);
            if (process.env.NODE_ENV === 'development') {
                setError(error);
            } else {
                 toast({
                    variant: 'destructive',
                    title: 'Permission Denied',
                    description: "You don't have permission to perform this action.",
                });
            }
        } else {
            console.error("An unexpected error occurred:", error);
            toast({
                variant: 'destructive',
                title: 'An unexpected error occurred',
                description: 'Please try again later.',
            });
        }
    };

    errorEmitter.on('permission-error', handleError);

    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, [toast]);

  const onOpenChange = (open: boolean) => {
    if (!open) {
        setError(null);
    }
  }

  if (!error || process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <AlertDialog open={!!error} onOpenChange={onOpenChange}>
        <AlertDialogContent className="max-w-2xl">
            <AlertDialogHeader>
                <AlertDialogTitle className="text-destructive">Firestore Security Rule Error</AlertDialogTitle>
                <AlertDialogDescription>
                    The following request was denied by your project's security rules. Review the details below to fix your `firestore.rules` file.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="text-sm bg-muted p-4 rounded-lg space-y-2 overflow-auto max-h-[50vh]">
               <p><strong className="font-semibold text-foreground">Operation:</strong> <code>{error.context.operation}</code></p>
               <p><strong className="font-semibold text-foreground">Path:</strong> <code>{error.context.path}</code></p>
               {error.context.requestResourceData && (
                <div>
                    <strong className="font-semibold text-foreground">Request Data:</strong>
                    <pre className="text-xs bg-background p-2 rounded mt-1"><code>{JSON.stringify(error.context.requestResourceData, null, 2)}</code></pre>
                </div>
               )}
            </div>
            <AlertDialogFooter>
                <AlertDialogAction onClick={() => setError(null)}>Got it</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
  );
}
