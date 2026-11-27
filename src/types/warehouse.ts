export type BookingStatus = 'pending' | 'confirmed' | 'inspected' | 'completed' | 'cancelled' | string;

export interface WarehousePublic {
  id: string;
  name: string;
  code?: string | null;
  location: string;
  address?: string | null;
  capacity_tonnes?: number | null;
  available_tonnes?: number | null;
  is_active: boolean;
  contact_phone?: string | null;
  manager_name?: string | null;
  facilities?: string[] | string | null;
  created_at?: string;
}

export interface WarehouseSlotPublic {
  id: string;
  warehouse_id: string;
  date: string;
  start_time?: string | null;
  end_time?: string | null;
  capacity_kg: number;
  booked_kg: number;
  available_kg?: number;
  is_available: boolean;
  created_at?: string;
}

export interface BookSlotIn {
  warehouse_id: string;
  warehouse_slot_id: string;
  grain_type: string;
  quantity_kg: number | string;
  booking_date: string;
  delivery_address: string;
  grain_sale_id?: string | null;
  notes?: string | null;
}

export interface BookSlotOut {
  id: string;
  farmer_id: string;
  warehouse_id: string;
  warehouse_slot_id: string;
  warehouse_name?: string | null;
  grain_type: string;
  quantity_kg: number;
  booking_date: string;
  delivery_address: string;
  status: BookingStatus;
  notes?: string | null;
  created_at: string;
}

export interface BookingOut extends BookSlotOut {}
