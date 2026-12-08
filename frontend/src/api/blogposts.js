// Foutteksten per HTTP-status, zodat de pagina een leesbare melding kan tonen.
const messages = {
  400: "Controleer de invoer.",
  401: "Je bent niet ingelogd.",
  403: "Je hebt hier geen rechten voor.",
  404: "Blogpost niet gevonden."
};

// GET /api/blogposts: haal alle blogposts op.
export async function getBlogposts(signal) {
  const response = await fetch("/api/blogposts", { signal, credentials: "include" });
  if (!response.ok) {
    const error = new Error(messages[response.status] ?? `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// GET /api/blogposts/:id: haal één blogpost op.
export async function getBlogpost(id, signal) {
  const response = await fetch(`/api/blogposts/${id}`, { signal, credentials: "include" });
  if (!response.ok) {
    const error = new Error(messages[response.status] ?? `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// POST /api/blogposts: stuur een nieuwe blogpost. De API geeft de aangemaakte blogpost terug.
export async function createBlogpost(blogpost) {
  const response = await fetch("/api/blogposts", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(blogpost)
  });
  if (!response.ok) {
    const error = new Error(messages[response.status] ?? `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// PUT /api/blogposts/:id: stuur de nieuwe waarden. De API geeft 204 zonder body terug.
export async function updateBlogpost(id, blogpost) {
  const response = await fetch(`/api/blogposts/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(blogpost)
  });
  if (!response.ok) {
    const error = new Error(messages[response.status] ?? `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
}

// DELETE /api/blogposts/:id: verwijder de blogpost. De API geeft 204 zonder body terug.
export async function deleteBlogpost(id) {
  const response = await fetch(`/api/blogposts/${id}`, {
    method: "DELETE",
    credentials: "include"
  });
  if (!response.ok) {
    const error = new Error(messages[response.status] ?? `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
}
