import { useEffect, useState } from "react";

export default function BlogpostForm({ blogpost, onSave, onCancel, busy }) {
  // Bewaar de invoervelden en de validatiemelding in state.
  const [titel, setTitel] = useState("");
  const [inhoud, setInhoud] = useState("");
  const [publicatiedatum, setPublicatiedatum] = useState("");
  const [error, setError] = useState("");

  // Vul bij wijzigen de gekozen blogpost in. Maak bij toevoegen de velden leeg.
  useEffect(() => {
    setTitel(blogpost?.titel ?? "");
    setInhoud(blogpost?.inhoud ?? "");
    setPublicatiedatum(blogpost?.publicatiedatum.slice(0, 10) ?? "");
    setError("");
  }, [blogpost]);

  // Voorkom herladen, controleer de invoer en geef de blogpost door aan de pagina.
  async function submit(event) {
    event.preventDefault();
    if (titel.trim().length < 1) {
      setError("Vul een titel in.");
      return;
    }
    if (inhoud.trim().length < 10) {
      setError("Inhoud moet minimaal 10 tekens hebben.");
      return;
    }
    setError("");
    await onSave({
      titel: titel.trim(),
      inhoud: inhoud.trim(),
      // PostgreSQL wil een UTC-datum. toISOString() maakt bijvoorbeeld "2026-12-08T00:00:00.000Z".
      publicatiedatum: new Date(publicatiedatum).toISOString()
    });
  }

  // Koppel ieder veld aan state en verbind verzenden met submit. Blokkeer de knoppen tijdens opslaan.
  return (
    <form onSubmit={submit}>
      <h3>{blogpost ? "Blogpost wijzigen" : "Blogpost toevoegen"}</h3>

      <div className="veld">
        <label htmlFor="titel">Titel</label>
        <input id="titel" value={titel} onChange={(e) => setTitel(e.target.value)}
          maxLength="50" required disabled={busy} />
      </div>

      <div className="veld">
        <label htmlFor="inhoud">Inhoud (minimaal 10 tekens)</label>
        <textarea id="inhoud" rows="6" value={inhoud} onChange={(e) => setInhoud(e.target.value)}
          minLength="10" required disabled={busy} />
      </div>

      <div className="veld">
        <label htmlFor="publicatiedatum">Publicatiedatum</label>
        <input id="publicatiedatum" type="date" value={publicatiedatum}
          onChange={(e) => setPublicatiedatum(e.target.value)} required disabled={busy} />
      </div>

      {error && <p role="alert" className="foutmelding">{error}</p>}
      <div>
        <button type="submit" disabled={busy}>{busy ? "Bezig..." : "Opslaan"}</button>
        <button type="button" onClick={onCancel} disabled={busy}>Annuleren</button>
      </div>
    </form>
  );
}