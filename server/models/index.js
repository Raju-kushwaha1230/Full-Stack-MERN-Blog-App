'use strict';

const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
const process = require('process');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });
const basename = path.basename(__filename);
const env = process.env.NODE_ENV || 'development';
const config = require(__dirname + '/../config/config.json')[env];
const db = {};

let sequelize;
if (config.use_env_variable) {
  const connectionString = process.env[config.use_env_variable];
  if (!connectionString) {
    throw new Error(
      `Missing ${config.use_env_variable}. Set it in the runtime environment or local server/.env.`
    );
  }
  const databaseUrl = new URL(connectionString);
  const sslOption = databaseUrl.searchParams.get('ssl');
  const sequelizeOptions = { ...config };

  if (sslOption !== null) {
    const sslOptions = JSON.parse(sslOption);
    if (typeof sslOptions !== 'object' || sslOptions === null || Array.isArray(sslOptions)) {
      throw new Error(`${config.use_env_variable} ssl option must be a JSON object.`);
    }

    sequelizeOptions.dialectOptions = {
      ...sequelizeOptions.dialectOptions,
      ssl: sslOptions,
    };
    databaseUrl.searchParams.delete('ssl');
  }

  sequelize = new Sequelize(databaseUrl.toString(), sequelizeOptions);
} else {
  sequelize = new Sequelize(config.database, config.username, config.password, config);
}

fs
  .readdirSync(__dirname)
  .filter(file => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      file.slice(-3) === '.js' &&
      file.indexOf('.test.js') === -1
    );
  })
  .forEach(file => {
    const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  });

Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
