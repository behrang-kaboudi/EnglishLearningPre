// config/env.js
const path = require("path");
const dotenv = require("dotenv");

// Load env vars from both the API folder and project root (root first so api/.env can override)
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const ENV = process.env.NODE_ENV || "development";
const prefix = ENV === "production" ? "PROD_" : "DEV_";

const explicitUri =
  process.env.MONGO_URI || process.env.DATABASE_URL || process.env.DB_URI;

const user = process.env[`${prefix}MONGO_USER`];
const pass = process.env[`${prefix}MONGO_PASS`];
const host = process.env[`${prefix}MONGO_HOST`];
const port = process.env[`${prefix}MONGO_PORT`];
const db = process.env[`${prefix}MONGO_DB`];
const auth =
  user && pass
    ? `${encodeURIComponent(user)}:${encodeURIComponent(pass)}@`
    : "";
const builtUri =
  host && port && db ? `mongodb://${auth}${host}:${port}/${db}` : null;

const MONGO_URI = explicitUri || builtUri || "";

module.exports = { MONGO_URI, ENV };
