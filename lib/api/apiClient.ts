import {
  AuthResponse,
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
  VerifyEmailPayload,
} from "./auth.api";

let memoizedAccessToken: string | null = null;

/**
 * Shared refresh promise.
 * Prevents multiple components from simultaneously calling /auth/refresh.
 */
let refreshPromise: Promise<string | null> | null = null;

/**
 * Structured API error.
 * The UI can use `status` to decide how to display the error.
 */
export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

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
  /** Do not send the Authorization header. */
  skipAuth?: boolean;

  /**
   * Request requires authentication.
   * If the access token is expired, the client attempts to refresh it once
   * and retries the request.
   */
  requireAuth?: boolean;
};

type ApiErrorBody = {
  message?: string;
  error?: string;
  code?: string;
};

async function readErrorBody(response: Response): Promise<ApiErrorBody> {
  try {
    const body = await response.json();

    if (body && typeof body === "object") {
      return body as ApiErrorBody;
    }
  } catch {
    // The API may return an empty or non-JSON error response.
  }

  return {};
}

function getErrorMessage(error: ApiErrorBody, status: number) {
  return (
    error.message ||
    error.error ||
    `Something went wrong. Please try again. (HTTP ${status})`
  );
}

export async function apiClient<T = unknown>(
  endpoint: string,
  options: ApiClientOptions = {}
): Promise<T> {
  const {
    skipAuth = false,
    requireAuth = false,
    headers,
    ...customConfig
  } = options;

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
   * Only authenticated requests that explicitly set requireAuth=true
   * enter this flow.
   */
  if (
    (response.status === 401 || response.status === 403) &&
    requireAuth &&
    !skipAuth
  ) {
    const errorBody = await readErrorBody(response.clone());
    const errorMessage = errorBody.message ?? errorBody.error ?? "";

    const isInvalidToken =
      response.status === 401 ||
      /invalid|expired/i.test(String(errorMessage));

    if (isInvalidToken) {
      const refreshedToken = await attemptTokenRefresh();

      if (!refreshedToken) {
        setAccessToken(null);

        if (typeof window !== "undefined") {
          window.location.assign("/account/login");
        }

        throw new ApiError("Your session has expired. Please sign in again.", 401, "UNAUTHORIZED");
      }

      // Retry the original request once with the refreshed access token.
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
    const error = await readErrorBody(response);

    throw new ApiError(
      getErrorMessage(error, response.status),
      response.status,
      error.code
    );
  }

  if (response.status === 204) {
    return null as T;
  }

  return (await response.json()) as T;
}

/**
 * Refresh the access token.
 * Only one refresh request can run at a time.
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
 * Prevents React Strict Mode or multiple useSession() instances
 * from generating duplicate /auth/refresh requests.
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
  const data = await apiClient<AuthResponse>("/auth/login", {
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

export async function googleLogin(
  credential: string
): Promise<AuthResponse> {
  const data = await apiClient<AuthResponse>("/auth/google", {
    method: "POST",
    skipAuth: true,
    body: JSON.stringify({ credential }),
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
