import { useInternetIdentity } from "@caffeineai/core-infrastructure";

export function useAuth() {
  const {
    identity,
    login,
    clear,
    loginStatus,
    isAuthenticated,
    isLoggingIn,
    isInitializing,
  } = useInternetIdentity();

  const principal = identity?.getPrincipal() ?? null;

  return {
    identity,
    principal,
    login,
    logout: clear,
    loginStatus,
    isAuthenticated,
    isLoggingIn,
    isInitializing,
  };
}
