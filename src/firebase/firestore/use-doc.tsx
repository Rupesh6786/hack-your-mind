
'use client';

import { useState, useEffect } from 'react';
import { doc, onSnapshot, DocumentData, DocumentReference } from 'firebase/firestore';
import { useFirestore } from '@/firebase/index';

export function useDoc<T>(ref: DocumentReference<DocumentData> | string) {
  const { firestore } = useFirestore();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!firestore) return;

    let docRef;
    if (typeof ref === 'string') {
        // This is a simplified implementation. A real app would need to know the collection.
        // For now, we'll assume the path is complete.
        docRef = doc(firestore, ref);
    } else {
        docRef = ref;
    }


    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setData({ id: docSnap.id, ...docSnap.data() } as T);
      } else {
        setData(null);
      }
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
