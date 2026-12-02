'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Activity,
  CreditCard,
  Layers,
  Settings,
  LogOut,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

interface NavGroup {
  groupTitle: string;
  items: {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    exact?: boolean;
    badge?: string;
    badgeVariant?: 'amber' | 'emerald' | 'blue';
    tag?: string;
    description: string;
  }[];
}

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, getPendingTeachers } = useAuth();

  const [pendingCount, setPendingCount] = useState<number>(0);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    OVERVIEW: true,
    PEOPLE: true,
    'LEARNING MANAGEMENT': true,
    'LEARNING MONITORING': true,
    FINANCE: true,
    'PLATFORM MANAGEMENT': true,
  });

  useEffect(() => {
    if (getPendingTeachers) {
      try {
        const pending = getPendingTeachers();
        setPendingCount(pending.length);
      } catch (e) {
        console.warn('Could not read pending teachers:', e);
      }
    }
  }, [getPendingTeachers, pathname]);

  const navGroups: NavGroup[] = [
    {
      groupTitle: 'OVERVIEW',
      items: [
        {
          label: 'Dashboard',
          href: '/admin/dashboard',
          icon: LayoutDashboard,
          exact: true,
          description: 'Platform KPIs & Live Intelligence',
        },
        {
          label: 'Investor Traction',
          href: '/admin/traction',
          icon: TrendingUp,
          exact: true,
          tag: 'Funders',
          description: 'Verified Signups & Impact Evidence',
        },
      ],
    },
    {
      groupTitle: 'PEOPLE',
      items: [
        {
          label: 'Learners',
          href: '/admin/dashboard#learners',
          icon: GraduationCap,
          exact: false,
          description: 'Individual & Adult Learner Roster',
        },
        {
          label: 'Teachers & Educators',
          href: '/admin/users',
          icon: Users,
          exact: false,
          badge: pendingCount > 0 ? `${pendingCount} Review` : undefined,
          badgeVariant: 'amber',
          description: 'Educator Approvals & Permissions',
        },
      ],
    },
    {
      groupTitle: 'LEARNING MANAGEMENT',
      items: [
        {
          label: 'Courses & Curriculum',
          href: '/admin/courses',
          icon: BookOpen,
          exact: false,
          description: 'Curriculum & Tier Audits',
        },
      ],
    },
    {
      groupTitle: 'LEARNING MONITORING',
      items: [
        {
          label: 'Progress & Activity',
          href: '/admin/dashboard#progress',
          icon: Activity,
          exact: false,
          description: 'Real-Time Completion Telemetry',
        },
      ],
    },
    {
      groupTitle: 'FINANCE',
      items: [
        {
          label: 'Payments & Revenue',
          href: '/admin/payments',
          icon: CreditCard,
          exact: false,
          description: 'Direct Bank & Selar Gateway',
        },
      ],
    },
    {
      groupTitle: 'PLATFORM MANAGEMENT',
      items: [
        {
          label: 'Content Studio',
          href: '/admin/content',
          icon: Layers,
          exact: false,
          tag: 'Sanity',
          description: 'Headless CMS & Media Assets',
        },
        {
          label: 'Settings & Security',
          href: '/admin/settings',
          icon: Settings,
          exact: false,
          description: 'System Engine & RBAC Policies',
        },
      ],
    },
  ];

  const handleLogout = () => {
    logout();
    router.push('/admin/login');
  };

  const isItemActive = (item: { href: string; exact?: boolean }) => {
    const basePath = item.href.split('#')[0];
    if (item.exact) {
      return pathname === basePath;
    }
    return pathname.startsWith(basePath);
  };

  const toggleGroup = (title: string) => {
    setOpenGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  return (
    <>
      {/* ========================================================================= */}
      {/* MOBILE HEADER BAR & DRAWER TRIGGER (visible on screens < md)               */}
      {/* ========================================================================= */}
      <div className="md:hidden sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-[#E5EAF3] px-4 py-2.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="p-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition"
            aria-label="Open administration navigation drawer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-xs font-black text-[#00177D] uppercase tracking-wider">
            Admin Console
          </span>
        </div>

        {pendingCount > 0 && (
          <Link
            href="/admin/users"
            className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black uppercase flex items-center gap-1"
          >
            <span>{pendingCount} Pending Review</span>
          </Link>
        )}
      </div>

      {/* Mobile Backdrop & Drawer */}
      {mobileDrawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col justify-between p-4 z-10 overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#00177D] text-white flex items-center justify-center font-black text-xs">
                    D
                  </div>
                  <span className="font-black text-sm text-[#00177D]">DeafLMS Admin</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                  aria-label="Close navigation"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation in Mobile Drawer */}
              <nav className="space-y-4">
                {navGroups.map((group) => (
                  <div key={group.groupTitle} className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-2 block">
                      {group.groupTitle}
                    </span>
                    {group.items.map((item) => {
                      const active = isItemActive(item);
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileDrawerOpen(false)}
                          className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                            active
                              ? 'bg-[#F0F4FA] text-[#00177D] font-black border border-[#1B4EA7]'
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon className="w-4 h-4 text-[#1B4EA7]" />
                            <span>{item.label}</span>
                          </div>
                          {item.badge && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-amber-100 text-amber-900 border border-amber-300">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </nav>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold hover:bg-red-100 transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DESKTOP VERTICAL SIDEBAR (sticky on md+ screens)                          */}
      {/* ========================================================================= */}
      <aside
        className={`hidden md:flex flex-col justify-between shrink-0 bg-white border-r border-[#E5EAF3] sticky top-16 h-[calc(100vh-4rem)] p-3 transition-all duration-300 ${
          isCollapsed ? 'w-20' : 'w-64 lg:w-72'
        }`}
      >
        <div className="space-y-4 overflow-y-auto scrollbar-none pr-0.5">
          {/* Header & Collapse Toggle */}
          <div className="flex items-center justify-between px-2 pt-1 border-b border-slate-100 pb-3">
            {!isCollapsed && (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <h2 className="text-xs font-black uppercase tracking-wider text-[#00177D]">
                  Admin Workspace
                </h2>
              </div>
            )}
            <button
              type="button"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition mx-auto"
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="w-4 h-4 text-[#1B4EA7]" />
              ) : (
                <PanelLeftClose className="w-4 h-4 text-slate-500" />
              )}
            </button>
          </div>

          {/* Grouped Navigation */}
          <nav className="space-y-3.5" aria-label="Administrator Navigation">
            {navGroups.map((group) => {
              const isOpen = openGroups[group.groupTitle] !== false;

              return (
                <div key={group.groupTitle} className="space-y-1">
                  {!isCollapsed ? (
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.groupTitle)}
                      className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400 hover:text-slate-600 transition"
                    >
                      <span>{group.groupTitle}</span>
                      {isOpen ? (
                        <ChevronDown className="w-3 h-3 text-slate-300" />
                      ) : (
                        <ChevronRight className="w-3 h-3 text-slate-300" />
                      )}
                    </button>
                  ) : (
                    <div className="h-px bg-slate-100 my-2" />
                  )}

                  {(isOpen || isCollapsed) && (
                    <div className="space-y-1">
                      {group.items.map((item) => {
                        const active = isItemActive(item);
                        const Icon = item.icon;

                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            title={isCollapsed ? `${item.label} - ${item.description}` : undefined}
                            className={`group flex items-center justify-between rounded-xl transition interactive-target ${
                              isCollapsed ? 'p-2.5 justify-center' : 'px-3 py-2.5'
                            } ${
                              active
                                ? 'bg-[#F0F4FA] text-[#00177D] font-black border border-[#1B4EA7] shadow-xs'
                                : 'text-[#64748B] hover:text-[#1F2937] hover:bg-[#F5F7FC] border border-transparent'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition ${
                                  active
                                    ? 'bg-[#1B4EA7] text-white shadow-xs'
                                    : 'bg-[#F5F7FC] text-[#64748B] group-hover:bg-[#E5EAF3] group-hover:text-[#1F2937]'
                                }`}
                              >
                                <Icon className="w-3.5 h-3.5" />
                              </div>

                              {!isCollapsed && (
                                <div className="truncate">
                                  <div className="truncate text-xs font-bold text-[#1F2937] flex items-center gap-1.5">
                                    <span>{item.label}</span>
                                    {item.tag && (
                                      <span className="px-1.5 py-0.2 text-[8px] font-black uppercase rounded bg-[#E6F4F6] text-[#065A63] border border-[#CCEEF1]">
                                        {item.tag}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-[#64748B] font-medium truncate">
                                    {item.description}
                                  </div>
                                </div>
                              )}
                            </div>

                            {!isCollapsed && item.badge && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-[#FEF7E8] text-[#8F6010] border border-[#F4B942]/40 shrink-0">
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="pt-3 border-t border-[#E5EAF3] space-y-2">
          {!isCollapsed ? (
            <div className="flex items-center justify-between p-2 rounded-xl bg-[#F5F7FC] border border-[#E5EAF3]">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-[#00177D] text-white font-black text-xs flex items-center justify-center shrink-0">
                  {(user?.displayName || 'A').charAt(0).toUpperCase()}
                </div>
                <div className="truncate">
                  <div className="text-xs font-black text-[#1F2937] truncate">
                    {user?.displayName || 'Administrator'}
                  </div>
                  <div className="text-[10px] text-[#64748B] font-medium truncate">
                    Platform Admin
                  </div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
