import { apiClient } from './apiClient';
import {
  ApiResponse,
  PaginatedResponse,
  TransactionOut,
} from '@/types';

export const transactionService = {
  // List farmer financial transactions
  getTransactions: async (
    page: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedResponse<TransactionOut>> => {
    const response = await apiClient.get<PaginatedResponse<TransactionOut>>(
      '/farmer/transactions',
      {
        params: { page, page_size: pageSize },
      }
    );
    return response.data;
  },
};
