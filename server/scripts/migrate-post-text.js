const { sequelize, Sequelize } = require('../models')

const migratePostText = async () => {
  try {
    await sequelize.authenticate()

    const columns = await sequelize.getQueryInterface().describeTable('Posts')
    if (!columns.postText) {
      throw new Error('Posts.postText column was not found')
    }

    if (String(columns.postText.type).toLowerCase() !== 'text') {
      await sequelize.getQueryInterface().changeColumn('Posts', 'postText', {
        type: Sequelize.TEXT,
        allowNull: false
      })
    }

    console.log('Posts.postText is ready to store longer stories.')
  } catch (error) {
    console.error('Unable to update Posts.postText:', error)
    process.exitCode = 1
  } finally {
    await sequelize.close()
  }
}

migratePostText()
