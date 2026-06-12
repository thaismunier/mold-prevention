import { inicializarGrafico, atualizarDadosGrafico } from "./components/grafico.js";
import { buscarDadosTelemetria } from "./services/telemetria.js";
import { 
    atualizarCardsValores, 
    atualizarStatusSistema, 
    exibirErroConexao, 
    limparErroConexao, 
    resetarPainelParaEstadoNeutro 
} from "./utils/dom.js";

async function executarCicloDashboard(): Promise<void> {
    const dados = await buscarDadosTelemetria();
    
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
            "O servidor está online, mas nenhum dado de telemetria foi encontrado no banco de dados ainda.", 
            "Sem Dados Disponíveis"
        );
        resetarPainelParaEstadoNeutro();
        atualizarDadosGrafico([]);
        return;
    }

    limparErroConexao(); 

    const lista = dados.historico;
    const ultimoRegistro = lista[lista.length - 1];

    atualizarCardsValores(ultimoRegistro);
    atualizarStatusSistema(dados.dispositivoLigado);
    atualizarDadosGrafico(lista);
}

inicializarGrafico();
executarCicloDashboard();
setInterval(executarCicloDashboard, 5000);