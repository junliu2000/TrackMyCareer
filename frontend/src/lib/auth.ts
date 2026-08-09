import { api, TOKEN_KEY } from './api'

interface LoginResponse {
  token: string
}

export async function login(username: string, password: string): Promise<void> {
  const { data } = await api.post<LoginResponse>('/api/auth/login', { username, password })
  localStorage.setItem(TOKEN_KEY, data.token)
}

export function logout(): void {
  localStorage.removeItem(TOKEN_KEY)
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}
