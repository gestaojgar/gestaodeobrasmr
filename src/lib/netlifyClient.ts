import {
  AuthError,
  getUser,
  handleAuthCallback,
  login,
  logout,
  signup,
  type User,
} from "@netlify/identity";

export interface NetlifyProfile {
  id: string;
  username: string;
  email: string;
}

export interface ObraItem {
  id: string;
  project_name: string;
  client: string;
  address: string;
  project_start: string;
  created_at?: string;
}

const toProfile = (user: User): NetlifyProfile => {
  const email = user.email ?? "";
  return {
    id: user.id,
    email,
    username: user.name || email.split("@")[0] || "Usuário",
  };
};

const authMessage = (error: unknown) => {
  if (error instanceof AuthError) {
    if (error.status === 401) return "E-mail ou senha inválidos.";
    if (error.status === 422) return "Confira o e-mail e use uma senha mais forte.";
    if (error.status === 403) return "Novos cadastros estão temporariamente desativados.";
    return error.message;
  }
  return "Não foi possível concluir a autenticação.";
};

const validEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email);

export async function loginUser(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!validEmail(normalizedEmail)) return { user: null, error: "Informe um e-mail válido." };

  try {
    return { user: toProfile(await login(normalizedEmail, password)), error: null };
  } catch (error) {
    return { user: null, error: authMessage(error) };
  }
}

export async function registerUser(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!validEmail(normalizedEmail)) return { user: null, error: "Informe um e-mail válido." };

  try {
    const identityUser = await signup(normalizedEmail, password, {
      full_name: normalizedEmail.split("@")[0],
    });
    if (!identityUser.confirmedAt) {
      return { user: null, error: "Conta criada. Confirme o e-mail recebido e depois entre no sistema." };
    }
    return { user: toProfile(identityUser), error: null };
  } catch (error) {
    return { user: null, error: authMessage(error) };
  }
}

export async function getSession(): Promise<NetlifyProfile | null> {
  await handleAuthCallback();
  const user = await getUser();
  return user ? toProfile(user) : null;
}

export async function logoutUser() {
  await logout();
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (typeof init?.body === "string") headers.set("Content-Type", "application/json");

  const response = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: "Falha de comunicação com o servidor." }));
    throw new Error(body.error || "Falha de comunicação com o servidor.");
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export async function getObras(_userId: string): Promise<ObraItem[]> {
  return api<ObraItem[]>("/api/obras");
}

export async function createObra(
  _userId: string,
  projectName: string,
  client: string,
  address: string,
  projectStart: string,
): Promise<ObraItem> {
  return api<ObraItem>("/api/obras", {
    method: "POST",
    body: JSON.stringify({ projectName, client, address, projectStart }),
  });
}

export async function deleteObra(_userId: string, id: string) {
  await api<void>(`/api/obras/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function getObraData(_userId: string, id: string): Promise<any> {
  return api(`/api/obras/${encodeURIComponent(id)}`);
}

export async function saveObraData(
  _userId: string,
  id: string,
  meta: any,
  services: any[],
  empreitas: any[],
  schedule: any[],
  materials: any[],
  bdi: any,
  takeoffs: any[],
  materialChecks: any[] = [],
  technicalDocuments?: any,
  engineerCalculations: any[] = [],
) {
  await api<void>(`/api/obras/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({
      meta,
      services,
      empreitas,
      schedule,
      materials,
      bdi,
      takeoffs: takeoffs || [],
      materialChecks,
      technicalDocuments,
      engineerCalculations,
    }),
  });
}

export async function uploadTechnicalPhoto(obraId: string, file: File) {
  const body = new FormData();
  body.set("file", file);
  return api<{ id: string; url: string; fileName: string }>(
    `/api/obras/${encodeURIComponent(obraId)}/documentos/fotos`,
    { method: "POST", body },
  );
}
