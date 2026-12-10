import { useEffect } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api'
import WritingAssistant from '../components/WritingAssistant'

const CreatePost = () => {
  const navigate = useNavigate()

  useEffect(() => {
    if (!localStorage.getItem('accessToken')) navigate('/login')
  }, [navigate])

  const formik = useFormik({
    initialValues: { title: '', postText: '' },
    validationSchema: Yup.object({
      title: Yup.string().max(100, 'Must be 100 characters or less').required('Give your story a title'),
      postText: Yup.string().min(10, 'Must be 10 characters or more').required('Your story needs a little more detail')
    }),
    onSubmit: async (values, { resetForm, setStatus }) => {
      setStatus(undefined)
      try {
        const response = await api.post('/posts', values, {
          headers: { accessToken: localStorage.getItem('accessToken') }
        })

        if (response.data.error) {
          setStatus(response.data.error)
          return
        }

        resetForm()
        navigate('/')
      } catch (error) {
        setStatus(error.response?.data?.error || 'Unable to publish the story. Please try again.')
      }
    }
  })

  return (
    <section className="compose-page">
      <div className="compose-heading">
        <p className="eyebrow">Put it into words</p>
        <h1>Write a story.</h1>
        <p>A good idea grows when you share it. Start with a title, then let the words follow.</p>
      </div>
      <form className="compose-form" onSubmit={formik.handleSubmit}>
        <div className="compose-toolbar">
          <Link to="/" className="back-link">← Back to stories</Link>
          <span className="draft-label">NEW STORY</span>
        </div>
        <WritingAssistant
          title={formik.values.title}
          draftText={formik.values.postText}
          onApplyTitle={(title) => formik.setFieldValue('title', title)}
          onAppendDraft={(text) => {
            const currentDraft = formik.values.postText.trim()
            formik.setFieldValue('postText', [currentDraft, text.trim()].filter(Boolean).join('\n\n'))
          }}
        />
        <div className="form-field">
          <label htmlFor="title">Story title</label>
          <input id="title" name="title" maxLength="100" placeholder="Give your story a title..." {...formik.getFieldProps('title')} />
          {formik.touched.title && formik.errors.title && <p className="field-error">{formik.errors.title}</p>}
        </div>
        <div className="form-field">
          <label htmlFor="postText">Your story</label>
          <textarea id="postText" name="postText" rows="12" placeholder="Start writing here..." {...formik.getFieldProps('postText')} />
          {formik.touched.postText && formik.errors.postText && <p className="field-error">{formik.errors.postText}</p>}
        </div>
        {formik.status && <p className="field-error" role="alert">{formik.status}</p>}
        <div className="compose-footer">
          <p>Write honestly. The right reader will find you.</p>
          <button className="button button-primary" type="submit" disabled={formik.isSubmitting}>
            {formik.isSubmitting ? 'Publishing…' : 'Publish story'} <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>
    </section>
  )
}

export default CreatePost
