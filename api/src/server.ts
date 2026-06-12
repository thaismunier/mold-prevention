import express from "express";
import cors from "cors";
import { inicializarMqtt } from "./services/mqtt-service.js";
import telemetriaRoutes from "./routes/telemetria.js";
import path from "path";

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(process.cwd(), "./")));

inicializarMqtt();

app.use("/api", telemetriaRoutes);

app.listen(port, () => {
    console.log(`API REST ativa e rodando em http://localhost:${port}`);
});
