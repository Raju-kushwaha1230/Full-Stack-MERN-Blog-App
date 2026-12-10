import { useEffect, useState } from 'react'
import api from '../api'

const WritingAssistant = ({ title, draftText, onApplyTitle, onAppendDraft }) => {
  const [topic, setTopic] = useState('')
  const [suggestions, setSuggestions] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [retryAfterSeconds, setRetryAfterSeconds] = useState(0)

  useEffect(() => {
    if (retryAfterSeconds <= 0) return undefined

    const timer = setTimeout(() => {
      setRetryAfterSeconds((seconds) => Math.max(0, seconds - 1))
    }, 1000)

    return () => clearTimeout(timer)
  }, [retryAfterSeconds])

  const generateSuggestions = async () => {
    setError('')
    setLoading(true)
    try {
      const response = await api.post('/ai/suggestions', {
        topic,
        title,
        draftText,
      }, {
        headers: { accessToken: localStorage.getItem('accessToken') }
      })
      if (response.data.error) throw new Error(response.data.error)
      setSuggestions(response.data)
    } catch (requestError) {
      console.error('Unable to generate writing suggestions:', requestError)
      const retryAfter = Number(requestError.response?.data?.retryAfterSeconds)
      if (requestError.response?.status === 429 && Number.isFinite(retryAfter) && retryAfter > 0) {
        setRetryAfterSeconds(retryAfter)
      }
      setError(requestError.response?.data?.error || requestError.message || 'Could not generate suggestions.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="writing-assistant" aria-labelledby="writing-assistant-title">
      <div className="writing-assistant-heading">
        <span className="assistant-mark" aria-hidden="true">✦</span>
        <div>
          <p className="eyebrow">AI via OpenRouter</p>
          <h2 id="writing-assistant-title">Writing assistant</h2>
          <p>Get a fresh angle, stronger titles, and constructive feedback.</p>
        </div>
      </div>

      <label className="editor-label" htmlFor="ai-topic">What are you writing about?</label>
      <textarea
        id="ai-topic"
        maxLength="500"
        onChange={(event) => setTopic(event.target.value)}
        placeholder="Add a topic or direction for more focused suggestions…"
        rows="2"
        value={topic}
      />
      <p className="ai-privacy-note">
        Your topic, title, and current draft are sent to OpenRouter to generate suggestions. Avoid including private information.
      </p>
      <button
        className="button button-assistant"
        disabled={loading || retryAfterSeconds > 0 || !(topic.trim() || title.trim() || draftText.trim())}
        onClick={generateSuggestions}
        type="button"
      >
        {loading
          ? 'Thinking…'
          : retryAfterSeconds > 0
            ? `Try again in ${retryAfterSeconds}s`
            : suggestions
              ? 'Generate another set'
              : 'Get writing suggestions'}
        {!loading && retryAfterSeconds === 0 && <span aria-hidden="true"> ✦</span>}
      </button>

      {error && <p className="editor-error ai-error" role="alert">{error}</p>}
      {loading && <p className="ai-loading" role="status">Creating ideas from your topic and draft…</p>}

      {suggestions && !loading && (
        <div className="ai-suggestions" aria-live="polite">
          <div className="ai-suggestions-heading">
            <h3>Your suggestions</h3>
            <span>Use any that fit your story</span>
          </div>

          <div className="ai-suggestion-group">
            <h4>Story ideas</h4>
            <ul>
              {suggestions.storyIdeas.map((idea, index) => (
                <li key={`${index}-${idea}`}>
                  <p>{idea}</p>
                  <button className="ai-use-button" onClick={() => setTopic(idea)} type="button">Use as topic</button>
                </li>
              ))}
            </ul>
          </div>

          <div className="ai-suggestion-group">
            <h4>Title suggestions</h4>
            <ul>
              {suggestions.titleSuggestions.map((suggestedTitle, index) => (
                <li key={`${index}-${suggestedTitle}`}>
                  <p>{suggestedTitle}</p>
                  <button className="ai-use-button" onClick={() => onApplyTitle(suggestedTitle)} type="button">Use title</button>
                </li>
              ))}
            </ul>
          </div>

          <div className="ai-suggestion-group">
            <h4>Outlines</h4>
            <ul>
              {suggestions.outlines.map((outline, index) => (
                <li key={`${index}-${outline}`}>
                  <p>{outline}</p>
                  <button className="ai-use-button" onClick={() => onAppendDraft(outline)} type="button">Add to draft</button>
                </li>
              ))}
            </ul>
          </div>

          <div className="ai-suggestion-group">
            <h4>Draft feedback</h4>
            <ul>
              {suggestions.draftFeedback.map((note, index) => (
                <li key={`${index}-${note}`}><p>{note}</p></li>
              ))}
            </ul>
          </div>

          <div className="ai-summary">
            <div>
              <h4>Summary</h4>
              <p>{suggestions.summary}</p>
            </div>
            <button className="ai-use-button" onClick={() => onAppendDraft(suggestions.summary)} type="button">
              Add to draft
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default WritingAssistant
