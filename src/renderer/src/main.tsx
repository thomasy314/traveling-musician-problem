import './main.css'
// PrimeReact core CSS
import 'primereact/resources/primereact.min.css'

// PrimeReact theme (choose one)
import 'primereact/resources/themes/tailwind-light/theme.css'

import { PrimeReactProvider } from 'primereact/api'
import Tailwind from 'primereact/passthrough/tailwind'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PrimeReactProvider value={{ unstyled: false, pt: Tailwind }}>
      <App />
    </PrimeReactProvider>
  </StrictMode>
)
