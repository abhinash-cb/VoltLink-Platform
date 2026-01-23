import { createContext, useContext, useState, type ReactNode } from "react";

export type UserRole = "cpo" | "fleet_owner";

interface RoleContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  userName: string;
  userEmail: string;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>("fleet_owner");

  const userName = role === "cpo" ? "Rahul Sharma" : "Priya Patel";
  const userEmail = role === "cpo" ? "rahul@tatapower.com" : "priya@blueshift.in";

  return (
    <RoleContext.Provider value={{ role, setRole, userName, userEmail }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
}
