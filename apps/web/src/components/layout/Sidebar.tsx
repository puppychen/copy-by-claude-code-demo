'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  Users,
  FileText,
  Hospital,
  BookOpen,
  Bot,
  LogOut,
  Crown,
  Activity,
  Heart,
  Database,
  Phone,
  Info,
  Settings,
  History,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { signOut } from 'next-auth/react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    title: '貼心到宅平台',
    items: [
      { label: '儀表板', href: '/admin/dashboard', icon: LayoutDashboard },
      { label: '業務組別管理', href: '/admin/organizationManagement', icon: Building2 },
      { label: '帳號管理', href: '/admin/userManagement', icon: Users },
      { label: '案件管理', href: '/admin/caseManagement', icon: FileText },
    ],
  },
  {
    title: 'LINE官方帳號',
    items: [
      { label: '就醫資訊管理', href: '/admin/medicalOrganizationManagement', icon: Hospital },
      { label: '衛教資訊管理', href: '/admin/contentManagement', icon: BookOpen },
      { label: '聊天機器人', href: '/admin/robotManagement', icon: Bot },
      { label: '生理量測系統', href: '/admin/measurementManagement', icon: Activity },
      { label: 'BSRS系統', href: '/admin/bsrs', icon: Heart },
      { label: '備份管理', href: '/admin/databaseManagement', icon: Database },
      { label: '業務窗口資訊', href: '/admin/contact', icon: Phone },
      { label: '系統資訊', href: '/admin/systemInfo', icon: Info },
      { label: '開發者專區', href: '/admin/storyBoard', icon: Settings },
      { label: '系統編輯紀錄', href: '/admin/auditLog', icon: History },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  const handleLogout = () => {
    signOut({ callbackUrl: '/login' });
  };

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-[250px] bg-primary-500 text-white flex flex-col">
      {/* Logo */}
      <div className="p-4 border-b border-primary-400">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center">
            <span className="text-primary-500 font-bold text-lg">衛</span>
          </div>
          <div>
            <h1 className="font-bold text-sm">屏東縣政府衛生局</h1>
            <p className="text-xs text-primary-200">Public Health Bureau</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        {navSections.map((section) => (
          <div key={section.title} className="mb-6">
            <h2 className="px-4 mb-2 text-xs font-semibold text-primary-200 uppercase tracking-wider">
              {section.title}
            </h2>
            <ul className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        'flex items-center gap-3 px-4 py-3 text-sm transition-colors',
                        isActive
                          ? 'bg-primary-600 border-l-4 border-white'
                          : 'hover:bg-primary-600/50'
                      )}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-primary-400">
        <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-yellow-500 text-primary-900 rounded-full text-sm font-medium hover:bg-yellow-400 transition-colors mb-3">
          <Crown className="w-4 h-4" />
          總管理
        </button>
        <div className="text-xs text-primary-200 mb-3">
          <p>健康益友</p>
          <p className="font-medium text-white">健康益友</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-primary-200 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4" />
          登出
        </button>
      </div>
    </aside>
  );
}
