import { apiClient } from './apiClient';
import {
  ApiResponse,
  MarketRatePublic,
  SeedPublic,
  PublicStatsResponse,
} from '@/types';

export const publicService = {
  // Get live platform statistics
  getStats: async (): Promise<ApiResponse<PublicStatsResponse>> => {
    const response = await apiClient.get<ApiResponse<PublicStatsResponse>>('/public/stats');
    return response.data;
  },

  // Get live mandi market rates
  getMarketRates: async (): Promise<ApiResponse<MarketRatePublic[]>> => {
    const response = await apiClient.get<ApiResponse<MarketRatePublic[]>>('/public/market-rates');
    return response.data;
  },

  // Get public seed catalog
  getSeeds: async (): Promise<ApiResponse<SeedPublic[]>> => {
    const response = await apiClient.get<ApiResponse<SeedPublic[]>>('/public/seeds');
    return response.data;
  },
};
