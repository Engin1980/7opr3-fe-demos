export interface LoginRequest {
  login: string;
  password: string;
}

/** Odpověď backendu na přihlášení. */
export interface LoginResponse {
  login: string;
  expiresAt: string;
}

/** Přihlášený uživatel v aplikaci. */
export interface AuthUser {
  login: string;
  expiresAt: Date;
}
