import axiosClient from './axiosClient';

export interface SystemSettings {
  isMaintenanceMode: boolean;
  maintenanceMessage: string;
  maintenanceEndTime: string;
  tenDonVi: string;
  nguoiKy: string;
  emailLienHe: string;
  hotline: string;
  diaChiVanPhong: string;
  namHocHienTai: string;
  mucDoanPhiMacDinh: number;
  choPhepDangKyMoi: boolean;
}

export interface SystemInfo {
  dbConnected: boolean;
  totalStudents: number;
  totalActivities: number;
  totalChats: number;
  serverTime: string;
}

export interface AdminSettingsResponse {
  settings: SystemSettings;
  systemInfo: SystemInfo;
}

export const settingsApi = {
  getPublic: async (): Promise<SystemSettings> => {
    const response = await axiosClient.get<SystemSettings>('/Settings/public');
    return response.data;
  },

  getAdmin: async (): Promise<AdminSettingsResponse> => {
    const response = await axiosClient.get<AdminSettingsResponse>('/Settings');
    return response.data;
  },

  update: async (data: SystemSettings): Promise<{ message: string; settings: SystemSettings }> => {
    const response = await axiosClient.put('/Settings', data);
    return response.data;
  },

  clearChat: async (): Promise<{ message: string; deleted: number }> => {
    const response = await axiosClient.post('/Settings/clear-chat');
    return response.data;
  },
};
