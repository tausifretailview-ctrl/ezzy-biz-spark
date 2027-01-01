import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { toast } from "sonner";
import { onWorkReportSessionEnded, setWorkReportToken } from "@/lib/workReportApi";

export interface WRUser {
  userId: string;
  name: string;
  role: string;
  department: string | null;
}

interface WorkReportContextType {
  user: WRUser | null;
  /** `token` is the session the work-report-auth function issued at login. */
  login: (user: WRUser, token: string) => void;
  logout: () => void;
  isAdmin: boolean;
}

const WorkReportContext = createContext<WorkReportContextType | null>(null);

export const WorkReportProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<WRUser | null>(null);

  const login = useCallback((u: WRUser, token: string) => {
    setWorkReportToken(token);
    setUser(u);
  }, []);
  const logout = useCallback(() => {
    setWorkReportToken(null);
    setUser(null);
  }, []);
  const isAdmin = user?.role === "admin";

  // The server ended the session (12 hours are up, or the password was changed or reset).
  useEffect(() => {
    onWorkReportSessionEnded(() => {
      setUser(null);
      toast.info("Please log in again");
    });
    return () => onWorkReportSessionEnded(null);
  }, []);

  return (
    <WorkReportContext.Provider value={{ user, login, logout, isAdmin }}>
      {children}
    </WorkReportContext.Provider>
  );
};

export const useWorkReportAuth = () => {
  const ctx = useContext(WorkReportContext);
  if (!ctx) throw new Error("useWorkReportAuth must be used within WorkReportProvider");
  return ctx;
};
