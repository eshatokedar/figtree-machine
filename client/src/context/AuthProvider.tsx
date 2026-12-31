import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as authService from "../services/authService";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<authService.AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCurrentUser = useCallback(() => {
    authService
      .getCurrentUser()
      .then((currentUser) => {
        setUser(currentUser);
        setError("");
      })
      .catch((err: unknown) => {
        setError(
          err instanceof Error ? err.message : "Could not verify your session",
        );
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  const login = useCallback(async (email: string, password: string) => {
    const currentUser = await authService.login(email, password);
    setUser(currentUser);
    setError("");
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    const currentUser = await authService.register(email, password);
    setUser(currentUser);
    setError("");
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const retry = useCallback(() => {
    setError("");
    setLoading(true);
    loadCurrentUser();
  }, [loadCurrentUser]);

  const value = useMemo(
    () => ({ user, loading, error, login, register, logout, retry }),
    [user, loading, error, login, register, logout, retry],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
