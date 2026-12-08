import { useEffect, useState } from "react";
import ProjectCard from "../components/ProjectCard.jsx";
import { getProjects } from "../api/projects.js";

export default function ProjectsPage() {
  // Houd de projecten, de laadstatus en een foutmelding bij in React-state.
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  // Haal projecten op. Sla een geannuleerd antwoord over. Bewaar de lijst en kies success of empty.
  async function loadProjects(signal) {
    const data = await getProjects(signal);
    if (signal?.aborted) {
      return;
    }
    setProjects(data);
    if (data.length > 0) {
      setStatus("success");
    } else {
      setStatus("empty");
    }
  }

  // Start het ophalen na de eerste render. Toon echte fouten en annuleer bij opruimen.
  useEffect(() => {
    const controller = new AbortController();
    loadProjects(controller.signal).catch((error) => {
      if (error.name !== "AbortError") {
        setError(error.message);
        setStatus("error");
      }
    });
    return () => {
      controller.abort();
    };
  }, []);

  // Toon per status een melding, of per project een kaart.
  return (
    <section>
      <h2>Mijn projecten</h2>

      {status === "loading" && <p role="status">Projecten laden...</p>}
      {status === "error" && <p role="alert">{error}</p>}
      {status === "empty" && <p>Er zijn nog geen projecten.</p>}

      {status === "success" && (
        <div id="projecten-lijst">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}