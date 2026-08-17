export interface Note {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T = any> {
  success?: boolean;
  status: number;
  message?: string;
  count?: number;
  data?: T;
  error?: string;
  errors?: string[];
}

export interface ApiTestResult {
  id: string;
  name: string;
  method: "GET" | "POST" | "PUT" | "DELETE";
  endpoint: string;
  expectedStatus: number;
  actualStatus?: number;
  passed?: boolean;
  responseBody?: any;
  duration?: number;
  error?: string;
}
