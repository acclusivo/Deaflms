'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, BookOpen, CreditCard, Layers, Settings, BarChart3, Menu } from 'lucide-react';
const items = [
  {label:'Overview',href:'/admin/dashboard',Icon:LayoutDashboard},
  {label:'Traction report',href:'/admin/traction',Icon:BarChart3},
  {label:'Accounts',href:'/admin/users',Icon:Users},
  {label:'Courses',href:'/admin/courses',Icon:BookOpen},
  {label:'Assessments',href:'/admin/assessments',Icon:BookOpen},
  {label:'Payments',href:'/admin/payments',Icon:CreditCard},
  {label:'Content studio',href:'/admin/content',Icon:Layers},
  {label:'Settings',href:'/admin/settings',Icon:Settings},
];
export function AdminSidebar() {
  const pathname = usePathname();
  const navigation = <nav aria-label="Administration" className="space-y-1">{items.map(({label,href,Icon})=>{
    const active=pathname===href || pathname.startsWith(href+'/');
    return <Link key={href} href={href} aria-current={active?'page':undefined} className={'flex min-h-11 items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 '+(active?'bg-blue-50 font-semibold text-[#00177D]':'text-slate-600 hover:bg-slate-100 hover:text-slate-900')}><Icon aria-hidden="true" className="h-[18px] w-[18px]"/>{label}</Link>;
  })}</nav>;
  return <><details key={pathname} className="border-b border-slate-200 bg-white px-5 py-2 md:hidden"><summary className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"><Menu aria-hidden="true" className="h-4 w-4"/>Administration menu</summary><div className="pb-3">{navigation}</div></details><aside className="hidden w-56 shrink-0 border-r border-slate-200 bg-white p-4 md:block"><p className="px-3 pb-5 pt-4 text-xs font-semibold uppercase tracking-widest text-slate-500">Workspace</p>{navigation}<div className="mt-10 border-t border-slate-200 px-3 pt-5 text-xs leading-5 text-slate-500">Acclusivo DeafLMS<br/>Administration</div></aside></>;
}
