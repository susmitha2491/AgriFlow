import { CropStage } from './crop';
import { MarketRateOut } from './grainSale';

export interface WeatherOut {
  temp_c?: number;
  condition?: string;
  humidity?: number;
  rainfall_mm?: number;
  location?: string;
  icon?: string;
}

export interface DashboardCrop {
  id: string;
  crop_name?: string | null;
  crop_type: string;
  acres: number;
  status: CropStage | string;
  sowing_date: string;
}

export interface DashboardOrder {
  id: string;
  type: string;
  title: string;
  status: string;
  amount?: number | null;
  created_at: string;
}

export interface DashboardOut {
  farmer_id: string;
  farmer_name: string;
  farm_name?: string | null;
  active_crops_count: number;
  total_acres: number;
  pending_bookings: number;
  recent_earnings: number;
  unread_notifications: number;
  weather?: WeatherOut | null;
  crops: DashboardCrop[];
  mandi_prices: MarketRateOut[];
  recent_orders: DashboardOrder[];
}
