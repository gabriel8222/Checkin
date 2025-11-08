import api from './api';

export interface RequestPasswordResetRequest {
  email: string;
}

export interface ValidateResetTokenRequest {
  token: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface PasswordResetResponse {
  success: boolean;
  message: string;
}

export interface ValidateTokenResponse {
  isValid: boolean;
  message: string;
}

class PasswordResetApiService {
  // Solicitar reset de senha
  async requestPasswordReset(data: RequestPasswordResetRequest): Promise<PasswordResetResponse> {
    try {
      console.log('🔍 Solicitando reset de senha para:', data.email);
      const response = await api.post('/hotel-portal/users/request-password-reset', data);
      console.log('✅ Solicitação de reset enviada:', response.status);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao solicitar reset de senha:', error?.message);
      throw error;
    }
  }

  // Validar token de reset
  async validateResetToken(data: ValidateResetTokenRequest): Promise<ValidateTokenResponse> {
    try {
      console.log('🔍 Validando token de reset');
      const response = await api.post('/hotel-portal/users/validate-reset-token', data);
      console.log('✅ Token validado:', response.status);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao validar token:', error?.message);
      throw error;
    }
  }

  // Resetar senha
  async resetPassword(data: ResetPasswordRequest): Promise<PasswordResetResponse> {
    try {
      console.log('🔍 Resetando senha');
      const response = await api.post('/hotel-portal/users/reset-password', data);
      console.log('✅ Senha resetada:', response.status);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao resetar senha:', error?.message);
      throw error;
    }
  }
}

export const passwordResetApi = new PasswordResetApiService();
