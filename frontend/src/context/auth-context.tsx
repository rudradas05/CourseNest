import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { apiClient } from "@/lib/api-client";
import { getErrorMessage } from "@/lib/error";
import { storage } from "@/lib/storage";
import type { LoginPayload, SignupPayload, User } from "@/types";

interface AuthContextValue {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [token, setToken] = useState<string | null>(() => storage.getToken());
  const [user, setUser] = useState<User | null>(() => storage.getUser());
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const applyAuth = useCallback((nextToken: string, nextUser: User) => {
    setToken(nextToken);
    setUser(nextUser);
    storage.setToken(nextToken);
    storage.setUser(nextUser);
  }, []);

  const clearAuth = useCallback(() => {
    setToken(null);
    setUser(null);
    storage.clearAuth();
  }, []);

  const loadMe = useCallback(
    async (providedToken?: string) => {
      const tokenToUse = providedToken ?? storage.getToken();

      if (!tokenToUse) {
        throw new Error("No token");
      }

      const response = await apiClient.get<User>("/me", {
        headers: {
          Authorization: `Bearer ${tokenToUse}`,
        },
      });

      applyAuth(tokenToUse, response.data);
    },
    [applyAuth],
  );

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      const storedToken = storage.getToken();
      if (!storedToken) {
        if (mounted) {
          setIsBootstrapping(false);
        }
        return;
      }

      try {
        await loadMe(storedToken);
      } catch {
        clearAuth();
      } finally {
        if (mounted) {
          setIsBootstrapping(false);
        }
      }
    };

    void bootstrap();

    return () => {
      mounted = false;
    };
  }, [clearAuth, loadMe]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const response = await apiClient.post<{ token: string }>("/auth/login", payload);
      const freshToken = response.data.token;

      if (!freshToken) {
        throw new Error("Token missing from response");
      }

      await loadMe(freshToken);
    },
    [loadMe],
  );

  const signup = useCallback(
    async (payload: SignupPayload) => {
      await apiClient.post("/auth/signup", payload);
      await login({ email: payload.email, password: payload.password });
    },
    [login],
  );

  const refreshMe = useCallback(async () => {
    try {
      await loadMe();
    } catch (error) {
      clearAuth();
      throw new Error(getErrorMessage(error));
    }
  }, [clearAuth, loadMe]);

  const logout = useCallback(() => {
    clearAuth();
  }, [clearAuth]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isBootstrapping,
      login,
      signup,
      logout,
      refreshMe,
    }),
    [isBootstrapping, login, logout, refreshMe, signup, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
