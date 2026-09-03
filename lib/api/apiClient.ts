import { AuthResponse, ForgotPasswordPayload, LoginPayload, RegisterPayload, ResetPasswordPayload, VerifyEmailPayload } from "./auth.api";

let memoizedAccessToken: string | null = null;

/**
 * Shared refresh promise.
 *
 * This prevents multiple components from simultaneously
 * calling /auth/refresh.
 */
let refreshPromise: Promise<string | null> | null = null;

export const setAccessToken = (token: string | null) => {
  memoizedAccessToken = token;
};

export const getAccessToken = () => {
  return memoizedAccessToken;
};

if (!process.env.NEXT_PUBLIC_API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is missing");
}

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

type ApiClientOptions = RequestInit & {
  /**
   * Do not send Authorization header.
   */
  skipAuth?: boolean;

  /**
   * Request requires authentication.
   *
   * If the access token is expired, the client will
   * attempt to refresh it once and retry the request.
   */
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
   * Only authenticated requests that explicitly set
   * requireAuth=true enter this flow.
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
          window.location.assign("/account/login");
        }

        throw new Error("UNAUTHORIZED");
      }

      /**
       * Retry the original request with the
       * refreshed access token.
       */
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

/**
 * Refresh the access token.
 *
 * IMPORTANT:
 * Only one refresh request can run at a time.
 *
 * If multiple components call refresh simultaneously,
 * they all wait for the same Promise.
 */
async function attemptTokenRefresh(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        return null;
      }

      const data = await response.json().catch(() => null);

      if (!data?.accessToken) {
        return null;
      }

      setAccessToken(data.accessToken);

      return data.accessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

/**
 * Restore an authenticated session.
 *
 * This is intentionally separate from apiClient's
 * automatic retry mechanism.
 */
export async function refreshSession() {
  const data = await refreshUsingSharedPromise();

  if (data?.accessToken) {
    setAccessToken(data.accessToken);
  }

  return data;
}

/**
 * Shared public refresh function.
 *
 * This also prevents React Strict Mode or multiple
 * useSession() instances from generating duplicate
 * /auth/refresh requests.
 */
async function refreshUsingSharedPromise(): Promise<{
  accessToken?: string;
} | null> {
  if (refreshPromise) {
    const accessToken = await refreshPromise;

    return accessToken ? { accessToken } : null;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        return null;
      }

      const data = await response.json().catch(() => null);

      if (!data?.accessToken) {
        return null;
      }

      setAccessToken(data.accessToken);

      return data.accessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  const accessToken = await refreshPromise;

  return accessToken ? { accessToken } : null;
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
