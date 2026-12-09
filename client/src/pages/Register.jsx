import { Link, useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import axios from 'axios'

const Register = () => {
  const navigate = useNavigate()
  const formik = useFormik({
    initialValues: { email: '',username: '', password: '' },
    validationSchema: Yup.object({
      email: Yup.string().email('Invalid email address').required('Enter your email'),
      username: Yup.string().min(3, 'Must be 3 characters or more').required('Choose a username'),
      password: Yup.string().min(8, 'Must be 8 characters or more').required('Choose a password')
    }),
    onSubmit: (values) => {
      axios.post('http://localhost:3001/auth', values).then((response) => {
        if (response.data.error) {
          alert(response.data.error)
          return
        }
        navigate('/login')
      })
    }
  })

  return (
    <section className="auth-page auth-page-register">
      <div className="auth-aside">
        <p className="eyebrow">Make room for ideas</p>
        <h1>Every good story starts with a first sentence.</h1>
        <p>Join readers and writers sharing the things they can’t stop thinking about.</p>
        <span className="auth-decoration" aria-hidden="true">✦</span>
      </div>
      <div className="auth-panel">
        <p className="eyebrow">Your story starts here</p>
        <h2>Create account</h2>
        <p className="form-intro">Fill in the details below to create your account.</p>
        <form onSubmit={formik.handleSubmit} className="auth-form">
          <div className="form-field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" autoComplete="email" placeholder="Enter your email" {...formik.getFieldProps('email')} />
            {formik.touched.email && formik.errors.email && <p className="field-error">{formik.errors.email}</p>}
          </div>
           <div className="form-field">
            <label htmlFor="username">Username</label>
            <input id="username" name="username" type="text" autoComplete="username" placeholder="Choose a username" {...formik.getFieldProps('username')} />
            {formik.touched.username && formik.errors.username && <p className="field-error">{formik.errors.username}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" autoComplete="new-password" placeholder="At least 8 characters" {...formik.getFieldProps('password')} />
            {formik.touched.password && formik.errors.password && <p className="field-error">{formik.errors.password}</p>}
          </div>
          <button className="button button-primary form-submit" type="submit">Create account <span aria-hidden="true">→</span></button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </section>
  )
}

export default Register
