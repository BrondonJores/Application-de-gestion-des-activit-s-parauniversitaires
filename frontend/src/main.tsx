import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './ux-galerie-users.css'
import './datatable.css'
import './ux-fixes.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
