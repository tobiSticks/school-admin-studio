import { useEffect } from 'react';
import { useParent } from '../context/ParentContext';

export const useParentSync = () => {
  const parentContext = useParent();

  useEffect(() => {
    // Make parent context available globally for EnrollmentContext
    if (typeof window !== 'undefined') {
      (window as any).__parentContext = parentContext;
    }

    return () => {
      if (typeof window !== 'undefined') {
        delete (window as any).__parentContext;
      }
    };
  }, [parentContext]);
};
