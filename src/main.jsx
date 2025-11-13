import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import Equipements from './Equipements.jsx'
import './index.css'
import { HashRouter, Routes, Route  } from 'react-router'

createRoot(document.getElementById('root')).render(
  <HashRouter>
    <Routes>
      <Route path="/" element={<App />} />
      {/* <Route path="/projets" element={<Projets />} /> */}
      <Route path="/equipements" element={<Equipements />} />
    </Routes>
  </HashRouter>
)
