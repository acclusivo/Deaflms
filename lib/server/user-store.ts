import fs from 'fs';
import path from 'path';
import { UserProfile, UserRole } from '@/lib/types';

export interface StoredUserAccount {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  approvalStatus?: 'approved' | 'pending' | 'rejected';
  schoolOrOrganization?: string;
  gradeLevel?: string;
  ageSegment?: string;
  avatarUrl?: string;
  totalStars?: number;
  enrolledCourseIds?: string[];
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Baseline real students including Chioma Florence & Victor Oricha
const INITIAL_STUDENTS: StoredUserAccount[] = [
  {
    id: 'student-chioma-florence',
    email: 'chioma.florence@student.deaflms.org',
    displayName: 'Chioma Florence',
    role: 'student',
    approvalStatus: 'approved',
    gradeLevel: 'Primary 5 / Visual Learner',
    ageSegment: '9-12',
    schoolOrOrganization: 'Abuja Inclusive Academy for the Deaf',
    avatarUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80',
    totalStars: 15,
    enrolledCourseIds: ['course-digital-literacy-1', 'course-frontend-web-1'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'student-victor-oricha',
    email: 'victor.oricha@student.deaflms.org',
    displayName: 'Victor Oricha',
    role: 'student',
    approvalStatus: 'approved',
    gradeLevel: 'Junior Secondary / Visual Learner',
    ageSegment: '13-17',
    schoolOrOrganization: 'Abuja Inclusive Academy for the Deaf',
    avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    totalStars: 20,
    enrolledCourseIds: ['course-digital-literacy-1', 'course-frontend-web-1'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'student-chidinma-okafor',
    email: 'chidinma.okafor@student.org',
    displayName: 'Chidinma Okafor',
    role: 'student',
    approvalStatus: 'approved',
    gradeLevel: 'Primary 4 / Visual Learner',
    ageSegment: '9-12',
    schoolOrOrganization: 'Abuja Model Deaf Academy',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    totalStars: 10,
    enrolledCourseIds: ['course-digital-literacy-1'],
    createdAt: new Date().toISOString(),
  },
];

function ensureFileExists() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify(INITIAL_STUDENTS, null, 2), 'utf-8');
    }
  } catch (e) {
    console.warn('Notice: Unable to access filesystem user store:', e);
  }
}

export function getServerStoredUsers(): StoredUserAccount[] {
  ensureFileExists();
  try {
    if (fs.existsSync(USERS_FILE)) {
      const content = fs.readFileSync(USERS_FILE, 'utf-8');
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        // Guarantee Chioma Florence & Victor Oricha exist
        const emailMap = new Map<string, StoredUserAccount>();
        INITIAL_STUDENTS.forEach((s) => emailMap.set(s.email.toLowerCase(), s));
        parsed.forEach((u) => {
          if (u && u.email) {
            emailMap.set(u.email.toLowerCase(), u);
          }
        });
        return Array.from(emailMap.values());
      }
    }
  } catch (e) {
    console.warn('Error reading server users:', e);
  }
  return INITIAL_STUDENTS;
}

export function saveServerUser(user: StoredUserAccount): StoredUserAccount[] {
  ensureFileExists();
  try {
    const current = getServerStoredUsers();
    const filtered = current.filter((u) => u.email.toLowerCase() !== user.email.toLowerCase());
    const updated = [...filtered, user];
    if (fs.existsSync(DATA_DIR)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify(updated, null, 2), 'utf-8');
    }
    return updated;
  } catch (e) {
    console.warn('Error saving user to server storage:', e);
    return getServerStoredUsers();
  }
}
