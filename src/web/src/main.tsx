import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DesignPage } from './design/DesignPage.tsx'
import './styles/index.css'

// Por enquanto o app é só a página de componentes; o replica-build move isto para /design.
createRoot(document.getElementById('root')!).render(<StrictMode><DesignPage /></StrictMode>)
