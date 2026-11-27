'use client';

import React, { useEffect, useState } from 'react';
import { grainSaleService, cropService } from '@/services';
import { MarketRateOut, GrainOfferOut, GrainOfferIn, CropOut, GrainGrade } from '@/types';
import { Card, Button, Input, Select, Textarea, Badge, Modal, Skeleton, Alert, Tabs } from '@/components/ui';
import { formatCurrency, formatDate, parseApiError, safeArray } from '@/lib/utils';
import {
  Coins,
  TrendingUp,
  PlusCircle,
  Receipt,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

export default function FarmerGrainSalesPage() {
  const [activeTab, setActiveTab] = useState<'offers' | 'market_rates'>('offers');
  const [offers, setOffers] = useState<GrainOfferOut[]>([]);
  const [marketRates, setMarketRates] = useState<MarketRateOut[]>([]);
  const [crops, setCrops] = useState<CropOut[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // New Offer Modal
  const [isOfferOpen, setIsOfferOpen] = useState(false);
  const [newOffer, setNewOffer] = useState<GrainOfferIn>({
    crop_type: 'Cotton',
    grade: 'A',
    quantity_kg: 500,
    price_per_kg: 70,
    notes: '',
    crop_id: '',
  });
  const [submittingOffer, setSubmittingOffer] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [offersRes, ratesRes, cropsRes] = await Promise.allSettled([
        grainSaleService.getOffers(),
        grainSaleService.getMarketRates(),
        cropService.getCrops(),
      ]);

      if (offersRes.status === 'fulfilled' && offersRes.value.data) {
        setOffers(safeArray(offersRes.value.data));
      }
      if (ratesRes.status === 'fulfilled' && ratesRes.value.data) {
        setMarketRates(safeArray(ratesRes.value.data));
      }
      if (cropsRes.status === 'fulfilled' && cropsRes.value.data) {
        setCrops(safeArray(cropsRes.value.data));
      }
    } catch (err) {
      setError('Unable to load grain sales data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingOffer(true);
    setError(null);
    try {
      const payload: GrainOfferIn = {
        crop_type: newOffer.crop_type,
        grade: newOffer.grade || 'A',
        quantity_kg: Number(newOffer.quantity_kg),
        price_per_kg: newOffer.price_per_kg ? Number(newOffer.price_per_kg) : undefined,
        notes: newOffer.notes?.trim() || undefined,
        crop_id: newOffer.crop_id || undefined,
      };

      const res = await grainSaleService.submitOffer(payload);
      if (res.data) {
        setSuccessMsg(`Grain selling offer for ${payload.quantity_kg} kg ${payload.crop_type} submitted successfully!`);
        setIsOfferOpen(false);
        // Refresh offers
        const oRes = await grainSaleService.getOffers();
        if (oRes.data) setOffers(safeArray(oRes.data));
      }
    } catch (err: any) {
      setError(parseApiError(err));
    } finally {
      setSubmittingOffer(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Coins className="w-7 h-7 text-emerald-600" />
            Grain Sales & Mandi Trading
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Submit direct grain selling offers at transparent APMC mandi benchmarks with prompt bank account settlement.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="md"
            onClick={loadData}
            isLoading={loading}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsOfferOpen(true)}
            leftIcon={<PlusCircle className="w-4 h-4" />}
            className="font-bold shadow-md shadow-brand-600/20"
          >
            Submit Selling Offer
          </Button>
        </div>
      </div>

      {error && <Alert variant="error" onDismiss={() => setError(null)}>{error}</Alert>}
      {successMsg && <Alert variant="success" onDismiss={() => setSuccessMsg(null)}>{successMsg}</Alert>}

      {/* Tabs */}
      <Tabs
        tabs={[
          {
            id: 'offers',
            label: 'My Grain Selling Offers',
            icon: <Receipt className="w-4 h-4" />,
            badge: offers.length,
          },
          {
            id: 'market_rates',
            label: 'Today’s Live Mandi Benchmarks',
            icon: <TrendingUp className="w-4 h-4" />,
          },
        ]}
        activeTab={activeTab}
        onChange={(t) => setActiveTab(t as any)}
      />

      {/* TAB 1: OFFERS */}
      {activeTab === 'offers' && (
        <div className="space-y-4 animate-fadeIn">
          {offers.length === 0 ? (
            <Card className="p-12 text-center space-y-3">
              <Coins className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800">No Grain Offers Submitted</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Ready to harvest? Submit a grain selling offer with your asking price per kg to receive verified procurement quotes.
              </p>
              <Button variant="primary" size="sm" onClick={() => setIsOfferOpen(true)} leftIcon={<PlusCircle className="w-4 h-4" />}>
                Submit First Offer
              </Button>
            </Card>
          ) : (
            <div className="overflow-hidden bg-white rounded-2xl border border-slate-200 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-700">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4">Offer ID & Date</th>
                      <th className="px-6 py-4">Commodity</th>
                      <th className="px-6 py-4">Quantity</th>
                      <th className="px-6 py-4">Asking Price / Kg</th>
                      <th className="px-6 py-4">Total Value</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {offers.map((off) => {
                      const total = off.total_value || (off.price_per_kg ? off.quantity_kg * off.price_per_kg : null);
                      return (
                        <tr key={off.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-6 py-4">
                            <span className="font-bold text-xs text-slate-900 block">
                              #{off.id.slice(0, 8)}
                            </span>
                            <span className="text-xs text-slate-400">{formatDate(off.created_at)}</span>
                          </td>
                          <td className="px-6 py-4 font-bold text-slate-900">
                            {off.crop_type}
                            <span className="block text-xs text-slate-400 font-normal">
                              Grade {off.grade}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-semibold text-slate-800">
                            {off.quantity_kg} kg
                          </td>
                          <td className="px-6 py-4 font-bold text-emerald-700">
                            {off.price_per_kg ? `${formatCurrency(off.price_per_kg)}/kg` : 'Market Prevailing'}
                          </td>
                          <td className="px-6 py-4 font-bold text-slate-900">
                            {total ? formatCurrency(total) : '—'}
                          </td>
                          <td className="px-6 py-4">
                            <Badge
                              variant={
                                off.status === 'accepted' || off.status === 'completed'
                                  ? 'success'
                                  : off.status === 'rejected'
                                  ? 'error'
                                  : 'warning'
                              }
                              size="sm"
                            >
                              {off.status}
                            </Badge>
                            {off.reviewer_notes && (
                              <span className="block text-[11px] text-slate-500 mt-1 max-w-xs truncate">
                                Note: {off.reviewer_notes}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MARKET RATES */}
      {activeTab === 'market_rates' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="overflow-hidden bg-white rounded-2xl border border-slate-200 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Crop Commodity</th>
                    <th className="px-6 py-4">Grade</th>
                    <th className="px-6 py-4">Rate / Kg</th>
                    <th className="px-6 py-4">Rate / Quintal</th>
                    <th className="px-6 py-4">Effective Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {marketRates.map((r, i) => (
                    <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900">{r.crop_type}</td>
                      <td className="px-6 py-4">
                        <Badge variant="info" size="sm">Grade {r.grade}</Badge>
                      </td>
                      <td className="px-6 py-4 font-bold text-emerald-700">{formatCurrency(r.price_per_kg)}</td>
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        {formatCurrency(Number(r.price_per_kg) * 100)}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">{formatDate(r.effective_date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Submit Offer Modal */}
      <Modal
        isOpen={isOfferOpen}
        onClose={() => setIsOfferOpen(false)}
        title="Submit Grain Selling Offer"
        description="Provide details of your harvest lot to receive procurement confirmation."
      >
        <form onSubmit={handleSubmitOffer} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Crop Commodity"
              value={newOffer.crop_type}
              onChange={(e) => setNewOffer({ ...newOffer, crop_type: e.target.value })}
            >
              <option value="Cotton">Cotton (Kapas)</option>
              <option value="Paddy">Paddy / Rice (Dhan)</option>
              <option value="Maize">Maize (Corn)</option>
              <option value="Groundnut">Groundnut</option>
              <option value="Wheat">Wheat</option>
              <option value="Sugarcane">Sugarcane</option>
              <option value="Pulses">Pulses / Dal</option>
              <option value="Soybean">Soybean</option>
            </Select>

            <Select
              label="Quality Grade"
              value={newOffer.grade || 'A'}
              onChange={(e) => setNewOffer({ ...newOffer, grade: e.target.value as GrainGrade })}
            >
              <option value="A">Grade A (Premium clean moisture &lt;10%)</option>
              <option value="B">Grade B (Standard moisture 10-12%)</option>
              <option value="C">Grade C (Commercial grade)</option>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Total Quantity (Kilograms)"
              type="number"
              min="10"
              required
              value={newOffer.quantity_kg}
              onChange={(e) => setNewOffer({ ...newOffer, quantity_kg: Number(e.target.value) })}
            />

            <Input
              label="Farmer Asking Price (₹/kg)"
              type="number"
              step="0.25"
              min="1"
              required
              value={newOffer.price_per_kg || ''}
              onChange={(e) => setNewOffer({ ...newOffer, price_per_kg: Number(e.target.value) })}
              helperText="Estimated based on prevailing APMC rates"
            />
          </div>

          {crops.length > 0 && (
            <Select
              label="Link to Registered Field (Optional)"
              value={newOffer.crop_id || ''}
              onChange={(e) => setNewOffer({ ...newOffer, crop_id: e.target.value })}
            >
              <option value="">-- Select Standing Crop --</option>
              {crops.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.crop_name || c.crop_type} ({c.acres} Acres)
                </option>
              ))}
            </Select>
          )}

          <Textarea
            label="Harvest Condition Notes (Optional)"
            placeholder="e.g. Moisture tested at 9.5%, sun dried, stored in gunny bags..."
            rows={2}
            value={newOffer.notes || ''}
            onChange={(e) => setNewOffer({ ...newOffer, notes: e.target.value })}
          />

          {/* Value Preview */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-900">Estimated Total Payout:</span>
            <span className="text-2xl font-black text-emerald-950">
              {formatCurrency(Number(newOffer.quantity_kg) * Number(newOffer.price_per_kg || 0))}
            </span>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" size="md" onClick={() => setIsOfferOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              type="submit"
              isLoading={submittingOffer}
              leftIcon={<CheckCircle2 className="w-4 h-4" />}
            >
              Submit Selling Offer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
