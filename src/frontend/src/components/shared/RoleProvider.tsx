import { type UseRoleResult, useRole } from "@/hooks/useRole";
/**
 * RoleProvider — runs the useRole hook exactly ONCE at the root of the app
 * and exposes the result via context so all consumers share the same resolution.
 *
 * This prevents the "stuck spinner" regression that occurs when multiple
 * components (ProtectedRoute, AdminLayout, PlayerLayout, IndexRedirect, …)
 * each call useRole() independently — each would spin up its own actor query
 * and its own 8-second timeout, leading to race conditions.
 *
 * Usage:
 *   // In main.tsx / App.tsx wrapper:
 *   <RoleProvider>…app…</RoleProvider>
 *
 *   // In any component:
 *   const { role, isAdmin, isLoading, isResolved } = useRoleContext();
 */
import { createContext, useContext } from "react";

const RoleContext = createContext<UseRoleResult | null>(null);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  // Single source of truth for role resolution across the entire app.
  const roleResult = useRole();
  return (
    <RoleContext.Provider value={roleResult}>{children}</RoleContext.Provider>
  );
}

/**
 * useRoleContext — consume the shared role from RoleProvider.
 * Must be used inside <RoleProvider>.
 */
export function useRoleContext(): UseRoleResult {
  const ctx = useContext(RoleContext);
  if (!ctx) {
    throw new Error("useRoleContext must be used within <RoleProvider>");
  }
  return ctx;
}
