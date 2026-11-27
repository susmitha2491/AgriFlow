'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context';
import { farmerService } from '@/services';
import {
  FarmerProfileOut,
  FarmerProfileUpdate,
  BankChangeIn,
  DocumentType,
} from '@/types';
import { Card, Button, Input, Select, Textarea, Badge, Modal, Skeleton, Alert } from '@/components/ui';
import { parseApiError } from '@/lib/utils';
import {
  UserCheck,
  Building,
  CreditCard,
  FileCheck,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Edit,
  MapPin,
  Trees,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

export default function FarmerProfilePage() {
  const { profile, refreshProfile, updateLocalProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Edit Profile Modal State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [formData, setFormData] = useState<FarmerProfileUpdate>({});

  // Bank Change Modal State
  const [isBankOpen, setIsBankOpen] = useState(false);
  const [bankSubmitting, setBankSubmitting] = useState(false);
  const [bankData, setBankData] = useState<BankChangeIn>({
    bank_name: '',
    account_number: '',
    ifsc_code: '',
    upi_id: '',
  });

  // Document Uploading
  const [uploadingDoc, setUploadingDoc] = useState<DocumentType | null>(null);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name,
        email: profile.email,
        farm_name: profile.farm_name,
        address: profile.address,
        village: profile.village,
        district: profile.district,
        state: profile.state,
        crop_address: profile.crop_address,
        acres_of_land: profile.acres_of_land,
        soil_type: profile.soil_type,
        irrigation_type: profile.irrigation_type,
        primary_crop: profile.primary_crop,
        secondary_crop: profile.secondary_crop,
      });
    }
  }, [profile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingProfile(true);
    setError(null);
    try {
      const res = await farmerService.updateProfile({
        ...formData,
        acres_of_land: formData.acres_of_land ? Number(formData.acres_of_land) : undefined,
      });
      if (res.data) {
        updateLocalProfile(res.data);
        setSuccessMsg('Farmer profile updated successfully!');
        setIsEditOpen(false);
      }
    } catch (err: any) {
      setError(parseApiError(err));
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleBankRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setBankSubmitting(true);
    setError(null);
    try {
      const res = await farmerService.requestBankChange(bankData);
      if (res.data) {
        setSuccessMsg('Bank account update request submitted for administrative review!');
        setIsBankOpen(false);
        refreshProfile();
      }
    } catch (err: any) {
      setError(parseApiError(err));
    } finally {
      setBankSubmitting(false);
    }
  };

  const handleUploadDoc = async (e: React.ChangeEvent<HTMLInputElement>, docType: DocumentType) => {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];

    setUploadingDoc(docType);
    setError(null);
    try {
      const res = await farmerService.uploadDocument(file, docType);
      if (res.data) {
        setSuccessMsg(`Uploaded ${docType} document successfully!`);
        refreshProfile();
      }
    } catch (err: any) {
      setError(parseApiError(err));
    } finally {
      setUploadingDoc(null);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <UserCheck className="w-7 h-7 text-brand-600" />
            Farmer Profile & KYC Information
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage your personal details, land records, bank account for grain sale payouts, and verified documents.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refreshProfile()}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsEditOpen(true)}
            leftIcon={<Edit className="w-4 h-4" />}
          >
            Edit Profile
          </Button>
        </div>
      </div>

      {error && <Alert variant="error" onDismiss={() => setError(null)}>{error}</Alert>}
      {successMsg && <Alert variant="success" onDismiss={() => setSuccessMsg(null)}>{successMsg}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Personal & Agricultural Info */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card 1: Personal Profile */}
          <Card className="p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 font-bold flex items-center justify-center text-lg">
                  {profile?.name ? profile.name.charAt(0).toUpperCase() : 'F'}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{profile?.name || 'Farmer Name'}</h3>
                  <p className="text-xs text-slate-500">
                    Phone: {profile?.phone || '—'} {profile?.email && `• ${profile.email}`}
                  </p>
                </div>
              </div>
              <Badge variant="success" size="sm">
                {profile?.status || 'Active'}
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-400 block font-medium">Farm / Holding Name:</span>
                <span className="font-bold text-sm text-slate-900 mt-0.5 block">
                  {profile?.farm_name || 'Not specified'}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-400 block font-medium">Village & District:</span>
                <span className="font-bold text-sm text-slate-900 mt-0.5 block">
                  {profile?.village ? `${profile.village}, ` : ''}
                  {profile?.district || '—'}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-400 block font-medium">State / Region:</span>
                <span className="font-bold text-sm text-slate-900 mt-0.5 block">
                  {profile?.state || 'Andhra Pradesh / Telangana'}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-400 block font-medium">Full Residential Address:</span>
                <span className="font-bold text-sm text-slate-900 mt-0.5 block truncate">
                  {profile?.address || '—'}
                </span>
              </div>
            </div>
          </Card>

          {/* Card 2: Agricultural Details */}
          <Card className="p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <Trees className="w-5 h-5 text-brand-600" />
                <h3 className="text-base font-bold text-slate-900">Agricultural Land & Crops</h3>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-400 block font-medium">Total Land Size:</span>
                <span className="font-black text-base text-slate-900 mt-0.5 block">
                  {profile?.acres_of_land || 0} Acres
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-400 block font-medium">Soil Type:</span>
                <span className="font-bold text-sm text-slate-900 mt-0.5 block">
                  {profile?.soil_type || 'Black Soil / Loam'}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-400 block font-medium">Irrigation Source:</span>
                <span className="font-bold text-sm text-slate-900 mt-0.5 block">
                  {profile?.irrigation_type || 'Borewell / Canal'}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-400 block font-medium">Primary Crop:</span>
                <span className="font-bold text-sm text-brand-700 mt-0.5 block">
                  {profile?.primary_crop || 'Cotton'}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-400 block font-medium">Secondary Crop:</span>
                <span className="font-bold text-sm text-harvest-700 mt-0.5 block">
                  {profile?.secondary_crop || 'Paddy / Maize'}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column (4 cols): Bank Account & Documents */}
        <div className="lg:col-span-4 space-y-6">
          {/* Card 3: Bank Details */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">Settlement Bank Account</h3>
              </div>
              <Badge
                variant={profile?.bank_status === 'verified' ? 'success' : 'warning'}
                size="sm"
              >
                {profile?.bank_status || 'Pending'}
              </Badge>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <span className="text-slate-400 block">Bank Name:</span>
                <span className="font-bold text-slate-900">{profile?.bank_name || 'State Bank of India'}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Account Number:</span>
                <span className="font-mono font-bold text-slate-900">
                  {profile?.bank_account_number || '•••• •••• 4589'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">IFSC Code:</span>
                <span className="font-mono font-bold text-slate-900">{profile?.bank_ifsc || 'SBIN0001234'}</span>
              </div>
              {profile?.upi_id && (
                <div>
                  <span className="text-slate-400 block">UPI ID:</span>
                  <span className="font-mono text-slate-800">{profile.upi_id}</span>
                </div>
              )}
            </div>

            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => setIsBankOpen(true)}
              >
                Request Bank Account Change
              </Button>
            </div>
          </Card>

          {/* Card 4: KYC Documents */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-sm">KYC Documents</h3>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              {/* Aadhaar */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">Aadhaar Card</span>
                  <span className="text-[11px] text-slate-400">
                    {profile?.aadhaar_url ? 'Verified on file' : 'Not uploaded'}
                  </span>
                </div>
                <label className="cursor-pointer">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs"
                    isLoading={uploadingDoc === 'aadhaar'}
                  >
                    Upload
                  </Button>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => handleUploadDoc(e, 'aadhaar')}
                  />
                </label>
              </div>

              {/* Passbook */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">Bank Passbook</span>
                  <span className="text-[11px] text-slate-400">
                    {profile?.passbook_url ? 'Verified on file' : 'Not uploaded'}
                  </span>
                </div>
                <label className="cursor-pointer">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs"
                    isLoading={uploadingDoc === 'passbook'}
                  >
                    Upload
                  </Button>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => handleUploadDoc(e, 'passbook')}
                  />
                </label>
              </div>

              {/* Land Proof */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">Land Ownership (Pattadar)</span>
                  <span className="text-[11px] text-slate-400">
                    {profile?.land_proof_url ? 'Verified on file' : 'Not uploaded'}
                  </span>
                </div>
                <label className="cursor-pointer">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs"
                    isLoading={uploadingDoc === 'land'}
                  >
                    Upload
                  </Button>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => handleUploadDoc(e, 'land')}
                  />
                </label>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Farmer Profile"
        description="Update your personal and agricultural holding details."
      >
        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <Input
            label="Full Name"
            required
            value={formData.name || ''}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Email Address"
              type="email"
              value={formData.email || ''}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Input
              label="Farm / Holding Name"
              value={formData.farm_name || ''}
              onChange={(e) => setFormData({ ...formData, farm_name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Village"
              value={formData.village || ''}
              onChange={(e) => setFormData({ ...formData, village: e.target.value })}
            />
            <Input
              label="District"
              value={formData.district || ''}
              onChange={(e) => setFormData({ ...formData, district: e.target.value })}
            />
            <Input
              label="State"
              value={formData.state || ''}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Total Land (Acres)"
              type="number"
              step="0.1"
              value={formData.acres_of_land || ''}
              onChange={(e) => setFormData({ ...formData, acres_of_land: Number(e.target.value) })}
            />
            <Input
              label="Soil Type"
              placeholder="e.g. Black Cotton Soil"
              value={formData.soil_type || ''}
              onChange={(e) => setFormData({ ...formData, soil_type: e.target.value })}
            />
            <Input
              label="Irrigation Type"
              placeholder="e.g. Drip / Borewell"
              value={formData.irrigation_type || ''}
              onChange={(e) => setFormData({ ...formData, irrigation_type: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Primary Crop"
              placeholder="e.g. Cotton"
              value={formData.primary_crop || ''}
              onChange={(e) => setFormData({ ...formData, primary_crop: e.target.value })}
            />
            <Input
              label="Secondary Crop"
              placeholder="e.g. Maize"
              value={formData.secondary_crop || ''}
              onChange={(e) => setFormData({ ...formData, secondary_crop: e.target.value })}
            />
          </div>

          <Textarea
            label="Residential Address"
            rows={2}
            value={formData.address || ''}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" size="md" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" type="submit" isLoading={updatingProfile}>
              Save Profile Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Bank Request Modal */}
      <Modal
        isOpen={isBankOpen}
        onClose={() => setIsBankOpen(false)}
        title="Request Bank Account Update"
        description="Provide verified account information for direct grain sale electronic payouts."
      >
        <form onSubmit={handleBankRequest} className="space-y-4">
          <Input
            label="Bank Name"
            placeholder="e.g. State Bank of India, Andhra Bank"
            required
            value={bankData.bank_name}
            onChange={(e) => setBankData({ ...bankData, bank_name: e.target.value })}
          />

          <Input
            label="Account Number"
            placeholder="Enter 9-18 digit account number"
            required
            value={bankData.account_number}
            onChange={(e) => setBankData({ ...bankData, account_number: e.target.value })}
          />

          <Input
            label="IFSC Code"
            placeholder="e.g. SBIN0001234"
            required
            value={bankData.ifsc_code}
            onChange={(e) => setBankData({ ...bankData, ifsc_code: e.target.value.toUpperCase() })}
          />

          <Input
            label="UPI ID (Optional)"
            placeholder="e.g. farmer@upi"
            value={bankData.upi_id || ''}
            onChange={(e) => setBankData({ ...bankData, upi_id: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" size="md" onClick={() => setIsBankOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" type="submit" isLoading={bankSubmitting}>
              Submit Bank Update Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
