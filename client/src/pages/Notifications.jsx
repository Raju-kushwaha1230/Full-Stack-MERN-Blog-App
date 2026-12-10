import { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { AuthCOntext } from '../helper/AuthContext'
import api from '../api'

const NotificationsPage = () => {
  const { authState, setUnreadCount } = useContext(AuthCOntext)
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    if (!authState.status) {
      navigate('/login')
      return
    }

    const headers = { accessToken: localStorage.getItem('accessToken') }
    Promise.all([
      api.get('/notifications', { headers }),
      api.get('/notifications/unread-count', { headers })
    ]).then(([notificationResponse, countResponse]) => {
      if (!Array.isArray(notificationResponse.data)) {
        throw new Error(notificationResponse.data.error || 'Invalid notifications response')
      }
      if (!Number.isInteger(countResponse.data.unreadCount)) {
        throw new Error(countResponse.data.error || 'Invalid unread count response')
      }
      setNotifications(notificationResponse.data)
      setUnreadCount(countResponse.data.unreadCount)
    }).catch((error) => {
      console.error('Unable to load notifications:', error)
      toast.error('Could not load notifications. Please try again.')
    }).finally(() => setLoading(false))
  }, [authState.status, navigate, setUnreadCount])

  const markAllAsRead = async () => {
    try {
      const response = await api.patch('/notifications/read-all', {}, {
        headers: { accessToken: localStorage.getItem('accessToken') }
      })
      if (response.data.error) throw new Error(response.data.error)
      setNotifications((current) => current.map((item) => ({ ...item, read: true })))
      setUnreadCount(0)
    } catch (error) {
      console.error('Unable to mark notifications as read:', error)
      toast.error('Could not update notifications. Please try again.')
    }
  }

  const openNotification = async (notification) => {
    try {
      if (!notification.read) {
        const response = await api.patch(`/notifications/${notification.id}/read`, {}, {
          headers: { accessToken: localStorage.getItem('accessToken') }
        })
        if (response.data.error) throw new Error(response.data.error)
        setNotifications((current) => current.map((item) => (
          item.id === notification.id ? { ...item, read: true } : item
        )))
        setUnreadCount((count) => Math.max(0, count - 1))
      }

      const path = notification.type === 'follow' || !notification.PostId
        ? `/profile/${notification.actor.id}`
        : `/post/${notification.PostId}`
      navigate(path)
    } catch (error) {
      console.error('Unable to open notification:', error)
      toast.error('Could not open this notification. Please try again.')
    }
  }

  const describeNotification = (notification) => {
    switch (notification.type) {
      case 'like':
        return <>liked your story <strong>{notification.post?.title || 'a story'}</strong></>
      case 'comment':
        return <>commented on your story <strong>{notification.post?.title || 'a story'}</strong></>
      case 'follow':
        return <>started following you</>
      case 'story':
        return <>published a new story <strong>{notification.post?.title || 'a story'}</strong></>
      default:
        return <>sent you an update</>
    }
  }

  return (
    <section className="notifications-page">
      <div className="notifications-heading">
        <div>
          <p className="eyebrow">Your community</p>
          <h1>Notifications</h1>
          <p>Likes, responses, new followers, and stories from writers you follow.</p>
        </div>
        <button
          className="button button-secondary"
          onClick={markAllAsRead}
          disabled={!notifications.some((item) => !item.read)}
          type="button"
        >
          Mark all as read
        </button>
      </div>

      {loading ? (
        <p className="notification-empty">Loading notifications…</p>
      ) : notifications.length ? (
        <div className="notification-list">
          {notifications.map((notification) => (
            <button
              className={`notification-item${notification.read ? '' : ' notification-unread'}`}
              key={notification.id}
              onClick={() => openNotification(notification)}
              type="button"
            >
              <span className="notification-avatar" aria-hidden="true">
                {notification.actor.username.charAt(0).toUpperCase()}
              </span>
              <span className="notification-copy">
                <span><strong>@{notification.actor.username}</strong> {describeNotification(notification)}</span>
                <time dateTime={notification.createdAt}>
                  {new Date(notification.createdAt).toLocaleString()}
                </time>
              </span>
              {!notification.read && <span className="notification-dot" aria-label="Unread" />}
            </button>
          ))}
        </div>
      ) : (
        <div className="notification-empty">
          <span className="empty-mark" aria-hidden="true">✦</span>
          <h2>You’re all caught up.</h2>
          <p>When someone likes or comments on your story, follows you, or shares a new story, it’ll show up here.</p>
        </div>
      )}
    </section>
  )
}

export default NotificationsPage
