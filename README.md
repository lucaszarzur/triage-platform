# ⚡ Triage Platform

<p align="center">
  <img width="120" height="120" src="https://cdn-icons-png.flaticon.com/512/4712/4712104.png"/>
  <br><br>
  <b>Motor genérico de triagem via WhatsApp com painel admin visual e editor de fluxo</b>
  <br>
  <sub>Conecte qualquer segmento de negócio ao WhatsApp e configure o atendimento sem código.</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Java-17-orange?style=flat-square&logo=java"/>
  <img src="https://img.shields.io/badge/Spring_Boot-3.2-green?style=flat-square&logo=springboot"/>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react"/>
  <img src="https://img.shields.io/badge/MongoDB-NoSQL-47A248?style=flat-square&logo=mongodb"/>
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker"/>
  <img src="https://img.shields.io/badge/Z--API-WhatsApp-25D366?style=flat-square&logo=whatsapp"/>
</p>

---

## 📃 Sobre o projeto

O **Triage Platform** é um motor de triagem conversacional para WhatsApp. Ele recebe mensagens de clientes, conduz um fluxo de perguntas configurável e ao final notifica o consultor humano com um resumo gerado por IA — eliminando a necessidade de atender cada cliente manualmente no início do processo.

O diferencial está na **flexibilidade**: o comportamento do bot é 100% configurável via painel visual, sem precisar alterar código. Basta escolher um segmento, definir as etapas de conversa, adicionar desvios condicionais e ativar.

### Casos de uso prontos

| Segmento | Descrição |
|---|---|
| 🔧 Oficina Mecânica | Coleta problema, veículo e disponibilidade |
| 💼 Recursos Humanos | Pré-triagem de candidatos (cargo, experiência, pretensão) |
| ⚖️ Advocacia | Pré-atendimento jurídico (área, caso, urgência, horário) |
| 👕 Lavanderia | Registro de pedidos (serviço, quantidade, prazo, endereço) |
| 💈 Barbearia | Agendamento (serviço, barbeiro, data/hora) |
| ➕ Qualquer outro | Crie seu próprio segmento pelo painel admin |

---

## 🛠 Tecnologias utilizadas

