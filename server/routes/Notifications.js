const express = require('express')
const router = express.Router()
const { Notifications, Posts, Users } = require('../models')
const { validateToken } = require('../middlewares/AuthMiddleware')

router.get('/unread-count', validateToken, async (req, res) => {
  const unreadCount = await Notifications.count({
    where: { recipientId: req.user.id, read: false },
  })
  res.json({ unreadCount })
})

router.get('/', validateToken, async (req, res) => {
  const notifications = await Notifications.findAll({
    where: { recipientId: req.user.id },
    include: [
      { model: Users, as: 'actor', attributes: ['id', 'username'] },
      { model: Posts, as: 'post', attributes: ['id', 'title'] },
    ],
    order: [['createdAt', 'DESC']],
    limit: 50,
  })

  res.json(notifications)
})

router.patch('/read-all', validateToken, async (req, res) => {
  await Notifications.update(
    { read: true },
    { where: { recipientId: req.user.id, read: false } }
  )
  res.json({ success: true })
})

router.patch('/:notificationId/read', validateToken, async (req, res) => {
  const notificationId = Number(req.params.notificationId)
  if (!Number.isInteger(notificationId) || notificationId < 1) {
    return res.status(400).json({ error: 'Invalid notification id' })
  }

  const [updated] = await Notifications.update(
    { read: true },
    { where: { id: notificationId, recipientId: req.user.id } }
  )
  if (!updated) return res.status(404).json({ error: 'Notification not found' })

  res.json({ success: true })
})

module.exports = router
