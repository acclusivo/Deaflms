import { NextRequest, NextResponse } from 'next/server';
import { saveServerUser, StoredUserAccount } from '@/lib/server/user-store';
import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';
import { canonicalRole } from '@/lib/role-utils';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      displayName,
      email,
      password,
      role = 'student',
      schoolOrOrganization,
      gradeLevel,
      ageSegment,
      customAge,
    } = body;

    const canonical = canonicalRole(role);

    // Reject public admin account creation
    if (canonical === 'admin') {
      return NextResponse.json(
        { success: false, error: 'Administrator accounts cannot be created via public registration.' },
        { status: 403 }
      );
    }

    // Reject public teacher account creation
    if (canonical === 'teacher') {
      return NextResponse.json(
        {
          success: false,
          error: 'Teacher accounts cannot be created via public registration. Educator access requires school partnership onboarding or an administrator invitation.',
        },
        { status: 403 }
      );
    }

    if (!email || typeof email !== 'string' || !displayName || typeof displayName !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Valid email and display name are required' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const cleanDisplayName = displayName.trim();
    const cleanPassword = (password || '').trim();

    if (cleanPassword.length < 8) {
      return NextResponse.json(
        { success: false, error: 'Your password must be at least 8 characters.' },
        { status: 400 }
      );
    }

    let assignedUserId = body.id || `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    // 1. Supabase Cloud PostgreSQL Authentication & Profiles Sync
    if (isSupabaseConfigured && supabase) {
      try {
        // Attempt Supabase Auth user registration
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password: cleanPassword,
          options: {
            data: {
              display_name: cleanDisplayName,
              role,
              school_organization: schoolOrOrganization?.trim(),
              grade_level: gradeLevel?.trim(),
              age_segment: ageSegment || '9-12',
            },
          },
        });

        if (!authError && authData?.user?.id) {
          assignedUserId = authData.user.id;
        } else if (authError?.message?.includes('already registered')) {
          return NextResponse.json(
            {
              success: false,
              error: 'An account may already exist. Try signing in or resetting your password.',
            },
            { status: 409 }
          );
        }

        // Upsert into public.profiles using verified Supabase schema
        if (authData?.user?.id) {
          const profilePayload = {
            id: authData.user.id,
            email: normalizedEmail,
            display_name: cleanDisplayName,
            role: canonical,
            approval_status: 'approved',
            school_organization: schoolOrOrganization?.trim(),
            grade_level: gradeLevel?.trim() || (canonical === 'student' ? 'Primary / Visual Learner' : undefined),
            age_segment: ageSegment || '9-12',
            custom_age: customAge || null,
            total_stars: canonical === 'student' ? 10 : 0,
          };

          const { error: profileError } = await supabase
            .from('profiles')
            .upsert([profilePayload]);

          if (profileError) {
            console.warn('Supabase profile upsert warning:', profileError.message);
          }
        }
      } catch (err) {
        console.warn('Supabase remote registration sync notice:', err);
      }
    }

    // 2. Save into server-side shared user store
    const newUser: StoredUserAccount = {
      id: assignedUserId,
      email: normalizedEmail,
      displayName: cleanDisplayName,
      role: canonical,
      approvalStatus: 'approved',
      schoolOrOrganization: schoolOrOrganization?.trim(),
      gradeLevel: gradeLevel?.trim() || (canonical === 'student' ? 'Primary / Visual Learner' : undefined),
      ageSegment: ageSegment || '9-12',
      avatarUrl:
        canonical === 'parent'
          ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80',
      totalStars: canonical === 'student' ? 10 : 0,
      enrolledCourseIds: ['course-digital-literacy-1'],
      createdAt: new Date().toISOString(),
    };

    saveServerUser(newUser);

    // 3. Return sanitized response
    return NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        email: newUser.email,
        displayName: newUser.displayName,
        role: newUser.role,
        approvalStatus: newUser.approvalStatus,
        schoolOrOrganization: newUser.schoolOrOrganization,
        gradeLevel: newUser.gradeLevel,
        ageSegment: newUser.ageSegment,
        avatarUrl: newUser.avatarUrl,
        totalStars: newUser.totalStars,
        enrolledCourseIds: newUser.enrolledCourseIds,
      },
      pendingApproval: false,
    });
  } catch (error: any) {
    console.error('Server registration error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal registration failure' },
      { status: 500 }
    );
  }
}
