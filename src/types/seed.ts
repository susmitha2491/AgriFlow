export type GrainGrade = 'A' | 'B' | 'C';
export type SeedPurchaseStatus = 'pending' | 'confirmed' | 'dispatched' | 'ready_for_pickup' | 'completed' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed';

export interface SeedPublic {
  id: string;
  name: string;
  variety: string;
  price_per_kg: number | string;
  stock_kg: number | string;
  description?: string | null;
  image_url?: string | null;
  is_active: boolean;
}

export interface SeedPurchaseIn {
  seed_id: string;
  quantity_kg: number | string;
  grade?: GrainGrade;
  warehouse_id?: string | null;
  pickup_date?: string | null;
  payment_method?: string;
}

export interface SeedPurchaseOut {
  id: string;
  farmer_id: string;
  seed_id: string;
  seed_name?: string;
  quantity_kg: number;
  unit_price: number;
  total_amount: number;
  grade?: GrainGrade;
  status: SeedPurchaseStatus | string;
  warehouse_id?: string | null;
  warehouse_name?: string | null;
  pickup_date?: string | null;
  payment_method?: string;
  payment_status?: PaymentStatus | string;
  created_at: string;
}
