export interface UserLoginDto {
  username: string;
  password: string;
}

export interface UserRegisterDto {
  username: string;
  password: string;
  email: string;
  fullname: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
}

export interface RefreshTokenRequest {
  UserId: number;
  refreshToken: string;
}

export interface AuthenticatedUser {
  id: number;
  username: string;
  fullname: string;
  email: string;
  role: string;
}
