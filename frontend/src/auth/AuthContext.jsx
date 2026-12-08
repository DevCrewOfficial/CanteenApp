import { createContext, useContext, useMemo } from "react";

const AuthContext = createContext({ currentUser: null });
const mockUser = Object.freeze({ role: "management" });
const mockAuthEnabled =
  import.meta.env.DEV && import.meta.env.VITE_MOCK_AUTH !== "false";

export function AuthProvider({ children }) {
  const value = useMemo(
    () => ({ currentUser: mockAuthEnabled ? mockUser : null }),
    [],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
