import { createContext, useCallback, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../config/api";

const AppContext = createContext()
const getErrorMsg = (err, fallback) => err.response?.data?.error || fallback;

export const AppProvider = ({ children }) => {

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);


  // Refresh user Profile and Storage stats.
  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get("/api/auth/me");
      setUser(data.user)
      return data.user;
    } catch (error) {
      setUser(null)
    }
  }, [])

  // Check Auth Stats on App Load.
  useEffect(() => {
    refreshUser().finally(() => setIsLoading(false))
  }, [refreshUser])

  // Auth Actions Helper
  const authAction = async (requestFn, successMsg, errorFallBack) => {
    try {
      const { data } = await requestFn();
      setUsers(data.user)
      if (successMsg) toast.success(successMsg)
      return true;
    } catch (error) {
      toast.error(getErrorMsg(error, errorFallback))
    }
  }


  const login = (email, password) => {
    return authAction(() => api.post("/api/auth/login", { email, password }), "Welcome back !", "Login failed")
  }
  const register = (name, email, password) => {
    return authAction(() => api.post("/api/auth/register", { name, email, password }), "Account created successfully !", "Registration failed")
  }

  const logout = async () => {
    try {
      await api.post("/api/auth/logout")
      setUser(null)
      toast.success("Logged out")
    } catch (error) {
      toast.error("Logout error");
    }
  }

  const value = { user, setUser, login, register, logout, isLoading, isAuthenticated: !!user }

  return <AppContext.Provider value={value}>
    {children}
  </AppContext.Provider>
}

export const useApp = () => useContext(AppContext);
