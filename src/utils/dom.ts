import type { ItemTelemetria } from "../types/telemetria.js";

export function atualizarCardsValores(ultimoRegistro: ItemTelemetria): void {
    const txtUmidade = document.getElementById("txt-umidade");
    const txtTemperatura = document.getElementById("txt-temperatura");
    
    if (txtUmidade) txtUmidade.innerText = `${ultimoRegistro.umidade.toFixed(1)}%`;
    if (txtTemperatura) txtTemperatura.innerText = `${ultimoRegistro.temperatura.toFixed(1)}°C`;
}

export function atualizarStatusSistema(deveLigarDispositivo: boolean): void {
    const cardStatus = document.getElementById("card-status");
    const ledStatus = document.getElementById("led-status");
    const txtStatus = document.getElementById("txt-status");

    if (!cardStatus || !ledStatus || !txtStatus) return;

    if (deveLigarDispositivo) {
        cardStatus.className = "bg-white p-6 rounded-xl shadow-md border-t-4 border-red-500 mb-8 transition-all duration-500";
        ledStatus.className = "h-4 w-4 rounded-full bg-red-500 block animate-ping";
        txtStatus.className = "text-xl font-bold text-red-600";
        txtStatus.innerText = "ALERTA DE UMIDADE: Ativando dispositivo para prevenção do mofo!";
    } else {
        cardStatus.className = "bg-white p-6 rounded-xl shadow-md border-t-4 border-emerald-500 mb-8 transition-all duration-500";
        ledStatus.className = "h-4 w-4 rounded-full bg-emerald-500 block";
        txtStatus.className = "text-xl font-bold text-emerald-600";
        txtStatus.innerText = "Ambiente Controlado - Dispositivo Desligado";
    }
}

export function exibirErroConexao(mensagem: string, titulo: string = "Servidor Indisponível"): void {
    const alerta = document.getElementById("alerta-backend");
    const alertaTitulo = document.getElementById("alerta-titulo");
    const alertaMensagem = document.getElementById("alerta-mensagem");

    if (alerta && alertaTitulo && alertaMensagem) {
        alertaTitulo.innerText = titulo;
        alertaMensagem.innerText = mensagem;
        alerta.classList.remove("hidden");
    }
}

export function limparErroConexao(): void {
    const alerta = document.getElementById("alerta-backend");
    if (alerta) {
        alerta.classList.add("hidden");
    }
}

export function resetarPainelParaEstadoNeutro(): void {
    const txtUmidade = document.getElementById("txt-umidade");
    const txtTemperatura = document.getElementById("txt-temperatura");
    const txtStatus = document.getElementById("txt-status");
    const ledStatus = document.getElementById("led-status");
    const cardStatus = document.getElementById("card-status");

    if (txtUmidade) txtUmidade.innerText = "--.-%";
    if (txtTemperatura) txtTemperatura.innerText = "--.-°C";
    
    if (cardStatus && ledStatus && txtStatus) {
        cardStatus.className = "bg-white p-6 rounded-xl shadow-md border-t-4 border-gray-400 mb-8";
        ledStatus.className = "h-4 w-4 rounded-full bg-gray-400 block";
        txtStatus.className = "text-xl font-bold text-gray-500";
        txtStatus.innerText = "Aguardando dados válidos do servidor...";
    }
}