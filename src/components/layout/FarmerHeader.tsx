'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth, useNotifications } from '@/context';
import {
  Menu,
  Bell,
  User,
  PlusCircle,
  CloudSun,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui';

export function FarmerHeader({ onOpenMobile }: { onOpenMobile: () => void }) {
  const { user, profile } = useAuth();
  const { unreadCount } = useNotifications();

  return (
    <header className="sticky top-0 z-30 h-18 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between shadow-xs">
      {/* Left: Mobile Toggle & Farmer Greeting */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
          aria-label="Open Sidebar"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
              Namaste, {profile?.name || user?.name || 'Farmer'} 🙏
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200/60">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified Farmer
            </span>
          </div>
          <p className="text-xs text-slate-500 hidden sm:block">
            {profile?.district ? `${profile.district}, ${profile.state || 'India'}` : 'Sri Siva Sai Seeds Agricultural Network'}
          </p>
        </div>
      </div>

      {/* Right: Quick Action, Weather, Notification Bell, Profile Avatar */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Quick Add Crop Button */}
        <Link href="/crops">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<PlusCircle className="w-4 h-4 text-brand-600" />}
            className="hidden sm:inline-flex"
          >
            Manage Crops
          </Button>
        </Link>

        {/* Weather Indicator */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50/70 border border-amber-200/60 text-amber-900 text-xs font-medium">
          <CloudSun className="w-4 h-4 text-amber-600" />
          <span>Sunny 29°C</span>
        </div>

        {/* Notifications Icon */}
        <Link
          href="/notifications"
          className="relative p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-bounce">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        {/* Profile Circle Link */}
        <Link
          href="/profile"
          className="flex items-center gap-2 p-1.5 sm:p-2 rounded-xl hover:bg-slate-100 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-brand-700 text-white font-bold text-xs flex items-center justify-center shadow-xs">
            {profile?.name ? profile.name.charAt(0).toUpperCase() : 'F'}
          </div>
          <span className="text-xs font-semibold text-slate-700 hidden lg:inline-block max-w-[100px] truncate">
            {profile?.name?.split(' ')[0] || user?.name?.split(' ')[0] || 'Profile'}
          </span>
        </Link>
      </div>
    </header>
  );
}
