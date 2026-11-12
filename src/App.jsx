import { useState, useEffect } from 'react'
import Navbar    from './components/Navbar'
import Hero      from './components/Hero'
import Portfolio from './components/Portfolio'
import Education from './components/Education'
import Contact   from './components/Contact'

function App() {
  // THEME STATE
  // Default is dark. Reads from localStorage so preference is remembered.
  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem('theme') !== 'light'
    } catch {
      return true
    }
  })

  // Whenever isDark changes, add/remove the 'dark' class on <html>
  // Tailwind reads this class and applies all dark: variants
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    try {
      localStorage.setItem('theme', isDark ? 'dark' : 'light')
    } catch { /* storage blocked — theme just won't persist */ }
  }, [isDark])

  return (
    <div className="min-h-screen overflow-x-hidden transition-colors duration-300">
      <Navbar isDark={isDark} onToggle={() => setIsDark(d => !d)} />
      <main>
        <Hero />
        <Portfolio />
        <Education />
        <Contact />
      </main>
    </div>
  )
}

export default App
