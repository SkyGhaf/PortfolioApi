// GET /api/security/csrf: haal een nieuw CSRF-token op. Dit token moet mee bij elke POST, PUT en DELETE.
export async function getCsrfToken() {
  const response = await fetch("/api/security/csrf", { credentials: "include", cache: "no-store" });
  if (!response.ok) {
    const error = new Error("Beveiligingstoken ophalen is mislukt.");
    error.status = response.status;
    throw error;
  }
  const data = await response.json();
  return data.token;
}