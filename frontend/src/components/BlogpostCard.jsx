import { Link } from "react-router";

// Ontvang een blogpost als prop, toon titel en datum en bouw de link met het id.
export default function BlogpostCard({ blogpost }) {
  return (
    <article>
      <h3>{blogpost.titel}</h3>
      <p>{new Date(blogpost.publicatiedatum).toLocaleDateString("nl-NL")}</p>
      <Link to={`/blogposts/${blogpost.id}`}>Lees meer</Link>
    </article>
  );
}