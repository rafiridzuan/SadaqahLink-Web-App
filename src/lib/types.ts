
import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'AJK';

export interface AppUser {
  uid: string;
  email: string;
  name: string; // Username
  fullname: string;
  role: UserRole;
  password?: string; // Only used for mock authentication
}

export interface Donation {
  id: string;
  note: string; // e.g., "RM1", "RM5"
  value: number; // in cents, e.g., 100, 500
  timestamp: number; // Unix timestamp
}
