'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { cropService } from '@/services';
import { CropOut, CropCreateIn, CropStage } from '@/types';
import { Card, Button, Input, Select, Textarea, Badge, Modal, Skeleton, Alert } from '@/components/ui';
import { formatCurrency, formatDate, parseApiError, safeArray } from '@/lib/utils';
import {
  Trees,
  PlusCircle,
  ScanLine,
  Calendar,
  MapPin,
  FileText,
  Trash2,
  Edit,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

export default function CropsPage() {
  const [crops, setCrops] = useState<CropOut[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filter
  const [stageFilter, setStageFilter] = useState<string>('all');

  // Register Modal State
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newCrop, setNewCrop] = useState<CropCreateIn>({
    crop_name: '',
    crop_type: 'Cotton',
    acres: 1,
    sowing_date: new Date().toISOString().split('T')[0],
    harvest_date: '',
    status: 'Sowing',
    notes: '',
    location: '',
  });

  const fetchCrops = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await cropService.getCrops();
      if (res.data) {
        setCrops(safeArray(res.data));
      }
    } catch (err) {
      setError('Failed to load crop records. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, []);

  const handleRegisterCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload: CropCreateIn = {
        crop_name: newCrop.crop_name?.trim() || undefined,
        crop_type: newCrop.crop_type.trim(),
        acres: Number(newCrop.acres),
        sowing_date: newCrop.sowing_date,
        harvest_date: newCrop.harvest_date || undefined,
        status: newCrop.status || 'Sowing',
        notes: newCrop.notes?.trim() || undefined,
        location: newCrop.location?.trim() || undefined,
      };

      const res = await cropService.createCrop(payload);
      if (res.data) {
        setCrops((prev) => [res.data, ...prev]);
        setSuccessMsg(`Crop "${res.data.crop_name || res.data.crop_type}" successfully registered!`);
        setIsRegisterOpen(false);
        setNewCrop({
          crop_name: '',
          crop_type: 'Cotton',
          acres: 1,
          sowing_date: new Date().toISOString().split('T')[0],
          harvest_date: '',
          status: 'Sowing',
          notes: '',
          location: '',
        });
      }
    } catch (err: any) {
      setError(parseApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCrop = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete crop record "${name}"?`)) return;
    try {
      await cropService.deleteCrop(id);
      setCrops((prev) => prev.filter((c) => c.id !== id));
      setSuccessMsg('Crop record removed successfully.');
    } catch (err) {
      setError('Failed to delete crop record.');
    }
  };

  const filteredCrops = crops.filter(
    (c) => stageFilter === 'all' || c.status === stageFilter
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Trees className="w-7 h-7 text-brand-600" />
            My Crops & Field Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Register your standing crops, track lifecycle stages, schedule field visits, and diagnose diseases with AI scanning.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="md"
            onClick={fetchCrops}
            isLoading={loading}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsRegisterOpen(true)}
            leftIcon={<PlusCircle className="w-4 h-4" />}
            className="shadow-md shadow-brand-600/20 font-bold"
          >
            Register New Crop
          </Button>
        </div>
      </div>

      {error && <Alert variant="error" onDismiss={() => setError(null)}>{error}</Alert>}
      {successMsg && <Alert variant="success" onDismiss={() => setSuccessMsg(null)}>{successMsg}</Alert>}

      {/* Stage Filters */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {['all', 'Sowing', 'Growing', 'Maturity', 'Harvest'].map((stg) => (
          <button
            key={stg}
            onClick={() => setStageFilter(stg)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              stageFilter === stg
                ? 'bg-brand-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {stg === 'all' ? 'All Stages' : `${stg} Stage`}
          </button>
        ))}
      </div>

      {/* Crops List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="p-6 rounded-2xl bg-white border border-slate-200 space-y-3">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          ))}
        </div>
      ) : filteredCrops.length === 0 ? (
        <Card className="p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-3xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
            <Trees className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Crops Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {stageFilter === 'all'
              ? 'You have not registered any crops yet. Add your first standing crop to track growth and access disease diagnostics.'
              : `No crops currently in the "${stageFilter}" stage.`}
          </p>
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsRegisterOpen(true)}
            leftIcon={<PlusCircle className="w-4 h-4" />}
          >
            Register New Crop
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCrops.map((crop) => (
            <Card key={crop.id} className="flex flex-col justify-between hover:border-brand-300 transition-all p-6">
              <div className="space-y-4">
                {/* Top Badge & Stage */}
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 font-bold flex items-center justify-center">
                    {crop.crop_type.slice(0, 2).toUpperCase()}
                  </div>
                  <Badge
                    variant={
                      crop.status === 'Harvest'
                        ? 'harvest'
                        : crop.status === 'Maturity'
                        ? 'warning'
                        : crop.status === 'Growing'
                        ? 'info'
                        : 'success'
                    }
                    size="sm"
                  >
                    {crop.status} Stage
                  </Badge>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {crop.crop_name || `${crop.crop_type} Field`}
                  </h3>
                  <p className="text-xs font-semibold text-brand-600 uppercase tracking-wide">
                    Crop Type: {crop.crop_type}
                  </p>
                </div>

                <div className="space-y-2 py-3 border-y border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Total Area:</span>
                    <span className="font-bold text-slate-800">{crop.acres} Acres</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Sowing Date:</span>
                    <span className="font-medium text-slate-800">{formatDate(crop.sowing_date)}</span>
                  </div>
                  {crop.harvest_date && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Target Harvest:</span>
                      <span className="font-medium text-slate-800">{formatDate(crop.harvest_date)}</span>
                    </div>
                  )}
                  {crop.location && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Field Location:</span>
                      <span className="font-medium text-slate-800 truncate max-w-[150px]">
                        {crop.location}
                      </span>
                    </div>
                  )}
                </div>

                {crop.notes && (
                  <p className="text-xs text-slate-500 italic line-clamp-2">
                    &quot;{crop.notes}&quot;
                  </p>
                )}
              </div>

              {/* Actions Footer */}
              <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleDeleteCrop(crop.id, crop.crop_name || crop.crop_type)}
                  className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Delete Crop"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-2">
                  <Link href={`/crops/${crop.id}`}>
                    <Button variant="secondary" size="sm" leftIcon={<ScanLine className="w-3.5 h-3.5" />}>
                      AI Scan
                    </Button>
                  </Link>

                  <Link href={`/crops/${crop.id}`}>
                    <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                      Details
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Register Crop Modal */}
      <Modal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        title="Register New Crop Field"
        description="Enter the details of your sown crop to begin growth tracking and advisory."
      >
        <form onSubmit={handleRegisterCrop} className="space-y-4">
          <Input
            label="Crop Display Name (Optional)"
            placeholder="e.g. North Plot Bt Cotton"
            value={newCrop.crop_name || ''}
            onChange={(e) => setNewCrop({ ...newCrop, crop_name: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Crop Type"
              required
              value={newCrop.crop_type}
              onChange={(e) => setNewCrop({ ...newCrop, crop_type: e.target.value })}
            >
              <option value="Cotton">Cotton (Kapas)</option>
              <option value="Paddy">Paddy / Rice (Dhan)</option>
              <option value="Maize">Maize (Corn)</option>
              <option value="Groundnut">Groundnut (Peanut)</option>
              <option value="Wheat">Wheat</option>
              <option value="Sugarcane">Sugarcane</option>
              <option value="Pulses">Pulses / Dal</option>
              <option value="Soybean">Soybean</option>
              <option value="Chilli">Chilli / Pepper</option>
            </Select>

            <Input
              label="Cultivated Area (Acres)"
              type="number"
              step="0.1"
              min="0.1"
              required
              value={newCrop.acres}
              onChange={(e) => setNewCrop({ ...newCrop, acres: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Sowing Date"
              type="date"
              required
              value={newCrop.sowing_date}
              onChange={(e) => setNewCrop({ ...newCrop, sowing_date: e.target.value })}
            />

            <Input
              label="Expected Harvest Date (Optional)"
              type="date"
              value={newCrop.harvest_date || ''}
              onChange={(e) => setNewCrop({ ...newCrop, harvest_date: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Current Growth Stage"
              value={newCrop.status || 'Sowing'}
              onChange={(e) => setNewCrop({ ...newCrop, status: e.target.value as CropStage })}
            >
              <option value="Sowing">Sowing (0-20 days)</option>
              <option value="Growing">Growing / Vegetative</option>
              <option value="Maturity">Maturity / Flowering</option>
              <option value="Harvest">Ready for Harvest</option>
            </Select>

            <Input
              label="Field / Plot Location (Optional)"
              placeholder="e.g. Survey No. 42, East Field"
              value={newCrop.location || ''}
              onChange={(e) => setNewCrop({ ...newCrop, location: e.target.value })}
            />
          </div>

          <Textarea
            label="Field Notes & Soil Preparation (Optional)"
            placeholder="e.g. Drip irrigated, applied organic compost before sowing..."
            rows={2}
            value={newCrop.notes || ''}
            onChange={(e) => setNewCrop({ ...newCrop, notes: e.target.value })}
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setIsRegisterOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={submitting}
              leftIcon={<PlusCircle className="w-4 h-4" />}
            >
              Register Crop
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
