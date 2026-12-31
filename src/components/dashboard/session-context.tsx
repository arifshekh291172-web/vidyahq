"use client";

import * as React from "react";
import type { SessionUser } from "@/lib/types";

interface SessionContextValue {
  user: SessionUser;
  appMode: "supabase" | "demo";
  instituteName: string;
  setInstituteName: (name: string) => void;
}

const SessionContext = React.createContext<SessionContextValue | null>(null);

export function SessionProvider({
  initialUser,
  appMode,
  initialInstituteName,
  children,
}: {
  initialUser: SessionUser;
  appMode: "supabase" | "demo";
  initialInstituteName: string;
  children: React.ReactNode;
}) {
  const [instituteName, setInstituteName] = React.useState(initialInstituteName);

  return (
    <SessionContext.Provider
      value={{ user: initialUser, appMode, instituteName, setInstituteName }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = React.useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}
