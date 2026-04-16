// this matches with your LoginResponseDTO in the backend
export interface LoginResponse {
  UserID : number;
  name: string;
  email: string;
  role: string;
  phone: string;
  token: string;
}

// this matches with your RegisterRequestDTO in the backend
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: string;
}

// this matches with your LoginDTO in the backend
export interface LoginRequest {
  email: string;
  password: string;
}