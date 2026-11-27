export type CropStage = 'Sowing' | 'Growing' | 'Maturity' | 'Harvest';
export type CropStatus = 'growing' | 'harvested' | 'failed' | 'sold';

export interface CropOut {
  id: string;
  farmer_id: string;
  crop_name?: string | null;
  crop_type: string;
  acres: number;
  sowing_date: string;
  harvest_date?: string | null;
  status: CropStage;
  notes?: string | null;
  location?: string | null;
  created_at: string;
  updated_at?: string | null;
}

export interface CropCreateIn {
  crop_name?: string | null;
  crop_type: string;
  acres: number | string;
  sowing_date: string;
  harvest_date?: string | null;
  status?: CropStage;
  notes?: string | null;
  location?: string | null;
}

export interface CropUpdateIn {
  crop_name?: string | null;
  crop_type?: string | null;
  acres?: number | string | null;
  sowing_date?: string | null;
  harvest_date?: string | null;
  status?: CropStage | null;
  notes?: string | null;
}

export interface CropInspectionPublic {
  id: string;
  crop_id: string;
  inspection_date?: string | null;
  pest_status?: string | null;
  crop_health?: string | null;
  disease_detected?: string | null;
  moisture_level?: number | string | null;
  observations?: string | null;
  recommendations?: string | null;
  images?: string[] | null;
  inspector_name?: string | null;
  created_at: string;
}

export interface FarmVisitPublic {
  id: string;
  crop_id?: string | null;
  farmer_id: string;
  scheduled_date: string;
  completed_date?: string | null;
  status: string;
  purpose?: string | null;
  notes?: string | null;
  field_observations?: string | null;
  recommendations?: string | null;
  created_at: string;
}

export interface CropScanAnalysis {
  disease_detected?: string | null;
  health_score?: number;
  pest_risk?: string;
  recommendation?: string;
  confidence?: number;
  scan_image_url?: string;
  created_at?: string;
}
