import { inicializarGrafico, atualizarDadosGrafico } from "./components/grafico.js";
import { buscarDadosTelemetria } from "./services/telemetria.js";
import { 
    atualizarCardsValores, 
    atualizarStatusSistema, 
    exibirErroConexao, 
    limparErroConexao, 
    resetarPainelParaEstadoNeutro 
} from "./utils/dom.js";

let periodoAtivo: string = "ao-vivo";
let intervaloPolling: NodeJS.Timeout | null = null;

async function executarCicloDashboard(forcarFiltro?: string): Promise<void> {
    const periodoParaBuscar = forcarFiltro || periodoAtivo;
    const dados = await buscarDadosTelemetria(periodoParaBuscar);
    
    if (dados === null) {
        exibirErroConexao(
            "O servidor backend está offline ou inacessível. Tentando reconectar automaticamente...", 
            "Falha de Conexão"
        );
        resetarPainelParaEstadoNeutro();
        atualizarDadosGrafico([]);
        return;
    }

    if (!dados.historico || dados.historico.length === 0) {
        exibirErroConexao(
            "O servidor está online, mas nenhum dado histórico correspondente foi encontrado.", 
            "Sem Dados Disponíveis"
        );
        resetarPainelParaEstadoNeutro();
        atualizarDadosGrafico([]);
        return;
    }

    limparErroConexao(); 

    const lista = dados.historico;
    const ultimoRegistro = lista[lista.length - 1];

    if (periodoParaBuscar === "ao-vivo") {
        atualizarCardsValores(ultimoRegistro);
        atualizarStatusSistema(dados.dispositivoLigado);
    }
    
    atualizarDadosGrafico(lista);
}

function configurarFiltrosInterface(): void {
    const botoes = document.querySelectorAll(".btn-filtro");
    console.log("Botões encontrados no HTML:", botoes.length);

    botoes.forEach((botao) => {
        botao.addEventListener("click", async (e) => {
            console.log("Botão clicado com sucesso!");
            const elementoAlvo = e.currentTarget as HTMLButtonElement;
            const novoPeriodo = elementoAlvo.getAttribute("data-periodo");
            if (!novoPeriodo || novoPeriodo === periodoAtivo) return;

            periodoAtivo = novoPeriodo;

            botoes.forEach((b) => {
                b.classList.remove("bg-white", "text-blue-600", "shadow-xs");
                b.classList.add("text-gray-600", "hover:text-gray-900");
            });
            elementoAlvo.classList.remove("text-gray-600", "hover:text-gray-900");
            elementoAlvo.classList.add("bg-white", "text-blue-600", "shadow-xs");

            await executarCicloDashboard(periodoAtivo);

            if (intervaloPolling) clearInterval(intervaloPolling);
            
            if (periodoAtivo === "ao-vivo") {
                intervaloPolling = setInterval(() => executarCicloDashboard("ao-vivo"), 5000);
            }
        });
    });
}

inicializarGrafico();
configurarFiltrosInterface();
executarCicloDashboard("ao-vivo");

intervaloPolling = setInterval(() => executarCicloDashboard("ao-vivo"), 5000);