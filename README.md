# Sistema IoT para Prevenção e Detecção Precoce de Bolor

Este projeto consiste em um ecossistema integrado de Internet das Coisas (IoT) desenvolvido para monitorar variáveis microclimáticas (temperatura e umidade) em ambientes internos. O principal diferencial da solução é a sua capacidade de processamento proativo: utilizando regras de negócio baseadas em restrições biológicas de proliferação fúngica, o sistema calcula o nível de risco em tempo real e sinaliza a necessidade de atuação de um dispositivo antimofo via módulo relé, evitando a dependência de plataformas proprietárias.

---

## Arquitetura e Estrutura do Projeto

O projeto foi reestruturado de forma modular e desacoplada, separando as responsabilidades de infraestrutura, rotas de entrega e manipulação da interface de visualização.

```text
PREVENCAO-MOFO
├── api
│   └── src
│       ├── config
│       │   ├── database.ts        # Inicialização e credenciais do MySQL
│       │   └── mqtt.ts            # Parâmetros de conexão com o Broker MQTT
│       ├── routes
│       │   └── telemetria.ts      # Endpoint HTTP da API (/api/telemetria)
│       ├── services
│       │   └── mqtt-service.ts    # Worker: assina o Broker e persiste os dados
│       └── server.ts              # Ponto de entrada do backend Express
├── src
│   ├── components
│   │   └── grafico.ts             # Gerenciamento e renderização do Chart.js
│   ├── services
│   │   └── telemetria.ts          # Consumo de dados via Fetch API no frontend
│   ├── types
│   │   └── telemetria.ts          # Definições de tipos TypeScript do domínio
│   ├── utils
│   │   └── dom.ts                 # Manipulação analítica de elementos HTML
│   └── app.ts                     # Orquestrador da lógica do frontend (polling)
├── index.html                     # Interface visual (Dashboard)
├── package.json                   # Gerenciamento de dependências (pnpm)
├── tsconfig.json                  # Configurações do compilador TypeScript
└── README.md                      # Documentação do sistema
```

## Fluxo de Funcionamento dos Dados

1. **Coleta de Borda (Hardware):** O microcontrolador ESP32 realiza leituras intermitentes de temperatura e umidade ambiente por meio do sensor DHT22.
2. **Tráfego de Rede (Telemetria):** O pacote estruturado em formato JSON é transmitido pelo ESP32 via protocolo MQTT (camada de aplicação), utilizando autenticação controlada em direção ao Broker acadêmico do LabRedes (CEFET/RJ).
3. **Ingestão e Persistência (Worker):** O módulo `mqtt-service.ts` atua como um worker em background. Ele mantém uma assinatura ativa no Broker, intercepta os payloads JSON recebidos e realiza comandos de inserção (`INSERT`) na base de dados relacional MySQL.
4. **Entrega de Dados (API REST):** O servidor Express (`server.ts`) expõe a rota GET `/api/telemetria`. Ao receber uma requisição, o arquivo de rota executa as seguintes ações:
    - Consulta os últimos 20 registros climáticos históricos no banco de dados.
    - Aplica a **Regra de Negócio Cruzada**: Avalia a leitura mais recente. Se a umidade relativa for maior que `70.0%` **E** a temperatura média for maior que `15.0°C` (faixa crítica de proliferação biológica do mofo), define o status de atuação do dispositivo como ativo (`dispositivoLigado: true`).
5. **Apresentação Visual (Dashboard):** A aplicação frontend realiza requisições periódicas (_polling_ a cada 5 segundos) para a API Node.js. O arquivo `app.ts` consome os dados e coordena a atualização dos cards de telemetria, renderiza as linhas de variação histórica no gráfico e altera a interface de alertas com uma sinalização visual pulsante caso o acionamento do relé seja detectado.

---

## Critérios de Segurança Aplicados

Conforme os requisitos mínimos estabelecidos, o sistema implementa medidas de segurança em múltiplas camadas de sua topologia:

- **Controle de Acesso na Telemetria:** A conexão com o Broker MQTT do LabRedes exige autenticação prévia (credenciais de usuário e senha), impedindo a injeção ou interceptação maliciosa de pacotes por dispositivos não autorizados na sub-rede.
- **Isolamento de Banco de Dados:** A infraestrutura de persistência do MySQL é isolada de acessos diretos externos. A comunicação com o banco ocorre estritamente dentro da camada local de serviços do backend TypeScript utilizando credenciais protegidas.
- **Integridade de Dados:** O processamento estático provido pelo compilador TypeScript sob regras rigorosas impede anomalias de tipos e estouros de pilha, garantindo que o payload parseado corresponda fielmente às características físicas medidas no ambiente.
- **Isolação Galvânica de Hardware:** A arquitetura prevê a utilização de um módulo relé com optoacoplamento (isolamento óptico) para acionar a carga AC do antimofo elétrico, blindando fisicamente o circuito lógico do microcontrolador contra surtos, transientes elétricos ou ruídos induzidos pelo chaveamento da rede de potência.

---

## Como Executar o Projeto Localmente

### Pré-requisitos

- Node.js instalado (versão v22 ou superior).
- Gerenciador de pacotes `pnpm` instalado mundialmente.
- Instância do MySQL rodando localmente (com a tabela `telemetria` devidamente modelada).

### 1. Configurar as Dependências

Abra o terminal na raiz do projeto e instale os pacotes necessários:

```bash
pnpm install
```

### 2. Configurar o Banco de Dados

Certifique-se de executar a query de criação do esquema na sua instância SQL local antes de iniciar o serviço:

```sql
CREATE DATABASE mold_prevention;
USE mold_prevention;

CREATE TABLE telemetria (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ambiente VARCHAR(100) NOT NULL,
    umidade DECIMAL(5,2) NOT NULL,
    temperatura DECIMAL(5,2) NOT NULL,
    registrado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 3. Configurar Variáveis de Ambiente (.env)

O projeto utiliza um arquivo `.env` na raiz do diretório para isolar credenciais sensíveis e parâmetros de infraestrutura. Antes de iniciar a aplicação, crie um arquivo chamado `.env` e configure as seguintes variáveis:

```text
# ---- CONFIGURAÇÕES DO BANCO DE DADOS (MySQL) ----
DB_HOST=localhost
DB_USER=root
DB_PASS=root
DB_DATABASE=mold_prevention

# ---- CONFIGURAÇÕES DO BROKER MQTT ----
MQTT_TOPIC=cefet-nf/iot/thais_willian/sensor-umidade/dados
MQTT_URL=                  # Endereço do Broker (ex: mqtt://192.168.x.x:1883)
MQTT_USER=                 # Usuário de autenticação do Broker MQTT
MQTT_PASS=                 # Senha de autenticação do Broker MQTT

# ---- CONFIGURAÇÕES DO FRONTEND (Vite) ----
VITE_API_URL=http://localhost:3000
```

### 4. Executar o Servidor Unificado (Worker + API)

Inicie a aplicação utilizando o script de desenvolvimento mapeado:

```bash
pnpm api
```

O console exibirá o status de conexão bem-sucedida com o banco MySQL, a validação de escuta do Broker MQTT e a confirmação de inicialização da API HTTP na porta `3000`.

### 5. Executar o Frontend (Interface Web)

Com a API e o Worker rodando, abra uma nova aba no terminal e inicie o servidor de desenvolvimento do Vite:

```bash
pnpm front
```
