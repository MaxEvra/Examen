import { readFileSync } from "node:fs";
import { query } from "../app/DB/database.js";

async function initDB() {
  try {
    const sql = readFileSync("./scripts/SQL/initDB.sql", "utf-8");
    await query(sql);
    console.log("✅ Base de données initialisée avec succès !");
    process.exit(0);
  } catch (err) {
    console.error("❌ Erreur lors de l'initialisation :", err);
    process.exit(1);
  }
};

initDB();
