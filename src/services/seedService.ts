import { apiClient } from './apiClient';
import {
  ApiResponse,
  PaginatedResponse,
  SeedPublic,
  SeedPurchaseIn,
  SeedPurchaseOut,
} from '@/types';

export const seedService = {
  // List available seeds
  getSeeds: async (): Promise<ApiResponse<SeedPublic[]>> => {
    const response = await apiClient.get<ApiResponse<SeedPublic[]>>('/farmer/seeds');
    return response.data;
  },

  // Get single seed details
  getSeed: async (seedId: string): Promise<ApiResponse<SeedPublic>> => {
    const response = await apiClient.get<ApiResponse<SeedPublic>>(`/farmer/seeds/${seedId}`);
    return response.data;
  },

  // Purchase certified seed
  purchaseSeed: async (data: SeedPurchaseIn): Promise<ApiResponse<SeedPurchaseOut>> => {
    const response = await apiClient.post<ApiResponse<SeedPurchaseOut>>(
      '/farmer/seeds/purchase',
      data
    );
    return response.data;
  },

  // Get farmer's seed purchase history
  getPurchases: async (
    page: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedResponse<SeedPurchaseOut>> => {
    const response = await apiClient.get<PaginatedResponse<SeedPurchaseOut>>(
      '/farmer/seeds/purchases',
      {
        params: { page, page_size: pageSize },
      }
    );
    return response.data;
  },
};
