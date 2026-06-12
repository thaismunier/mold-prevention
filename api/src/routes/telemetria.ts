import e from "express";
import db from "../config/database.js";

const router = e.Router();

router.get("/telemetria", (req, res) => {
    const sql =
        "SELECT umidade, temperatura, registrado_em FROM telemetria ORDER BY registrado_em DESC LIMIT 20";

    db.query(sql, (err, results) => {
        if (err) {
            console.error("Erro na consulta SQL:", err);
            return res
                .status(500)
                .json({ error: "Erro ao consultar banco de dados" });
        }

        const rows = results as any[];

        if (!rows || rows.length === 0) {
            return res.json({ historico: [], dispositivoLigado: false });
        }

        const historico = rows
            .map((row) => ({
                umidade: Number(row.umidade),
                temperatura: Number(row.temperatura),
                horario: new Date(row.registrado_em).toLocaleTimeString(
                    "pt-BR",
                ),
            }))
            .reverse();

        const ultimaLeitura = historico[historico.length - 1];
        const umidadeAtual = ultimaLeitura?.umidade ?? 0;
        const temperaturaAtual = ultimaLeitura?.temperatura ?? 0;

        // Regra de negócio: liga se umidade > 70% e temperatura > 15°C
        const dispositivoLigado =
            umidadeAtual > 70.0 && temperaturaAtual > 15.0;

        return res.json({
            historico,
            dispositivoLigado,
        });
    });
});

export default router;
