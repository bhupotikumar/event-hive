import app from "./app.js";
import { pool } from "./config/db.js";
import config from "./config/index.js";
import initDB from "./config/initDB.js";

const startServer = async () => {
  try {
    const time = await pool.query(`
            SELECT NOW()
            `);
    initDB();
    console.log("Database is connected on: ", time?.rows[0].now);

    app.listen(config);
  } catch (error) {
    console.error("Failled to connect the server!");
  }
};

startServer();
