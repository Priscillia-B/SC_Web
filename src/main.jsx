import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import Equipements from './Equipements.jsx'
import Projects from './pages/ProjectPage.jsx'
import './index.css'
import { HashRouter, Routes, Route  } from 'react-router'
import ProjectPage from './pages/ProjectPage.jsx'

createRoot(document.getElementById('root')).render(
  <HashRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/projets" element={<ProjectPage />} />
      <Route path="/equipements" element={<Equipements />} />
    </Routes>
  </HashRouter>
)
