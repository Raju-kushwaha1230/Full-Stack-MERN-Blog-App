const express = require('express')
const router = express.Router()
const { Follows, Notifications, Users, sequelize } = require('../models')
const { validateToken } = require('../middlewares/AuthMiddleware')

router.get('/:userId/stats', async (req, res) => {
  const userId = Number(req.params.userId)
  if (!Number.isInteger(userId) || userId < 1) {
    return res.status(400).json({ error: 'Invalid user id' })
  }

  const user = await Users.findByPk(userId, { attributes: ['id'] })
  if (!user) return res.status(404).json({ error: 'User not found' })

  const [followersCount, followingCount] = await Promise.all([
    Follows.count({ where: { followingId: userId } }),
    Follows.count({ where: { followerId: userId } }),
  ])

  res.json({ followersCount, followingCount })
})

router.get('/:userId/status', validateToken, async (req, res) => {
  const userId = Number(req.params.userId)
  if (!Number.isInteger(userId) || userId < 1) {
    return res.status(400).json({ error: 'Invalid user id' })
  }

  const follow = await Follows.findOne({
    where: { followerId: req.user.id, followingId: userId },
    attributes: ['id'],
  })

  res.json({ following: Boolean(follow) })
})

router.post('/:userId', validateToken, async (req, res) => {
  const followingId = Number(req.params.userId)
  if (!Number.isInteger(followingId) || followingId < 1) {
    return res.status(400).json({ error: 'Invalid user id' })
  }
  if (followingId === req.user.id) {
    return res.status(400).json({ error: 'You cannot follow yourself' })
  }

  const followedUser = await Users.findByPk(followingId, { attributes: ['id'] })
  if (!followedUser) return res.status(404).json({ error: 'User not found' })

  let createdFollow = false
  await sequelize.transaction(async (transaction) => {
    const [follow, created] = await Follows.findOrCreate({
      where: { followerId: req.user.id, followingId },
      defaults: { followerId: req.user.id, followingId },
      transaction,
    })
    createdFollow = created

    if (created) {
      await Notifications.create({
        recipientId: followingId,
        actorId: req.user.id,
        type: 'follow',
      }, { transaction })
    }
  })

  res.status(createdFollow ? 201 : 200).json({ following: true })
})

router.delete('/:userId', validateToken, async (req, res) => {
  const followingId = Number(req.params.userId)
  if (!Number.isInteger(followingId) || followingId < 1) {
    return res.status(400).json({ error: 'Invalid user id' })
  }

  await Follows.destroy({
    where: { followerId: req.user.id, followingId },
  })

  res.json({ following: false })
})

module.exports = router
