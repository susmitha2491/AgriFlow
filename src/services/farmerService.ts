import { apiClient } from './apiClient';
import {
  ApiResponse,
  DashboardOut,
  FarmerProfileOut,
  FarmerProfileUpdate,
  BankChangeIn,
  BankChangeOut,
  DocumentUploadOut,
  DocumentType,
} from '@/types';

export const farmerService = {
  // Get farmer dashboard data
  getDashboard: async (): Promise<ApiResponse<DashboardOut>> => {
    const response = await apiClient.get<ApiResponse<DashboardOut>>('/farmer/dashboard');
    return response.data;
  },

  // Get farmer profile
  getProfile: async (): Promise<ApiResponse<FarmerProfileOut>> => {
    const response = await apiClient.get<ApiResponse<FarmerProfileOut>>('/farmer/profile');
    return response.data;
  },

  // Update farmer profile
  updateProfile: async (data: FarmerProfileUpdate): Promise<ApiResponse<FarmerProfileOut>> => {
    const response = await apiClient.patch<ApiResponse<FarmerProfileOut>>('/farmer/profile', data);
    return response.data;
  },

  // Request Bank Change
  requestBankChange: async (data: BankChangeIn): Promise<ApiResponse<BankChangeOut>> => {
    const response = await apiClient.post<ApiResponse<BankChangeOut>>(
      '/farmer/profile/bank-request',
      data
    );
    return response.data;
  },

  // Upload KYC Document or Avatar
  uploadDocument: async (
    file: File,
    documentType: DocumentType
  ): Promise<ApiResponse<DocumentUploadOut>> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', documentType);

    const response = await apiClient.post<ApiResponse<DocumentUploadOut>>(
      '/farmer/documents/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },
};
