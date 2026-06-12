import e from "express";
import db from "../config/database.js";

const router = e.Router();

router.get("/telemetria", (req, res) => {
    const periodo = req.query.periodo || "ao-vivo";
    
    let sql = "";

    switch (periodo) {
    case "dia":
        sql = `
            SELECT 
                ROUND(AVG(umidade), 2) AS umidade, 
                ROUND(AVG(temperatura), 2) AS temperatura,
                MAX(DATE_FORMAT(registrado_em, '%H:00')) AS registrado_em
            FROM telemetria
            WHERE registrado_em >= NOW() - INTERVAL 1 DAY
            GROUP BY DATE_FORMAT(registrado_em, '%Y-%m-%d %H')
            ORDER BY MIN(registrado_em) DESC 
            LIMIT 24
        `;
        break;

    case "semana":
        sql = `
            SELECT 
                ROUND(AVG(umidade), 2) AS umidade, 
                ROUND(AVG(temperatura), 2) AS temperatura,
                MAX(DATE_FORMAT(registrado_em, '%d/%m')) AS registrado_em
            FROM telemetria
            WHERE registrado_em >= NOW() - INTERVAL 7 DAY
            GROUP BY DATE_FORMAT(registrado_em, '%Y-%m-%d')
            ORDER BY MIN(registrado_em) DESC 
            LIMIT 7
        `;
        break;

    case "ao-vivo":
    default:
        sql = "SELECT umidade, temperatura, registrado_em FROM telemetria ORDER BY registrado_em DESC LIMIT 20";
        break;
    }

    db.query(sql, (err, results) => {
        if (err) {
            console.error("Erro na consulta SQL:", err);
            return res.status(500).json({ error: "Erro ao consultar banco de dados" });
        }

        const rows = results as any[];

        if (!rows || rows.length === 0) {
            return res.json({ historico: [], dispositivoLigado: false });
        }

        const historico = rows
            .map((row) => {
                let labelHorario = row.registrado_em;
                if (periodo === "ao-vivo") {
                    labelHorario = new Date(row.registrado_em).toLocaleTimeString("pt-BR");
                }
                
                return {
                    umidade: Number(row.umidade),
                    temperatura: Number(row.temperatura),
                    horario: labelHorario,
                };
            })
            .reverse();

        const ultimaLeitura = historico[historico.length - 1];
        const umidadeAtual = ultimaLeitura?.umidade ?? 0;
        const temperaturaAtual = ultimaLeitura?.temperatura ?? 0;

        const dispositivoLigado = umidadeAtual > 70.0 && temperaturaAtual > 15.0;

        return res.json({
            historico,
            dispositivoLigado,
        });
    });
});

export default router;