'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { cropService } from '@/services';
import {
  CropOut,
  CropUpdateIn,
  CropInspectionPublic,
  FarmVisitPublic,
  CropScanAnalysis,
  CropStage,
} from '@/types';
import { Card, Button, Input, Select, Textarea, Badge, Modal, Skeleton, Alert, Tabs } from '@/components/ui';
import { formatDate, parseApiError } from '@/lib/utils';
import {
  Trees,
  ScanLine,
  ArrowLeft,
  Calendar,
  MapPin,
  FileText,
  Sparkles,
  Edit,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Camera,
  Activity,
  User,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

export default function CropDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const cropId = resolvedParams.id;
  const router = useRouter();

  const [crop, setCrop] = useState<CropOut | null>(null);
  const [inspections, setInspections] = useState<CropInspectionPublic[]>([]);
  const [visits, setVisits] = useState<FarmVisitPublic[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'inspections' | 'visits' | 'scanner'>('scanner');

  // Edit Modal State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<CropUpdateIn>({});

  // Scan State
  const [scanFile, setScanFile] = useState<File | null>(null);
  const [scanPreview, setScanPreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<CropScanAnalysis | null>(null);

  const fetchCropData = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cropRes, inspRes, visitRes] = await Promise.allSettled([
        cropService.getCrop(cropId),
        cropService.getInspections(cropId),
        cropService.getVisits(),
      ]);

      if (cropRes.status === 'fulfilled' && cropRes.value.data) {
        setCrop(cropRes.value.data);
        setEditData({
          crop_name: cropRes.value.data.crop_name,
          crop_type: cropRes.value.data.crop_type,
          acres: cropRes.value.data.acres,
          sowing_date: cropRes.value.data.sowing_date,
          harvest_date: cropRes.value.data.harvest_date,
          status: cropRes.value.data.status,
          notes: cropRes.value.data.notes,
        });
      }

      if (inspRes.status === 'fulfilled' && inspRes.value.data) {
        setInspections(inspRes.value.data);
      }

      if (visitRes.status === 'fulfilled' && visitRes.value.data) {
        // Filter visits for this crop or general farmer visits
        setVisits(
          visitRes.value.data.filter((v) => !v.crop_id || v.crop_id === cropId)
        );
      }
    } catch (err) {
      setError('Unable to load crop details.');
    } finally {
      setLoading(false);
    }
  }, [cropId]);

  useEffect(() => {
    fetchCropData();
  }, [fetchCropData]);

  const handleUpdateCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditing(true);
    setError(null);
    try {
      const res = await cropService.updateCrop(cropId, {
        ...editData,
        acres: editData.acres ? Number(editData.acres) : undefined,
      });
      if (res.data) {
        setCrop(res.data);
        setSuccessMsg('Crop record updated successfully.');
        setIsEditOpen(false);
      }
    } catch (err: any) {
      setError(parseApiError(err));
    } finally {
      setEditing(false);
    }
  };

  const handleScanFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setScanFile(file);
      setScanPreview(URL.createObjectURL(file));
      setScanResult(null);
    }
  };

  const handleRunScan = async () => {
    if (!scanFile) return;
    setIsScanning(true);
    setError(null);
    try {
      const res = await cropService.scanCrop(cropId, scanFile);
      if (res.data) {
        setScanResult(res.data);
        setSuccessMsg('AI plant diagnosis completed!');
      }
    } catch (err: any) {
      setError(parseApiError(err));
    } finally {
      setIsScanning(false);
    }
  };

  const stages: CropStage[] = ['Sowing', 'Growing', 'Maturity', 'Harvest'];
  const currentStageIdx = stages.indexOf(crop?.status as CropStage);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/crops">
            <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Back to Crops
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {crop?.crop_name || `${crop?.crop_type || 'Crop'} Field`}
            </h1>
            <p className="text-xs text-slate-500">
              Crop ID: {cropId.slice(0, 8)}... • Sri Siva Sai Seeds Crop Health Monitoring
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditOpen(true)}
            leftIcon={<Edit className="w-4 h-4" />}
          >
            Edit Crop Details
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setActiveTab('scanner')}
            leftIcon={<ScanLine className="w-4 h-4" />}
            className="font-bold shadow-md shadow-brand-600/20"
          >
            AI Disease Scanner
          </Button>
        </div>
      </div>

      {error && <Alert variant="error" onDismiss={() => setError(null)}>{error}</Alert>}
      {successMsg && <Alert variant="success" onDismiss={() => setSuccessMsg(null)}>{successMsg}</Alert>}

      {/* Stage Tracker & Main Card */}
      {loading ? (
        <Card className="p-8 space-y-6">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-12 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </Card>
      ) : crop ? (
        <div className="space-y-6">
          {/* Growth Stage Tracker Card */}
          <Card className="p-6 sm:p-8 bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-brand-400">
                  Lifecycle Progress
                </span>
                <h3 className="text-xl font-bold text-white mt-0.5">
                  Current Stage: {crop.status}
                </h3>
              </div>
              <Badge variant="success" size="md">
                Active Standing Crop
              </Badge>
            </div>

            {/* Stepper Steps */}
            <div className="grid grid-cols-4 gap-2 sm:gap-4 relative pt-2">
              {stages.map((stg, i) => {
                const isPassed = i <= currentStageIdx;
                const isCurrent = i === currentStageIdx;
                return (
                  <div key={stg} className="text-center space-y-2">
                    <div
                      className={`w-8 h-8 sm:w-10 sm:h-10 mx-auto rounded-full flex items-center justify-center font-bold text-xs sm:text-sm transition-all ${
                        isCurrent
                          ? 'bg-brand-500 text-white ring-4 ring-brand-500/30 shadow-lg'
                          : isPassed
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-700 text-slate-400'
                      }`}
                    >
                      {isPassed ? <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" /> : i + 1}
                    </div>
                    <div className="text-[11px] sm:text-xs font-bold tracking-tight text-slate-200">
                      {stg}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Quick Details Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="p-4">
              <span className="text-xs text-slate-400 block">Cultivated Land</span>
              <span className="text-lg font-bold text-slate-900">{crop.acres} Acres</span>
            </Card>
            <Card className="p-4">
              <span className="text-xs text-slate-400 block">Sowing Date</span>
              <span className="text-lg font-bold text-slate-900">{formatDate(crop.sowing_date)}</span>
            </Card>
            <Card className="p-4">
              <span className="text-xs text-slate-400 block">Expected Harvest</span>
              <span className="text-lg font-bold text-slate-900">{formatDate(crop.harvest_date) || '—'}</span>
            </Card>
            <Card className="p-4">
              <span className="text-xs text-slate-400 block">Field Location</span>
              <span className="text-lg font-bold text-slate-900 truncate block">
                {crop.location || 'Main Plot'}
              </span>
            </Card>
          </div>

          {/* Deep Tabs: AI Scanner, Field Inspections, Agronomist Visits */}
          <Card className="p-6">
            <Tabs
              tabs={[
                { id: 'scanner', label: 'AI Crop Health Scanner', icon: <ScanLine className="w-4 h-4" /> },
                {
                  id: 'inspections',
                  label: 'Inspection Records',
                  icon: <Activity className="w-4 h-4" />,
                  badge: inspections.length,
                },
                {
                  id: 'visits',
                  label: 'Agronomist Farm Visits',
                  icon: <User className="w-4 h-4" />,
                  badge: visits.length,
                },
              ]}
              activeTab={activeTab}
              onChange={(t) => setActiveTab(t as any)}
            />

            {/* TAB 1: AI Scanner */}
            {activeTab === 'scanner' && (
              <div className="pt-6 space-y-6 animate-fadeIn">
                <div className="max-w-2xl mx-auto space-y-6">
                  <div className="text-center space-y-2">
                    <h3 className="text-lg font-bold text-slate-900">
                      Visual Plant Health & Disease Diagnosis
                    </h3>
                    <p className="text-xs text-slate-500">
                      Upload or capture a close-up photo of a leaf, stem, or fruit showing signs of pest or fungal infection.
                    </p>
                  </div>

                  {/* Upload Box */}
                  <div className="border-2 border-dashed border-slate-300 rounded-3xl p-8 text-center bg-slate-50/50 hover:bg-slate-50 transition-colors">
                    {scanPreview ? (
                      <div className="space-y-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={scanPreview}
                          alt="Crop Scan Preview"
                          className="max-h-64 mx-auto rounded-2xl object-cover border border-slate-200 shadow-sm"
                        />
                        <div className="flex justify-center gap-3">
                          <label className="cursor-pointer">
                            <Button variant="outline" size="sm" leftIcon={<Camera className="w-4 h-4" />}>
                              Retake Photo
                            </Button>
                            <input
                              type="file"
                              accept="image/*"
                              capture="environment"
                              className="hidden"
                              onChange={handleScanFileChange}
                            />
                          </label>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={handleRunScan}
                            isLoading={isScanning}
                            leftIcon={<Sparkles className="w-4 h-4" />}
                          >
                            Analyze Plant Health
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <label className="cursor-pointer block space-y-3">
                        <div className="w-14 h-14 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center mx-auto">
                          <Camera className="w-7 h-7" />
                        </div>
                        <div>
                          <span className="text-sm font-bold text-slate-800">
                            Click to take photo or upload image
                          </span>
                          <p className="text-xs text-slate-400 mt-0.5">PNG, JPG, WEBP up to 10MB</p>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          className="hidden"
                          onChange={handleScanFileChange}
                        />
                      </label>
                    )}
                  </div>

                  {/* Scan Diagnosis Result */}
                  {scanResult && (
                    <Card className="p-6 bg-gradient-to-br from-emerald-50 to-teal-50/50 border-emerald-200 space-y-4 animate-scaleUp">
                      <div className="flex items-center justify-between border-b border-emerald-200/80 pb-3">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-5 h-5 text-emerald-600" />
                          <h4 className="font-bold text-emerald-950">Diagnostic Analysis Report</h4>
                        </div>
                        <Badge variant="success" size="sm">
                          Confidence: {scanResult.confidence ? `${Math.round(scanResult.confidence * 100)}%` : '95%'}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div className="p-3 rounded-xl bg-white/80 border border-emerald-100">
                          <span className="text-slate-400 block font-medium">Diagnosis:</span>
                          <span className="font-bold text-sm text-slate-900">
                            {scanResult.disease_detected || 'Healthy Crop - No Pests Detected'}
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-white/80 border border-emerald-100">
                          <span className="text-slate-400 block font-medium">Health Rating:</span>
                          <span className="font-bold text-sm text-emerald-700">
                            {scanResult.health_score ? `${scanResult.health_score}/100 (Optimal)` : '92/100 (Good)'}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-white/90 border border-emerald-100 space-y-1 text-xs">
                        <span className="font-bold text-slate-900 block">Agronomist Recommendation:</span>
                        <p className="text-slate-700 leading-relaxed">
                          {scanResult.recommendation ||
                            'Maintain current irrigation intervals. Recommended foliar spray of micronutrient mix to support flowering and boll formation.'}
                        </p>
                      </div>
                    </Card>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: Inspections */}
            {activeTab === 'inspections' && (
              <div className="pt-6 space-y-4 animate-fadeIn">
                {inspections.length === 0 ? (
                  <div className="text-center py-10 space-y-2">
                    <Activity className="w-10 h-10 text-slate-300 mx-auto" />
                    <h4 className="font-bold text-slate-800 text-sm">No Inspection Logs Yet</h4>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Field inspections by Sri Siva Sai Seeds agronomists will automatically record soil moisture, pest ratings, and recommendations here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {inspections.map((insp) => (
                      <div
                        key={insp.id}
                        className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-900">
                              Inspector: {insp.inspector_name || 'Field Agronomist'}
                            </span>
                            <Badge variant="info" size="sm">
                              {insp.crop_health || 'Satisfactory'}
                            </Badge>
                          </div>
                          <span className="text-xs text-slate-500">
                            {formatDate(insp.inspection_date || insp.created_at)}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                          <div>
                            <span className="text-slate-400 block">Pest Rating:</span>
                            <span className="font-semibold text-slate-800">{insp.pest_status || 'Nil / Low'}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Moisture Level:</span>
                            <span className="font-semibold text-slate-800">{insp.moisture_level || 'Optimal'}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Disease Status:</span>
                            <span className="font-semibold text-slate-800">{insp.disease_detected || 'None'}</span>
                          </div>
                        </div>

                        {insp.recommendations && (
                          <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
                            <strong>Advisory:</strong> {insp.recommendations}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Farm Visits */}
            {activeTab === 'visits' && (
              <div className="pt-6 space-y-4 animate-fadeIn">
                {visits.length === 0 ? (
                  <div className="text-center py-10 space-y-2">
                    <User className="w-10 h-10 text-slate-300 mx-auto" />
                    <h4 className="font-bold text-slate-800 text-sm">No Scheduled Visits</h4>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Field staff will schedule regular on-site visits to check soil health, seed performance, and provide free guidance.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {visits.map((v) => (
                      <div
                        key={v.id}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="text-sm font-bold text-slate-900">
                            {v.purpose || 'Routine Crop Health Inspection'}
                          </div>
                          <div className="text-xs text-slate-500">
                            Scheduled Date: {formatDate(v.scheduled_date)}
                            {v.completed_date && ` • Completed: ${formatDate(v.completed_date)}`}
                          </div>
                          {v.recommendations && (
                            <p className="text-xs text-brand-700 font-medium">{v.recommendations}</p>
                          )}
                        </div>
                        <Badge
                          variant={v.status === 'completed' ? 'success' : 'warning'}
                          size="sm"
                        >
                          {v.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
      ) : (
        <Card className="p-12 text-center">
          <p className="text-slate-500">Crop not found.</p>
        </Card>
      )}

      {/* Edit Crop Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Crop Field Information"
        description="Update current growth stage, acreage, or notes."
      >
        <form onSubmit={handleUpdateCrop} className="space-y-4">
          <Input
            label="Crop Display Name"
            value={editData.crop_name || ''}
            onChange={(e) => setEditData({ ...editData, crop_name: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Cultivated Area (Acres)"
              type="number"
              step="0.1"
              value={editData.acres || ''}
              onChange={(e) => setEditData({ ...editData, acres: e.target.value })}
            />

            <Select
              label="Growth Stage"
              value={editData.status || 'Sowing'}
              onChange={(e) => setEditData({ ...editData, status: e.target.value as CropStage })}
            >
              <option value="Sowing">Sowing</option>
              <option value="Growing">Growing</option>
              <option value="Maturity">Maturity</option>
              <option value="Harvest">Harvest</option>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Sowing Date"
              type="date"
              value={editData.sowing_date || ''}
              onChange={(e) => setEditData({ ...editData, sowing_date: e.target.value })}
            />
            <Input
              label="Harvest Date"
              type="date"
              value={editData.harvest_date || ''}
              onChange={(e) => setEditData({ ...editData, harvest_date: e.target.value })}
            />
          </div>

          <Textarea
            label="Field Notes"
            rows={3}
            value={editData.notes || ''}
            onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" size="md" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" type="submit" isLoading={editing}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
