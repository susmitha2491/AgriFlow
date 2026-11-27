'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth, useNotifications } from '@/context';
import {
  Sprout,
  LayoutDashboard,
  Trees,
  ShoppingBag,
  Warehouse,
  Coins,
  ReceiptText,
  Bell,
  UserCheck,
  Lock,
  LogOut,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function FarmerSidebar({ onCloseMobile }: { onCloseMobile?: () => void }) {
  const pathname = usePathname();
  const { user, profile, logout } = useAuth();
  const { unreadCount } = useNotifications();

  const navItems = [
    {
      title: 'Farmer Dashboard',
      href: '/dashboard',
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      title: 'My Crops & Health',
      href: '/crops',
      icon: <Trees className="w-5 h-5" />,
    },
    {
      title: 'Buy Certified Seeds',
      href: '/seed-store',
      icon: <ShoppingBag className="w-5 h-5" />,
    },
    {
      title: 'Warehouse & Storage',
      href: '/warehouses',
      icon: <Warehouse className="w-5 h-5" />,
    },
    {
      title: 'Grain Sales & Mandi',
      href: '/grain-sales',
      icon: <Coins className="w-5 h-5" />,
    },
    {
      title: 'Transactions & Payouts',
      href: '/transactions',
      icon: <ReceiptText className="w-5 h-5" />,
    },
    {
      title: 'Notifications',
      href: '/notifications',
      icon: <Bell className="w-5 h-5" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    {
      title: 'Profile & Bank KYC',
      href: '/profile',
      icon: <UserCheck className="w-5 h-5" />,
    },
    {
      title: 'Security & Password',
      href: '/settings',
      icon: <Lock className="w-5 h-5" />,
    },
  ];

  return (
    <aside className="w-72 h-full bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-harvest-500 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-black tracking-tight text-white">
                Agri<span className="text-brand-400">Flow</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider bg-brand-900 text-brand-300 px-1.5 py-0.5 rounded border border-brand-700/50">
                Farmer
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Farmer Portal</p>
          </div>
        </Link>
      </div>

      {/* Farmer Identity Card */}
      <div className="p-4 mx-3 my-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-600 to-emerald-800 text-white font-bold flex items-center justify-center text-base shrink-0 shadow-inner">
            {profile?.name ? profile.name.charAt(0).toUpperCase() : user?.name ? user.name.charAt(0).toUpperCase() : 'F'}
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-bold text-white truncate">
              {profile?.name || user?.name || 'Kisan Mitra'}
            </h4>
            <p className="text-xs text-brand-400 truncate font-medium">
              {profile?.farm_name || profile?.village || 'Verified Farmer'}
            </p>
          </div>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto no-scrollbar">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={cn(
                'flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group',
                isActive
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
              )}
            >
              <div className="flex items-center gap-3 truncate">
                <span className={cn('shrink-0 transition-colors', isActive ? 'text-white' : 'text-slate-400 group-hover:text-brand-400')}>
                  {item.icon}
                </span>
                <span className="truncate">{item.title}</span>
              </div>
              {item.badge !== undefined && (
                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-red-500 text-white shrink-0 animate-pulse">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Footer Actions */}
      <div className="p-4 border-t border-slate-800 space-y-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5" />
            Public Website
          </span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
