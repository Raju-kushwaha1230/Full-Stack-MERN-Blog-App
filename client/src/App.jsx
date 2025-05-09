
import './App.css'
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom'
import Home from './pages/Home'
import createPost from './pages/createPost'
import Post from './pages/Post'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import ChangePassword from './pages/ChangePassword'
import { AuthCOntext } from './helper/AuthContext'
import { useEffect, useState } from 'react'
import axios from 'axios'
function App() {
  const [authState, setauthState] = useState([{ username: "", id: 0, status: false }])

  useEffect(() => {
    axios.get("http://localhost:3001/auth/auth", {
      headers: {
        accessToken: localStorage.getItem("accessToken")
      }
    }).then((response) => {
      if (response.data.error) {
        setauthState({ ...authState, status: false })
      }
      else {
        setauthState({ username: response.data.username, id: response.data.id, status: true })
      }
    })

    // if(sessionStorage.getItem("accessToken")){
    //   setauthState(true)
    // }
    // else{
    //   setauthState(false)
    // }


  }, [])


  return (

    <>

      <div>
        <AuthCOntext.Provider value={{ authState, setauthState }}>
          <Router>
            <nav className='w-[86vw] bg-white  mx-auto fixed top-2 left-23    rounded-full   p-5     z-10 '>
              <div className='flex gap-9 items-center justify-around text-xl text-gray-600 font-semibold font-sans mx-2'>


                <div className='flex  gap-8 '>





                  {!authState.status ? (
                    <>

                      <Link className='hover:text-blue-400 ' to="/login">Login</Link>
                      <Link className='hover:text-blue-400 ' to="/register">Register</Link>
                    </>

                  )
                    : (
                      <>
                        <Link className='hover:text-blue-400' to="/">Home</Link>
                        <Link className='hover:text-blue-400 ' to="/createPost">Create Post</Link>
                      </>

                    )
                  }

                  {authState.status && (
                    <>
                      <Link className='hover:text-blue-400 ' to="/login" onClick={() => { localStorage.removeItem("accessToken"); setauthState({ username: '', id: "", status: false }) }}>Logout</Link>
                      <Link className='hover:text-blue-400 ' to={`/profile/${authState.id}`} >{authState.username}</Link>

                    </>
                  )}

                </div>

              </div>
            </nav>
            <Routes>
              <Route path="/" exact Component={Home} />
              <Route path='/createPost' exact Component={createPost} />
              <Route path='/post/:id' exact Component={Post} />
              <Route path='/login' exact Component={Login} />
              <Route path='/register' exact Component={Register} />
              <Route path='/profile/:id' exact Component={Profile} />
              <Route path='changepassword' exact Component={ChangePassword} />
              <Route path='*' exact Component={() => { return ( <>
                <h1 className='text-3xl p-20 text-center mt-20'>404 Not Found</h1>
                <div className='flex  items-center '>
                <Link to={"/"} className=' w-full  text-center text-xl text-cyan-700 font-semibold'>Home page</Link>
                </div>
                
                </>) }} />
            </Routes>
          </Router>
        </AuthCOntext.Provider>
      </div>
    </>
  )
}

export default App
