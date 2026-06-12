import mysql from "mysql2";
import { DB_DATABASE, DB_HOST, DB_PASS, DB_USER } from "../utils/env-constants.js";

const db = mysql.createConnection({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASS,
    database: DB_DATABASE,
});

db.connect((err) => {
    if (err) {
        console.error("Erro ao conectar no MySQL:", err);
        throw err;
    }
    console.log("Conectado ao MySQL com sucesso!");
});

export default db;
