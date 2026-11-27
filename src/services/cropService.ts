import { apiClient } from './apiClient';
import {
  ApiResponse,
  PaginatedResponse,
  CropOut,
  CropCreateIn,
  CropUpdateIn,
  CropInspectionPublic,
  FarmVisitPublic,
  CropScanAnalysis,
} from '@/types';

export const cropService = {
  // List farmer crops
  getCrops: async (): Promise<ApiResponse<CropOut[]>> => {
    const response = await apiClient.get<ApiResponse<CropOut[]>>('/farmer/crops');
    return response.data;
  },

  // Get single crop detail
  getCrop: async (cropId: string): Promise<ApiResponse<CropOut>> => {
    const response = await apiClient.get<ApiResponse<CropOut>>(`/farmer/crops/${cropId}`);
    return response.data;
  },

  // Register new crop
  createCrop: async (data: CropCreateIn): Promise<ApiResponse<CropOut>> => {
    const response = await apiClient.post<ApiResponse<CropOut>>('/farmer/crops', data);
    return response.data;
  },

  // Update crop details
  updateCrop: async (cropId: string, data: CropUpdateIn): Promise<ApiResponse<CropOut>> => {
    const response = await apiClient.patch<ApiResponse<CropOut>>(
      `/farmer/crops/${cropId}`,
      data
    );
    return response.data;
  },

  // Delete crop
  deleteCrop: async (cropId: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete<ApiResponse<void>>(`/farmer/crops/${cropId}`);
    return response.data;
  },

  // List scheduled/completed visits
  getVisits: async (): Promise<ApiResponse<FarmVisitPublic[]>> => {
    const response = await apiClient.get<ApiResponse<FarmVisitPublic[]>>('/farmer/crops/visits');
    return response.data;
  },

  // List crop inspections
  getInspections: async (cropId: string): Promise<ApiResponse<CropInspectionPublic[]>> => {
    const response = await apiClient.get<ApiResponse<CropInspectionPublic[]>>(
      `/farmer/crops/${cropId}/inspections`
    );
    return response.data;
  },

  // Scan crop health using camera image
  scanCrop: async (cropId: string, file: File): Promise<ApiResponse<CropScanAnalysis>> => {
    const formData = new FormData();
    formData.append('image', file);

    const response = await apiClient.post<ApiResponse<CropScanAnalysis>>(
      `/farmer/crops/${cropId}/scan`,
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
