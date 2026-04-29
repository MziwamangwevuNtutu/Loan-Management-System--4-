//  test-db.js

import mysql from "mysql2/promise";

const connection = await mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "password",  //
  database: "lms_db"
});

try {
  console.log("✅ Connected to MySQL database 'lms_db' successfully!");
} catch (err) {
  console.error("❌ Error connecting to database:", err);
} finally {
  await connection.end();
}
