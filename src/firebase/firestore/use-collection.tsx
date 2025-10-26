
'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, Query, DocumentData, QuerySnapshot } from 'firebase/firestore';
import { useFirestore } from '@/firebase/index';

export function useCollection<T>(ref: Query<DocumentData> | string | null) {
  const { firestore } = useFirestore();
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!firestore || !ref) {
        setLoading(false);
        return;
    };
    
    let queryRef;
    if (typeof ref === 'string') {
        queryRef = collection(firestore, ref);
    } else {
        queryRef = ref;
    }

    const unsubscribe = onSnapshot(queryRef, (snapshot: QuerySnapshot<DocumentData>) => {
      const allDocs: T[] = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as unknown as T));
      setData(allDocs);
      setLoading(false);
    }, (err) => {
      console.error(err);
      setError(err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [ref, firestore]);

  return { data, loading, error };
}
