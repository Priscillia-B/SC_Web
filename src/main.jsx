import { createRoot } from "react-dom/client";
import HomePage from "./pages/HomePage.jsx";
import Equipements from "./pages/Equipements.jsx";
import "./index.css";
import { HashRouter, Routes, Route } from "react-router";
import ProjectPage from "./pages/ProjectPage.jsx";
import NavBar from "./components/NavBar";

createRoot(document.getElementById("root")).render(
  <HashRouter>
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projets" element={<ProjectPage />} />
          <Route path="/equipements" element={<Equipements />} />
        </Routes>
      </div>
    </div>
  </HashRouter>
);