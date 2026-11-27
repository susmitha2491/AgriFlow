import { apiClient } from './apiClient';
import {
  ApiResponse,
  PaginatedResponse,
  MarketRateOut,
  GrainOfferIn,
  GrainOfferOut,
} from '@/types';

export const grainSaleService = {
  // Get live market mandi rates for farmers
  getMarketRates: async (): Promise<ApiResponse<MarketRateOut[]>> => {
    const response = await apiClient.get<ApiResponse<MarketRateOut[]>>('/farmer/market-rates');
    return response.data;
  },

  // Submit a grain selling offer
  submitOffer: async (data: GrainOfferIn): Promise<ApiResponse<GrainOfferOut>> => {
    const response = await apiClient.post<ApiResponse<GrainOfferOut>>(
      '/farmer/grain-sales/offers',
      data
    );
    return response.data;
  },

  // List farmer's submitted grain offers
  getOffers: async (
    page: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedResponse<GrainOfferOut>> => {
    const response = await apiClient.get<PaginatedResponse<GrainOfferOut>>(
      '/farmer/grain-sales/offers',
      {
        params: { page, page_size: pageSize },
      }
    );
    return response.data;
  },
};
