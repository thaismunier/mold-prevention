import type { ItemTelemetria } from "../types/telemetria.js";

declare const Chart: any; 

let graficoInstance: any = null;

export function inicializarGrafico(): void {
    const canvas = document.getElementById("graficoHistorico") as HTMLCanvasElement | null;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    graficoInstance = new Chart(ctx, {
        type: "line",
        data: {
            labels: [],
            datasets: [
                {
                    label: "Umidade (%)",
                    borderColor: "#3b82f6",
                    backgroundColor: "rgba(59, 130, 246, 0.1)",
                    data: [],
                    tension: 0.3,
                },
                {
                    label: "Temperatura (°C)",
                    borderColor: "#f97316",
                    backgroundColor: "rgba(249, 115, 22, 0.1)",
                    data: [],
                    tension: 0.3,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: false },
            },
        },
    });
}

export function atualizarDadosGrafico(lista: ItemTelemetria[]): void {
    if (!graficoInstance) return;

    graficoInstance.data.labels = [];
    graficoInstance.data.datasets[0].data = [];
    graficoInstance.data.datasets[1].data = [];

    graficoInstance.data.labels = lista.map((item) => item.horario);
    graficoInstance.data.datasets[0].data = lista.map((item) => item.umidade);
    graficoInstance.data.datasets[1].data = lista.map((item) => item.temperatura);
    
    graficoInstance.update("none"); 
}