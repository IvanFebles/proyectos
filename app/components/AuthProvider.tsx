"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { CompanyMember, Role } from "@/lib/types";

type AuthContextType = {
  session: Session | null;
  loading: boolean;
  memberships: CompanyMember[];
  selectedCompanyId: number | null;
  selectedRole: Role | null;
  setSelectedCompanyId: (id: number) => void;
  refreshMemberships: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [memberships, setMemberships] = useState<CompanyMember[]>([]);
  const [selectedCompanyId, setSelectedCompanyIdState] = useState<number | null>(null);

  const setSelectedCompanyId = (id: number) => {
    localStorage.setItem("selectedCompanyId", String(id));
    setSelectedCompanyIdState(id);
  };

  const refreshMemberships = async () => {
    const { data } = await supabase
      .from("company_members")
      .select("id, company_id, profile_id, role, company:companies(id, name)")
      .order("company_id");
    setMemberships((data as unknown as CompanyMember[]) ?? []);
  };

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      if (data.session) await refreshMemberships();
      const stored = localStorage.getItem("selectedCompanyId");
      if (stored) setSelectedCompanyIdState(Number(stored));
      setLoading(false);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(async (_, sessionChange) => {
      setSession(sessionChange);
      if (sessionChange) await refreshMemberships();
      else {
        setMemberships([]);
        setSelectedCompanyIdState(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!selectedCompanyId && memberships.length > 0) {
      setSelectedCompanyId(memberships[0].company_id);
    }
  }, [memberships, selectedCompanyId]);

  const selectedRole = useMemo(() => {
    return memberships.find((m) => m.company_id === selectedCompanyId)?.role ?? null;
  }, [memberships, selectedCompanyId]);

  const value: AuthContextType = {
    session,
    loading,
    memberships,
    selectedCompanyId,
    selectedRole,
    setSelectedCompanyId,
    refreshMemberships,
    signOut: async () => {
      await supabase.auth.signOut();
      localStorage.removeItem("selectedCompanyId");
    }
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
