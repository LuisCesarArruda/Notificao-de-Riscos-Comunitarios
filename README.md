# 🛡️ Risco Comunitário

**Sistema Web de Notificação de Riscos Comunitários Baseado em Geolocalização**

> TCC de Pós-Graduação em Desenvolvimento Full Stack — PUCRS

---

## 📋 Sobre o Projeto

Plataforma colaborativa onde cidadãos reportam ocorrências de risco urbano (segurança, trânsito, infraestrutura, desastres naturais) em um mapa interativo. Outros usuários na área recebem alertas em tempo real via WebSocket — funcionando como um "Waze de riscos comunitários".

---

## 🗂️ Estrutura do Monorepo

```
risco-comunitario/
├── apps/
│   ├── api/          # Back-end — Fastify + Prisma + PostGIS
│   └── web/          # Front-end — React + Vite + Leaflet.js
└── infra/
    ├── docker-compose.yml   # PostgreSQL + PostGIS
    └── init.sql             # Extensões PostGIS e uuid-ossp
```

---

## 🛠️ Stack Tecnológica

| Camada       | Tecnologia                              |
|-------------|------------------------------------------|
| Front-end    | React 18, Vite, React-Leaflet, Zustand, TanStack Query |
| Back-end     | Fastify 4, Node.js, Zod, bcryptjs        |
| Banco        | PostgreSQL 15 + PostGIS 3.3              |
| ORM          | Prisma 5                                 |
| Auth         | JWT (@fastify/jwt)                       |
| Tempo real   | WebSocket (@fastify/websocket)           |
| Docs API     | Swagger / OpenAPI (@fastify/swagger)     |
| Testes       | Vitest + Supertest                       |
| Container    | Docker + Docker Compose                  |

---

## 🚀 Como Rodar Localmente

### Pré-requisitos

- Node.js 18+
- Docker e Docker Compose

### 1. Clone o repositório

```bash
git clone https://github.com/SEU_USUARIO/risco-comunitario.git
cd risco-comunitario
```

### 2. Suba o banco de dados

```bash
cd infra
docker compose up -d
# PostgreSQL com PostGIS rodando em localhost:5432
```

### 3. Configure o back-end

```bash
cd apps/api
cp .env.example .env
# Edite .env se necessário

npm install

# Cria as tabelas e aplica migrações
npx prisma migrate dev --name init

# Popula categorias padrão
npm run db:seed
```

### 4. Inicie a API

```bash
npm run dev
# API em http://localhost:3333
# Swagger em http://localhost:3333/docs
```

### 5. Configure e inicie o front-end

```bash
cd apps/web
cp .env.example .env

npm install
npm run dev
# Front-end em http://localhost:5173
```

---

## 🔑 Variáveis de Ambiente

### `apps/api/.env`

| Variável            | Descrição                          | Padrão                          |
|--------------------|------------------------------------|---------------------------------|
| `DATABASE_URL`      | String de conexão PostgreSQL       | postgresql://risco:risco123@... |
| `JWT_SECRET`        | Chave secreta do access token      | (obrigatório em produção)       |
| `JWT_REFRESH_SECRET`| Chave secreta do refresh token     | (obrigatório em produção)       |
| `PORT`              | Porta da API                       | 3333                            |

### `apps/web/.env`

| Variável       | Descrição              | Padrão                    |
|---------------|------------------------|---------------------------|
| `VITE_WS_URL` | URL do servidor WS     | ws://localhost:3333/ws    |

---

## 📡 Endpoints da API

Documentação completa disponível em `http://localhost:3333/docs` (Swagger UI).

