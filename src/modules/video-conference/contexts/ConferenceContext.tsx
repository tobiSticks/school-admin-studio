import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Developer: Conference Context for managing video conference sessions
// Timestamp: 2025-10-22
// Purpose: Centralized state for conference links and invitations

export interface Conference {
  id: string;
  roomId: string;
  initiatorId: string;
  initiatorName: string;
  invitedStaff: string[]; // staff IDs
  createdAt: string;
  link: string;
  isActive: boolean;
}

interface ConferenceContextType {
  conferences: Conference[];
  createConference: (initiatorId: string, initiatorName: string, invitedStaff: string[]) => Conference;
  getActiveConferences: () => Conference[];
  endConference: (conferenceId: string) => void;
}

const ConferenceContext = createContext<ConferenceContextType | undefined>(undefined);

export const ConferenceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [conferences, setConferences] = useState<Conference[]>([]);

  // Load conferences from localStorage on mount
  useEffect(() => {
    const savedConferences = localStorage.getItem('conferences');
    if (savedConferences) {
      setConferences(JSON.parse(savedConferences));
    }
  }, []);

  // Save to localStorage whenever conferences change
  useEffect(() => {
    if (conferences.length > 0) {
      localStorage.setItem('conferences', JSON.stringify(conferences));
    }
  }, [conferences]);

  const createConference = (initiatorId: string, initiatorName: string, invitedStaff: string[]): Conference => {
    const roomId = `room-${Date.now()}`;
    const conferenceId = `conf-${Date.now()}`;
    const link = `${window.location.origin}/conference?roomId=${roomId}&staffId=${initiatorId}&staffName=${encodeURIComponent(initiatorName)}`;
    
    const conference: Conference = {
      id: conferenceId,
      roomId,
      initiatorId,
      initiatorName,
      invitedStaff,
      createdAt: new Date().toISOString(),
      link,
      isActive: true,
    };

    setConferences(prev => [conference, ...prev]);
    
    console.log(`[${new Date().toLocaleString()}] ${initiatorName} - Created conference: ${roomId}`);
    console.log(`[${new Date().toLocaleString()}] Invited staff: ${invitedStaff.length} members`);
    
    return conference;
  };

  const getActiveConferences = (): Conference[] => {
    return conferences.filter(c => c.isActive);
  };

  const endConference = (conferenceId: string) => {
    setConferences(prev => 
      prev.map(c => c.id === conferenceId ? { ...c, isActive: false } : c)
    );
    
    console.log(`[${new Date().toLocaleString()}] Conference ended: ${conferenceId}`);
  };

  return (
    <ConferenceContext.Provider value={{ 
      conferences, 
      createConference, 
      getActiveConferences,
      endConference
    }}>
      {children}
    </ConferenceContext.Provider>
  );
};

export const useConference = () => {
  const context = useContext(ConferenceContext);
  if (!context) {
    throw new Error('useConference must be used within ConferenceProvider');
  }
  return context;
};
