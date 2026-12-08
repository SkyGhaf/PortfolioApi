import { useEffect, useState } from "react";
import BlogpostCard from "../components/BlogpostCard.jsx";
import { getBlogposts } from "../api/blogposts.js";

export default function BlogpostsPage() {
  // Houd de blogposts, de laadstatus en een foutmelding bij in React-state.
  const [blogposts, setBlogposts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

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

  // Toon per status een melding, of per blogpost een kaart.
  return (
    <section>
      <h2>Blog</h2>

      {status === "loading" && <p role="status">Blogposts laden...</p>}
      {status === "error" && <p role="alert">{error}</p>}
      {status === "empty" && <p>Er zijn nog geen blogposts.</p>}

      {status === "success" && (
        <div>
          {blogposts.map((blogpost) => (
            <BlogpostCard key={blogpost.id} blogpost={blogpost} />
          ))}
        </div>
      )}
    </section>
  );
}
