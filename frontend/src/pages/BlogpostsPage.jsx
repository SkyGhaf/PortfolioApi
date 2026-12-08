import { useEffect, useState } from "react";
import BlogpostCard from "../components/BlogpostCard.jsx";
import BlogpostForm from "../components/BlogpostForm.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { getBlogposts, createBlogpost, updateBlogpost, deleteBlogpost } from "../api/blogposts.js";

export default function BlogpostsPage() {
  // Lees de schrijfrechten en houd blogposts, laadstatus, formulier en meldingen bij in React-state.
  const { canEdit } = useAuth();
  const [blogposts, setBlogposts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(undefined);
  const [busy, setBusy] = useState(false);

  // Haal blogposts op. Sla een geannuleerd antwoord over. Bewaar de lijst en kies success of empty.
  async function loadBlogposts(signal) {
    const data = await getBlogposts(signal);
    if (signal?.aborted) {
      return;
    }
    setBlogposts(data);
    if (data.length > 0) {
      setStatus("success");
    } else {
      setStatus("empty");
    }
  }

  // Start het ophalen na de eerste render. Toon echte fouten en annuleer bij opruimen.
  useEffect(() => {
    const controller = new AbortController();
    loadBlogposts(controller.signal).catch((error) => {
      if (error.name !== "AbortError") {
        setError(error.message);
        setStatus("error");
      }
    });
    return () => {
      controller.abort();
    };
  }, []);

  // Als editing een blogpost is: wijzig die. Anders: voeg toe. Sluit bij succes het formulier en laad de lijst opnieuw.
  async function saveBlogpost(blogpost) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (editing) {
        // editing bevat een bestaande blogpost met een id: wijzigen (PUT).
        await updateBlogpost(editing.id, blogpost);
      } else {
        // editing is null: een nieuwe blogpost toevoegen (POST).
        await createBlogpost(blogpost);
      }
      setEditing(undefined);
      await loadBlogposts();
      setMessage("Blogpost opgeslagen.");
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  // Vraag bevestiging, verwijder op id en laad de lijst opnieuw. Toon de uitkomst.
  async function removeBlogpost(blogpost) {
    if (!window.confirm(`Blogpost '${blogpost.titel}' verwijderen?`)) {
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await deleteBlogpost(blogpost.id);
      await loadBlogposts();
      setMessage("Blogpost verwijderd.");
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  // Toon de laadstatus en meldingen. Toon per blogpost een kaart en, bij schrijfrechten, beheerknoppen.
  return (
    <section>
      <h2>Blog</h2>

      {message && <p role="status">{message}</p>}
      {error && <p role="alert" className="foutmelding">{error}</p>}

      {canEdit && (
        <>
          <button onClick={() => setEditing(null)} disabled={busy}>Nieuwe blogpost</button>

          {/* undefined = formulier dicht; null = nieuwe blogpost; object = wijzigen */}
          {editing !== undefined && (
            <BlogpostForm
              blogpost={editing}
              onSave={saveBlogpost}
              onCancel={() => setEditing(undefined)}
              busy={busy}
            />
          )}
        </>
      )}

      {status === "loading" && <p role="status">Blogposts laden...</p>}
      {status === "empty" && <p>Er zijn nog geen blogposts.</p>}

      {status === "success" && (
        <div>
          {blogposts.map((blogpost) => (
            <div key={blogpost.id}>
              <BlogpostCard blogpost={blogpost} />

              {canEdit && (
                <div>
                  <button onClick={() => setEditing(blogpost)} disabled={busy}>Wijzigen</button>
                  <button onClick={() => removeBlogpost(blogpost)} disabled={busy}>Verwijderen</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}