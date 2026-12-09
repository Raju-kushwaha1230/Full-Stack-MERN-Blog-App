import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'

const ChangePassword = () => {
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (!localStorage.getItem('accessToken')) navigate('/login')
  }, [navigate])

  const updatePassword = () => {
    axios.put('http://localhost:3001/auth/changepassword', {
      OldPassword: oldPassword,
      NewPassword: newPassword
    }, {
      headers: { accessToken: localStorage.getItem('accessToken') }
    }).then((response) => {
      if (response.data.error) {
        alert(response.data.error)
        setOldPassword('')
        navigate('/changepassword')
      } else {
        navigate('/')
      }
    })
  }

  return (
    <section className="password-page">
      <div className="password-card">
        <p className="eyebrow">Account settings</p>
        <h1>Change your password</h1>
        <p className="form-intro">Choose a strong password you haven’t used before.</p>
        <div className="auth-form">
          <div className="form-field">
            <label htmlFor="old-password">Current password</label>
            <input id="old-password" type="password" autoComplete="current-password" value={oldPassword} onChange={(event) => setOldPassword(event.target.value)} placeholder="Enter current password" />
          </div>
          <div className="form-field">
            <label htmlFor="new-password">New password</label>
            <input id="new-password" type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="Enter new password" />
          </div>
          <button className="button button-primary form-submit" onClick={updatePassword} type="button">Update password <span aria-hidden="true">→</span></button>
        </div>
        <Link className="back-link" to="/">← Back to stories</Link>
      </div>
    </section>
  )
}

export default ChangePassword
