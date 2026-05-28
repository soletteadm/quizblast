/**
 * useRole — authoritative role hook for QuizBlast.
 *
 * PROVEN PATTERN — DO NOT CHANGE without understanding all constraints:
 *
 * 1. An unconditional 8-second safety timeout starts on mount. ALWAYS. No gates.
 * 2. Anonymous principal (2vxsx-fae) or no identity → guest immediately, no query.
 * 3. Real authenticated identity → call createActorWithConfig() with that identity,
 *    call getMyRole(), map to admin/user/guest.
 * 4. resolvedRef prevents both the timeout AND the identity effect from setting
 *    state twice (no race condition between them).
 *
 * CRITICAL: We do NOT use useActor() here. useActor() caches with React Query
 * (staleTime: Infinity) and returns the anonymous actor during the identity-change
 * window after login — causing getMyRole() to always return "guest".
 *
 * Instead we call createActorWithConfig() with the real identity directly,
 * which bypasses the cache entirely.
 */
import {
  createActorWithConfig,
  useInternetIdentity,
} from "@caffeineai/core-infrastructure";
import { useCallback, useEffect, useRef, useState } from "react";
import { UserRole, createActor } from "../backend";

export type Role = "admin" | "user" | "guest";

export interface UseRoleResult {
  role: Role;
  isAdmin: boolean;
  isLoading: boolean;
  isResolved: boolean;
}

const ANONYMOUS_PRINCIPAL = "2vxsx-fae";
const SAFETY_TIMEOUT_MS = 8000;

export function useRole(): UseRoleResult {
  const { identity, isInitializing } = useInternetIdentity();

  const [role, setRole] = useState<Role>("guest");
  const [isResolved, setIsResolved] = useState(false);

  // Single guard — whichever path resolves first wins; the other is a no-op.
  const resolvedRef = useRef(false);

  // Stable resolve function — uses ref so it never triggers re-renders of effects
  const resolve = useCallback((r: Role) => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    setRole(r);
    setIsResolved(true);
  }, []);

  // ── STEP 1: unconditional 8-second safety timeout ────────────────────────
  // Starts on mount with NO conditions. Always fires. Always unblocks.
  useEffect(() => {
    const timer = setTimeout(() => {
      resolve("guest");
    }, SAFETY_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [resolve]); // resolve is stable (useCallback with empty deps)

  // ── STEP 2: reset when principal changes (login / logout) ────────────────
  const prevPrincipalRef = useRef<string | null>(null);
  useEffect(() => {
    const principal = identity?.getPrincipal();
    const principalText = principal?.toText() ?? ANONYMOUS_PRINCIPAL;

    if (prevPrincipalRef.current === null) {
      // First render — record and let step 3 handle it
      prevPrincipalRef.current = principalText;
      return;
    }

    if (prevPrincipalRef.current === principalText) return;
    prevPrincipalRef.current = principalText;

    // Principal changed — reset so a fresh query runs
    resolvedRef.current = false;
    setRole("guest");
    setIsResolved(false);
  }, [identity]);

  // ── STEP 3: resolve role once identity is known ──────────────────────────
  useEffect(() => {
    // Still initializing — wait
    if (isInitializing) return;

    const principal = identity?.getPrincipal();
    const principalText = principal?.toText() ?? ANONYMOUS_PRINCIPAL;

    // Anonymous / no real identity → guest immediately
    if (!identity || principalText === ANONYMOUS_PRINCIPAL) {
      resolve("guest");
      return;
    }

    // Real identity — query backend with a fresh actor
    let cancelled = false;

    (async () => {
      try {
        // createActorWithConfig loads config (canister ID, host) and builds a
        // fresh HttpAgent with the real identity — bypasses all React Query caches.
        const authenticatedBackend = await createActorWithConfig(createActor, {
          agentOptions: { identity },
        });

        const result: UserRole = await authenticatedBackend.getMyRole();

        if (!cancelled) {
          let mapped: Role = "guest";
          if (result === UserRole.admin) mapped = "admin";
          else if (result === UserRole.user) mapped = "user";
          resolve(mapped);
        }
      } catch (err) {
        console.error("[useRole] getMyRole() failed:", err);
        if (!cancelled) {
          resolve("guest");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [identity, isInitializing, resolve]);

  return {
    role,
    isAdmin: role === "admin",
    isLoading: !isResolved,
    isResolved,
  };
}
