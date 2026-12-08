import { useEffect, useState } from "react";
import ProjectCard from "../components/ProjectCard.jsx";
import ProjectForm from "../components/ProjectForm.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { getProjects, createProject, updateProject, deleteProject } from "../api/projects.js";

export default function ProjectsPage() {
  // Lees de schrijfrechten en houd projecten, laadstatus, formulier en meldingen bij in React-state.
  const { canEdit } = useAuth();
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(undefined);
  const [busy, setBusy] = useState(false);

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

  // Als editing een project is: wijzig dat. Anders: voeg toe. Sluit bij succes het formulier en laad de lijst opnieuw.
  async function saveProject(project) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (editing) {
        // editing bevat een bestaand project met een id: wijzigen (PUT).
        await updateProject(editing.id, project);
      } else {
        // editing is null: een nieuw project toevoegen (POST).
        await createProject(project);
      }
      setEditing(undefined);
      await loadProjects();
      setMessage("Project opgeslagen.");
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  // Vraag bevestiging, verwijder op id en laad de lijst opnieuw. Toon de uitkomst.
  async function removeProject(project) {
    if (!window.confirm(`Project '${project.titel}' verwijderen?`)) {
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await deleteProject(project.id);
      await loadProjects();
      setMessage("Project verwijderd.");
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  // Toon de laadstatus en meldingen. Toon per project een kaart en, bij schrijfrechten, beheerknoppen.
  return (
    <section>
      <h2>Mijn projecten</h2>

      {message && <p role="status">{message}</p>}
      {error && <p role="alert" className="foutmelding">{error}</p>}

      {canEdit && (
        <>
          <button onClick={() => setEditing(null)} disabled={busy}>Nieuw project</button>

          {/* undefined = formulier dicht; null = nieuw project; object = wijzigen */}
          {editing !== undefined && (
            <ProjectForm
              project={editing}
              onSave={saveProject}
              onCancel={() => setEditing(undefined)}
              busy={busy}
            />
          )}
        </>
      )}

      {status === "loading" && <p role="status">Projecten laden...</p>}
      {status === "empty" && <p>Er zijn nog geen projecten.</p>}

      {status === "success" && (
        <div id="projecten-lijst">
          {projects.map((project) => (
            <div key={project.id}>
              <ProjectCard project={project} />

              {canEdit && (
                <div>
                  <button onClick={() => setEditing(project)} disabled={busy}>Wijzigen</button>
                  <button onClick={() => removeProject(project)} disabled={busy}>Verwijderen</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}