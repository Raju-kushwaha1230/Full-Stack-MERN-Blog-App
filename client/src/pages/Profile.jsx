import React, { useState, useEffect, useContext } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { AuthCOntext } from '../helper/AuthContext'
import { useNavigate } from 'react-router-dom'
const Profile = () => {
  const { id } = useParams()
  const [user, setuser] = useState([])
  const [post, setpost] = useState([])

  const { authState } = useContext(AuthCOntext)
  const navigate = useNavigate()

  useEffect(() => {
    axios.get(`http://localhost:3001/auth/${id}`).then((response) => {
      console.log(response.data);
     
      setuser(response.data)
    })



    axios.get(`http://localhost:3001/posts/post/${id}`).then((response) => {
      setpost(response.data)
      console.log(response.data);
    })

   
   

  }, [id])


    
  const handleLike = (PostId) => {
    if (!authState.status) {
      navigate('/login')
      return
    }

    axios.post("http://localhost:3001/likes", { PostId: PostId }, {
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
        </div>
        {authState.username === user[0]?.username && (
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