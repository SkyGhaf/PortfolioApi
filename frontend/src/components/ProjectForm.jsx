import { useEffect, useState } from "react";

export default function ProjectForm({ project, onSave, onCancel, busy }) {
  // Bewaar de invoervelden en de validatiemelding in state.
  const [titel, setTitel] = useState("");
  const [beschrijving, setBeschrijving] = useState("");
  const [categorie, setCategorie] = useState("");
  const [gitHubUrl, setGitHubUrl] = useState("");
  const [datum, setDatum] = useState("");
  const [error, setError] = useState("");

  // Vul bij wijzigen het gekozen project in. Maak bij toevoegen de velden leeg.
  useEffect(() => {
    setTitel(project?.titel ?? "");
    setBeschrijving(project?.beschrijving ?? "");
    setCategorie(project?.categorie ?? "");
    setGitHubUrl(project?.gitHubUrl ?? "");
    setDatum(project?.datum.slice(0, 10) ?? "");
    setError("");
  }, [project]);

  // Voorkom herladen, controleer de invoer en geef het project door aan de pagina.
  async function submit(event) {
    event.preventDefault();
    if (titel.trim().length < 2) {
      setError("Titel moet minimaal 2 tekens hebben.");
      return;
    }
    if (beschrijving.trim().length < 25) {
      setError("Beschrijving moet minimaal 25 tekens hebben.");
      return;
    }
    setError("");
    await onSave({
      titel: titel.trim(),
      beschrijving: beschrijving.trim(),
      categorie: categorie.trim(),
      gitHubUrl: gitHubUrl.trim(),
      // PostgreSQL wil een UTC-datum. toISOString() maakt bijvoorbeeld "2026-12-08T00:00:00.000Z".
      datum: new Date(datum).toISOString()
    });
  }

  // Koppel ieder veld aan state en verbind verzenden met submit. Blokkeer de knoppen tijdens opslaan.
  return (
    <form onSubmit={submit}>
      <h3>{project ? "Project wijzigen" : "Project toevoegen"}</h3>

      <div className="veld">
        <label htmlFor="titel">Titel</label>
        <input id="titel" value={titel} onChange={(e) => setTitel(e.target.value)}
          minLength="2" maxLength="100" required disabled={busy} />
      </div>

      <div className="veld">
        <label htmlFor="beschrijving">Beschrijving (minimaal 25 tekens)</label>
        <textarea id="beschrijving" rows="5" value={beschrijving} onChange={(e) => setBeschrijving(e.target.value)}
          minLength="25" maxLength="10000" required disabled={busy} />
      </div>

      <div className="veld">
        <label htmlFor="categorie">Categorie</label>
        <input id="categorie" value={categorie} onChange={(e) => setCategorie(e.target.value)}
          maxLength="25" required disabled={busy} />
      </div>

      <div className="veld">
        <label htmlFor="gitHubUrl">GitHub-link</label>
        <input id="gitHubUrl" type="url" value={gitHubUrl} onChange={(e) => setGitHubUrl(e.target.value)}
          required disabled={busy} />
      </div>

      <div className="veld">
        <label htmlFor="datum">Datum</label>
        <input id="datum" type="date" value={datum} onChange={(e) => setDatum(e.target.value)}
          required disabled={busy} />
      </div>

      {error && <p role="alert" className="foutmelding">{error}</p>}
      <div>
        <button type="submit" disabled={busy}>{busy ? "Bezig..." : "Opslaan"}</button>
        <button type="button" onClick={onCancel} disabled={busy}>Annuleren</button>
      </div>
    </form>
  );
}