import { DatabaseSync } from "node:sqlite";
import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";
export const db = new DatabaseSync(process.env.STOCK_DB || "stock.sqlite");
export function run(sql, ...params) {
  return db.prepare(sql).run(...params);
}
export function one(sql, ...params) {
  return db.prepare(sql).get(...params);
}
export function all(sql, ...params) {
  return db.prepare(sql).all(...params);
}

export function hash(value) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + scryptSync(value, salt, 64).toString("hex");
}
export function matches(value, stored) {
  const [salt, key] = stored.split(":");
  return timingSafeEqual(scryptSync(value, salt, 64), Buffer.from(key, "hex"));
}

export function transaction(action) {
  db.exec("BEGIN IMMEDIATE");
  try {
    action();
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

db.exec(`PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(
id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, login TEXT UNIQUE COLLATE NOCASE,
password TEXT, admin INTEGER DEFAULT 0, version INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS categories(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT UNIQUE COLLATE NOCASE);
CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT,ref TEXT UNIQUE COLLATE NOCASE,
category INTEGER NOT NULL REFERENCES categories(id),
stock INTEGER CHECK(stock>=0));`);

if (!one("SELECT id FROM users"))
  transaction(() => {
    run(
      "INSERT INTO users(name,login,password,admin) VALUES(?,?,?,1)",
      "Camille Martin",
      "admin",
      hash("Admin123!"),
    );
    run(
      "INSERT INTO users(name,login,password) VALUES(?,?,?)",
      "Lucas Bernard",
      "lucas",
      hash("Stock123!"),
    );
    for (const name of ["Informatique", "Mobilier", "Papeterie", "Accessoires"])
      run("INSERT INTO categories(name) VALUES(?)", name);
    const items = [
      ["Souris sans fil", 1, 3],
      ["Chaise de bureau", 2, 2],
      ["Ramette papier A4", 3, 5],
      ["Câble USB-C", 4, 4],
      ["Clavier mécanique", 1, 86],
      ["Écran Dell 24 pouces", 1, 65],
      ["Bureau réglable", 2, 36],
      ["Carnet A5", 3, 172],
      ["Stylo bille bleu", 3, 340],
      ["Casque audio", 4, 48],
      ["Ordinateur portable", 1, 92],
      ["Lampe de bureau", 2, 42],
      ["Classeur A4", 3, 125],
      ["Adaptateur HDMI", 4, 95],
      ["Webcam HD", 1, 72],
      ["Tapis de souris", 4, 61],
    ];
    items.forEach(([name, category, stock], i) =>
      run(
        "INSERT INTO products(name,ref,category,stock) VALUES(?,?,?,?)",
        name,
        "PRD-" + String(i + 1).padStart(3, "0"),
        category,
        stock,
      ),
    );
  });
