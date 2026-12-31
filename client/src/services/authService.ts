const API_URL = "http://localhost:5000/api/auth";

export interface AuthUser {
  _id: string;
  email: string;
}

export class AuthRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  method = "GET",
  data?: Record<string, string>,
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    credentials: "include",
    headers: data ? { "Content-Type": "application/json" } : undefined,
    body: data ? JSON.stringify(data) : undefined,
  });
  const body = (await response.json().catch(() => null)) as
    | (T & { message?: string })
    | null;

  if (!response.ok) {
    throw new AuthRequestError(
      body?.message || "Authentication request failed",
      response.status,
    );
  }
  if (body === null) {
    throw new AuthRequestError("The server returned an invalid response", 500);
  }
  return body as T;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const result = await request<{ user: AuthUser }>("/me");
    return result.user;
  } catch (error) {
    if (error instanceof AuthRequestError && error.status === 401) return null;
    throw error;
  }
}

export async function register(
  email: string,
  password: string,
): Promise<AuthUser> {
  const result = await request<{ user: AuthUser }>("/register", "POST", {
    email,
    password,
  });
  return result.user;
}

export async function login(
  email: string,
  password: string,
): Promise<AuthUser> {
  const result = await request<{ user: AuthUser }>("/login", "POST", {
    email,
    password,
  });
  return result.user;
}

export async function logout(): Promise<void> {
  await request<{ message: string }>("/logout", "POST");
}
