import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getBlogpost } from "../api/blogposts.js";

export default function BlogpostPage() {
  // Lees het blogpost-id uit de URL en bewaar de blogpost en de status in state.
  const { blogpostId } = useParams();
  const [blogpost, setBlogpost] = useState(null);
  const [status, setStatus] = useState("loading");

  // Haal bij elk nieuw id de blogpost op. Annuleer het vorige verzoek en behandel 404 als niet gevonden.
  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    getBlogpost(blogpostId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) {
          return;
        }
        setBlogpost(data);
        setStatus("success");
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setStatus(error.status === 404 ? "notfound" : "error");
        }
      });
    return () => {
      controller.abort();
    };
  }, [blogpostId]);

  // Kies op basis van de status een laadmelding, een foutmelding of de blogpost.
  if (status === "loading") {
    return <p role="status">Blogpost laden...</p>;
  }
  if (status === "error") {
    return <p role="alert">Ophalen mislukt.</p>;
  }
  if (status === "notfound") {
    return <p>Blogpost niet gevonden.</p>;
  }
  return (
    <article>
      <h2>{blogpost.titel}</h2>
      <p>{new Date(blogpost.publicatiedatum).toLocaleDateString("nl-NL")}</p>
      <p>{blogpost.inhoud}</p>
      <Link to="/blogposts">Terug naar blog</Link>
    </article>
  );
}