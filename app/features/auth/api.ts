import { apiClient, type RetriableRequestConfig } from "~/shared/api";
import type { ApiSuccess } from "~/shared/types/api";
import type { AuthResult, LoginInput, RegisterInput, User } from "./types";

export const authApi = {
  async login(input: LoginInput): Promise<AuthResult> {
    const config: Partial<RetriableRequestConfig> = { _skipAuthRefresh: true };
    const { data } = await apiClient.post<ApiSuccess<AuthResult>>(
      "/auth/login",
      input,
      config,
    );
    return data.data;
  },

  async register(input: RegisterInput): Promise<AuthResult> {
    const config: Partial<RetriableRequestConfig> = { _skipAuthRefresh: true };
    const { data } = await apiClient.post<ApiSuccess<AuthResult>>(
      "/auth/register",
      input,
      config,
    );
    return data.data;
  },

  async logout(): Promise<void> {
    const config: Partial<RetriableRequestConfig> = { _skipAuthRefresh: true };
    await apiClient.post("/auth/logout", undefined, config);
  },

  async getCurrentUser(): Promise<User> {
    const { data } = await apiClient.get<ApiSuccess<User>>("/users/me");
    return data.data;
  },
};
