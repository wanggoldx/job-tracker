export interface User {
  id: number;
  email: string;
  created_at: Date;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: { id: number; email: string };
}
