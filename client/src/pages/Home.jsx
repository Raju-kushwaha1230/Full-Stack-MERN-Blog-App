import { useEffect, useState, useContext } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import { AuthCOntext } from '../helper/AuthContext'

const Home = () => {
  const [posts, setPosts] = useState([])
  const { authState } = useContext(AuthCOntext)
  const navigate = useNavigate()

  const handleLike = (postId) => {
    if (!authState.status) {
      navigate('/login')
      return
    }

    axios.post('http://localhost:3001/likes', { PostId: postId }, {
      headers: { accessToken: localStorage.getItem('accessToken') }
    }).then((response) => {
      setPosts((currentPosts) => currentPosts.map((post) => {
        if (post.id !== postId) return post

        const likes = response.data.liked
          ? [...post.Likes, { id: Date.now() }]
          : post.Likes.slice(0, -1)
        return { ...post, Likes: likes }
      }))
    })
  }

  useEffect(() => {
    axios.get('http://localhost:3001/posts').then((response) => {
      setPosts(response.data)
    })
  }, [])

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow">A home for curious minds</p>
          <h1>Good ideas deserve <em>good stories.</em></h1>
          <p className="hero-description">
            Read thoughtful perspectives, discover new voices, and share the ideas that matter to you.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#latest-stories">Explore stories <span aria-hidden="true">↓</span></a>
            {authState.status
              ? <Link className="button button-light" to="/createPost">Write a story</Link>
              : <Link className="button button-light" to="/register">Start writing</Link>}
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="hero-sun" />
          <span className="hero-orbit hero-orbit-one" />
          <span className="hero-orbit hero-orbit-two" />
          <span className="hero-note">Ideas<br />take shape.</span>
        </div>
        <span className="hero-index">01 / READ · WRITE · REPEAT</span>
      </section>

      <section className="story-section" id="latest-stories">
        <div className="section-heading">
          <div>
            <p className="eyebrow">From the community</p>
            <h2>Latest stories</h2>
          </div>
          <span className="story-count">{posts.length} {posts.length === 1 ? 'story' : 'stories'}</span>
        </div>

        {posts.length ? (
          <div className="story-grid">
            {posts.map((post) => (
              <article className="story-card" key={post.id}>
                <div className="story-meta">
                  <Link className="author-link" to={`/profile/${post.UserId}`}>@{post.username}</Link>
                  <span>{post.createdAt}</span>
                </div>
                <Link className="story-body" to={`/post/${post.id}`}>
                  <h3>{post.title}</h3>
                  <p>{post.postText}</p>
                </Link>
                <div className="story-footer">
                  <Link className="read-link" to={`/post/${post.id}`}>Read story <span aria-hidden="true">→</span></Link>
                  <button className="like-button" type="button" onClick={() => handleLike(post.id)} aria-label={`Like story by ${post.username}`}>
                    <span aria-hidden="true">♥</span> {post.Likes.length}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-stories">
            <span className="empty-mark" aria-hidden="true">✦</span>
            <h3>The first story is waiting to be told.</h3>
            <p>Be the first to share an idea with the community.</p>
            <Link className="button button-primary" to={authState.status ? '/createPost' : '/register'}>
              Write the first story
            </Link>
          </div>
        )}
      </section>
    </div>
  )
}

export default Home
