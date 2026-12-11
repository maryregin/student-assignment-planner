require("dotenv").config();//"dotenv" db conf
const { Pool } = require("pg");//pg allow backend communicate 
//pool manages db connection

//db configuration
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,                                                             
  port: process.env.DB_PORT,
});

module.exports = pool;


// React front - user request assign data
// express backend - recevies API request
// db.js - Manage database connection
// postsql - stores assignment record