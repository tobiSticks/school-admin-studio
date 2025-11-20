import { Alumni, ClassSet, Event, Donation, Announcement, User } from '@/types/alumni';

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@school.edu.ng',
    role: 'admin',
  },
  {
    id: '2',
    name: 'Staff Member',
    email: 'staff@school.edu.ng',
    role: 'staff',
    permissions: ['alumni_records', 'events'],
  },
];

export const mockAlumni: Alumni[] = [
  {
    id: 'a1',
    name: 'Chinedu Okafor',
    email: 'chinedu@email.com',
    phone: '+234 803 123 4567',
    yearOfGraduation: 2020,
    classSet: 'Class of 2020',
    gender: 'male',
    status: 'active',
    occupation: 'Software Engineer',
    bio: 'Passionate about technology and education',
    dateAdded: '2024-01-15',
  },
  {
    id: 'a2',
    name: 'Ngozi Adeyemi',
    email: 'ngozi@email.com',
    phone: '+234 805 987 6543',
    yearOfGraduation: 2019,
    classSet: 'Class of 2019',
    gender: 'female',
    status: 'active',
    occupation: 'Medical Doctor',
    bio: 'Committed to healthcare excellence',
    dateAdded: '2024-01-10',
  },
  {
    id: 'a3',
    name: 'Emeka Nwankwo',
    email: 'emeka@email.com',
    phone: '+234 807 234 5678',
    yearOfGraduation: 2021,
    classSet: 'Class of 2021',
    gender: 'male',
    status: 'active',
    occupation: 'Teacher',
    bio: 'Giving back to the community through education',
    dateAdded: '2024-02-01',
  },
  {
    id: 'a4',
    name: 'Amina Ibrahim',
    email: 'amina@email.com',
    phone: '+234 809 876 5432',
    yearOfGraduation: 2018,
    classSet: 'Class of 2018',
    gender: 'female',
    status: 'active',
    occupation: 'Entrepreneur',
    bio: 'Building businesses and creating opportunities',
    dateAdded: '2024-01-20',
  },
  {
    id: 'a5',
    name: 'Tunde Bakare',
    email: 'tunde@email.com',
    phone: '+234 806 345 6789',
    yearOfGraduation: 2020,
    classSet: 'Class of 2020',
    gender: 'male',
    status: 'inactive',
    occupation: 'Accountant',
    dateAdded: '2024-01-25',
  },
];

export const mockClassSets: ClassSet[] = [
  {
    id: 'cs1',
    name: 'Class of 2018',
    year: '2018',
    members: ['a4'],
    createdAt: '2024-01-01',
  },
  {
    id: 'cs2',
    name: 'Class of 2019',
    year: '2019',
    members: ['a2'],
    createdAt: '2024-01-01',
  },
  {
    id: 'cs3',
    name: 'Class of 2020',
    year: '2020',
    members: ['a1', 'a5'],
    createdAt: '2024-01-01',
  },
  {
    id: 'cs4',
    name: 'Class of 2021',
    year: '2021',
    members: ['a3'],
    createdAt: '2024-01-01',
  },
];

export const mockEvents: Event[] = [
  {
    id: 'e1',
    title: 'Annual Alumni Reunion',
    description: 'Join us for our yearly reunion celebration',
    date: '2024-12-15',
    location: 'School Main Hall',
    organizer: 'Admin User',
    attendees: ['a1', 'a2', 'a3'],
    createdAt: '2024-01-10',
  },
  {
    id: 'e2',
    title: 'Career Mentorship Program',
    description: 'Alumni mentoring current students',
    date: '2024-11-20',
    location: 'School Library',
    organizer: 'Staff Member',
    attendees: ['a1', 'a4'],
    createdAt: '2024-01-15',
  },
];

export const mockDonations: Donation[] = [
  {
    id: 'd1',
    projectName: 'New Library Building',
    description: 'Construction of a modern library facility',
    targetAmount: 5000000,
    currentAmount: 2500000,
    pledges: [
      { id: 'p1', alumniId: 'a1', alumniName: 'Chinedu Okafor', amount: 500000, date: '2024-01-20' },
      { id: 'p2', alumniId: 'a2', alumniName: 'Ngozi Adeyemi', amount: 1000000, date: '2024-01-25' },
      { id: 'p3', alumniId: 'a4', alumniName: 'Amina Ibrahim', amount: 1000000, date: '2024-02-01' },
    ],
    deadline: '2024-12-31',
    status: 'active',
  },
  {
    id: 'd2',
    projectName: 'Computer Lab Upgrade',
    description: 'Purchase of new computers and equipment',
    targetAmount: 2000000,
    currentAmount: 800000,
    pledges: [
      { id: 'p4', alumniId: 'a3', alumniName: 'Emeka Nwankwo', amount: 300000, date: '2024-02-05' },
      { id: 'p5', alumniId: 'a1', alumniName: 'Chinedu Okafor', amount: 500000, date: '2024-02-10' },
    ],
    deadline: '2024-11-30',
    status: 'active',
  },
];

export const mockAnnouncements: Announcement[] = [
  {
    id: 'an1',
    title: 'Welcome to the Alumni Portal',
    content: 'We are excited to launch our new alumni management system. Stay connected!',
    author: 'Admin User',
    date: '2024-01-01',
    recipients: 'all',
  },
  {
    id: 'an2',
    title: 'Upcoming Reunion Event',
    content: 'Mark your calendars! Our annual reunion is scheduled for December 15, 2024.',
    author: 'Admin User',
    date: '2024-01-15',
    recipients: 'alumni',
  },
];
