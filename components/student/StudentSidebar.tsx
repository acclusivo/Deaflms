'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  BookOpen,
  Award,
  BarChart3,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Star,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export function StudentSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  // Core navigation items requested by product specification
  const navItems = [
    {
      title: 'Home',
      href: '/student/dashboard',
      icon: Home,
      exact: true,
    },
    {
      title: 'My Courses',
      href: '/student/courses',
      icon: BookOpen,
      exact: false,
    },
    {
      title: 'My Progress',
      href: '/student/progress',
      icon: Award,
      exact: false,
    },
    {
      title: 'Analytics',
      href: '/student/analytics',
      icon: BarChart3,
      exact: false,
    },
  ];

  const bottomItems = [
    {
      title: 'Profile & Settings',
      href: '/student/profile',
      icon: Settings,
    },
    {
      title: 'Help & Support',
      href: '/support',
      icon: HelpCircle,
    },
  ];

  const isItemActive = (href: string, exact: boolean) => {
    if (exact) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(href + '/');
  };

  return (
    <>
      {/* Mobile Top Bar Navigation Drawer Trigger */}
      <div className="md:hidden bg-white border-b border-[#E2E8F0] px-4 py-2.5 flex items-center justify-between sticky top-16 z-30">
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-xs font-bold text-[#1F2937] hover:bg-[#F1F5F9] interactive-target"
          aria-label={mobileOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
        >
          {mobileOpen ? <X className="w-4 h-4 text-[#1F2937]" /> : <Menu className="w-4 h-4 text-[#1F2937]" />}
          <span>{mobileOpen ? 'Close Menu' : 'Learner Menu'}</span>
        </button>

        {/* Quick Star Counter Badge for Child */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF7E8] border border-[#F4B942]/40 text-[#8F6010] text-xs font-black">
          <Star className="w-3.5 h-3.5 fill-[#F4B942] text-[#F4B942]" />
          <span>{user?.totalStars || 0} Stars</span>
        </div>
      </div>

      {/* Mobile Slide-out Backdrop & Menu */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-xs animate-fade-in"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-72 max-w-[85%] h-full bg-white shadow-2xl flex flex-col justify-between p-5 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-[#64748B] uppercase tracking-wider">Learner Portal</div>
                  <div className="text-sm font-black text-[#00177D] truncate max-w-[180px]">
                    {user?.displayName || 'Child Learner'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1 rounded-lg text-[#64748B] hover:text-[#1F2937] interactive-target"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Navigation List */}
              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const active = isItemActive(item.href, item.exact);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-all interactive-target ${
                        active
                          ? 'bg-[#00177D] text-white shadow-xs'
                          : 'text-[#64748B] hover:text-[#00177D] hover:bg-[#F0F5FC]'
                      }`}
                    >
                      <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-white' : 'text-[#64748B]'}`} />
                      <span>{item.title}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Links */}
            <div className="border-t border-[#E2E8F0] pt-4 space-y-1.5">
              {bottomItems.map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition interactive-target ${
                      active ? 'bg-[#F0F5FC] text-[#00177D]' : 'text-[#64748B] hover:text-[#1F2937] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-[#64748B]" />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden md:flex flex-col justify-between bg-white border-r border-[#E2E8F0] transition-all duration-200 shrink-0 select-none ${
          collapsed ? 'w-20' : 'w-64'
        }`}
        role="navigation"
        aria-label="Student portal navigation"
      >
        <div className="p-4 space-y-6">
          {/* Header row: Learner Badge & Collapse Toggle */}
          <div className="flex items-center justify-between px-2 pt-2">
            {!collapsed && (
              <div className="flex items-center gap-2 truncate">
                <div className="w-8 h-8 rounded-xl bg-[#E6F4F6] text-[#087F8C] flex items-center justify-center font-black text-sm shrink-0">
                  {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'L'}
                </div>
                <div className="truncate">
                  <div className="text-[10px] font-black uppercase tracking-wider text-[#087F8C]">Student</div>
                  <div className="text-xs font-bold text-[#1F2937] truncate max-w-[130px]">
                    {user?.displayName || 'Learner'}
                  </div>
                </div>
              </div>
            )}

            {collapsed && (
              <div className="w-8 h-8 rounded-xl bg-[#E6F4F6] text-[#087F8C] flex items-center justify-center font-black text-sm mx-auto">
                {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'L'}
              </div>
            )}

            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#1F2937] hover:bg-[#F1F5F9] transition interactive-target"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand' : 'Collapse'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Primary Navigation List */}
          <nav className="space-y-1.5" aria-label="Main menu">
            {navItems.map((item) => {
              const active = isItemActive(item.href, item.exact);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.title : undefined}
                  className={`flex items-center gap-3 rounded-xl transition-all font-bold text-sm interactive-target ${
                    collapsed ? 'justify-center p-3' : 'px-3.5 py-3'
                  } ${
                    active
                      ? 'bg-[#00177D] text-white shadow-xs'
                      : 'text-[#64748B] hover:text-[#00177D] hover:bg-[#F0F5FC]'
                  }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-white' : 'text-[#64748B]'}`} />
                  {!collapsed && <span className="truncate">{item.title}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Support & Settings Navigation */}
        <div className="p-4 border-t border-[#E2E8F0] space-y-1.5">
          {bottomItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.title : undefined}
                className={`flex items-center gap-3 rounded-xl transition text-xs font-semibold interactive-target ${
                  collapsed ? 'justify-center p-2.5' : 'px-3 py-2.5'
                } ${
                  active
                    ? 'bg-[#F0F5FC] text-[#00177D] font-bold'
                    : 'text-[#64748B] hover:text-[#1F2937] hover:bg-[#F8FAFC]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 text-[#64748B]" />
                {!collapsed && <span className="truncate">{item.title}</span>}
              </Link>
            );
          })}
        </div>
      </aside>
    </>
  );
}
