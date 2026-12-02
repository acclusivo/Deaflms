import { requestAuth } from '@/lib/server/request-auth';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Next.js Edge Middleware — DeafLMS Role-Based Access Control & Portal Isolation
 * 
 * Strict Zero-Trust Rules:
 * 1. Admin portal (/admin/*) is isolated from public /login. Unauthenticated visitors redirect to /admin/login.
 * 2. Teacher portal (/teacher/*) is isolated. Unauthenticated visitors redirect to /teacher/login.
 * 3. Dedicated /admin/login and /teacher/login portals are accessible unauthenticated, but redirect active sessions.
 * 4. All admin API endpoints (/api/admin/*) require server-verified admin cookie.
 * 5. Public learner routes (/student/*, /profile) redirect unauthenticated visitors to public /login.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let roleCookie: string | undefined;
  try {
    const token=request.cookies.get('deaflms_session')?.value;
    const headers=new Headers(request.headers);
    if(token)headers.set('authorization','Bearer '+token);
    const {db,user}=await requestAuth(new Request(request.url,{headers}) as NextRequest);
    const {data}=await db.from('profiles').select('role,approval_status').eq('id',user.id).single();
    if(data?.approval_status==='approved')roleCookie=data.role;
  } catch {}


  const isStudentRoute = pathname.startsWith('/student');
  const isTeacherRoute = pathname.startsWith('/teacher');
  const isTeacherLogin = pathname === '/teacher/login';
  const isAdminRoute = pathname.startsWith('/admin');
  const isAdminLogin = pathname === '/admin/login';
  const isAdminApiRoute = pathname.startsWith('/api/admin');
  const isProfileRoute = pathname === '/profile';

  // 1. API Protection: Block unauthorized calls to administrative endpoints at the network edge
  if (isAdminApiRoute) {
    if (roleCookie !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Platform administrator privileges required.' },
        { status: 403 }
      );
    }
  }

  // 2. Dedicated Administrative Authentication Page (/admin/login)
  if (isAdminLogin) {
    // If an administrator is already logged in, redirect directly to dashboard
    if (roleCookie === 'admin') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
    // Allow unauthenticated visitors to access /admin/login
    return NextResponse.next();
  }

  // 3. Administrative Portal Routes (/admin/*)
  if (isAdminRoute) {
    // Unauthenticated: Redirect strictly to dedicated /admin/login
    if (!roleCookie) {
      const adminLoginUrl = new URL('/admin/login', request.url);
      adminLoginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(adminLoginUrl);
    }

    // Authenticated as non-admin: Deny access and redirect to respective portal dashboard
    if (roleCookie !== 'admin') {
      const dest = roleCookie === 'teacher' ? '/teacher/dashboard' : '/student/dashboard';
      return NextResponse.redirect(new URL(dest, request.url));
    }
  }

  // 4. Dedicated Teacher Authentication Page (/teacher/login)
  if (isTeacherLogin) {
    // If a teacher is already logged in, redirect directly to teacher dashboard
    if (roleCookie === 'teacher') {
      return NextResponse.redirect(new URL('/teacher/dashboard', request.url));
    }
    // Allow unauthenticated educators to access /teacher/login
    return NextResponse.next();
  }

  // 5. Teacher Portal Routes (/teacher/*)
  if (isTeacherRoute) {
    // Unauthenticated: Redirect strictly to dedicated /teacher/login
    if (!roleCookie) {
      const teacherLoginUrl = new URL('/teacher/login', request.url);
      teacherLoginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(teacherLoginUrl);
    }

    // Authenticated as non-teacher: Deny access and redirect to appropriate portal
    if (roleCookie !== 'teacher') {
      const dest = roleCookie === 'admin' ? '/admin/dashboard' : '/student/dashboard';
      return NextResponse.redirect(new URL(dest, request.url));
    }
  }

  // 6. Learner Protected Portals (/student/*, /profile)
  if (isStudentRoute || isProfileRoute) {
    // Unauthenticated: Redirect to public /login
    if (!roleCookie) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Role Cross-Portal Isolation
    if (isStudentRoute) {
      // Both student (individual) and parent (adult learner) access the learner portal
      if (roleCookie !== 'student' && roleCookie !== 'parent') {
        const dest = roleCookie === 'teacher' ? '/teacher/dashboard' : '/admin/dashboard';
        return NextResponse.redirect(new URL(dest, request.url));
      }
    }
  }

  // 7. Inject Zero-Trust Security Headers
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-url', request.url);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set('X-Portal-Isolation', 'enforced');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  return response;
}

export const config = {
  matcher: [
    '/student/:path*',
    '/teacher/:path*',
    '/admin/:path*',
    '/api/admin/:path*',
    '/profile',
  ],
};
