import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getProject } from "../api/projects.js";

export default function ProjectPage() {
  // Lees het project-id uit de URL en bewaar het project en de status in state.
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [status, setStatus] = useState("loading");

  // Haal bij elk nieuw id het project op. Annuleer het vorige verzoek en behandel 404 als niet gevonden.
  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    getProject(projectId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) {
          return;
        }
        setProject(data);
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
  }, [projectId]);

  // Kies op basis van de status een laadmelding, een foutmelding of de projectgegevens.
  if (status === "loading") {
    return <p role="status">Project laden...</p>;
  }
  if (status === "error") {
    return <p role="alert">Ophalen mislukt.</p>;
  }
  if (status === "notfound") {
    return <p>Project niet gevonden.</p>;
  }
  return (
    <article>
      <h2>{project.titel}</h2>
      <p>Categorie: {project.categorie}</p>
      <p>Datum: {new Date(project.datum).toLocaleDateString("nl-NL")}</p>
      <p>{project.beschrijving}</p>
      <p><a href={project.gitHubUrl}>Bekijk op GitHub</a></p>
      <Link to="/projects">Terug naar projecten</Link>
    </article>
  );
}