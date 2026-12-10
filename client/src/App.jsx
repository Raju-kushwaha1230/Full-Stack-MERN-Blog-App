import './App.css'
import { BrowserRouter as Router, Route, Routes, Link, NavLink } from 'react-router-dom'
import Home from './pages/Home'
import CreatePost from './pages/createPost'
import Post from './pages/Post'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import ChangePassword from './pages/ChangePassword'
import NotificationsPage from './pages/Notifications'
import Search from './pages/Search'
import { AuthCOntext } from './helper/AuthContext'
import { useEffect, useState } from 'react'
import api from './api'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

function App() {
  const [authState, setauthState] = useState({ username: '', id: '', status: false })
  const [unreadCount, setUnreadCount] = useState(0)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken')

    if (!accessToken) return

    api.get('/auth/auth', {
      headers: { accessToken }
    }).then((response) => {
      if (response.data.error) {
        setauthState({ username: '', id: '', status: false })
        localStorage.removeItem('accessToken')
        return
      }

      setauthState({ username: response.data.username, id: response.data.id, status: true })
    }).catch((error) => {
      console.error('Unable to verify the current session:', error)
    })
  }, [])

  useEffect(() => {
    if (!authState.status) {
      setUnreadCount(0)
      return
    }

    let active = true
    const loadUnreadCount = () => {
      api.get('/notifications/unread-count', {
        headers: { accessToken: localStorage.getItem('accessToken') }
      }).then((response) => {
        if (response.data.error) {
          console.error('Unable to load unread notification count:', response.data.error)
          return
        }
        if (active) setUnreadCount(response.data.unreadCount)
      }).catch((error) => {
        console.error('Unable to load unread notification count:', error)
      })
    }

    loadUnreadCount()
    const intervalId = window.setInterval(loadUnreadCount, 30000)
    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [authState.status, authState.id])

  const navClass = ({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`
  const closeMobileNav = () => setMobileNavOpen(false)

  return (
    <AuthCOntext.Provider value={{ authState, setauthState, setUnreadCount }}>
      <ToastContainer position="top-right" autoClose={3000} />
      <Router>
        <div className="app-shell">
          <header className="site-header">
            <Link className="brand" onClick={closeMobileNav} to="/" aria-label="Ink & Insight home">
              <span className="brand-mark">I</span>
              <span>ink<span className="brand-ampersand">&</span>insight</span>
            </Link>

            <button
              aria-controls="primary-navigation"
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`mobile-nav-toggle${mobileNavOpen ? ' mobile-nav-toggle-open' : ''}`}
              onClick={() => setMobileNavOpen((open) => !open)}
              type="button"
            >
              <span />
              <span />
              <span />
            </button>

            <nav
              className={`site-nav${mobileNavOpen ? ' site-nav-open' : ''}`}
              id="primary-navigation"
              aria-label="Main navigation"
            >
              {authState.status ? (
                <>
                  <NavLink className={navClass} onClick={closeMobileNav} to="/search">Search</NavLink>
                  <NavLink className={navClass} onClick={closeMobileNav} to="/">Discover</NavLink>
                  <NavLink className={navClass} onClick={closeMobileNav} to="/createPost">Write a story</NavLink>
                  <NavLink className={({ isActive }) => `${navClass({ isActive })} notification-nav-link`} onClick={closeMobileNav} to="/notifications">
                    Notifications
                    {unreadCount > 0 && <span className="notification-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}
                  </NavLink>
                  <NavLink className={navClass} onClick={closeMobileNav} to={`/profile/${authState.id}`}>@{authState.username}</NavLink>
                  <button
                    className="nav-link nav-button"
                    onClick={() => {
                      localStorage.removeItem('accessToken')
                      setauthState({ username: '', id: '', status: false })
                      closeMobileNav()
                    }}
                    type="button"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <NavLink className={navClass} onClick={closeMobileNav} to="/search">Search</NavLink>
                  <NavLink className={navClass} onClick={closeMobileNav} to="/login">Sign in</NavLink>
                  <NavLink className="nav-cta" onClick={closeMobileNav} to="/register">Join the community</NavLink>
                </>
              )}
            </nav>
          </header>

          <main className="page-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/createPost" element={<CreatePost />} />
              <Route path="/post/:id" element={<Post />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/profile/:id" element={<Profile />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/search" element={<Search />} />
              <Route path="/changepassword" element={<ChangePassword />} />
              <Route path="*" element={
                <section className="not-found">
                  <p className="eyebrow">Lost in the margins?</p>
                  <h1>That page doesn’t exist.</h1>
                  <Link className="button button-primary" to="/">Back to the stories</Link>
                </section>
              } />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthCOntext.Provider>
  )
}

export default App
