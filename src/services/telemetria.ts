import type { RespostaAPI } from "../types/telemetria.js";
import { API_URL } from "../utils/env-constants.js";


export async function buscarDadosTelemetria(periodo: string = "ao-vivo"): Promise<RespostaAPI | null> {
    try {
        const resposta = await fetch(`${API_URL}/api/telemetria?periodo=${periodo}`);
        if (!resposta.ok) throw new Error("Erro na requisição");
        return await resposta.json();
    } catch (erro) {
        console.error("Erro ao buscar dados da API Express:", erro);
        return null;
    }
}