export interface ItemTelemetria {
    umidade: number;
    temperatura: number;
    horario: string;
}

export interface RespostaAPI {
    historico: ItemTelemetria[];
    dispositivoLigado: boolean;
}