### Backend
- [Java 17](https://www.oracle.com/java/technologies/javase/jdk17-archive-downloads.html)
- [Spring Boot 3.2](https://spring.io/projects/spring-boot)
- [Spring Data MongoDB](https://spring.io/projects/spring-data-mongodb)
- [Lombok](https://projectlombok.org)
- [SpringDoc OpenAPI](https://springdoc.org) (Swagger UI)

### Frontend (Painel Admin)
- [React 18](https://react.dev/)
- [React Flow (@xyflow/react)](https://reactflow.dev/) — editor visual de fluxo
- [Vite 5](https://vitejs.dev/)

### Infraestrutura & Integrações
- [Docker](https://www.docker.com/) + [Docker Compose](https://docs.docker.com/compose/)
- [MongoDB](https://www.mongodb.com/)
- [Z-API](https://z-api.io/) — gateway WhatsApp
- [OpenAI API](https://platform.openai.com/) — geração de resumos com IA (gpt-4o-mini)

---

## 🏗️ Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                         WhatsApp                            │
│                    (número Z-API)                           │
└───────────────────────────┬─────────────────────────────────┘
                            │ webhook POST /webhook
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Spring Boot Backend                       │
│                                                             │
│   WebhookController                                         │
│        │                                                    │
│        ▼                                                    │
│   TriageService ──► TemplateService (template ativo)        │
│        │                    │                               │
│        │               MongoDB (templates, conversas,       │
│        │                       config_sistema)              │
│        ▼                                                    │
│   AiService (OpenAI) ──► gera resumo da triagem             │
│        │                                                    │
│        ▼                                                    │
│   ZApiService ──► envia resposta ao cliente                 │
│                ──► notifica consultor                       │
│                                                             │
│   AdminController (/admin/api/*)                            │
│        │                                                    │
│        ▼                                                    │
│   Static Files                                              │
│   ├── /admin/index.html  (Painel Admin)                     │
│   └── /workflow/index.html (Workflow Editor — React Flow)   │
└─────────────────────────────────────────────────────────────┘
```

### Fluxo de triagem

```
Cliente manda msg
      │
      ▼
 Conversa existe? ──Não──► Cria conversa + envia saudação + 1ª pergunta
      │
     Sim
      │
      ▼
 Em handoff? ──Sim──► "Aguarde, consultor notificado"
      │
     Não
      │
      ▼
 Salva resposta na etapa atual
      │
      ▼
 Tem desvio condicional? ──Sim──► Pula para etapa de destino
      │
     Não
      │
      ▼
 Próxima etapa existe? ──Não──► Gera resumo (IA) + Handoff + Notifica consultor
      │
     Sim
      │
      ▼
 Envia próxima pergunta
```

### Estrutura de diretórios

```
triage-platform/
├── admin-ui/                  # Frontend React (Vite)
│   └── src/
│       ├── App.jsx            # Navegação entre templates
│       ├── WorkflowEditor.jsx # Canvas principal React Flow
│       ├── nodes.jsx          # Componentes Start, Step, Handoff
│       ├── CustomEdge.jsx     # Edge com botão + inserir etapa
│       ├── ConditionalEdge.jsx# Edge tracejada para desvios
│       ├── EditPanel.jsx      # Painel lateral de edição
│       ├── PreviewModal.jsx   # Simulador de conversa WhatsApp
│       ├── NewTemplateModal.jsx # Modal criação de segmento
│       └── api.js             # Chamadas ao backend
├── src/main/java/dev/lucaszarzur/whatsapptriage/
│   ├── config/                # AppConfig, ZApiProperties
│   ├── controller/            # WebhookController, AdminController
│   ├── model/                 # Template, Conversa, Etapa, Condicao, ConfigSistema
│   ├── repository/            # Mongo repositories
│   └── service/               # TriageService, TemplateService, ZApiService, AiService
├── src/main/resources/
│   ├── static/admin/          # Painel Admin (HTML puro, Bootstrap)
│   └── application.yml
├── Dockerfile                 # Multi-stage: Node → Maven → JRE
├── docker-compose.yml         # Backend + MongoDB próprio (rede isolada)
├── .env.example               # Template de variáveis de ambiente (commitar)
├── .env                       # Credenciais reais (não commitar — no .gitignore)
└── .gitignore
```

---

## ✨ Funcionalidades

### Motor de Triagem
- Webhook WhatsApp via Z-API (`POST /webhook`)
- Fluxo de perguntas completamente orientado ao template ativo no banco
- **Desvios condicionais** — se a resposta contém/é igual a um valor, pula para outra etapa
- Geração de resumo com IA (OpenAI) ao finalizar a triagem
- Notificação automática do consultor via WhatsApp com todos os dados coletados
- Fallback de resumo caso a IA não esteja configurada

### Painel Admin (`/admin/index.html`)
- Visualização de todos os templates/segmentos disponíveis
- Ativação de template com um clique
- Configuração de **Nome do Parceiro** e **Telefone do Consultor** por template
- Criação de novos segmentos (ícone, nome, chave, descrição, saudação)
- Exclusão de templates não ativos
- **Aba Conversas** — dashboard em tempo real com:
  - Lista de todas as conversas ativas e em handoff
  - Dados coletados por conversa
  - Progresso na triagem (etapa X / Y)
  - Filtro por status (em atendimento / handoff)
  - Botão de reset manual por conversa

### Workflow Editor (`/workflow/index.html`)
Construído com **React Flow** — editor visual de fluxo de conversa.

- **3 tipos de nó:**
  - 🟢 **Início** — mensagem de saudação, nome do parceiro e telefone do consultor
  - 📝 **Etapa** — campo identificador + pergunta enviada ao cliente
  - 🔴 **Handoff** — nó terminal (fixo)

- **Inserção de etapa por posição** — botão `+` em cada conexão insere uma etapa exatamente ali, empurrando os demais para baixo

- **Desvios condicionais (⚡)** — por etapa, configure: tipo (`CONTEM` / `IGUAL`), valor e etapa de destino. Aparece como edge tracejada laranja no canvas com label da condição

- **Preview da conversa** — simula o fluxo completo como chat WhatsApp, com resolução de desvios condicionais em tempo real, antes de ativar

- **Salvar** — persiste saudação, etapas e desvios no banco via `PATCH /admin/api/templates/:id`

- **Criar novo segmento** — botão `+ Novo` abre o segmento recém-criado direto no editor

---

## 🖱️ Execute a aplicação

### Pré-requisitos

- Docker e Docker Compose instalados
- Conta Z-API com instância conectada ao WhatsApp
- (Opcional) Chave da OpenAI para geração de resumos com IA

### 1. Clone e configure o `.env`

```bash
git clone <repositorio>
cd triage-platform
cp .env.example .env
```

Preencha o `.env`:

```env
# MongoDB — já sobe junto via docker-compose, não precisa alterar
MONGODB_URI=mongodb://triage:TriageSecure123@triage-platform-mongodb:27017/triage-platform?authSource=admin

# Z-API
ZAPI_INSTANCE_ID=SEU_INSTANCE_ID
ZAPI_TOKEN=SEU_TOKEN
ZAPI_CLIENT_TOKEN=SEU_CLIENT_TOKEN

# OpenAI (opcional)
# Usado para gerar a mensagem de confirmação ao cliente ao final da triagem.
# Ex: "Olá João! Recebemos seu relato sobre barulho no motor do Civic 2020..."
# Sem a chave, envia um resumo padrão em bullet points com os dados coletados.
OPENAI_API_KEY=sk-...
```

### 2. Suba o projeto

```bash
docker compose up -d --build
```

O stack sobe **três serviços independentes**:
1. `triage-platform-mongodb` — MongoDB próprio com volume persistente
2. Build multi-stage: Node 20 compila o frontend React → Maven compila o backend
3. `triage-platform-backend` — JAR Spring Boot servindo a API + painel admin

### 3. Configure o webhook no Z-API

Use o ngrok (ou IP público) para expor a porta `8086`:

```bash
ngrok http 8086
```

Cole a URL gerada no painel do Z-API em **"Ao receber"**:

```
https://<seu-hash>.ngrok-free.app/webhook
```

### 4. Acesse o painel

| URL | Descrição |
|---|---|
| `http://localhost:8086/admin/index.html` | Painel Admin |
| `http://localhost:8086/workflow/index.html` | Workflow Editor |
| `http://localhost:8086/swagger-ui.html` | Swagger / API Docs |
| `http://localhost:8086/health` | Health check |

---

## 🔌 API REST

### Templates

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/admin/api/templates` | Lista todos os templates |
| `GET` | `/admin/api/templates/:id` | Detalhes de um template |
| `POST` | `/admin/api/templates` | Cria novo template |
| `PATCH` | `/admin/api/templates/:id` | Atualiza template (incluindo etapas e desvios) |
| `DELETE` | `/admin/api/templates/:id` | Remove template |
| `POST` | `/admin/api/templates/:id/ativar` | Ativa template |

### Conversas

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/admin/api/conversas` | Lista todas as conversas (ordenadas por atualização) |
| `DELETE` | `/admin/api/conversas/:phone` | Reseta conversa (cliente pode iniciar do zero) |

### Config

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/admin/api/config` | Retorna template ativo atual |

### Webhook

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/webhook` | Recebe mensagens do Z-API |

---

## 📦 Modelo de dados

### Template
```json
{
  "id": "...",
  "segmento": "oficina",
  "nome": "Oficina Mecânica",
  "icone": "🔧",
  "descricao": "...",
  "nomeParceiro": "Zarzur Oficina",
  "consultorPhone": "5541999990000",
  "saudacao": "Olá, {nome}! Bem-vindo à *{nomeParceiro}*!",
  "promptResumo": "...",
  "etapas": [
    {
      "campo": "problema",
      "pergunta": "Qual o problema com seu veículo? 🔧",
      "ordem": 0,
      "condicoes": [
        {
          "tipo": "CONTEM",
          "valor": "urgente",
          "irParaCampo": "disponibilidade"
        }
      ]
    }
  ]
}
```

### Conversa
```json
{
  "phone": "5541999990000",
  "senderName": "João",
  "templateId": "...",
  "etapaAtual": 2,
  "handoff": false,
  "dados": {
    "problema": "barulho no motor",
    "veiculo": "Honda Civic 2020"
  }
}
```

---

## ⚙️ Variáveis de ambiente

| Variável | Obrigatório | Descrição |
|----------|-------------|-----------|
| `MONGODB_URI` | ✅ | URI de conexão com o MongoDB |
| `ZAPI_INSTANCE_ID` | ✅ | ID da instância Z-API |
| `ZAPI_TOKEN` | ✅ | Token da instância Z-API |
| `ZAPI_CLIENT_TOKEN` | ✅ | Client Token do Z-API |
| `OPENAI_API_KEY` | ❌ | Chave OpenAI para gerar a mensagem de confirmação ao cliente no handoff. Sem ela usa bullet points com os dados coletados. |

---

## 🚀 Deploy em produção

Para produção sem ngrok, aponte o webhook diretamente para o IP/domínio do servidor:

```
https://seu-dominio.com/webhook
```

Ajuste o `docker-compose.yml` para usar a rede e porta desejadas. O projeto já está preparado para rodar atrás de um proxy reverso (Nginx, Traefik, etc.).

---

## 👤 Autor

**Lucas Zarzur**
- Website: [lucaszarzur.dev](https://lucaszarzur.dev)
- LinkedIn: [linkedin.com/in/lucas-zarzur](https://www.linkedin.com/in/lucas-zarzur/)
- GitHub: [github.com/lucaszarzur](https://github.com/lucaszarzur)
