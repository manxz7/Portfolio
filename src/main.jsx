import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const root = createRoot(document.getElementById('root'))

// /admin is loaded as a separate chunk, so visitors never download it.
// Locally it edits files on disk; live it needs a GitHub sign-in (see api/).
if (window.location.pathname.startsWith('/admin')) {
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
