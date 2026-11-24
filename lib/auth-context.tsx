'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserProfile, UserRole, AgeSegment } from './types';
import { MOCK_CURRENT_USER, MOCK_TEACHER, MOCK_PARENT, MOCK_ADMIN } from './mock-data';
import { isSupabaseConfigured, supabase } from './supabase/client';
import { canonicalRole } from './role-utils';

export interface RegisteredAccount {
  email: string;
  profile: UserProfile;
}

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (role?: UserRole, email?: string, password?: string) => Promise<{ success: boolean; error?: string; role?: UserRole }>;
  sendMagicLink: (email: string) => Promise<{ success: boolean; error?: string }>;
  completeMagicLinkLogin: (role?: UserRole) => Promise<{ success: boolean; error?: string; role?: UserRole }>;
  signup: (
    displayName: string,
    email: string,
    role: UserRole,
    password?: string,
    ageSegment?: AgeSegment,
    customAge?: number,
    schoolOrOrganization?: string
  ) => Promise<{ success: boolean; error?: string; pendingApproval?: boolean; needsEmailConfirmation?: boolean }>;
  logout: () => void;
  quickLogin: (targetRole: UserRole) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  approveTeacher: (emailOrId: string) => Promise<boolean>;
  rejectTeacher: (emailOrId: string) => Promise<boolean>;
  getPendingTeachers: () => RegisteredAccount[];
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  demoCredentials: {
    student: { email: string; pass: string; label: string };
    teacher: { email: string; pass: string; label: string };
    parent: { email: string; pass: string; label: string };
    admin: { email: string; pass: string; label: string };
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'deaflms_auth_user';
const ACCOUNTS_STORAGE_KEY = 'deaflms_registered_accounts';

export const DEMO_CREDENTIALS = {
  student: {
    email: 'student@deaflms.org',
    pass: 'learner123',
    label: 'Individual Learner',
  },
  parent: {
    email: 'parent@deaflms.org',
    pass: 'parent123',
    label: 'Adult Learner',
  },
  teacher: {
    email: 'teacher@deaflms.org',
    pass: 'teacher123',
    label: 'Teacher Studio',
  },
  admin: {
    email: 'admin@deaflms.org',
    pass: 'admin123',
    label: 'Administrator Console',
  },
};

const DEFAULT_ACCOUNTS: RegisteredAccount[] = [
  {
    email: 'student@deaflms.org',
    profile: MOCK_CURRENT_USER,
  },
  {
    email: 'chioma.florence@student.deaflms.org',
    profile: {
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
    },
  },
  {
    email: 'victor.oricha@student.deaflms.org',
    profile: {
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
    },
  },
  {
    email: 'parent@deaflms.org',
    profile: MOCK_PARENT,
  },
  {
    email: 'teacher@deaflms.org',
    profile: MOCK_TEACHER,
  },
  {
    email: 'admin@deaflms.org',
    profile: MOCK_ADMIN,
  },
  // Sample Pending Teacher Application for demo of Admin Approval Workflow
  {
    email: 'samuel.adeyemi@school.org',
    profile: {
      id: 'teacher-pending-demo',
      email: 'samuel.adeyemi@school.org',
      displayName: 'Samuel Adeyemi',
      role: 'teacher',
      approvalStatus: 'pending',
      schoolOrOrganization: 'Abuja Model Deaf Academy',
      gradeLevel: 'STEM & Visual Tech Instructor',
      signLanguage: 'NSL',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      totalStars: 0,
    },
  },
];

function getStoredAccounts(): RegisteredAccount[] {
  if (typeof window === 'undefined') return DEFAULT_ACCOUNTS;
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
      return DEFAULT_ACCOUNTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
      return DEFAULT_ACCOUNTS;
    }
    // Always merge DEFAULT_ACCOUNTS so demo accounts are guaranteed to exist,
    // and strictly purge any legacy plain-text password properties.
    const accountMap = new Map<string, RegisteredAccount>();
    DEFAULT_ACCOUNTS.forEach((acc) => accountMap.set(acc.email.toLowerCase(), acc));
    parsed.forEach((acc) => {
      if (acc && acc.email && acc.profile) {
        accountMap.set(acc.email.toLowerCase(), {
          email: acc.email,
          profile: acc.profile,
        });
      }
    });
    return Array.from(accountMap.values());
  } catch {
    return DEFAULT_ACCOUNTS;
  }
}

