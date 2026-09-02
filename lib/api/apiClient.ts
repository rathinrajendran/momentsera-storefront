import { AuthResponse, ForgotPasswordPayload, LoginPayload, RegisterPayload, ResetPasswordPayload, VerifyEmailPayload } from "./auth.api";

let memoizedAccessToken: string | null = null;

export const setAccessToken = (token: string | null) => {
  memoizedAccessToken = token;
};

export const getAccessToken = () => memoizedAccessToken;

if (!process.env.NEXT_PUBLIC_API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is missing");
}

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

type ApiClientOptions = RequestInit & {
  skipAuth?: boolean;
  requireAuth?: boolean;
};

export async function apiClient(endpoint: string, options: ApiClientOptions = {}) {
  const { skipAuth = false, requireAuth = false, headers, ...customConfig } = options;

  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(headers as Record<string, string>),
  };

  const token = getAccessToken();

  if (token && !skipAuth) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response = await fetch(`${BASE_URL}${endpoint}`, {
    ...customConfig,
    headers: requestHeaders,
    credentials: "include",
  });

  /**
   * Handle expired / invalid access token.
   *
   * Backend may return:
   * - 401 Unauthorized
   * - 403 Forbidden with "Invalid or expired access token"
   */
  if ((response.status === 401 || response.status === 403) && requireAuth && !skipAuth) {
    const errorBody = await response
      .clone()
      .json()
      .catch(() => ({}));

    const errorMessage = errorBody?.message ?? errorBody?.error ?? "";

    const isInvalidToken = response.status === 401 || /invalid|expired/i.test(String(errorMessage));

    if (isInvalidToken) {
      const refreshedToken = await attemptTokenRefresh();

      if (!refreshedToken) {
        setAccessToken(null);

        if (typeof window !== "undefined") {
          window.location.assign("/login");
        }

        throw new Error("UNAUTHORIZED");
      }

      // Retry original request with the new access token
      response = await fetch(`${BASE_URL}${endpoint}`, {
        ...customConfig,
        credentials: "include",
        headers: {
          ...requestHeaders,
          Authorization: `Bearer ${refreshedToken}`,
        },
      });
    }
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));

    throw new Error(error.message ?? error.error ?? `HTTP ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

async function attemptTokenRefresh(): Promise<string | null> {
  try {
    const response = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    if (!data?.accessToken) {
      return null;
    }

    setAccessToken(data.accessToken);

    return data.accessToken;
  } catch {
    return null;
  }
}

export async function logout() {
  try {
    await fetch(`${BASE_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
  } finally {
    setAccessToken(null);
  }
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const data = await apiClient("/auth/login", {
    method: "POST",
    skipAuth: true,
    body: JSON.stringify(payload),
  });

  setAccessToken(data.accessToken);

  return data;
}

export async function register(payload: RegisterPayload) {
  return apiClient("/auth/register", {
    method: "POST",
    skipAuth: true,
    body: JSON.stringify(payload),
  });
}

export async function refreshSession() {
  const data = await apiClient("/auth/refresh", {
    method: "POST",
    skipAuth: true,
  });

  if (data?.accessToken) {
    setAccessToken(data.accessToken);
  }

  return data;
}

export async function googleLogin(credential: string): Promise<AuthResponse> {
  const data = await apiClient("/auth/google", {
    method: "POST",
    skipAuth: true,
    body: JSON.stringify({
      credential,
    }),
  });

  setAccessToken(data.accessToken);

  return data;
}

export async function forgotPassword(payload: ForgotPasswordPayload) {
  return apiClient("/auth/forgot-password", {
    method: "POST",
    skipAuth: true,
    body: JSON.stringify(payload),
  });
}

export async function resetPassword(payload: ResetPasswordPayload) {
  return apiClient("/auth/reset-password", {
    method: "POST",
    skipAuth: true,
    body: JSON.stringify(payload),
  });
}

export async function verifyEmail(payload: VerifyEmailPayload) {
  return apiClient("/auth/verify-email", {
    method: "POST",
    skipAuth: true,
    body: JSON.stringify(payload),
  });
}
