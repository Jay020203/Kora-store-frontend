// #region Imports
import { apiClient, type RetriableRequestConfig } from "~/shared/api";

import type { ApiSuccess } from "~/shared/types/api";

import type { AuthResult, LoginInput, RegisterInput, User } from "./auth.types";
// #endregion

// #region Constants
const AUTH_ENDPOINTS = {
  Login: "/auth/login",
  Register: "/auth/register",
  Logout: "/auth/logout",
  CurrentUser: "/users/me",
} as const;
// #endregion

// #region Auth API Service
export const authApiService = {
  async login(input: LoginInput): Promise<AuthResult> {
    const config: Partial<RetriableRequestConfig> = { _skipAuthRefresh: true };
    const { data } = await apiClient.post<ApiSuccess<AuthResult>>(
      AUTH_ENDPOINTS.Login,
      input,
      config,
    );
    return data.data;
  },

  async register(input: RegisterInput): Promise<AuthResult> {
    const config: Partial<RetriableRequestConfig> = { _skipAuthRefresh: true };
    const { data } = await apiClient.post<ApiSuccess<AuthResult>>(
      AUTH_ENDPOINTS.Register,
      input,
      config,
    );
    return data.data;
  },

  async logout(): Promise<void> {
    const config: Partial<RetriableRequestConfig> = { _skipAuthRefresh: true };
    await apiClient.post(AUTH_ENDPOINTS.Logout, undefined, config);
  },

  async getCurrentUser(): Promise<User> {
    const { data } = await apiClient.get<ApiSuccess<User>>(
      AUTH_ENDPOINTS.CurrentUser,
    );
    return data.data;
  },
};
// #endregion
