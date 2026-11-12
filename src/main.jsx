import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const root = createRoot(document.getElementById('root'))

// /admin only exists in `npm run dev` — import.meta.env.DEV is false in the
// production build, so the admin code is left out of the bundle entirely.
if (import.meta.env.DEV && window.location.pathname.startsWith('/admin')) {
  import('./admin/Admin.jsx').then(({ default: Admin }) => {
    root.render(<StrictMode><Admin /></StrictMode>)
  })
} else {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
