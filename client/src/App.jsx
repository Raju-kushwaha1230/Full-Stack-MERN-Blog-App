import './App.css'
import { BrowserRouter as Router, Route, Routes, Link, NavLink } from 'react-router-dom'
import Home from './pages/Home'
import CreatePost from './pages/createPost'
import Post from './pages/Post'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import ChangePassword from './pages/ChangePassword'
import { AuthCOntext } from './helper/AuthContext'
import { useEffect, useState } from 'react'
import axios from 'axios'

function App() {
  const [authState, setauthState] = useState({ username: '', id: '', status: false })

  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken')

    if (!accessToken) return

    axios.get('http://localhost:3001/auth/auth', {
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

  const navClass = ({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`

  return (
    <AuthCOntext.Provider value={{ authState, setauthState }}>
      <Router>
        <div className="app-shell">
          <header className="site-header">
            <Link className="brand" to="/" aria-label="Ink & Insight home">
              <span className="brand-mark">I</span>
              <span>ink<span className="brand-ampersand">&</span>insight</span>
            </Link>

            <nav className="site-nav" aria-label="Main navigation">
              {authState.status ? (
                <>
                  <NavLink className={navClass} to="/">Discover</NavLink>
                  <NavLink className={navClass} to="/createPost">Write a story</NavLink>
                  <NavLink className={navClass} to={`/profile/${authState.id}`}>@{authState.username}</NavLink>
                  <button
                    className="nav-link nav-button"
                    onClick={() => {
                      localStorage.removeItem('accessToken')
                      setauthState({ username: '', id: '', status: false })
                    }}
                    type="button"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <NavLink className={navClass} to="/login">Sign in</NavLink>
                  <NavLink className="nav-cta" to="/register">Join the community</NavLink>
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
