import { Link, Route, Routes } from "react-router";
import WhoAmIPage from "./pages/WhoAmIPage.jsx";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import ProjectPage from "./pages/ProjectPage.jsx";

export default function App() {
  return (
    <>
      <header>
        <h1>Sky Ghafoerkhan</h1>
        <nav aria-label="Hoofdnavigatie">
          <ul>
            <li><Link to="/">Who Am I</Link></li>
            <li><Link to="/projects">Projecten</Link></li>
          </ul>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<WhoAmIPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:projectId" element={<ProjectPage />} />
          <Route path="*" element={<p>Pagina niet gevonden.</p>} />
        </Routes>
      </main>

      <footer>
        <p>&copy; 2026 Sky Ghafoerkhan. All rights reserved.</p>
        <p><a href="https://github.com/SkyGhaf">GitHub</a></p>
      </footer>
    </>
  );
}