function saveAccount(account: RegisteredAccount) {
  try {
    const current = getStoredAccounts();
    const filtered = current.filter((a) => a.email.toLowerCase() !== account.email.toLowerCase());
    // Security: Only store sanitized profile and email; NEVER store plain-text passwords.
    const sanitizedAccount: RegisteredAccount = {
      email: account.email,
      profile: account.profile,
    };
    const updated = [...filtered, sanitizedAccount];
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(updated));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('deaflms_data_updated'));
    }
  } catch (e) {
    console.warn('Error saving local account:', e);
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize session from localStorage or cookie
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setUser(parsed);
        // Ensure cookies match session for zero-trust edge middleware
        if (typeof document !== 'undefined' && parsed?.role) {
          document.cookie = `deaflms_role=${parsed.role}; path=/; max-age=604800; SameSite=Lax`;
          document.cookie = `deaflms_user_id=${parsed.id}; path=/; max-age=604800; SameSite=Lax`;
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const persistUser = (newUser: UserProfile | null) => {
    setUser(newUser);
    try {
      if (newUser) {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newUser));
        if (typeof document !== 'undefined') {
          document.cookie = `deaflms_role=${newUser.role}; path=/; max-age=604800; SameSite=Lax`;
          document.cookie = `deaflms_user_id=${newUser.id}; path=/; max-age=604800; SameSite=Lax`;
        }
      } else {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        if (typeof document !== 'undefined') {
          document.cookie = 'deaflms_role=; path=/; max-age=0; SameSite=Lax';
          document.cookie = 'deaflms_user_id=; path=/; max-age=0; SameSite=Lax';
        }
      }
    } catch (e) {
      console.warn('Storage error:', e);
    }
  };

  const login = async (
    role?: UserRole,
    email?: string,
    password?: string
  ): Promise<{ success: boolean; error?: string; role?: UserRole }> => {
    setIsLoading(true);

    const targetRole = role ? canonicalRole(role) : undefined;
    const normalizedEmail = (email || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    // 1. Look up any cached local verified account
    const accounts = getStoredAccounts();
    const localMatch = normalizedEmail
      ? accounts.find((a) => a.email.toLowerCase() === normalizedEmail)
      : null;

    // 2. Strict Teacher Approval Check (Edge & Dashboard Security)
    if (localMatch && localMatch.profile.role === 'teacher') {
      if (localMatch.profile.approvalStatus === 'pending') {
        setIsLoading(false);
        return {
          success: false,
          error: 'Your teacher account is pending administrator approval. An administrator must verify and approve your account before you can sign in.',
        };
      }
      if (localMatch.profile.approvalStatus === 'rejected') {
        setIsLoading(false);
        return {
          success: false,
          error: 'Your teacher registration was not approved. Please contact platform administration.',
        };
      }
    }

    // 3. Supabase authentication if configured
    if (isSupabaseConfigured && supabase && normalizedEmail && cleanPassword) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password: cleanPassword,
        });

        if (!error && data.user) {
          let profileRow: any = null;
          try {
            const { data: row } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', data.user.id)
              .single();
            profileRow = row;
          } catch {}

          const resolvedRole: UserRole =
            canonicalRole(profileRow?.role) ||
            canonicalRole(data.user.user_metadata?.role) ||
            (localMatch ? canonicalRole(localMatch.profile.role) : undefined) ||
            targetRole ||
            'student';

          // Strict Admin Role Enforcement
          if (targetRole === 'admin' && resolvedRole !== 'admin') {
            setIsLoading(false);
            return {
              success: false,
              error: 'Access Denied: Platform administrator credentials required.',
            };
          }

          const approvalStatus = profileRow?.approval_status || localMatch?.profile.approvalStatus || 'approved';

          // Ensure teacher approval is respected from Supabase
          if (resolvedRole === 'teacher' && approvalStatus === 'pending') {
            setIsLoading(false);
            return {
              success: false,
              error: 'Your teacher account is pending administrator approval. An administrator must verify and approve your account before you can sign in.',
            };
          }

          if (resolvedRole === 'teacher' && approvalStatus === 'rejected') {
            setIsLoading(false);
            return {
              success: false,
              error: 'Your teacher registration was not approved. Please contact platform administration.',
            };
          }

          const profile: UserProfile = {
            id: data.user.id,
            email: data.user.email || normalizedEmail,
            displayName:
              profileRow?.display_name ||
              data.user.user_metadata?.display_name ||
              localMatch?.profile.displayName ||
              normalizedEmail.split('@')[0],
            role: resolvedRole,
            approvalStatus,
            ageSegment: profileRow?.age_segment || localMatch?.profile.ageSegment || '9-12',
            customAge: profileRow?.custom_age || localMatch?.profile.customAge,
            schoolOrOrganization: profileRow?.school_organization || profileRow?.school_or_organization || localMatch?.profile.schoolOrOrganization,
            gradeLevel: profileRow?.grade_level || localMatch?.profile.gradeLevel,
            avatarUrl:
              profileRow?.avatar_url ||
              localMatch?.profile.avatarUrl ||
              (resolvedRole === 'teacher'
                ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                : resolvedRole === 'parent'
                ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80'
                : 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80'),
            totalStars: profileRow?.total_stars !== undefined ? profileRow.total_stars : (localMatch?.profile.totalStars || 0),
            enrolledCourseIds: ['course-digital-literacy-1'],
          };

          // If no profile row existed yet in public.profiles, create it now!
          if (!profileRow) {
            try {
              await supabase.from('profiles').upsert([
                {
                  id: data.user.id,
                  email: normalizedEmail,
                  display_name: profile.displayName,
                  role: resolvedRole,
                  approval_status: approvalStatus,
                  school_organization: profile.schoolOrOrganization,
                  grade_level: profile.gradeLevel,
                  age_segment: profile.ageSegment,
                  total_stars: profile.totalStars,
                },
              ]);
            } catch {}
          }

          // Security: Save account without plain-text password
          saveAccount({
            email: normalizedEmail,
            profile,
          });

          persistUser(profile);
          setIsLoading(false);
          return { success: true, role: resolvedRole };
        } else if (error) {
          // Check if this is a pre-seeded demo credential before rejecting
          const demoRole = Object.keys(DEMO_CREDENTIALS).find(
            (k) => DEMO_CREDENTIALS[k as keyof typeof DEMO_CREDENTIALS].email.toLowerCase() === normalizedEmail
          ) as keyof typeof DEMO_CREDENTIALS | undefined;

          if (!demoRole || DEMO_CREDENTIALS[demoRole].pass !== cleanPassword) {
            setIsLoading(false);
            if (targetRole === 'admin') {
              return { success: false, error: 'Access Denied: Invalid administrator credentials.' };
            }
            if (targetRole === 'teacher') {
              return { success: false, error: 'Invalid teacher credentials. Please verify your email and password.' };
            }
            return {
              success: false,
              error: 'Your email or password is incorrect. Please check your details and try again.',
            };
          }
        }
      } catch (err: any) {
        console.warn('Supabase auth network notice:', err);
      }
    }

    // 4. Demo and Local Fallback Credentials
    if (normalizedEmail) {
      const demoRole = Object.keys(DEMO_CREDENTIALS).find(
        (k) => DEMO_CREDENTIALS[k as keyof typeof DEMO_CREDENTIALS].email.toLowerCase() === normalizedEmail
      ) as keyof typeof DEMO_CREDENTIALS | undefined;

      if (demoRole && DEMO_CREDENTIALS[demoRole].pass === cleanPassword) {
        const canonicalDemoRole = demoRole === 'student' ? 'student' : demoRole === 'parent' ? 'parent' : demoRole === 'teacher' ? 'teacher' : 'admin';
        if (targetRole === 'admin' && canonicalDemoRole !== 'admin') {
          setIsLoading(false);
          return {
            success: false,
            error: 'Access Denied: Platform administrator credentials required.',
          };
        }
        const profile = localMatch ? localMatch.profile : (
          canonicalDemoRole === 'admin' ? MOCK_ADMIN :
          canonicalDemoRole === 'teacher' ? MOCK_TEACHER :
          canonicalDemoRole === 'parent' ? MOCK_PARENT :
          MOCK_CURRENT_USER
        );
        persistUser(profile);
        setIsLoading(false);
        return { success: true, role: profile.role };
      }

      // If user is trying to log in as admin without valid admin credentials
      if (targetRole === 'admin') {
        setIsLoading(false);
        return {
          success: false,
          error: 'Access Denied: Invalid administrator credentials.',
        };
      }

      // If user is trying to log in as teacher without a registered account
      if (targetRole === 'teacher') {
        setIsLoading(false);
        return {
          success: false,
          error: 'No approved teacher account found with this email. Teachers must submit an application and receive administrator approval before signing in.',
        };
      }

      // If user entered valid format but credentials could not be verified by Supabase Auth:
      setIsLoading(false);
      return {
        success: false,
        error: 'Your email or password is incorrect. Please check your details and try again.',
      };
    }

    // 5. Clean guest login when no email provided
    const fallbackTarget: UserRole = targetRole || 'student';
    if (fallbackTarget === 'admin') {
      setIsLoading(false);
      return {
        success: false,
        error: 'Administrator console requires valid administrator credentials.',
      };
    }

    if (fallbackTarget === 'teacher') {
      setIsLoading(false);
      return {
        success: false,
        error: 'Teacher accounts require administrator approval. Please sign in with your approved educator credentials or submit an application.',
      };
    }

    const fallbackProfile: UserProfile = {
      id: `user-guest-${Date.now()}`,
      email: `${fallbackTarget}@deaflms.org`,
      displayName: fallbackTarget === 'parent' ? 'Guest Adult Learner' : 'Guest Individual Learner',
      role: fallbackTarget,
      approvalStatus: 'approved',
      ageSegment: '9-12',
      avatarUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80',
      totalStars: 0,
      enrolledCourseIds: ['course-digital-literacy-1'],
    };

    persistUser(fallbackProfile);
    setIsLoading(false);
    return { success: true, role: fallbackTarget };
  };

  const sendMagicLink = async (email: string) => {
    if (!isSupabaseConfigured || !supabase) {
      return { success: false, error: 'Email sign-in requires Supabase to be configured.' };
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) return { success: false, error: 'Enter your email address first.' };
    const { error } = await supabase.auth.signInWithOtp({
      email: normalizedEmail,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    return error ? { success: false, error: error.message } : { success: true };
  };

  const completeMagicLinkLogin = async (targetRole?: UserRole) => {
    if (!isSupabaseConfigured || !supabase) return { success: false, error: 'Supabase is not configured.' };
    setIsLoading(true);
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !sessionData.session?.user) return { success: false, error: 'This sign-in link is invalid or has expired. Request a new one.' };
      const authUser = sessionData.session.user;
      const normalizedEmail = (authUser.email || '').toLowerCase();
      const localMatch = getStoredAccounts().find((account) => account.email.toLowerCase() === normalizedEmail);
      const { data: profileRow, error: profileError } = await supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle();
      if (profileError) return { success: false, error: 'Could not load your DeafLMS profile. Please try again.' };
      const resolvedRole = canonicalRole(profileRow?.role) || canonicalRole(authUser.user_metadata?.role) || canonicalRole(localMatch?.profile.role) || targetRole || 'student';
      if (targetRole && resolvedRole !== targetRole) return { success: false, error: 'This account does not have access to the selected portal.' };
      const approvalStatus = profileRow?.approval_status || localMatch?.profile.approvalStatus || 'approved';
      if (resolvedRole === 'teacher' && approvalStatus !== 'approved') return { success: false, error: approvalStatus === 'pending' ? 'Your teacher account is pending administrator approval.' : 'Your teacher registration was not approved. Please contact platform administration.' };
      const profile: UserProfile = {
        id: authUser.id, email: authUser.email || normalizedEmail,
        displayName: profileRow?.display_name || authUser.user_metadata?.display_name || localMatch?.profile.displayName || normalizedEmail.split('@')[0],
        role: resolvedRole, approvalStatus,
        ageSegment: profileRow?.age_segment || localMatch?.profile.ageSegment || '9-12',
        customAge: profileRow?.custom_age || localMatch?.profile.customAge,
        schoolOrOrganization: profileRow?.school_organization || profileRow?.school_or_organization || localMatch?.profile.schoolOrOrganization,
        gradeLevel: profileRow?.grade_level || localMatch?.profile.gradeLevel,
        avatarUrl: profileRow?.avatar_url || localMatch?.profile.avatarUrl,
        totalStars: profileRow?.total_stars ?? localMatch?.profile.totalStars ?? 0,
        enrolledCourseIds: localMatch?.profile.enrolledCourseIds || ['course-digital-literacy-1'],
      };
      persistUser(profile);
      return { success: true, role: resolvedRole };
    } catch {
      return { success: false, error: 'Could not complete email sign-in. Please request a new link.' };
    } finally { setIsLoading(false); }
  };

  const resetPassword = async (email: string): Promise<{ success: boolean; error?: string }> => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }

    if (isSupabaseConfigured && supabase) {
      try {
        const redirectTo =
          typeof window !== 'undefined'
            ? `${window.location.origin}/auth/callback?type=recovery`
            : undefined;

        const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
          redirectTo,
        });

        if (error) {
          console.warn('Supabase password reset notice:', error.message);
          return { success: false, error: error.message };
        }
      } catch (err: any) {
        console.warn('Password reset network notice:', err);
      }
    }

    // Always succeed generically to prevent email enumeration
    return { success: true };
  };

  const updatePassword = async (newPassword: string): Promise<{ success: boolean; error?: string }> => {
    const cleanPassword = (newPassword || '').trim();
    if (cleanPassword.length < 8) {
      return { success: false, error: 'Your password must be at least 8 characters.' };
    }

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.auth.updateUser({
          password: cleanPassword,
        });

        if (error) {
          return { success: false, error: error.message };
        }
      } catch (err: any) {
        return { success: false, error: err?.message || 'Failed to update password.' };
      }
    }

    return { success: true };
  };

  const signup = async (
    displayName: string,
    email: string,
    role: UserRole,
    password?: string,
    ageSegment?: AgeSegment,
    customAge?: number,
    schoolOrOrganization?: string
  ): Promise<{ success: boolean; error?: string; pendingApproval?: boolean; needsEmailConfirmation?: boolean }> => {
    setIsLoading(true);
    const normalizedEmail = email.trim().toLowerCase();
    const cleanPassword = (password || '').trim();
    const canonical = canonicalRole(role);

    // Validate Full Name
    if (!displayName || !displayName.trim()) {
      setIsLoading(false);
      return { success: false, error: 'Please enter your full name.' };
    }

    // Validate Email Format
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setIsLoading(false);
      return { success: false, error: 'Please enter a valid email address.' };
    }

    // Validate Password Length (Minimum 8 Characters)
    if (!cleanPassword || cleanPassword.length < 8) {
      setIsLoading(false);
      return { success: false, error: 'Your password must be at least 8 characters.' };
    }

    // Prevent public creation of admin accounts
    if (canonical === 'admin') {
      setIsLoading(false);
      return {
        success: false,
        error: 'Administrator accounts cannot be created via public registration.',
      };
    }

    // Prevent public creation of teacher accounts
    if (canonical === 'teacher') {
      setIsLoading(false);
      return {
        success: false,
        error: 'Teacher accounts cannot be created via public registration. Educator access requires school partnership onboarding or an administrator invitation.',
      };
    }

    const calculatedSegment: AgeSegment =
      ageSegment ||
      (customAge
        ? customAge <= 8
          ? '6-8'
          : customAge <= 12
          ? '9-12'
          : customAge <= 17
          ? '13-17'
          : '18+'
        : '9-12');

    let assignedUserId = `user-${Date.now()}`;
    let needsEmailConfirmation = false;

    // 1. Call server-side registration endpoint (/api/auth/register)
    if (typeof window !== 'undefined') {
      try {
        const regRes = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            displayName: displayName.trim(),
            email: normalizedEmail,
            password: cleanPassword,
            role: canonical,
            schoolOrOrganization: schoolOrOrganization?.trim(),
            gradeLevel: canonical === 'student' ? 'Primary / Visual Learner' : undefined,
            ageSegment: calculatedSegment,
            customAge,
          }),
        });

        const regJson = await regRes.json();
        if (regJson.success && regJson.user?.id) {
          assignedUserId = regJson.user.id;
        } else if (!regJson.success && regJson.error) {
          setIsLoading(false);
          const isDuplicate =
            regJson.error.toLowerCase().includes('already exist') ||
            regJson.error.toLowerCase().includes('already registered');
          return {
            success: false,
            error: isDuplicate
              ? 'An account may already exist. Try signing in or resetting your password.'
              : regJson.error,
          };
        }
      } catch (e) {
        console.warn('Server registration sync notice:', e);
      }
    }

    // 2. Also register via client Supabase Auth if online
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: authData, error: authErr } = await supabase.auth.signUp({
          email: normalizedEmail,
          password: cleanPassword,
          options: {
            data: {
              display_name: displayName.trim(),
              role: canonical,
              school_organization: schoolOrOrganization?.trim(),
              age_segment: calculatedSegment,
            },
          },
        });

        if (authErr) {
          if (authErr.message?.toLowerCase().includes('already registered')) {
            setIsLoading(false);
            return {
              success: false,
              error: 'An account may already exist. Try signing in or resetting your password.',
            };
          }
        } else if (authData?.user) {
          assignedUserId = authData.user.id;
          // In Supabase, if email confirmation is enabled, session is null or confirmation pending
          if (!authData.session && !authData.user.confirmed_at) {
            needsEmailConfirmation = true;
          }

          // Direct client sync to public.profiles ensuring database persistence
          try {
            await supabase.from('profiles').upsert([
              {
                id: authData.user.id,
                email: normalizedEmail,
                display_name: displayName.trim(),
                role: canonical,
                approval_status: 'approved',
                school_organization: schoolOrOrganization?.trim(),
                grade_level: canonical === 'student' ? 'Primary / Visual Learner' : undefined,
                age_segment: calculatedSegment,
                custom_age: customAge || null,
                total_stars: canonical === 'student' ? 10 : 0,
              },
            ]);
          } catch (upsertErr) {
            console.warn('Client profile sync notice:', upsertErr);
          }
        }
      } catch (err) {
        console.warn('Client Supabase auth signup notice:', err);
      }
    }

    const newProfile: UserProfile = {
      id: assignedUserId,
      email: normalizedEmail,
      displayName: displayName.trim() || normalizedEmail.split('@')[0],
      role: canonical,
      ageSegment: calculatedSegment,
      customAge,
      schoolOrOrganization: schoolOrOrganization?.trim(),
      gradeLevel: canonical === 'student' ? 'Primary / Visual Learner' : undefined,
      approvalStatus: 'approved',
      avatarUrl:
        canonical === 'parent'
          ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80',
      totalStars: canonical === 'student' ? 10 : 0,
      enrolledCourseIds: ['course-digital-literacy-1'],
    };

    // Save account to local store WITHOUT plain-text password
    saveAccount({
      email: normalizedEmail,
      profile: newProfile,
    });

    if (typeof window !== 'undefined') {
      localStorage.setItem('deaflms_selected_age_segment', calculatedSegment);
      if (customAge) {
        localStorage.setItem('deaflms_custom_age', String(customAge));
      }
    }

    // Students and Adult Learners are logged in immediately upon registration
    persistUser(newProfile);
    setIsLoading(false);
    return { success: true, pendingApproval: false, needsEmailConfirmation };
  };

  const approveTeacher = async (emailOrId: string): Promise<boolean> => {
    try {
      const accounts = getStoredAccounts();
      const updated = accounts.map((acc) => {
        if (
          acc.email.toLowerCase() === emailOrId.toLowerCase() ||
          acc.profile.id === emailOrId
        ) {
          return {
            ...acc,
            profile: {
              ...acc.profile,
              approvalStatus: 'approved' as const,
            },
          };
        }
        return acc;
      });
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(updated));

      // Sync approval status to Supabase PostgreSQL
      if (isSupabaseConfigured && supabase) {
        try {
          await supabase
            .from('profiles')
            .update({ approval_status: 'approved' })
            .or(`id.eq.${emailOrId},email.eq.${emailOrId.toLowerCase()}`);
        } catch (e) {
          console.warn('Supabase teacher approval sync notice:', e);
        }
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('deaflms_data_updated'));
      }
      return true;
    } catch {
      return false;
    }
  };

  const rejectTeacher = async (emailOrId: string): Promise<boolean> => {
    try {
      const accounts = getStoredAccounts();
      const updated = accounts.map((acc) => {
        if (
          acc.email.toLowerCase() === emailOrId.toLowerCase() ||
          acc.profile.id === emailOrId
        ) {
          return {
            ...acc,
            profile: {
              ...acc.profile,
              approvalStatus: 'rejected' as const,
            },
          };
        }
        return acc;
      });
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(updated));

      // Sync rejection status to Supabase PostgreSQL
      if (isSupabaseConfigured && supabase) {
        try {
          await supabase
            .from('profiles')
            .update({ approval_status: 'rejected' })
            .or(`id.eq.${emailOrId},email.eq.${emailOrId.toLowerCase()}`);
        } catch (e) {
          console.warn('Supabase teacher rejection sync notice:', e);
        }
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('deaflms_data_updated'));
      }
      return true;
    } catch {
      return false;
    }
  };

  const getPendingTeachers = (): RegisteredAccount[] => {
    const accounts = getStoredAccounts();
    return accounts.filter(
      (a) => a.profile.role === 'teacher' && a.profile.approvalStatus === 'pending'
    );
  };

  const logout = () => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.signOut().catch(() => {});
    }
    persistUser(null);
  };

  const quickLogin = (targetRole: UserRole) => {
    if (targetRole === 'student') persistUser(MOCK_CURRENT_USER);
    if (targetRole === 'parent') persistUser(MOCK_PARENT);
    if (targetRole === 'teacher') persistUser(MOCK_TEACHER);
    if (targetRole === 'admin') persistUser(MOCK_ADMIN);
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    persistUser(updated);

    if (user.email) {
      const accounts = getStoredAccounts();
      const match = accounts.find((a) => a.email.toLowerCase() === user.email.toLowerCase());
      if (match) {
        saveAccount({
          ...match,
          profile: updated,
        });
      }
    }

    // Sync onboarding and profile updates to Supabase PostgreSQL cloud in real time
    if (isSupabaseConfigured && supabase && user?.id) {
      const payload: any = {};
      if (updates.displayName !== undefined) payload.display_name = updates.displayName;
      if (updates.ageSegment !== undefined) payload.age_segment = updates.ageSegment;
      if (updates.customAge !== undefined) payload.custom_age = updates.customAge;
      if (updates.educationStage !== undefined) payload.education_stage = updates.educationStage;
      if (updates.interfaceMode !== undefined) payload.interface_mode = updates.interfaceMode;
      if (updates.signLanguage !== undefined) payload.sign_language = updates.signLanguage;
      if (updates.schoolOrOrganization !== undefined) payload.school_organization = updates.schoolOrOrganization;
      if (updates.gradeLevel !== undefined) payload.grade_level = updates.gradeLevel;
      if (updates.totalStars !== undefined) payload.total_stars = updates.totalStars;
      if (updates.avatarUrl !== undefined) payload.avatar_url = updates.avatarUrl;
      payload.updated_at = new Date().toISOString();

      supabase
        .from('profiles')
        .update(payload)
        .eq('id', user.id)
        .then(({ error }: any) => {
          if (error) console.warn('Supabase profile update sync notice:', error.message);
        })
        .catch((err: any) => console.warn('Supabase profile update network notice:', err));
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('deaflms_data_updated'));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || 'student',
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        sendMagicLink,
        completeMagicLinkLogin,
        signup,
        logout,
        quickLogin,
        updateProfile,
        approveTeacher,
        rejectTeacher,
        getPendingTeachers,
        resetPassword,
        updatePassword,
        demoCredentials: DEMO_CREDENTIALS,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
