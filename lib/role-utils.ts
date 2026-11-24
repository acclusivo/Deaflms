import { UserRole } from './types';

/**
 * Normalizes any role variant into the canonical database/session role:
 * - 'individual' / 'student' / 'learner' -> 'student'
 * - 'adult_learner' / 'parent' -> 'parent'
 * - 'teacher' -> 'teacher'
 * - 'admin' -> 'admin'
 */
export function canonicalRole(role?: string): 'student' | 'teacher' | 'parent' | 'admin' {
  if (!role) return 'student';
  const r = role.trim().toLowerCase();
  if (r === 'individual' || r === 'student' || r === 'learner') return 'student';
  if (r === 'adult_learner' || r === 'adult-learner' || r === 'parent') return 'parent';
  if (r === 'teacher') return 'teacher';
  if (r === 'admin') return 'admin';
  return 'student';
}

/**
 * Formats a role for user-facing public display:
 * - 'student' -> 'Individual'
 * - 'parent' -> 'Adult Learner'
 * - 'teacher' -> 'Teacher'
 * - 'admin' -> 'Administrator'
 */
export function displayRoleName(role?: string): string {
  const c = canonicalRole(role);
  switch (c) {
    case 'student':
      return 'Individual';
    case 'parent':
      return 'Adult Learner';
    case 'teacher':
      return 'Teacher';
    case 'admin':
      return 'Administrator';
    default:
      return 'Individual';
  }
}

/**
 * Returns the designated portal dashboard for any given role
 */
export function getDashboardUrlForRole(role?: string): string {
  const c = canonicalRole(role);
  switch (c) {
    case 'teacher':
      return '/teacher/dashboard';
    case 'admin':
      return '/admin/dashboard';
    case 'parent':
    case 'student':
    default:
      return '/student/dashboard';
  }
}
