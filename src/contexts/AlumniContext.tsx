import React, { createContext, useContext, useState, ReactNode } from 'react';
import {
  Alumni,
  ClassSet,
  Event,
  Donation,
  Announcement,
  User,
  StaffPermission,
} from '@/types/alumni';
import {
  mockAlumni,
  mockClassSets,
  mockEvents,
  mockDonations,
  mockAnnouncements,
  mockUsers,
} from '@/data/alumni-mock';

interface AlumniContextType {
  // Current User
  currentUser: User;
  setCurrentUser: (user: User) => void;
  
  // Alumni
  alumni: Alumni[];
  addAlumni: (alumni: Alumni) => void;
  updateAlumni: (id: string, alumni: Partial<Alumni>) => void;
  deleteAlumni: (id: string) => void;
  
  // Class Sets
  classSets: ClassSet[];
  addClassSet: (classSet: ClassSet) => void;
  updateClassSet: (id: string, classSet: Partial<ClassSet>) => void;
  deleteClassSet: (id: string) => void;
  
  // Events
  events: Event[];
  addEvent: (event: Event) => void;
  updateEvent: (id: string, event: Partial<Event>) => void;
  deleteEvent: (id: string) => void;
  
  // Donations
  donations: Donation[];
  addDonation: (donation: Donation) => void;
  updateDonation: (id: string, donation: Partial<Donation>) => void;
  addPledge: (donationId: string, pledge: any) => void;
  
  // Announcements
  announcements: Announcement[];
  addAnnouncement: (announcement: Announcement) => void;
  deleteAnnouncement: (id: string) => void;
  
  // Staff Management
  users: User[];
  updateUserPermissions: (userId: string, permissions: StaffPermission[]) => void;
  
  // Permissions
  hasPermission: (permission: StaffPermission) => boolean;
}

const AlumniContext = createContext<AlumniContextType | undefined>(undefined);

export const AlumniProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User>(mockUsers[0]);
  const [alumni, setAlumni] = useState<Alumni[]>(mockAlumni);
  const [classSets, setClassSets] = useState<ClassSet[]>(mockClassSets);
  const [events, setEvents] = useState<Event[]>(mockEvents);
  const [donations, setDonations] = useState<Donation[]>(mockDonations);
  const [announcements, setAnnouncements] = useState<Announcement[]>(mockAnnouncements);
  const [users, setUsers] = useState<User[]>(mockUsers);

  // Alumni Methods
  const addAlumni = (newAlumni: Alumni) => {
    setAlumni([...alumni, newAlumni]);
  };

  const updateAlumni = (id: string, updatedAlumni: Partial<Alumni>) => {
    setAlumni(alumni.map((a) => (a.id === id ? { ...a, ...updatedAlumni } : a)));
  };

  const deleteAlumni = (id: string) => {
    setAlumni(alumni.filter((a) => a.id !== id));
  };

  // Class Set Methods
  const addClassSet = (newClassSet: ClassSet) => {
    setClassSets([...classSets, newClassSet]);
  };

  const updateClassSet = (id: string, updatedClassSet: Partial<ClassSet>) => {
    setClassSets(classSets.map((cs) => (cs.id === id ? { ...cs, ...updatedClassSet } : cs)));
  };

  const deleteClassSet = (id: string) => {
    setClassSets(classSets.filter((cs) => cs.id !== id));
  };

  // Event Methods
  const addEvent = (newEvent: Event) => {
    setEvents([...events, newEvent]);
  };

  const updateEvent = (id: string, updatedEvent: Partial<Event>) => {
    setEvents(events.map((e) => (e.id === id ? { ...e, ...updatedEvent } : e)));
  };

  const deleteEvent = (id: string) => {
    setEvents(events.filter((e) => e.id !== id));
  };

  // Donation Methods
  const addDonation = (newDonation: Donation) => {
    setDonations([...donations, newDonation]);
  };

  const updateDonation = (id: string, updatedDonation: Partial<Donation>) => {
    setDonations(donations.map((d) => (d.id === id ? { ...d, ...updatedDonation } : d)));
  };

  const addPledge = (donationId: string, pledge: any) => {
    setDonations(
      donations.map((d) =>
        d.id === donationId
          ? {
              ...d,
              pledges: [...d.pledges, pledge],
              currentAmount: d.currentAmount + pledge.amount,
            }
          : d
      )
    );
  };

  // Announcement Methods
  const addAnnouncement = (newAnnouncement: Announcement) => {
    setAnnouncements([newAnnouncement, ...announcements]);
  };

  const deleteAnnouncement = (id: string) => {
    setAnnouncements(announcements.filter((a) => a.id !== id));
  };

  // Staff Management
  const updateUserPermissions = (userId: string, permissions: StaffPermission[]) => {
    setUsers(users.map((u) => (u.id === userId ? { ...u, permissions } : u)));
  };

  // Permission Check
  const hasPermission = (permission: StaffPermission): boolean => {
    if (currentUser.role === 'admin') return true;
    return currentUser.permissions?.includes(permission) || false;
  };

  return (
    <AlumniContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        alumni,
        addAlumni,
        updateAlumni,
        deleteAlumni,
        classSets,
        addClassSet,
        updateClassSet,
        deleteClassSet,
        events,
        addEvent,
        updateEvent,
        deleteEvent,
        donations,
        addDonation,
        updateDonation,
        addPledge,
        announcements,
        addAnnouncement,
        deleteAnnouncement,
        users,
        updateUserPermissions,
        hasPermission,
      }}
    >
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
