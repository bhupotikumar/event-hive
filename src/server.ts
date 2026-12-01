import app from "./app";
import { pool } from "./config/db";
import config from "./config/index";
import initDB from "./config/initDB";

const startServer = async () => {
  try {
    const time = await pool.query(`
            SELECT NOW()
            `);
    initDB();
    console.log("Database is connected on: ", time?.rows[0].now);

    app.listen(config.port, () => {
      console.log(`The server is running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Failled to connect the server!");
  }
};

startServer();
