import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './ux-personalisation.css'
import './ux-galerie-users.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
