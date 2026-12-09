import { useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import axios from 'axios'
import { AuthCOntext } from '../helper/AuthContext'

const Login = () => {
  const { setauthState } = useContext(AuthCOntext)
  const navigate = useNavigate()
  const formik = useFormik({
    initialValues: { username: '', password: '' },
    validationSchema: Yup.object({
      username: Yup.string().max(15, 'Must be 15 characters or less').required('Enter your username'),
      password: Yup.string().min(8, 'Must be 8 characters or more').required('Enter your password')
    }),
    onSubmit: (values) => {
      axios.post('http://localhost:3001/auth/login', values).then((response) => {
        if (response.data.error) {
          alert(response.data.error)
          return
        }

        localStorage.setItem('accessToken', response.data.token)
        setauthState({ username: response.data.username, id: response.data.id, status: true })
        navigate('/')
      })
    }
  })

  return (
    <section className="auth-page">
      <div className="auth-aside">
        <p className="eyebrow">Welcome back</p>
        <h1>Your next great read is just around the corner.</h1>
        <p>Pick up where you left off and find a fresh perspective from the community.</p>
        <span className="auth-decoration" aria-hidden="true">“</span>
      </div>
      <div className="auth-panel">
        <p className="eyebrow">Your reading corner</p>
        <h2>Sign in</h2>
        <p className="form-intro">Good to have you back. Enter your details below.</p>
        <form onSubmit={formik.handleSubmit} className="auth-form">
          <div className="form-field">
            <label htmlFor="username">Username</label>
            <input id="username" name="username" type="text" autoComplete="username" placeholder="Your username" {...formik.getFieldProps('username')} />
            {formik.touched.username && formik.errors.username && <p className="field-error">{formik.errors.username}</p>}
          </div>
          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" placeholder="Your password" {...formik.getFieldProps('password')} />
            {formik.touched.password && formik.errors.password && <p className="field-error">{formik.errors.password}</p>}
          </div>
          <button className="button button-primary form-submit" type="submit">Sign in <span aria-hidden="true">→</span></button>
        </form>
        <p className="auth-switch">New to the community? <Link to="/register">Create an account</Link></p>
      </div>
    </section>
  )
}

export default Login
