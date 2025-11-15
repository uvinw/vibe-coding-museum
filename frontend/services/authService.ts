
import { User } from '../types';

const STORAGE_KEY = 'vibe_museum_user';

// Mock users db
const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Curator Dan',
    email: 'dan@museum.vibe',
    joinedAt: Date.now() - 10000000,
    role: 'curator',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Dan',
    profession: 'Chief Vibe Officer',
    vibeCodingStartedAt: new Date('2023-01-01').getTime()
  },
  {
    id: 'u2',
    name: 'Emilie Clarke',
    email: 'e.clarke.wrk@gmail.com',
    joinedAt: Date.now() - 5000000,
    role: 'member',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emilie',
    profession: 'Sales person',
    vibeCodingStartedAt: new Date('2025-10-15').getTime()
  },
  {
    id: 'u3',
    name: 'Jane Doe',
    email: 'testuser2@gmail.com',
    joinedAt: Date.now() - 8000000,
    role: 'member',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=JaneDoe',
    profession: 'Photographer',
    vibeCodingStartedAt: new Date('2025-09-19').getTime()
  },
  {
    id: 'u4',
    name: 'John Doe',
    email: 'testuser3@gmail.com',
    joinedAt: Date.now() - 2000000,
    role: 'member',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=JohnDoe',
    profession: 'Product Manager',
    vibeCodingStartedAt: new Date('2025-04-03').getTime()
  },
  // Fallback/Legacy mocks for existing repo data
  {
    id: 'u5',
    name: 'NeonArchitect',
    email: 'neon@vibe.code',
    joinedAt: Date.now() - 9999999,
    role: 'member',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=NeonArchitect',
    profession: 'Visual Designer',
    vibeCodingStartedAt: Date.now() - 1000 * 60 * 60 * 24 * 60 // 2 months ago
  },
  {
    id: 'u6',
    name: 'MetaCoder',
    email: 'meta@vibe.code',
    joinedAt: Date.now() - 9999999,
    role: 'member',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=MetaCoder',
    profession: 'AI Engineer',
    vibeCodingStartedAt: Date.now() - 1000 * 60 * 60 * 24 * 120 // 4 months ago
  },
  {
    id: 'u7',
    name: 'Emily Smith',
    email: 'emily@vibe.code',
    joinedAt: Date.now() - 1000 * 60 * 60 * 24 * 14, // 2 weeks ago
    role: 'member',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=EmilySmith',
    profession: 'Vibe Creator',
    vibeCodingStartedAt: Date.now() - 1000 * 60 * 60 * 24 * 14 // 2 weeks ago
  }
];

export const getUserByName = (name: string): User | undefined => {
  return MOCK_USERS.find(u => u.name.toLowerCase() === name.toLowerCase());
};

export const getCurrentUser = (): User | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (e) {
    return null;
  }
};

export const login = async (email: string): Promise<User> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));

  // Simple mock login: if email exists in mock, return it, otherwise create a "Member" session
  const existing = MOCK_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (existing) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    return existing;
  }
  
  // For prototype: allow any login as a new member if not found
  // In a real app, this would throw an error
  const newUser: User = {
    id: `u-${Date.now()}`,
    name: email.split('@')[0],
    email: email,
    joinedAt: Date.now(),
    role: 'member',
    avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
    profession: 'Vibe Enthusiast',
    vibeCodingStartedAt: Date.now()
  };
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
  return newUser;
};

export const signup = async (
  name: string, 
  email: string, 
  profession: string,
  startDate: string,
  avatarFile?: File
): Promise<User> => {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  let avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`;
  if (avatarFile) {
    avatarUrl = URL.createObjectURL(avatarFile);
  }

  const newUser: User = {
    id: `u-${Date.now()}`,
    name,
    email,
    joinedAt: Date.now(),
    role: 'member',
    avatarUrl,
    profession,
    vibeCodingStartedAt: startDate ? new Date(startDate).getTime() : Date.now()
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
  return newUser;
};

export const logout = async (): Promise<void> => {
  localStorage.removeItem(STORAGE_KEY);
};
