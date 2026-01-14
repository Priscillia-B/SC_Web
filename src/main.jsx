import { createRoot } from "react-dom/client";
import HomePage from "./pages/HomePage.jsx";
import Equipements from "./pages/Equipements.jsx";
import "./index.css";
import { HashRouter, Routes, Route } from "react-router";
import ProjectPage from "./pages/ProjectPage.jsx";
import PeoplePage from "./pages/PeoplePage.jsx";
import NavBar from "./components/NavBar";
import { AuthProvider } from "./utils/auth/authProvider.jsx";
import { OnlineProvider } from "./utils/onlineContext.jsx";

import ProjectDetails from "./pages/project_managing/ProjectDetails.jsx";
import ProjectMap from "./pages/project_managing/ProjectMap.jsx";
import ProjectTeams from "./pages/project_managing/ProjectTeams.jsx";
import ProjectSettings from "./pages/project_managing/ProjectSettings.jsx";
import ProjectTimeLine from "./pages/project_managing/ProjectTimeLine.jsx";
import ProtectedRoute from "./components/auth/ProtectedRoute.jsx";

createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <OnlineProvider>
      <HashRouter>
        <div className="flex flex-col h-screen">
          <NavBar />
          <div className="grow overflow-y-auto bg-gray-100">{/* Routes restent inchangées */}
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/projects"
              element={
                <ProtectedRoute>
                  <ProjectPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects/:projectId"
              element={
                <ProtectedRoute>
                  <ProjectDetails />
                </ProtectedRoute>
              }
            >
              <Route index element={<ProjectMap />} />
              <Route path="teams" element={<ProjectTeams />} />
              <Route path="timeline" element={<ProjectTimeLine />} />
              <Route path="settings" element={<ProjectSettings />} />
            </Route>
            <Route
              path="/equipements"
              element={
                <ProtectedRoute>
                  <Equipements />
                </ProtectedRoute>
              }
            />
            <Route
              path="/people"
              element={
                <ProtectedRoute>
                  <PeoplePage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </div>
    </HashRouter>
    </OnlineProvider>
  </AuthProvider>
);
