import { NextRequest } from 'next/server';
import { requestAuth } from '@/lib/server/request-auth';
import { NextResponse } from 'next/server';
import { getServerStoredUsers, StoredUserAccount } from '@/lib/server/user-store';
import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const {db,user}=await requestAuth(req);
    const {data:profile}=await db.from('profiles').select('role,approval_status').eq('id',user.id).single();
    if(profile?.role!=='admin'||profile?.approval_status!=='approved')return NextResponse.json({error:'Forbidden'},{status:403});

    const supabase = db;
    const isSupabaseConfigured = true;
    const userMap = new Map<string, any>();

    // 1. Load baseline server stored users (demo/fallback accounts)
    const serverUsers = getServerStoredUsers();
    serverUsers.forEach((u) => {
      if (u && u.email) {
        userMap.set(u.email.toLowerCase(), {
          ...u,
          isRealRegistration: false,
          onboardingCompleted: true,
          educationStage: 'jss',
          interfaceMode: 'explorer',
          signLanguage: 'NSL',
        });
      }
    });

    // 2. Fetch live progress from Supabase to compute actual activity & completion
    const progressByUser = new Map<string, { completedCount: number; lastActive?: string }>();
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: progData } = await supabase
          .from('student_progress')
          .select('*')
          .order('completed_at', { ascending: false });

        if (Array.isArray(progData)) {
          progData.forEach((pr: any) => {
            const uid = pr.student_id;
            if (uid) {
              const current = progressByUser.get(uid) || { completedCount: 0 };
              if (pr.completed) current.completedCount += 1;
              if (!current.lastActive && pr.completed_at) {
                current.lastActive = pr.completed_at;
              }
              progressByUser.set(uid, current);
            }
          });
        }
      } catch (e) {
        console.warn('Notice: Could not load live student_progress:', e);
      }
    }

    // 3. Fetch live profiles from Supabase PostgreSQL (Single Source of Truth)
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && Array.isArray(data)) {
          data.forEach((p: any) => {
            if (p && p.email) {
              const emailKey = p.email.toLowerCase();
              const existing = userMap.get(emailKey);
              const userProg = progressByUser.get(p.id) || { completedCount: 0 };

              // Determine if onboarding has been completed
              // Considered completed if education_stage, interface_mode, or sign_language are set
              const hasCompletedOnboarding = Boolean(
                p.education_stage && p.interface_mode && p.sign_language
              );

              // Distinguish real live registered users from baseline seed accounts
              const isDemoSeed =
                emailKey.includes('@deaflms.org') &&
                ['chioma.florence', 'victor.oricha', 'test_student_probe'].some((prefix) =>
                  emailKey.startsWith(prefix)
                );

              userMap.set(emailKey, {
                id: p.id,
                email: p.email,
                displayName: p.display_name || p.displayName || p.email.split('@')[0],
                role: p.role,
                approvalStatus: p.approval_status || p.approvalStatus || 'approved',
                schoolOrOrganization:
                  p.school_organization || p.school_or_organization || existing?.schoolOrOrganization,
                gradeLevel: p.grade_level || p.gradeLevel || existing?.gradeLevel,
                ageSegment: p.age_segment || p.ageSegment || existing?.ageSegment || '9-12',
                customAge: p.custom_age || existing?.customAge,
                educationStage: p.education_stage || existing?.educationStage || 'jss',
                interfaceMode: p.interface_mode || existing?.interfaceMode || 'explorer',
                signLanguage: p.sign_language || existing?.signLanguage || 'NSL',
                avatarUrl:
                  p.avatar_url ||
                  existing?.avatarUrl ||
                  'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80',
                totalStars: p.total_stars !== undefined ? p.total_stars : (existing?.totalStars || 0),
                enrolledCourseIds: p.enrolled_course_ids || existing?.enrolledCourseIds || ['course-digital-literacy-1'],
                createdAt: p.created_at || existing?.createdAt || new Date().toISOString(),
                updatedAt: p.updated_at || existing?.updatedAt,
                onboardingCompleted: hasCompletedOnboarding,
                isRealRegistration: !isDemoSeed,
                completedLessonsCount: userProg.completedCount || 0,
                lastActive: userProg.lastActive || p.updated_at || p.created_at,
              });
            }
          });
        }
      } catch (err) {
        console.warn('Error fetching Supabase profiles in /api/auth/users:', err);
      }
    }

    const mergedUsers = Array.from(userMap.values());

    return NextResponse.json({
      success: true,
      users: mergedUsers,
      count: mergedUsers.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch users' },
      { status: 500 }
    );
  }
}
