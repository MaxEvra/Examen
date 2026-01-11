import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const pool = new pg.Pool({
  user: process.env.USERDB,                                                                                 
  host: process.env.HOSTDB,                                                                                 
  database: process.env.DATABASEDB,                                                                         
  password: process.env.PASSWORDDB,                                                                         
  port: process.env.PORTDB,                                                                                 
  ssl: false,
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});


export async function query(sql, params) {
  const client = await pool.connect();
  try {
    const result = await client.query(sql, params);
    return result;
  } finally {
    client.release();
  }
};