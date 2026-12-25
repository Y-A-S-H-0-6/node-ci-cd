import app from "./app.js";
import { env } from "./config/env.js";
import { initDatabase } from "./config/db.js";

async function startServer() {
  try {
    await initDatabase();
    console.log("PostgreSQL database connected and schema ready.");
  } catch (err) {
    console.error("Failed to initialize PostgreSQL database:", err);
    process.exit(1);
  }

  app.listen(env.PORT, () => {
    console.log(`Server is running on PORT ${env.PORT} (${env.NODE_ENV})`);
  });
}

startServer();