| Método  | Rota                              | Descrição                              | Auth |
|---------|-----------------------------------|----------------------------------------|------|
| POST    | /api/auth/register                | Cadastro de usuário                    | —    |
| POST    | /api/auth/login                   | Login — retorna JWT                    | —    |
| GET     | /api/auth/me                      | Dados do usuário autenticado           | ✓    |
| GET     | /api/occurrences?lat=&lng=&radius=| Lista ocorrências próximas (PostGIS)   | —    |
| GET     | /api/occurrences/:id              | Detalhe de uma ocorrência              | —    |
| POST    | /api/occurrences                  | Registra nova ocorrência               | ✓    |
| PATCH   | /api/occurrences/:id/approve      | Aprova ocorrência + dispara WS         | ✓    |
| PATCH   | /api/occurrences/:id/reject       | Rejeita ocorrência                     | ✓    |
| POST    | /api/occurrences/:id/vote         | Confirma ou contesta ocorrência        | ✓    |
| GET     | /api/categories                   | Lista categorias                       | —    |
| GET     | /api/users/me/occurrences         | Histórico do usuário                   | ✓    |
| PATCH   | /api/users/me                     | Atualiza perfil e raio                 | ✓    |
| WS      | /ws                               | Canal WebSocket para notificações      | JWT  |

---

## 🗺️ Consulta Geoespacial (PostGIS)

A busca de ocorrências usa `ST_DWithin` para filtrar por raio:

```sql
SELECT o.*, ST_Distance(
  ST_SetSRID(ST_MakePoint(o.lng, o.lat), 4326)::geography,
  ST_SetSRID(ST_MakePoint($lng, $lat),   4326)::geography
) AS distance_meters
FROM occurrences o
WHERE ST_DWithin(
  ST_SetSRID(ST_MakePoint(o.lng, o.lat), 4326)::geography,
  ST_SetSRID(ST_MakePoint($lng, $lat),   4326)::geography,
  $radiusMeters
)
ORDER BY distance_meters ASC;
```

---

## 🔌 Protocolo WebSocket

Após conectar em `ws://localhost:3333/ws`, envie mensagens JSON:

```json
// 1. Autenticação obrigatória
{ "type": "AUTH", "token": "<JWT>", "lat": -7.21, "lng": -39.31, "radius": 2000 }

// Resposta de sucesso
{ "type": "AUTH_OK", "userId": "uuid" }

// 2. Atualização de posição
{ "type": "POSITION", "lat": -7.22, "lng": -39.32 }

// 3. Notificação recebida (servidor → cliente)
{ "type": "NEW_OCCURRENCE", "data": { "id": "...", "title": "...", "lat": ..., "lng": ... } }
```

---

## 🧪 Testes

```bash
# API
cd apps/api
npm test

# Com cobertura
npm run test:coverage
```

---

## 🗄️ Banco de Dados

```bash
# Visualizar dados com Prisma Studio
cd apps/api
npm run db:studio

# Resetar banco (apaga tudo e recria)
npx prisma migrate reset
```

---

## 📁 Componentes do Front-end

```
src/
├── components/
│   ├── layout/
│   │   └── Navbar.jsx            # Barra de navegação com badge de notificações
│   ├── map/
│   │   ├── OccurrenceMarker.jsx  # Marcador customizado por categoria
│   │   └── OccurrencePopup.jsx   # Popup com detalhes e botões de voto
│   ├── occurrences/
│   │   ├── CategoryFilter.jsx    # Chips de filtro por categoria
│   │   └── OccurrenceForm.jsx    # Bottom sheet para nova ocorrência
│   └── notifications/
│       └── NotificationPanel.jsx # Painel lateral de alertas recebidos
├── hooks/
│   ├── useWebSocket.js           # Conexão WS com reconexão automática
│   ├── useGeolocation.js         # GPS via navigator.geolocation
│   └── useOccurrences.js         # TanStack Query — CRUD de ocorrências
├── pages/
│   ├── MapPage.jsx               # Página principal com mapa
│   ├── LoginPage.jsx             # Login
│   ├── RegisterPage.jsx          # Cadastro
│   └── ProfilePage.jsx           # Histórico e configurações
├── services/
│   ├── api.js                    # Axios com interceptor JWT
│   ├── authApi.js                # Chamadas de autenticação
│   └── occurrenceApi.js          # CRUD de ocorrências e categorias
└── store/
    ├── authStore.js              # Zustand — usuário e token
    └── notificationStore.js      # Zustand — notificações recebidas
```

---

## 📜 Licença

MIT — livre para uso acadêmico e comercial.

---

> Desenvolvido como TCC da Pós-Graduação em Desenvolvimento Full Stack — PUCRS, 2025.
