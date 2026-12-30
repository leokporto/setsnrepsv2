import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DesignPage } from './design/DesignPage.tsx'
import './styles/index.css'

// Por enquanto o app é só a página de componentes, que irá para /design quando houver telas.
createRoot(document.getElementById('root')!).render(<StrictMode><DesignPage /></StrictMode>)
