import React, { useState, useEffect, useContext } from 'react'
import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { AuthCOntext } from '../helper/AuthContext'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import { toast } from 'react-toastify'
const Profile = () => {
  const { id } = useParams()
  const [user, setuser] = useState([])
  const [post, setpost] = useState([])
  const [followStats, setFollowStats] = useState({ followersCount: 0, followingCount: 0 })
  const [isFollowing, setIsFollowing] = useState(false)

  const { authState } = useContext(AuthCOntext)
  const navigate = useNavigate()

  useEffect(() => {
    api.get(`/auth/${id}`)
      .then((response) => setuser(response.data))
      .catch((error) => console.error('Unable to load profile:', error))
    api.get(`/posts/post/${id}`)
      .then((response) => setpost(response.data))
      .catch((error) => console.error('Unable to load profile stories:', error))
    api.get(`/follows/${id}/stats`)
      .then((response) => setFollowStats(response.data))
      .catch((error) => console.error('Unable to load follow counts:', error))

    if (authState.status && String(authState.id) !== String(id)) {
      api.get(`/follows/${id}/status`, {
        headers: { accessToken: localStorage.getItem('accessToken') }
      }).then((response) => setIsFollowing(response.data.following))
        .catch((error) => console.error('Unable to load follow status:', error))
    } else {
      setIsFollowing(false)
    }
  }, [id, authState.status, authState.id])

  const handleFollow = async () => {
    if (!authState.status) {
      navigate('/login')
      return
    }
    if (String(authState.id) === String(id)) return

    try {
      if (isFollowing) {
          const response = await api.delete(`/follows/${id}`, {
          headers: { accessToken: localStorage.getItem('accessToken') }
        })
          if (response.data.error) throw new Error(response.data.error)
        setIsFollowing(false)
        setFollowStats((stats) => ({ ...stats, followersCount: Math.max(0, stats.followersCount - 1) }))
        toast.info(`You unfollowed @${user[0]?.username}.`)
      } else {
        const response = await api.post(`/follows/${id}`, {}, {
          headers: { accessToken: localStorage.getItem('accessToken') }
        })
        if (response.data.error) throw new Error(response.data.error)
        setIsFollowing(true)
        setFollowStats((stats) => ({ ...stats, followersCount: stats.followersCount + 1 }))
        toast.success(`You’re now following @${user[0]?.username}.`)
      }
    } catch (error) {
      console.error('Unable to update follow status:', error)
      toast.error(error.response?.data?.error || error.message || 'Could not update follow status.')
    }
  }


    
  const handleLike = (PostId) => {
    if (!authState.status) {
      navigate('/login')
      return
    }

    api.post("/likes", { PostId: PostId }, {
      headers: {
        accessToken: localStorage.getItem("accessToken")
      }

    }).then((response) => {

      setpost((currentPosts) => currentPosts.map((item) => {
        if (item.id !== PostId) return item

        const updatedLikes = response.data.liked
          ? [...item.Likes, { id: Date.now() }]
          : item.Likes.slice(0, -1)
        return { ...item, Likes: updatedLikes }
      }))

    })

  }
  

  return (

    <div className="profile-page">
      <section className="profile-banner">
        <div className="profile-avatar" aria-hidden="true">{user[0]?.username?.charAt(0).toUpperCase() || 'W'}</div>
        <div className="profile-title">
          <p className="eyebrow">Writer profile</p>
          <h1>@{user[0]?.username || 'Writer'}</h1>
          <p>{post.length} stories shared with the community</p>
          <p className="profile-follow-stats">
            {followStats.followersCount} followers · {followStats.followingCount} following
          </p>
        </div>
        {String(authState.id) !== String(id) && user[0] && (
          <button className="button button-secondary" onClick={handleFollow} type="button">
            {isFollowing ? 'Following' : 'Follow'}
          </button>
        )}
        {String(authState.id) === String(id) && (
          <button className="button button-secondary" onClick={() => navigate('/changepassword')} type="button">Change password</button>
        )}
      </section>

      <section className="profile-stories">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Collected thoughts</p>
            <h2>Stories by this writer</h2>
          </div>
        </div>
        {post.length ? (
          <div className="story-grid">
            {post.map((item) => (
              <article className="story-card" key={item.id}>
                <div className="story-meta">
                  <Link className="author-link" to={`/profile/${item.UserId}`}>@{item.username}</Link>
                  <span>{item.createdAt}</span>
                </div>
                <Link className="story-body" to={`/post/${item.id}`}>
                  <h3>{item.title}</h3>
                  <p>{item.postText}</p>
                </Link>
                <div className="story-footer">
                  <Link className="read-link" to={`/post/${item.id}`}>Read story <span aria-hidden="true">→</span></Link>
                  <button className="like-button" type="button" onClick={() => handleLike(item.id)} aria-label={`Like story by ${item.username}`}>
                    <span aria-hidden="true">♥</span> {item.Likes?.length || 0}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-stories">
            <span className="empty-mark" aria-hidden="true">✦</span>
            <h3>No stories here yet.</h3>
            <p>There’s still time for the first one.</p>
            {authState.username === user[0]?.username && <Link className="button button-primary" to="/createPost">Write a story</Link>}
          </div>
        )}
      </section>
    </div>
  )
}

export default Profile