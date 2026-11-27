'use client';

import React, { useEffect, useState } from 'react';
import { seedService, warehouseService } from '@/services';
import { SeedPublic, SeedPurchaseOut, SeedPurchaseIn, WarehousePublic, GrainGrade } from '@/types';
import { Card, Button, Input, Select, Badge, Modal, Skeleton, Alert, Tabs } from '@/components/ui';
import { formatCurrency, formatDate, parseApiError, safeArray } from '@/lib/utils';
import {
  ShoppingBag,
  Package,
  ShoppingCart,
  Receipt,
  CheckCircle2,
  Warehouse,
  Calendar,
  Sparkles,
  RefreshCw,
  Search,
} from 'lucide-react';

export default function FarmerSeedsPage() {
  const [activeTab, setActiveTab] = useState<'catalog' | 'purchases'>('catalog');
  const [seeds, setSeeds] = useState<SeedPublic[]>([]);
  const [purchases, setPurchases] = useState<SeedPurchaseOut[]>([]);
  const [warehouses, setWarehouses] = useState<WarehousePublic[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [search, setSearch] = useState('');

  // Purchase Modal State
  const [selectedSeed, setSelectedSeed] = useState<SeedPublic | null>(null);
  const [purchaseQty, setPurchaseQty] = useState<number>(50);
  const [selectedGrade, setSelectedGrade] = useState<GrainGrade>('A');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>('');
  const [pickupDate, setPickupDate] = useState<string>(
    new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  );
  const [paymentMethod, setPaymentMethod] = useState<string>('warehouse');
  const [purchasing, setPurchasing] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [seedsRes, purchasesRes, warehousesRes] = await Promise.allSettled([
        seedService.getSeeds(),
        seedService.getPurchases(),
        warehouseService.getWarehouses(),
      ]);

      if (seedsRes.status === 'fulfilled' && seedsRes.value.data) {
        setSeeds(safeArray(seedsRes.value.data));
      }
      if (purchasesRes.status === 'fulfilled' && purchasesRes.value.data) {
        setPurchases(safeArray(purchasesRes.value.data));
      }
      if (warehousesRes.status === 'fulfilled' && warehousesRes.value.data) {
        const wList = safeArray<WarehousePublic>(warehousesRes.value.data);
        setWarehouses(wList);
        if (wList.length > 0) {
          setSelectedWarehouseId(wList[0].id);
        }
      }
    } catch (err) {
      setError('Unable to load seed store.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePurchaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSeed) return;

    setPurchasing(true);
    setError(null);
    try {
      const payload: SeedPurchaseIn = {
        seed_id: selectedSeed.id,
        quantity_kg: Number(purchaseQty),
        grade: selectedGrade,
        warehouse_id: selectedWarehouseId || undefined,
        pickup_date: pickupDate || undefined,
        payment_method: paymentMethod,
      };

      const res = await seedService.purchaseSeed(payload);
      if (res.data) {
        setSuccessMsg(`Successfully ordered ${purchaseQty} kg of ${selectedSeed.name}!`);
        setSelectedSeed(null);
        // Refresh purchases
        const pRes = await seedService.getPurchases();
        if (pRes.data) setPurchases(safeArray(pRes.data));
        setActiveTab('purchases');
      }
    } catch (err: any) {
      setError(parseApiError(err));
    } finally {
      setPurchasing(false);
    }
  };

  const filteredSeeds = seeds.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.variety.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <ShoppingBag className="w-7 h-7 text-brand-600" />
            Certified Seed Store
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Order Sri Siva Sai Seeds certified hybrids with high-germination guarantee and direct warehouse collection.
          </p>
        </div>

        <Button
          variant="outline"
          size="md"
          onClick={loadData}
          isLoading={loading}
          leftIcon={<RefreshCw className="w-4 h-4" />}
        >
          Refresh Store
        </Button>
      </div>

      {error && <Alert variant="error" onDismiss={() => setError(null)}>{error}</Alert>}
      {successMsg && <Alert variant="success" onDismiss={() => setSuccessMsg(null)}>{successMsg}</Alert>}

      {/* Tabs: Seed Catalog vs Purchase History */}
      <Tabs
        tabs={[
          { id: 'catalog', label: 'Certified Seed Catalog', icon: <Package className="w-4 h-4" /> },
          {
            id: 'purchases',
            label: 'My Purchase Orders',
            icon: <Receipt className="w-4 h-4" />,
            badge: purchases.length,
          },
        ]}
        activeTab={activeTab}
        onChange={(t) => setActiveTab(t as any)}
      />

      {/* TAB 1: CATALOG */}
      {activeTab === 'catalog' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Search bar */}
          <div className="max-w-md">
            <Input
              placeholder="Search seed varieties..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
                  <Skeleton className="h-6 w-1/2" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ))}
            </div>
          ) : filteredSeeds.length === 0 ? (
            <Card className="p-12 text-center text-slate-500">
              No seed varieties found matching &quot;{search}&quot;.
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSeeds.map((seed) => {
                const stock = Number(seed.stock_kg) || 0;
                const price = Number(seed.price_per_kg) || 0;
                return (
                  <Card key={seed.id} className="flex flex-col justify-between hover:border-brand-300 transition-all p-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center font-bold">
                          <Package className="w-6 h-6" />
                        </div>
                        <Badge variant={stock > 0 ? 'success' : 'neutral'} size="sm">
                          {stock > 0 ? `Stock: ${stock} kg` : 'Out of Stock'}
                        </Badge>
                      </div>

                      <div>
                        <h3 className="text-xl font-bold text-slate-900">{seed.name}</h3>
                        <p className="text-xs font-semibold text-brand-600 uppercase tracking-wide mt-0.5">
                          {seed.variety}
                        </p>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                        {seed.description || 'Premium certified seed produced under strict purity standards.'}
                      </p>
                    </div>

                    <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">Price per Kg</span>
                        <span className="text-xl font-black text-slate-900">{formatCurrency(price)}</span>
                      </div>

                      <Button
                        variant="primary"
                        size="sm"
                        disabled={stock <= 0}
                        onClick={() => {
                          setSelectedSeed(seed);
                          setPurchaseQty(50);
                        }}
                        leftIcon={<ShoppingCart className="w-4 h-4" />}
                      >
                        Order Seeds
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PURCHASE HISTORY */}
      {activeTab === 'purchases' && (
        <div className="space-y-4 animate-fadeIn">
          {purchases.length === 0 ? (
            <Card className="p-12 text-center space-y-3">
              <Receipt className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800">No Seed Purchases Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Orders placed through the certified seed catalog will appear here with pickup date and payment receipts.
              </p>
              <Button variant="primary" size="sm" onClick={() => setActiveTab('catalog')}>
                Browse Seed Store
              </Button>
            </Card>
          ) : (
            <div className="overflow-hidden bg-white rounded-2xl border border-slate-200 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-700">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4">Order ID & Date</th>
                      <th className="px-6 py-4">Seed Variety</th>
                      <th className="px-6 py-4">Quantity</th>
                      <th className="px-6 py-4">Total Price</th>
                      <th className="px-6 py-4">Pickup Warehouse</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {purchases.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4">
                          <span className="font-bold text-slate-900 block text-xs">
                            #{p.id.slice(0, 8)}
                          </span>
                          <span className="text-xs text-slate-400">{formatDate(p.created_at)}</span>
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900">
                          {p.seed_name || 'Hybrid Seed'}
                          <span className="block text-xs text-slate-400 font-normal">
                            Grade {p.grade || 'A'}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-800">
                          {p.quantity_kg} kg
                        </td>
                        <td className="px-6 py-4 font-bold text-emerald-700">
                          {formatCurrency(p.total_amount)}
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-600">
                          {p.warehouse_name || 'Central Hub'}
                          {p.pickup_date && (
                            <span className="block text-slate-400">Pickup: {formatDate(p.pickup_date)}</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <Badge
                            variant={
                              p.status === 'completed'
                                ? 'success'
                                : p.status === 'ready_for_pickup'
                                ? 'warning'
                                : 'neutral'
                            }
                            size="sm"
                          >
                            {p.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Buy Seed Modal */}
      {selectedSeed && (
        <Modal
          isOpen={!!selectedSeed}
          onClose={() => setSelectedSeed(null)}
          title={`Order ${selectedSeed.name}`}
          description={`Variety: ${selectedSeed.variety} • Price: ${formatCurrency(selectedSeed.price_per_kg)}/kg`}
        >
          <form onSubmit={handlePurchaseSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Quantity (Kilograms)"
                type="number"
                min="1"
                max={Number(selectedSeed.stock_kg) || 10000}
                required
                value={purchaseQty}
                onChange={(e) => setPurchaseQty(Number(e.target.value))}
              />

              <Select
                label="Seed Quality Grade"
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value as GrainGrade)}
              >
                <option value="A">Grade A (Certified Foundation)</option>
                <option value="B">Grade B (Certified Standard)</option>
                <option value="C">Grade C (Commercial)</option>
              </Select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Pickup Warehouse"
                value={selectedWarehouseId}
                onChange={(e) => setSelectedWarehouseId(e.target.value)}
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.location})
                  </option>
                ))}
              </Select>

              <Input
                label="Preferred Pickup Date"
                type="date"
                required
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
              />
            </div>

            <Select
              label="Payment Preference"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="warehouse">Pay at Warehouse Upon Collection</option>
              <option value="bank_transfer">Direct Bank Settlement</option>
              <option value="upi">UPI / QR Code</option>
            </Select>

            {/* Total Price Estimation Box */}
            <div className="p-4 rounded-2xl bg-brand-50 border border-brand-200/80 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-brand-900 block">Total Order Value:</span>
                <span className="text-xs text-brand-700">
                  {purchaseQty} kg × {formatCurrency(selectedSeed.price_per_kg)}
                </span>
              </div>
              <div className="text-2xl font-black text-brand-950">
                {formatCurrency(purchaseQty * Number(selectedSeed.price_per_kg))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button variant="outline" size="md" onClick={() => setSelectedSeed(null)}>
                Cancel
              </Button>
              <Button variant="primary" size="md" type="submit" isLoading={purchasing} leftIcon={<CheckCircle2 className="w-4 h-4" />}>
                Confirm Seed Order
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
