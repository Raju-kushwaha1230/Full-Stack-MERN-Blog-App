import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import api from '../api'

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [searchInput, setSearchInput] = useState(query)
  const [stories, setStories] = useState([])
  const [writers, setWriters] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [inputError, setInputError] = useState('')

  useEffect(() => {
    setSearchInput(query)
  }, [query])

  useEffect(() => {
    const normalizedQuery = query.trim()
    if (normalizedQuery.length < 2) {
      setStories([])
      setWriters([])
      setSearched(false)
      setLoading(false)
      return undefined
    }

    let active = true
    setLoading(true)
    setSearched(true)
    Promise.all([
      api.get('/posts/search', { params: { q: normalizedQuery } }),
      api.get('/auth/search', { params: { q: normalizedQuery } })
    ]).then(([storiesResponse, writersResponse]) => {
      if (!Array.isArray(storiesResponse.data) || !Array.isArray(writersResponse.data)) {
        throw new Error('Search returned an unexpected response.')
      }
      if (active) {
        setStories(storiesResponse.data)
        setWriters(writersResponse.data)
      }
    }).catch((error) => {
      if (!active) return
      console.error('Unable to search stories and writers:', error)
      setStories([])
      setWriters([])
      toast.error(error.response?.data?.error || 'Search is temporarily unavailable.')
    }).finally(() => {
      if (active) setLoading(false)
    })

    return () => {
      active = false
    }
  }, [query])

  const handleSearch = (event) => {
    event.preventDefault()
    const normalizedQuery = searchInput.trim()
    if (normalizedQuery.length < 2 || normalizedQuery.length > 100) {
      setInputError('Enter between 2 and 100 characters to search.')
      setSearchParams({})
      return
    }

    setInputError('')
    setSearchParams({ q: normalizedQuery })
  }

  return (
    <section className="search-page">
      <header className="search-heading">
        <p className="eyebrow">Explore the community</p>
        <h1>Find a story.<br /><em>Find your people.</em></h1>
        <p>Search story titles, ideas, and writer usernames.</p>
      </header>

      <form className="search-form" onSubmit={handleSearch} role="search">
        <label className="sr-only" htmlFor="community-search">Search stories and writers</label>
        <span className="search-icon" aria-hidden="true">⌕</span>
        <input
          autoComplete="off"
          id="community-search"
          maxLength="100"
          onChange={(event) => {
            setSearchInput(event.target.value)
            setInputError('')
          }}
          placeholder="Try a topic or username…"
          type="search"
          value={searchInput}
        />
        <button className="button button-primary" type="submit">Search</button>
      </form>

      {inputError && <p className="search-error" role="alert">{inputError}</p>}

      {loading && <p className="search-status" role="status">Searching stories and writers…</p>}

      {!loading && searched && (
        <div className="search-results">
          <section className="search-result-section">
            <div className="search-section-heading">
              <div>
                <p className="eyebrow">Read something new</p>
                <h2>Stories <span>{stories.length}</span></h2>
              </div>
            </div>
            {stories.length ? (
              <div className="search-story-list">
                {stories.map((story) => (
                  <article className="search-story-card" key={story.id}>
                    <Link className="search-story-title" to={`/post/${story.id}`}>
                      <h3>{story.title}</h3>
                    </Link>
                    <p>{story.excerpt}{story.excerpt?.length >= 280 ? '…' : ''}</p>
                    <div className="search-story-meta">
                      <Link className="author-link" to={`/profile/${story.UserId}`}>@{story.username}</Link>
                      <time dateTime={story.createdAt}>{new Date(story.createdAt).toLocaleDateString()}</time>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="search-empty">No stories matched “{query}”.</p>
            )}
          </section>

          <section className="search-result-section">
            <div className="search-section-heading">
              <div>
                <p className="eyebrow">Meet the writers</p>
                <h2>People <span>{writers.length}</span></h2>
              </div>
            </div>
            {writers.length ? (
              <div className="search-writer-list">
                {writers.map((writer) => (
                  <Link className="search-writer-card" key={writer.id} to={`/profile/${writer.id}`}>
                    <span className="search-writer-avatar" aria-hidden="true">
                      {writer.username.charAt(0).toUpperCase()}
                    </span>
                    <span className="search-writer-details">
                      <strong>@{writer.username}</strong>
                      <span>View profile and follow</span>
                    </span>
                    <span className="search-writer-arrow" aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="search-empty">No writers matched “{query}”.</p>
            )}
          </section>
        </div>
      )}

      {!searched && !inputError && (
        <div className="search-intro">
          <span className="empty-mark" aria-hidden="true">✦</span>
          <p>Search for a topic to discover stories, or find a writer and visit their profile.</p>
        </div>
      )}
    </section>
  )
}

export default Search
