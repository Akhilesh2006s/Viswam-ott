// API Configuration
// Point to local backend server
// For iOS Simulator/Android Emulator: use 'http://localhost:3001'
// For physical devices: use your computer's local IP address
// Example: 'http://192.168.1.100:3001' (replace with your actual IP)
// To find your IP: Windows (ipconfig), Mac/Linux (ifconfig)
export const API_BASE_URL = 'http://localhost:3001';

export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    SCHOOL_LOGIN: `${API_BASE_URL}/api/auth/school/login`,
    SUPER_ADMIN_LOGIN: `${API_BASE_URL}/api/auth/super-admin/login`,
    SCHOOL_ME: `${API_BASE_URL}/api/auth/school/me`,
  },
  // Videos
  VIDEOS: {
    BASE: `${API_BASE_URL}/api/videos`,
    BY_ID: (id: string) => `${API_BASE_URL}/api/videos/${id}`,
    DOWNLOAD: (id: string) => `${API_BASE_URL}/api/videos/${id}/download`,
    PROCESS: `${API_BASE_URL}/api/videos/process`,
  },
  // Subjects
  SUBJECTS: {
    BASE: `${API_BASE_URL}/api/subjects`,
    BY_ID: (id: string) => `${API_BASE_URL}/api/subjects/${id}`,
    VIDEOS: (id: string) => `${API_BASE_URL}/api/subjects/${id}/videos`,
  },
  // Schools
  SCHOOLS: {
    BASE: `${API_BASE_URL}/api/schools`,
    BY_ID: (id: string) => `${API_BASE_URL}/api/schools/${id}`,
    DASHBOARD: `${API_BASE_URL}/api/schools/dashboard`,
  },
  // Reports
  REPORTS: {
    BASE: `${API_BASE_URL}/api/reports`,
    SUBJECT_WISE: `${API_BASE_URL}/api/reports/subject-wise`,
  },
  // Downloads
  DOWNLOADS: {
    REQUESTS: `${API_BASE_URL}/api/downloads/requests`,
  },
  // Dashboard
  DASHBOARD: {
    STATS: `${API_BASE_URL}/api/dashboard/stats`,
  },
};
