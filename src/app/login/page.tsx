'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context';
import { Card, Input, Button, Alert, Badge } from '@/components/ui';
import { Sprout, Phone, Lock, LogIn, ArrowRight, ShieldCheck, UserPlus, HelpCircle } from 'lucide-react';
import { parseApiError } from '@/lib/utils';

export default function FarmerLoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanPhone = phone.trim().replace(/\D/g, '');
    if (cleanPhone.length < 8) {
      setError('Please enter a valid mobile number (at least 8 digits).');
      return;
    }
    if (!password) {
      setError('Please enter your account password.');
      return;
    }

    setLoading(true);
    try {
      await login({ phone: cleanPhone, password });
    } catch (err: any) {
      setError(parseApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-brand-950 flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Top Navbar Brand */}
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-harvest-500 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl font-black text-white tracking-tight">
              Agri<span className="text-brand-400">Flow</span>
            </span>
            <span className="ml-2 text-[10px] uppercase font-bold tracking-wider bg-brand-900 text-brand-300 px-1.5 py-0.5 rounded border border-brand-700/50">
              Farmer
            </span>
          </div>
        </Link>

        <Link href="/register">
          <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white hover:bg-slate-800" rightIcon={<UserPlus className="w-4 h-4" />}>
            New Farmer? Register
          </Button>
        </Link>
      </div>

      {/* Main Login Card */}
      <div className="max-w-md w-full mx-auto my-8 animate-scaleUp">
        <Card className="p-8 bg-white/95 backdrop-blur-xl border border-slate-200/80 shadow-2xl rounded-3xl">
          <div className="text-center space-y-2 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mx-auto mb-3">
              <LogIn className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Farmer Sign In</h1>
            <p className="text-xs text-slate-500">
              Access your crop records, seed orders, warehouse bookings, and mandi payouts.
            </p>
          </div>

          {error && (
            <div className="mb-5">
              <Alert variant="error" onDismiss={() => setError(null)}>
                {error}
              </Alert>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Registered Mobile Number"
              placeholder="e.g. 9876543210"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              leftIcon={<Phone className="w-4 h-4" />}
              autoComplete="username tel"
            />

            <div className="space-y-1">
              <Input
                label="Password"
                placeholder="Enter your password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="w-4 h-4" />}
                autoComplete="current-password"
              />
              <div className="flex justify-end pt-1">
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
                >
                  Forgot Password?
                </Link>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full font-bold shadow-lg shadow-brand-600/20"
              isLoading={loading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In to Farmer Portal
            </Button>
          </form>

          {/* Role disclaimer note */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Dedicated portal for Farmers. Admin/Manager interfaces are restricted.</span>
          </div>
        </Card>

        {/* Register CTA */}
        <p className="text-center text-xs text-slate-400 mt-5">
          Don&apos;t have a farmer account yet?{' '}
          <Link href="/register" className="font-bold text-brand-400 hover:text-brand-300 underline underline-offset-4">
            Register here
          </Link>
        </p>
      </div>

      {/* Footer support snippet */}
      <div className="text-center text-xs text-slate-500">
        Sri Siva Sai Seeds Farmer Support: <strong>1800-425-7890</strong> (Toll-Free)
      </div>
    </div>
  );
}
