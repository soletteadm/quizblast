/**
 * useIsAdmin — thin wrapper around the shared RoleProvider context.
 * Delegates to useRoleContext so role is never resolved twice.
 */
import { useRoleContext } from "@/components/shared/RoleProvider";

export function useIsAdmin() {
  const { role, isLoading } = useRoleContext();
  return {
    data: role === "admin",
    isLoading,
  };
}
