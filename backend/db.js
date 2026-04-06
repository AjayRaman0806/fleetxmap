// const mysql  =  require('mysql2');

// const pool = mysql.createPool({
//     host:process.env.DB_HOST,
//     user:process.env.DB_USER,
//     password:process.env.DB_PASSWORD,
//     database:process.env.DB_NAME,
//     port: process.env.DB_PORT,

// });
// const db = pool.promise();

const mysql = require("mysql");
require('dotenv').config();

const db= mysql.createPool({
    connectionLimit: 10,
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
});

db.getConnection((err, connection) => {
    if (err) {
        console.error("DB Connection FAILED", err);
        return;
    }
    console.log("First DB Connected!");
    connection.release();
});

module.exports = db;