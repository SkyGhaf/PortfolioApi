import { Link, Route, Routes } from "react-router";
import WhoAmIPage from "./pages/WhoAmIPage.jsx";

export default function App() {
  return (
    <>
      <header>
        <h1>Sky Ghafoerkhan</h1>
        <nav aria-label="Hoofdnavigatie">
          <ul>
            <li><Link to="/">Who Am I</Link></li>
          </ul>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<WhoAmIPage />} />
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