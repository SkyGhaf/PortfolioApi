import { Link } from "react-router";

// Ontvang een project als prop, toon titel en categorie en bouw de link met het id.
export default function ProjectCard({ project }) {
  return (
    <article>
      <h3>{project.titel}</h3>
      <p>Categorie: {project.categorie}</p>
      <Link to={`/projects/${project.id}`}>Bekijk project</Link>
    </article>
  );
}