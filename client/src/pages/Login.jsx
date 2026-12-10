import { useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { AuthCOntext } from '../helper/AuthContext'
import api from '../api'
import { toast } from 'react-toastify'

const Login = () => {
  const { setauthState } = useContext(AuthCOntext)
  const navigate = useNavigate()
  const formik = useFormik({
    initialValues: { email: '', password: '' },
    validationSchema: Yup.object({
      email: Yup.string().email('Invalid email address').required('Enter your email'),
      password: Yup.string().min(8, 'Must be 8 characters or more').required('Enter your password')
    }),
    onSubmit: async (values, { setStatus }) => {
      setStatus(undefined)
      try {
        const response = await api.post('/auth/login', values)
        if (response.data.error) {
          setStatus(response.data.error)
          return
        }

        localStorage.setItem('accessToken', response.data.token)
        setauthState({ username: response.data.username, id: response.data.id, status: true })
        toast.success(`Welcome back, @${response.data.username}!`)
        navigate('/')
      } catch (error) {
        setStatus(error.response?.data?.error || 'Unable to sign in. Please try again.')
      }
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
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" autoComplete="email" placeholder="Your email" {...formik.getFieldProps('email')} />
            {formik.touched.email && formik.errors.email && <p className="field-error">{formik.errors.email}</p>}
          </div>
          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" placeholder="Your password" {...formik.getFieldProps('password')} />
            {formik.touched.password && formik.errors.password && <p className="field-error">{formik.errors.password}</p>}
          </div>
          {formik.status && <p className="field-error" role="alert">{formik.status}</p>}
          <button className="button button-primary form-submit" type="submit">Sign in <span aria-hidden="true">→</span></button>
        </form>
        <p className="auth-switch">New to the community? <Link to="/register">Create an account</Link></p>
      </div>
    </section>
  )
}

export default Login
