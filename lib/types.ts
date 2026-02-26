export type Role = "admin" | "empresa" | "pm" | "clientefinal";

export type AppUser = {
  id: string;
  email: string;
  role: Role;
  empresa_id: string | null;
};

export type Empresa = {
  id: string;
  name: string;
  created_at: string;
};

export type Project = {
  id: string;
  empresa_id: string;
  name: string;
  description: string | null;
  status: string;
  budget: number;
  created_at: string;
};

export type Invoice = {
  id: string;
  project_id: string;
  amount: number;
  status: string;
  issue_date: string;
  due_date: string;
};

export type FundProvision = {
  id: string;
  project_id: string;
  amount: number;
  description: string | null;
  created_at: string;
};
