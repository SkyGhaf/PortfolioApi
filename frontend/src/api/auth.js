import { getCsrfToken } from "./security.js";

// Foutteksten per HTTP-status, zodat de pagina een leesbare melding kan tonen.
const messages = {
  400: "Controleer de invoer. Het wachtwoord moet minstens 8 tekens hebben, met een hoofdletter, kleine letter, cijfer en leesteken.",
  401: "E-mail of wachtwoord klopt niet."
};

// POST /api/auth/register: maak een account aan. De API geeft 200 zonder body terug.
export async function register(credentials) {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": await getCsrfToken() },
    body: JSON.stringify(credentials)
  });
  if (!response.ok) {
    const error = new Error(messages[response.status] ?? `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
}

// POST /api/auth/login: log in. De API zet dan een cookie in de browser.
export async function login(credentials) {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": await getCsrfToken() },
    body: JSON.stringify(credentials)
  });
  if (!response.ok) {
    const error = new Error(messages[response.status] ?? `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
}

// GET /api/auth/me: vraag wie er ingelogd is. Geeft { email, roles } terug, of een fout met status 401.
export async function getMe() {
  const response = await fetch("/api/auth/me", { credentials: "include" });
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// POST /api/auth/logout: log uit. De API verwijdert dan de cookie.
export async function logout() {
  const response = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include",
    headers: { "X-CSRF-TOKEN": await getCsrfToken() }
  });
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
}