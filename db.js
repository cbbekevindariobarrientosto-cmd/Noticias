const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,        // localhost
  user: process.env.DB_USER,        // root
  password: process.env.DB_PASSWORD, // tu contraseña
  database: process.env.DB_NAME,    // red_uno_news
});

module.exports = pool;
