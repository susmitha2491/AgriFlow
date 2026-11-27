'use client';

import React, { useEffect, useState } from 'react';
import { warehouseService } from '@/services';
import { WarehousePublic, WarehouseSlotPublic, BookingOut, BookSlotIn } from '@/types';
import { Card, Button, Input, Select, Textarea, Badge, Modal, Skeleton, Alert, Tabs } from '@/components/ui';
import { formatDate, parseApiError, safeArray } from '@/lib/utils';
import {
  Warehouse,
  Calendar,
  Clock,
  MapPin,
  Phone,
  PlusCircle,
  Trash2,
  CheckCircle2,
  Building,
  RefreshCw,
} from 'lucide-react';

export default function FarmerWarehousesPage() {
  const [activeTab, setActiveTab] = useState<'warehouses' | 'bookings'>('warehouses');
  const [warehouses, setWarehouses] = useState<WarehousePublic[]>([]);
  const [bookings, setBookings] = useState<BookingOut[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Booking Modal State
  const [selectedWarehouse, setSelectedWarehouse] = useState<WarehousePublic | null>(null);
  const [slots, setSlots] = useState<WarehouseSlotPublic[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [slotId, setSlotId] = useState('');
  const [grainType, setGrainType] = useState('Cotton');
  const [quantityKg, setQuantityKg] = useState<number>(1000);
  const [bookingDate, setBookingDate] = useState(
    new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
  );
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [wRes, bRes] = await Promise.allSettled([
        warehouseService.getWarehouses(),
        warehouseService.getBookings(),
      ]);

      if (wRes.status === 'fulfilled' && wRes.value.data) {
        setWarehouses(safeArray(wRes.value.data));
      }
      if (bRes.status === 'fulfilled' && bRes.value.data) {
        setBookings(safeArray(bRes.value.data));
      }
    } catch (err) {
      setError('Unable to load warehouse data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenBookModal = async (w: WarehousePublic) => {
    setSelectedWarehouse(w);
    setLoadingSlots(true);
    setDeliveryAddress(w.location ? `${w.location} Hub Delivery` : 'Central Warehouse Facility');
    try {
      const res = await warehouseService.getSlots(w.id);
      if (res.data && res.data.length > 0) {
        setSlots(res.data);
        setSlotId(res.data[0].id);
      } else {
        // Fallback default placeholder slot id
        setSlots([]);
        setSlotId('00000000-0000-0000-0000-000000000001');
      }
    } catch {
      setSlots([]);
      setSlotId('00000000-0000-0000-0000-000000000001');
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleBookSlotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWarehouse) return;

    setBookingSubmitting(true);
    setError(null);
    try {
      const payload: BookSlotIn = {
        warehouse_id: selectedWarehouse.id,
        warehouse_slot_id: slotId || '00000000-0000-0000-0000-000000000001',
        grain_type: grainType,
        quantity_kg: Number(quantityKg),
        booking_date: bookingDate,
        delivery_address: deliveryAddress.trim() || 'Warehouse Intake Station',
        notes: notes.trim() || undefined,
      };

      const res = await warehouseService.bookSlot(payload);
      if (res.data) {
        setSuccessMsg(`Successfully booked storage slot at ${selectedWarehouse.name}!`);
        setSelectedWarehouse(null);
        // Refresh bookings
        const bRes = await warehouseService.getBookings();
        if (bRes.data) setBookings(safeArray(bRes.data));
        setActiveTab('bookings');
      }
    } catch (err: any) {
      setError(parseApiError(err));
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleCancelBooking = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this warehouse slot booking?')) return;
    try {
      await warehouseService.cancelBooking(id);
      setBookings((prev) => prev.filter((b) => b.id !== id));
      setSuccessMsg('Booking cancelled.');
    } catch (err: any) {
      setError(parseApiError(err));
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Warehouse className="w-7 h-7 text-harvest-600" />
            Warehouse & Storage Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Book climate-controlled storage slots, preserve your harvested grain, and track active delivery appointments.
          </p>
        </div>

        <Button
          variant="outline"
          size="md"
          onClick={loadData}
          isLoading={loading}
          leftIcon={<RefreshCw className="w-4 h-4" />}
        >
          Refresh
        </Button>
      </div>

      {error && <Alert variant="error" onDismiss={() => setError(null)}>{error}</Alert>}
      {successMsg && <Alert variant="success" onDismiss={() => setSuccessMsg(null)}>{successMsg}</Alert>}

      {/* Tabs */}
      <Tabs
        tabs={[
          { id: 'warehouses', label: 'Storage Hubs & Warehouses', icon: <Building className="w-4 h-4" /> },
          {
            id: 'bookings',
            label: 'My Slot Bookings',
            icon: <Calendar className="w-4 h-4" />,
            badge: bookings.length,
          },
        ]}
        activeTab={activeTab}
        onChange={(t) => setActiveTab(t as any)}
      />

      {/* TAB 1: WAREHOUSES */}
      {activeTab === 'warehouses' && (
        <div className="space-y-6 animate-fadeIn">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="p-6 rounded-2xl bg-white border border-slate-200 space-y-3">
                  <Skeleton className="h-6 w-1/2" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ))}
            </div>
          ) : warehouses.length === 0 ? (
            <Card className="p-12 text-center text-slate-500">
              No warehouses listed at this time.
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {warehouses.map((w) => (
                <Card key={w.id} className="flex flex-col justify-between hover:border-harvest-300 transition-all p-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-harvest-50 text-harvest-700 flex items-center justify-center font-bold">
                        <Building className="w-6 h-6" />
                      </div>
                      <Badge variant={w.is_active ? 'success' : 'neutral'} size="sm">
                        {w.is_active ? 'Open for Intake' : 'Maintenance'}
                      </Badge>
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-slate-900">{w.name}</h3>
                      <p className="text-xs font-semibold text-harvest-700 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5" />
                        {w.location}
                      </p>
                    </div>

                    <div className="space-y-1.5 py-3 border-y border-slate-100 text-xs text-slate-600">
                      {w.capacity_tonnes && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Total Capacity:</span>
                          <span className="font-bold text-slate-800">{w.capacity_tonnes} Tonnes</span>
                        </div>
                      )}
                      {w.available_tonnes !== null && w.available_tonnes !== undefined && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Available Space:</span>
                          <span className="font-semibold text-emerald-700">{w.available_tonnes} Tonnes Free</span>
                        </div>
                      )}
                      {w.contact_phone && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Contact:</span>
                          <span className="font-medium text-slate-800">{w.contact_phone}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-400 font-medium">Digital Intake</span>
                    <Button
                      variant="harvest"
                      size="sm"
                      onClick={() => handleOpenBookModal(w)}
                      leftIcon={<Calendar className="w-4 h-4 text-slate-950" />}
                      className="text-slate-950 font-bold"
                    >
                      Book Slot
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY BOOKINGS */}
      {activeTab === 'bookings' && (
        <div className="space-y-4 animate-fadeIn">
          {bookings.length === 0 ? (
            <Card className="p-12 text-center space-y-3">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800">No Active Slot Bookings</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Reserve space in a partner warehouse before harvest to ensure rapid moisture check and secure grain storage.
              </p>
              <Button variant="primary" size="sm" onClick={() => setActiveTab('warehouses')}>
                Explore Warehouses
              </Button>
            </Card>
          ) : (
            <div className="overflow-hidden bg-white rounded-2xl border border-slate-200 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-700">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4">Booking ID</th>
                      <th className="px-6 py-4">Warehouse & Date</th>
                      <th className="px-6 py-4">Grain Type</th>
                      <th className="px-6 py-4">Reserved Quantity</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4 font-bold text-xs text-slate-900">
                          #{b.id.slice(0, 8)}
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-bold text-slate-900 block">
                            {b.warehouse_name || 'Central Hub'}
                          </span>
                          <span className="text-xs text-slate-400">Date: {formatDate(b.booking_date)}</span>
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-800">{b.grain_type}</td>
                        <td className="px-6 py-4 font-bold text-emerald-700">{b.quantity_kg} kg</td>
                        <td className="px-6 py-4">
                          <Badge
                            variant={b.status === 'confirmed' ? 'success' : b.status === 'cancelled' ? 'error' : 'warning'}
                            size="sm"
                          >
                            {b.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {b.status !== 'cancelled' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCancelBooking(b.id)}
                              leftIcon={<Trash2 className="w-3.5 h-3.5 text-red-500" />}
                              className="text-red-600 hover:bg-red-50"
                            >
                              Cancel
                            </Button>
                          )}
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

      {/* Book Slot Modal */}
      {selectedWarehouse && (
        <Modal
          isOpen={!!selectedWarehouse}
          onClose={() => setSelectedWarehouse(null)}
          title={`Book Storage Slot at ${selectedWarehouse.name}`}
          description={`Location: ${selectedWarehouse.location} • Sri Siva Sai Seeds Verified Storage`}
        >
          <form onSubmit={handleBookSlotSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Grain / Crop Type"
                value={grainType}
                onChange={(e) => setGrainType(e.target.value)}
              >
                <option value="Cotton">Cotton (Kapas)</option>
                <option value="Paddy">Paddy / Rice</option>
                <option value="Maize">Maize (Corn)</option>
                <option value="Groundnut">Groundnut</option>
                <option value="Wheat">Wheat</option>
                <option value="Pulses">Pulses</option>
              </Select>

              <Input
                label="Estimated Quantity (Kg)"
                type="number"
                min="100"
                required
                value={quantityKg}
                onChange={(e) => setQuantityKg(Number(e.target.value))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Intake Delivery Date"
                type="date"
                required
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
              />

              {slots.length > 0 ? (
                <Select
                  label="Available Slot Window"
                  value={slotId}
                  onChange={(e) => setSlotId(e.target.value)}
                >
                  {slots.map((s) => (
                    <option key={s.id} value={s.id}>
                      {formatDate(s.date)} ({s.start_time || '09:00'} - {s.end_time || '18:00'})
                    </option>
                  ))}
                </Select>
              ) : (
                <Input
                  label="Slot Window"
                  value="Full Day Standard Intake"
                  disabled
                />
              )}
            </div>

            <Input
              label="Delivery / Vehicle Point"
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              helperText="E.g. Tractor delivery via North Gate"
            />

            <Textarea
              label="Special Handling / Moisture Notes (Optional)"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button variant="outline" size="md" onClick={() => setSelectedWarehouse(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                type="submit"
                isLoading={bookingSubmitting}
                leftIcon={<CheckCircle2 className="w-4 h-4" />}
              >
                Confirm Slot Booking
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
