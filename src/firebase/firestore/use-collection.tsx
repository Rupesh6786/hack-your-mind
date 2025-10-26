
'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, Query, DocumentData, QuerySnapshot } from 'firebase/firestore';
import { useFirestore } from '@/firebase/index';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

export function useCollection<T>(query: Query<DocumentData> | null) {
  const { firestore } = useFirestore();
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!firestore || !query) {
        setData([]);
        setLoading(false);
        return;
    };

    const unsubscribe = onSnapshot(query, (snapshot: QuerySnapshot<DocumentData>) => {
      const allDocs: T[] = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as unknown as T));
      setData(allDocs);
      setLoading(false);
    }, (err) => {
      setError(err);
      setLoading(false);
      // Firestore queries don't have a direct path, but the underlying reference for a collection query does.
      // This is a simplified way to get a path for the error context.
      const path = (query as any)._query.path.segments.join('/');
      const permissionError = new FirestorePermissionError({
          path: path,
          operation: 'list',
      });
      errorEmitter.emit('permission-error', permissionError);
    });

    return () => unsubscribe();
  }, [query, firestore]);

  return { data, loading, error };
}
