"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { User } from "../types/auth";
import { getCurrentUser } from "../auth/session";
import { getAccessToken, refreshSession } from "../lib/api/apiClient";

interface UseSessionOptions {
  /**
   * Override automatic session restoration.
   *
   * If omitted, the hook determines whether the
   * current route is public or protected.
   */
  restore?: boolean;
}

/**
 * Routes where authentication should NOT be restored
 * automatically.
 */
const PUBLIC_ROUTE_PREFIXES = [
  "/",
  "/invites",
  "/account/login",
  "/account/register",
  "/account/forgot-password",
  "/account/reset-password",
  "/account/verify-email",
];

/**
 * Routes that require authentication restoration.
 */
const PROTECTED_ROUTE_PREFIXES = ["/account", "/editor", "/settings"];

const AUTH_PUBLIC_ROUTES = [
  "/account/login",
  "/account/register",
  "/account/forgot-password",
  "/account/reset-password",
  "/account/verify-email",
];

function matchesRoute(pathname: string, routes: string[]) {
  return routes.some((route) => {
    if (route === "/") {
      return pathname === "/";
    }

    return pathname === route || pathname.startsWith(`${route}/`);
  });
}

function shouldRestoreSession(pathname: string) {
  /**
   * Auth pages are public even though they are
   * located inside /account.
   */
  if (matchesRoute(pathname, AUTH_PUBLIC_ROUTES)) {
    return false;
  }

  /**
   * Protected pages restore the session.
   */
  if (matchesRoute(pathname, PROTECTED_ROUTE_PREFIXES)) {
    return true;
  }

  /**
   * Public pages do not restore the session.
   */
  if (matchesRoute(pathname, PUBLIC_ROUTE_PREFIXES)) {
    return false;
  }

  /**
   * Unknown routes remain public by default.
   */
  return false;
}

export function useSession(options: UseSessionOptions = {}) {
  const pathname = usePathname();

  const automaticRestore = pathname ? shouldRestoreSession(pathname) : false;

  const restore = options.restore ?? automaticRestore;

  /**
   * This state only tracks completion of an actual
   * asynchronous session restoration.
   *
   * For public routes no state update is required.
   */
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    /**
     * Public route:
     *
     * Do NOT call refreshSession().
     * Do NOT call setState synchronously here.
     *
     * The query below can still use an existing in-memory
     * access token if one already exists.
     */
    if (!restore) {
      return;
    }

    let mounted = true;

    async function initializeSession() {
      try {
        /**
         * Access token is memory-only.
         *
         * After a full browser reload it may not exist,
         * so protected pages attempt to restore it.
         */
        if (!getAccessToken()) {
          await refreshSession();
        }
      } catch {
        /**
         * No valid refresh session.
         * Treat the user as anonymous.
         */
      } finally {
        if (mounted) {
          setInitialized(true);
        }
      }
    }

    void initializeSession();

    return () => {
      mounted = false;
    };
  }, [restore]);

  /**
   * Public routes should not wait for session restoration.
   *
   * Protected routes wait until initializeSession()
   * has completed.
   */
  const sessionReady = !restore || initialized;

  const query = useQuery<User | null>({
    queryKey: ["session"],
    queryFn: getCurrentUser,

    /**
     * /auth/me is called only when:
     *
     * 1. session initialization is complete
     * 2. an access token exists
     *
     * Therefore:
     * - Public anonymous page -> no /auth/refresh
     * - Public page with existing token -> /auth/me can run
     * - Protected page without token -> refresh first
     * - Protected page with token -> /auth/me
     */
    enabled: sessionReady && !!getAccessToken(),

    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,

    retry: false,

    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });

  return {
    user: query.data ?? null,

    isAuthenticated: sessionReady && !!query.data,

    loading: !sessionReady || query.isPending,

    fetching: query.isFetching,

    error: query.error,

    refresh: query.refetch,
  };
}
