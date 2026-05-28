import { useRoleContext } from "@/components/shared/RoleProvider";
import type { Role } from "@/hooks/useRole";
import { Navigate } from "@tanstack/react-router";

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** Roles allowed to access this route. Defaults to admin-only. */
  allowedRoles?: Array<Role>;
}

export function ProtectedRoute({
  children,
  allowedRoles = ["admin"],
}: ProtectedRouteProps) {
  // Uses the SHARED RoleProvider context — same single resolution as the rest
  // of the app. This prevents the stuck "Verifying access…" regression that
  // occurred when each ProtectedRoute instance ran its own useRole() query.
  const { role, isResolved } = useRoleContext();

  // While role is resolving show a brief spinner. Because this consumes the
  // shared context (resolved once at root), it will unblock in the same time
  // as the rest of the app — typically well under 2 seconds.
  if (!isResolved) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-background"
        data-ocid="protected_route.loading_state"
      >
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-sm font-medium">Loading…</p>
        </div>
      </div>
    );
  }

  // Role is fully resolved. Check against allowedRoles.
  if (!allowedRoles.includes(role)) {
    return <Navigate to="/play" />;
  }

  return <>{children}</>;
}
