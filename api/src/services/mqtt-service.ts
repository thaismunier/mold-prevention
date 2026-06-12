import mysql from "mysql2" ;
import db from "../config/database.js";
import client from "../config/mqtt.js";
import { MQTT_TOPIC } from "../utils/env-constants.js";

export function inicializarMqtt() {
    client.on("connect", () => {
        console.log("Conectado ao Broker MQTT!");
        client.subscribe(MQTT_TOPIC);
    });

    client.on("message", (topic, message) => {
        console.log(`Mensagem recebida no tópico ${topic}`);

        try {
            const dados = JSON.parse(message.toString());

            const query =
                "INSERT INTO telemetria (ambiente, umidade, temperatura) VALUES (?, ?, ?)";
            const valores = ["Ambiente 1", dados.umidade, dados.temperatura];

            db.query(query, valores, (err, results) => {
                if (err) {
                    console.error("Erro ao salvar no banco:", err);
                } else {
                    const resHeader = results as mysql.ResultSetHeader;
                    console.log(
                        `Salvo no banco! ID: ${resHeader.insertId} | Umi: ${dados.umidade}% | Temp: ${dados.temperatura}°C`,
                    );
                }
            });
        } catch (error) {
            console.error("Erro ao processar o JSON do MQTT:", error);
        }
    });
}
