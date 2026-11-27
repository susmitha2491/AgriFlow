'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context';
import { farmerService } from '@/services';
import { DashboardOut } from '@/types';
import { Card, Button, Badge, Skeleton, Alert } from '@/components/ui';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  Trees,
  Warehouse,
  ShoppingBag,
  Coins,
  TrendingUp,
  CloudSun,
  PlusCircle,
  ArrowRight,
  ShieldCheck,
  Clock,
  Sparkles,
  Receipt,
  ScanLine,
  RefreshCw,
} from 'lucide-react';

export default function FarmerDashboardPage() {
  const { user, profile } = useAuth();
  const [data, setData] = useState<DashboardOut | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await farmerService.getDashboard();
      if (res.data) {
        setData(res.data);
      }
    } catch (err: any) {
      setError('Unable to fetch live dashboard metrics. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Greeting & Location Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-brand-950 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-full bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold border border-brand-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AgriFlow Farmer Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Welcome back, {data?.farmer_name || profile?.name || user?.name || 'Farmer'}!
            </h1>
            <p className="text-sm text-slate-300">
              {profile?.farm_name ? `${profile.farm_name} • ` : ''}
              {profile?.village ? `${profile.village}, ` : ''}
              {profile?.district ? `${profile.district}, ${profile.state || 'India'}` : 'Sri Siva Sai Seeds Agricultural Network'}
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/crops">
              <Button
                variant="primary"
                size="md"
                leftIcon={<PlusCircle className="w-4 h-4" />}
                className="font-bold shadow-md shadow-brand-600/30"
              >
                Register Crop
              </Button>
            </Link>
            <Link href="/seed-store">
              <Button
                variant="harvest"
                size="md"
                leftIcon={<ShoppingBag className="w-4 h-4 text-slate-950" />}
                className="text-slate-950 font-bold"
              >
                Order Seeds
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {/* Key Metric Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Active Crops */}
        <Card className="hover:border-brand-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active Crops
            </span>
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <Trees className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-black text-slate-900">
              {loading ? <Skeleton className="h-8 w-16" /> : data?.active_crops_count || 0}
            </div>
            <p className="text-xs text-slate-500 mt-1">Currently registered in fields</p>
          </div>
        </Card>

        {/* Card 2: Total Acreage */}
        <Card className="hover:border-harvest-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Cultivated Land
            </span>
            <div className="w-10 h-10 rounded-xl bg-harvest-50 text-harvest-700 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-black text-slate-900">
              {loading ? <Skeleton className="h-8 w-16" /> : `${data?.total_acres || profile?.acres_of_land || 0} Acres`}
            </div>
            <p className="text-xs text-slate-500 mt-1">Total farm area</p>
          </div>
        </Card>

        {/* Card 3: Storage Bookings */}
        <Card className="hover:border-blue-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Pending Bookings
            </span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Warehouse className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-black text-slate-900">
              {loading ? <Skeleton className="h-8 w-16" /> : data?.pending_bookings || 0}
            </div>
            <p className="text-xs text-slate-500 mt-1">Warehouse storage slots</p>
          </div>
        </Card>

        {/* Card 4: Recent Earnings */}
        <Card className="hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Recent Earnings
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Coins className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-black text-emerald-700">
              {loading ? <Skeleton className="h-8 w-24" /> : formatCurrency(data?.recent_earnings || 0)}
            </div>
            <p className="text-xs text-slate-500 mt-1">From grain sales & payouts</p>
          </div>
        </Card>
      </div>

      {/* Main Grid: Active Crops & Weather / Mandi Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (8 cols): My Active Crops */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Active Crops Overview</h2>
              <p className="text-xs text-slate-500">Registered standing crops & growth stages</p>
            </div>
            <Link href="/crops">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                View All Crops
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : data?.crops && data.crops.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.crops.map((crop) => (
                <Card key={crop.id} className="p-5 hover:border-brand-300 transition-all">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-slate-900 text-base">
                        {crop.crop_name || crop.crop_type}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {crop.acres} Acres • Sown on {formatDate(crop.sowing_date)}
                      </p>
                    </div>
                    <Badge variant={crop.status === 'Harvest' ? 'harvest' : 'success'} size="sm">
                      {crop.status}
                    </Badge>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <Link href={`/crops/${crop.id}`}>
                      <Button variant="secondary" size="sm" leftIcon={<ScanLine className="w-3.5 h-3.5" />}>
                        Inspect / Scan
                      </Button>
                    </Link>
                    <Link href={`/crops/${crop.id}`} className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                      Details <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center space-y-3">
              <Trees className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800">No Active Crops Registered</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Register your standing crops to track growth stages, schedule agronomist inspections, and scan for plant diseases.
              </p>
              <Link href="/crops">
                <Button variant="primary" size="sm" leftIcon={<PlusCircle className="w-4 h-4" />}>
                  Register First Crop
                </Button>
              </Link>
            </Card>
          )}

          {/* Recent Orders / Bookings Timeline */}
          <div className="pt-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Recent Activity & Orders</h3>
                <p className="text-xs text-slate-500">Seed purchases and warehouse reservations</p>
              </div>
            </div>

            {loading ? (
              <Skeleton className="h-28 w-full rounded-2xl" />
            ) : data?.recent_orders && data.recent_orders.length > 0 ? (
              <Card className="p-0 overflow-hidden divide-y divide-slate-100">
                {data.recent_orders.map((ord) => (
                  <div key={ord.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                        {ord.type === 'seed_purchase' ? <ShoppingBag className="w-4 h-4 text-brand-600" /> : <Warehouse className="w-4 h-4 text-harvest-600" />}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{ord.title}</div>
                        <div className="text-xs text-slate-500">{formatDate(ord.created_at)}</div>
                      </div>
                    </div>

                    <div className="text-right">
                      {ord.amount ? (
                        <div className="text-sm font-bold text-slate-900">{formatCurrency(ord.amount)}</div>
                      ) : null}
                      <Badge variant="neutral" size="sm">
                        {ord.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </Card>
            ) : (
              <Card className="p-6 text-center text-xs text-slate-500">
                No recent orders or bookings.
              </Card>
            )}
          </div>
        </div>

        {/* Right Column (4 cols): Weather & Mandi Rates */}
        <div className="lg:col-span-4 space-y-6">
          {/* Weather Widget */}
          <Card className="bg-gradient-to-br from-amber-50 to-orange-50/60 border-amber-200/80 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                Field Weather
              </span>
              <CloudSun className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <div className="text-4xl font-black text-amber-950">
                {data?.weather?.temp_c ? `${data.weather.temp_c}°C` : '29°C'}
              </div>
              <p className="text-sm font-semibold text-amber-900 mt-1">
                {data?.weather?.condition || 'Optimal Sowing Conditions'}
              </p>
              <p className="text-xs text-amber-800/80 mt-0.5">
                Humidity: {data?.weather?.humidity || 62}% • Rainfall:{' '}
                {data?.weather?.rainfall_mm || 0}mm
              </p>
            </div>
          </Card>

          {/* Today's Mandi Prices */}
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">Today&apos;s Mandi Rates</h3>
              </div>
              <Link href="/grain-sales" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
                Sell Grain
              </Link>
            </div>

            <div className="space-y-2.5">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex justify-between items-center py-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-12" />
                  </div>
                ))
              ) : data?.mandi_prices && data.mandi_prices.length > 0 ? (
                data.mandi_prices.slice(0, 5).map((price, idx) => (
                  <div key={idx} className="flex items-center justify-between py-1.5 text-xs">
                    <span className="font-semibold text-slate-800">
                      {price.crop_type} (Grade {price.grade})
                    </span>
                    <span className="font-bold text-emerald-700 text-sm">
                      {formatCurrency(price.price_per_kg)}/kg
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 text-center py-2">Mandi rates updated daily.</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
