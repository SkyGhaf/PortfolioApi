import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext.jsx";

export default function LoginPage() {
  // Bewaar invoer, foutmelding en aanvraagstatus in state.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Voorkom herladen, log in via de context en ga bij succes naar de projecten. Toon bij een fout de melding.
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login({ email, password });
      navigate("/projects");
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>Inloggen</h2>
      <form onSubmit={submit}>
        <label htmlFor="login-email">E-mailadres</label>
        <input id="login-email" type="email" value={email} required
          onChange={(event) => setEmail(event.target.value)} />

        <label htmlFor="login-password">Wachtwoord</label>
        <input id="login-password" type="password" value={password} required
          onChange={(event) => setPassword(event.target.value)} />

        {error && <p role="alert">{error}</p>}
        <button disabled={busy}>{busy ? "Bezig..." : "Inloggen"}</button>
      </form>
      <p>Nog geen account? <Link to="/register">Registreren</Link></p>
    </section>
  );
}