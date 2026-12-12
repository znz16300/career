import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './styles/themes.css'
import './styles/global.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* HashRouter: адреси виду /#/professions працюють на GitHub Pages без додаткових налаштувань */}
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
