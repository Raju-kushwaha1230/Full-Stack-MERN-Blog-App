import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { AuthCOntext } from '../helper/AuthContext'
import api from '../api'

const Post = () => {
  const { authState } = useContext(AuthCOntext)
  const { id } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [commentError, setCommentError] = useState('')
  const [editingField, setEditingField] = useState(null)
  const [titleDraft, setTitleDraft] = useState('')
  const [storyDraft, setStoryDraft] = useState('')
  const [editorError, setEditorError] = useState('')
  const [editingCommentId, setEditingCommentId] = useState(null)
  const [commentDraft, setCommentDraft] = useState('')
  const [editCommentError, setEditCommentError] = useState('')
  const [savingPost, setSavingPost] = useState(false)
  const [savingCommentId, setSavingCommentId] = useState(null)
  const [submittingComment, setSubmittingComment] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([api.get(`/posts/${id}`), api.get(`/comments/${id}`)])
      .then(([postResponse, commentsResponse]) => {
        if (!active) return
        setPost(postResponse.data)
        setComments(commentsResponse.data)
      })
      .catch((error) => {
        console.error('Unable to load story:', error)
        toast.error('Could not load this story. Please try again.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  const isOwner = authState.status && String(post?.UserId) === String(authState.id)

  const handleSubmitComment = async (event) => {
    event.preventDefault()
    if (!authState.status) {
      navigate('/login')
      return
    }

    const commentText = newComment.trim()
    if (commentText.length < 5 || commentText.length > 255) {
      setCommentError('Responses must be between 5 and 255 characters.')
      return
    }

    setCommentError('')
    setSubmittingComment(true)
    try {
      const response = await api.post('/comments', { commentText, PostId: id }, {
        headers: { accessToken: localStorage.getItem('accessToken') }
      })
      if (response.data.error) throw new Error(response.data.error)

      setComments((current) => [...current, response.data])
      setNewComment('')
      toast.success('Your response was added.')
    } catch (error) {
      console.error('Unable to add response:', error)
      toast.error(error.response?.data?.error || error.message || 'Could not add your response.')
    } finally {
      setSubmittingComment(false)
    }
  }

  const handleDeleteComment = async (commentId) => {
    try {
      const response = await api.delete(`/comments/${commentId}`, {
        headers: { accessToken: localStorage.getItem('accessToken') }
      })
      if (response.data.error) throw new Error(response.data.error)

      setComments((current) => current.filter((item) => item.id !== commentId))
      toast.success('Your response was deleted.')
    } catch (error) {
      console.error('Unable to delete response:', error)
      toast.error(error.response?.data?.error || error.message || 'Could not delete your response.')
    }
  }

  const beginCommentEdit = (comment) => {
    setEditingCommentId(comment.id)
    setCommentDraft(comment.commentText)
    setEditCommentError('')
  }

  const cancelCommentEdit = () => {
    setEditingCommentId(null)
    setCommentDraft('')
    setEditCommentError('')
  }

  const handleEditComment = async (event, commentId) => {
    event.preventDefault()
    const commentText = commentDraft.trim()
    if (commentText.length < 5 || commentText.length > 255) {
      setEditCommentError('Responses must be between 5 and 255 characters.')
      return
    }

    setEditCommentError('')
    setSavingCommentId(commentId)
    try {
      const response = await api.put(`/comments/${commentId}`, { commentText }, {
        headers: { accessToken: localStorage.getItem('accessToken') }
      })
      if (response.data.error) throw new Error(response.data.error)

      setComments((current) => current.map((item) => (
        item.id === commentId ? { ...item, commentText } : item
      )))
      cancelCommentEdit()
      toast.success('Your response was updated.')
    } catch (error) {
      console.error('Unable to update response:', error)
      toast.error(error.response?.data?.error || error.message || 'Could not update your response.')
    } finally {
      setSavingCommentId(null)
    }
  }

  const beginPostEdit = (field) => {
    setEditingField(field)
    setEditorError('')
    if (field === 'title') setTitleDraft(post.title)
    if (field === 'story') setStoryDraft(post.postText)
  }

  const cancelPostEdit = () => {
    setEditingField(null)
    setEditorError('')
  }

  const handleSavePost = async (event, field) => {
    event.preventDefault()
    const value = (field === 'title' ? titleDraft : storyDraft).trim()
    if (value.length < 5) {
      setEditorError(`${field === 'title' ? 'Titles' : 'Stories'} must be at least 5 characters.`)
      return
    }
    if (field === 'title' && value.length > 100) {
      setEditorError('Titles must be 100 characters or fewer.')
      return
    }

    setEditorError('')
    setSavingPost(true)
    const endpoint = field === 'title' ? '/posts/title' : '/posts/postText'
    const payload = field === 'title'
      ? { newTitle: value, id: post.id }
      : { newpostText: value, id: post.id }

    try {
      const response = await api.put(endpoint, payload, {
        headers: { accessToken: localStorage.getItem('accessToken') }
      })
      if (response.data.error) throw new Error(response.data.error)

      setPost((current) => ({
        ...current,
        [field === 'title' ? 'title' : 'postText']: value
      }))
      cancelPostEdit()
      toast.success(`${field === 'title' ? 'Title' : 'Story'} updated.`)
    } catch (error) {
      console.error('Unable to update story:', error)
      toast.error(error.response?.data?.error || error.message || 'Could not update this story.')
    } finally {
      setSavingPost(false)
    }
  }

  const handleDeletePost = async () => {
    try {
      const response = await api.delete(`/posts/${post.id}`, {
        headers: { accessToken: localStorage.getItem('accessToken') }
      })
      if (response.data.error) throw new Error(response.data.error)
      toast.success('Your story was deleted.')
      navigate('/')
    } catch (error) {
      console.error('Unable to delete story:', error)
      toast.error(error.response?.data?.error || error.message || 'Could not delete this story.')
    }
  }

  if (loading) {
    return <div className="post-page"><p className="post-message">Loading story…</p></div>
  }

  if (!post) {
    return (
      <div className="post-page">
        <div className="post-message">
          <p className="eyebrow">Story unavailable</p>
          <h1>This story could not be found.</h1>
          <Link className="button button-primary" to="/">Back to stories</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="post-page">
      <div className="post-layout">
        <article className="article-panel">
          <div className="article-byline">
            <div>
              <p className="eyebrow">A story by</p>
              <p className="article-author">@{post.username}</p>
            </div>
            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
            {isOwner && (
              <button className="text-button danger-text" onClick={handleDeletePost} type="button">
                Delete story
              </button>
            )}
          </div>

          <div className="article-content">
            {editingField === 'title' ? (
              <form className="story-edit-form" onSubmit={(event) => handleSavePost(event, 'title')}>
                <label className="editor-label" htmlFor="edit-story-title">Story title</label>
                <input
                  autoFocus
                  id="edit-story-title"
                  maxLength="100"
                  onChange={(event) => setTitleDraft(event.target.value)}
                  value={titleDraft}
                />
                <div className="editor-footer">
                  <span>{titleDraft.length}/100 characters</span>
                  <div className="editor-actions">
                    <button className="button button-primary" disabled={savingPost} type="submit">
                      {savingPost ? 'Saving…' : 'Save title'}
                    </button>
                    <button className="button button-light editor-cancel" onClick={cancelPostEdit} type="button">
                      Cancel
                    </button>
                  </div>
                </div>
                {editorError && <p className="editor-error" role="alert">{editorError}</p>}
              </form>
            ) : (
              <h1>{post.title}</h1>
            )}

            <div className="article-rule" />

            {editingField === 'story' ? (
              <form className="story-edit-form" onSubmit={(event) => handleSavePost(event, 'story')}>
                <label className="editor-label" htmlFor="edit-story-text">Story</label>
                <textarea
                  autoFocus
                  id="edit-story-text"
                  onChange={(event) => setStoryDraft(event.target.value)}
                  rows="12"
                  value={storyDraft}
                />
                <div className="editor-footer">
                  <span>{storyDraft.length} characters</span>
                  <div className="editor-actions">
                    <button className="button button-primary" disabled={savingPost} type="submit">
                      {savingPost ? 'Saving…' : 'Save story'}
                    </button>
                    <button className="button button-light editor-cancel" onClick={cancelPostEdit} type="button">
                      Cancel
                    </button>
                  </div>
                </div>
                {editorError && <p className="editor-error" role="alert">{editorError}</p>}
              </form>
            ) : (
              <p className="article-text">{post.postText}</p>
            )}

            {isOwner && !editingField && (
              <div className="article-actions">
                <button className="editor-link" onClick={() => beginPostEdit('title')} type="button">
                  Edit title
                </button>
                <button className="editor-link" onClick={() => beginPostEdit('story')} type="button">
                  Edit story
                </button>
              </div>
            )}
          </div>
        </article>

        <aside className="comments-panel">
          <div className="comments-heading">
            <p className="eyebrow">Join the conversation</p>
            <h2>Responses <span>{comments.length}</span></h2>
          </div>

          <form className="comment-composer" onSubmit={handleSubmitComment}>
            <label className="editor-label" htmlFor="new-comment">Add a response</label>
            <textarea
              id="new-comment"
              maxLength="255"
              onChange={(event) => {
                setNewComment(event.target.value)
                setCommentError('')
              }}
              placeholder="Share a thoughtful response…"
              rows="3"
              value={newComment}
            />
            <div className="comment-composer-footer">
              <span>{newComment.length}/255</span>
              <button className="button button-primary" disabled={submittingComment} type="submit">
                {submittingComment ? 'Posting…' : authState.status ? 'Add response' : 'Sign in to respond'}
                {!submittingComment && <span aria-hidden="true"> →</span>}
              </button>
            </div>
            {commentError && <p className="editor-error" role="alert">{commentError}</p>}
          </form>

          <div className="comment-list">
            {comments.map((item) => (
              <article className={`comment-card${editingCommentId === item.id ? ' comment-card-editing' : ''}`} key={item.id}>
                <div className="comment-byline">
                  <span>@{item.username}</span>
                  {authState.status && String(item.UserId) === String(authState.id) && editingCommentId !== item.id && (
                    <div className="comment-actions">
                      <button className="text-button" onClick={() => beginCommentEdit(item)} type="button">Edit</button>
                      <button className="text-button danger-text" onClick={() => handleDeleteComment(item.id)} type="button">Delete</button>
                    </div>
                  )}
                </div>

                {editingCommentId === item.id ? (
                  <form className="comment-edit-form" onSubmit={(event) => handleEditComment(event, item.id)}>
                    <label className="editor-label" htmlFor={`edit-comment-${item.id}`}>Edit your response</label>
                    <textarea
                      autoFocus
                      id={`edit-comment-${item.id}`}
                      maxLength="255"
                      onChange={(event) => {
                        setCommentDraft(event.target.value)
                        setEditCommentError('')
                      }}
                      rows="3"
                      value={commentDraft}
                    />
                    <div className="comment-composer-footer">
                      <span>{commentDraft.length}/255</span>
                      <div className="editor-actions">
                        <button className="button button-primary" disabled={savingCommentId === item.id} type="submit">
                          {savingCommentId === item.id ? 'Saving…' : 'Save'}
                        </button>
                        <button className="button button-light editor-cancel" onClick={cancelCommentEdit} type="button">
                          Cancel
                        </button>
                      </div>
                    </div>
                    {editCommentError && <p className="editor-error" role="alert">{editCommentError}</p>}
                  </form>
                ) : (
                  <p>{item.commentText}</p>
                )}
              </article>
            ))}
            {!comments.length && <p className="no-comments">No responses yet. Start the conversation.</p>}
          </div>
        </aside>
      </div>
    </div>
  )
}

export default Post
