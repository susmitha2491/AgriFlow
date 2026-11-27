import { GrainGrade } from './seed';

export type GrainOfferStatus = 'pending' | 'accepted' | 'rejected' | 'counter_offered' | 'completed' | string;

export interface MarketRateOut {
  id?: string;
  crop_type: string;
  grade: GrainGrade | string;
  variety?: string | null;
  price_per_kg: number | string;
  price_per_qtl?: number | string;
  change_percentage?: number;
  effective_date: string;
}

export interface MarketRatePublic extends MarketRateOut {}

export interface GrainOfferIn {
  crop_type: string;
  grade?: GrainGrade;
  quantity_kg: number | string;
  price_per_kg?: number | string | null;
  notes?: string | null;
  crop_id?: string | null;
}

export interface GrainOfferOut {
  id: string;
  farmer_id: string;
  crop_type: string;
  grade: GrainGrade | string;
  quantity_kg: number;
  price_per_kg?: number | null;
  total_value?: number | null;
  status: GrainOfferStatus;
  notes?: string | null;
  crop_id?: string | null;
  reviewer_notes?: string | null;
  created_at: string;
  reviewed_at?: string | null;
}
