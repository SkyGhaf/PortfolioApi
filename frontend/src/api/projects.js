import { getCsrfToken } from "./security.js";

// Foutteksten per HTTP-status, zodat de pagina een leesbare melding kan tonen.
const messages = {
  400: "Controleer de invoer.",
  401: "Je bent niet ingelogd.",
  403: "Je hebt hier geen rechten voor.",
  404: "Project niet gevonden."
};

// GET /api/projects: haal alle projecten op.
export async function getProjects(signal) {
  const response = await fetch("/api/projects", { signal, credentials: "include" });
  if (!response.ok) {
    const error = new Error(messages[response.status] ?? `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// GET /api/projects/:id: haal één project op.
export async function getProject(id, signal) {
  const response = await fetch(`/api/projects/${id}`, { signal, credentials: "include" });
  if (!response.ok) {
    const error = new Error(messages[response.status] ?? `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// POST /api/projects: stuur een nieuw project mee, met het CSRF-token in de header.
export async function createProject(project) {
  const response = await fetch("/api/projects", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": await getCsrfToken() },
    body: JSON.stringify(project)
  });
  if (!response.ok) {
    const error = new Error(messages[response.status] ?? `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// PUT /api/projects/:id: stuur de nieuwe waarden mee. De API geeft 204 zonder body terug.
export async function updateProject(id, project) {
  const response = await fetch(`/api/projects/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": await getCsrfToken() },
    body: JSON.stringify(project)
  });
  if (!response.ok) {
    const error = new Error(messages[response.status] ?? `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
}

// DELETE /api/projects/:id: verwijder het project. De API geeft 204 zonder body terug.
export async function deleteProject(id) {
  const response = await fetch(`/api/projects/${id}`, {
    method: "DELETE",
    credentials: "include",
    headers: { "X-CSRF-TOKEN": await getCsrfToken() }
  });
  if (!response.ok) {
    const error = new Error(messages[response.status] ?? `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
}