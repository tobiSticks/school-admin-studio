import React, { createContext, useContext, ReactNode } from 'react';
import { useAlumniDB } from '@/hooks/useAlumniDB';

type AlumniContextType = ReturnType<typeof useAlumniDB>;

const AlumniContext = createContext<AlumniContextType | undefined>(undefined);

export const AlumniProvider = ({ children }: { children: ReactNode }) => {
  const alumniDB = useAlumniDB();

  return (
    <AlumniContext.Provider value={alumniDB}>
      {children}
    </AlumniContext.Provider>
  );
};

export const useAlumni = () => {
  const context = useContext(AlumniContext);
  if (!context) {
    throw new Error('useAlumni must be used within AlumniProvider');
  }
  return context;
};
