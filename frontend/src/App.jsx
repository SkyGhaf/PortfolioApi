import { Link, Route, Routes } from "react-router";
import { AuthProvider, useAuth } from "./auth/AuthContext.jsx";
import WhoAmIPage from "./pages/WhoAmIPage.jsx";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import ProjectPage from "./pages/ProjectPage.jsx";
import BlogpostsPage from "./pages/BlogpostsPage.jsx";
import BlogpostPage from "./pages/BlogpostPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

// Lees de sessie uit de context en toon de navigatie en de routes die bij de URL passen.
function Layout() {
  const { user, authStatus, logout } = useAuth();

  return (
    <>
      <header>
        <h1>Sky Ghafoerkhan</h1>
        <nav aria-label="Hoofdnavigatie">
          <ul>
            <li><Link to="/">Who Am I</Link></li>
            <li><Link to="/projects">Projecten</Link></li>
            <li><Link to="/blogposts">Blog</Link></li>
            {authStatus === "ready" && (user ? (
              <>
                <li>{user.email} ({user.roles.join(", ")})</li>
                <li><button onClick={logout}>Uitloggen</button></li>
              </>
            ) : (
              <>
                <li><Link to="/login">Inloggen</Link></li>
                <li><Link to="/register">Registreren</Link></li>
              </>
            ))}
          </ul>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<WhoAmIPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:projectId" element={<ProjectPage />} />
          <Route path="/blogposts" element={<BlogpostsPage />} />
          <Route path="/blogposts/:blogpostId" element={<BlogpostPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<p>Pagina niet gevonden.</p>} />
        </Routes>
      </main>

      <footer>
        <p>&copy; 2026 Sky Ghafoerkhan. All rights reserved.</p>
        <p>Gepubliceerd via GitHub Actions op Azure</p>
        <p><a href="https://github.com/SkyGhaf">GitHub</a></p>
      </footer>
    </>
  );
}

// Zet alles onder AuthProvider, zodat elke pagina dezelfde sessie kan lezen.
export default function App() {
  return <AuthProvider><Layout /></AuthProvider>;
}