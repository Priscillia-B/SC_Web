import { createRoot } from "react-dom/client";
import HomePage from "./pages/HomePage.jsx";
import Equipements from "./pages/Equipements.jsx";
import "./index.css";
import { HashRouter, Routes, Route } from "react-router";
import ProjectPage from "./pages/ProjectPage.jsx";
import PeoplePage from "./pages/PeoplePage.jsx";
import NavBar from "./components/NavBar";
import { AuthProvider } from "./utils/authProvider.jsx";

import ProjectDetails from "./pages/project_managing/ProjectDetails.jsx";
import ProjectMap from "./pages/project_managing/ProjectMap.jsx";
import ProjectTeams from "./pages/project_managing/ProjectTeams.jsx";
import ProjectExport from "./pages/project_managing/ProjectExport.jsx";
import ProjectSettings from "./pages/project_managing/ProjectSettings.jsx";
import ProjectTimeLine from "./pages/project_managing/ProjectTimeLine.jsx";

createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <HashRouter>
      <div className="flex flex-col h-screen">
        <NavBar />
        <div className="grow overflow-y-auto bg-gray-100">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects" element={<ProjectPage />} />
            <Route path="/projects/:projectId" element={<ProjectDetails />}>
              <Route index element={<ProjectMap />} />
              <Route path="teams" element={<ProjectTeams />} />
              <Route path="timeline" element={<ProjectTimeLine />} />
              <Route path="export" element={<ProjectExport />} />
              <Route path="settings" element={<ProjectSettings />} />
            </Route>
            <Route path="/equipements" element={<Equipements />} />
            <Route path="/people" element={<PeoplePage />} />
          </Routes>
        </div>
      </div>
    </HashRouter>
  </AuthProvider>
);
