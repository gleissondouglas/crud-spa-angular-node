# 🚌 RotaBus — Showcase SPA (Padrão Apple) & Captura de Leads

Projeto desenvolvido em arquitetura **SPA (Single Page Application)** com design inspirado nas páginas de apresentação de produtos da **Apple**, destacando as funcionalidades do aplicativo de mobilidade urbana **RotaBus** (Uberaba - MG) com sistema de **captura de lista de espera (Waitlist)** integrado ao backend Node.js e banco de dados PostgreSQL.

---

## 🌟 Destaques do Projeto

- **Landing Page no Padrão Apple (`/`)**:
  - Paleta Dark Mode OLED (`#000000`, superfícies em grafite `#161617` e acentos no azul Apple `#0071e3`).
  - Efeitos translúcidos (*Liquid Glass*) na barra superior com `backdrop-filter: blur(20px) saturate(180%)`.
  - Molduras realistas de iPhone Titanium com Dynamic Island e acabamento em alta definição.
  - **Showcase Interativo (O Poder da SPA)**: Segmented Control no estilo Apple que alterna dinamicamente entre comparador de rotas, itinerário passo a passo, mapa ao vivo e busca direta sem nenhum recarregamento de página.
  - **Bento Grid**: Grid modular assimétrico de 12 colunas destacando os pontos fortes do app em Uberaba (Terminal Beija-Flor, Linha 31, BRT Vetor).
  - **Formulário VIP de Lista de Espera**: Captura de leads com seleção de plataforma (iOS / Android) conectada à API REST.
- **Retrocompatibilidade com a Disciplina (`/produtos`)**:
  - As rotas e endpoints do exemplo didático original foram 100% preservados para atender a qualquer teste de avaliação do professor.

---

## 🛠️ Tecnologias Utilizadas

- **Frontend:** Angular 22 (Standalone Components, Router, FormsModule, HttpClient)
- **Backend:** Node.js 24 + Express
- **Banco de Dados:** PostgreSQL
- **Containerização:** Docker Compose
- **Design System:** Apple Human Interface Guidelines / Dark Mode

---

## 🏛️ Arquitetura do Sistema

```text
       Navegador (Usuário / Professor)
                      |
                      | Angular 22 SPA (Single Page Application)
                      | [ /: Showcase Apple RotaBus | /produtos: CRUD Original ]
                      | HTTP / JSON REST
                      v
             Node.js + Express
                      |
                      | SQL (pg pool)
                      v
                 PostgreSQL
             [ waitlist_leads | products ]
```

---

## 📂 Estrutura de Pastas

```text
crud-spa-angular-node/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── waitlist.js      # Rotas REST da lista de espera do RotaBus
│   │   │   └── products.js      # Rotas REST de Produtos (Original)
│   │   ├── db.js                # Conexão Pool com PostgreSQL
│   │   └── server.js            # Servidor Express
│   ├── Dockerfile
│   └── package.json
│
├── db/
│   └── init.sql                 # DDL do banco (tabelas waitlist_leads e products com seeds)
│
├── frontend/
│   ├── public/
│   │   └── images/rotabus/      # Mockups e capturas reais das telas do app
│   ├── src/
│   │   ├── app/
│   │   │   ├── models/          # Tipagens TypeScript (WaitlistLead, Product)
│   │   │   ├── services/        # Serviços HttpClient (WaitlistService, ProductService)
│   │   │   ├── pages/
│   │   │   │   ├── rotabus-landing/ # Landing Page oficial estilo Apple
│   │   │   │   ├── product-list/
│   │   │   │   └── product-form/
│   │   │   ├── app.component.*
│   │   │   └── app.routes.ts
│   │   ├── styles.css           # Design tokens e base styles Apple
│   │   └── index.html
│   ├── proxy.conf.js            # Configuração dinâmica de proxy (Docker / Local)
│   ├── Dockerfile
│   └── package.json
│
├── .env.example                 # Modelo de variáveis de ambiente
├── docker-compose.yml
└── README.md
```

---

## 🚀 Como Executar o Projeto

### Opção 1: Com Docker Compose (Recomendado para Avaliação)

Na raiz do repositório:

```bash
docker compose up --build
```

Acesse:
- **Aplicação SPA (Landing Page):** `http://localhost:4200`
- **API Backend:** `http://localhost:3000/api/waitlist`

---

### Opção 2: Execução Direta (Sem Docker)

1. **Backend:**
   ```bash
   cd backend
   npm install
   npm start
   ```
   *(A API roda em `http://localhost:3000`. Possui mecanismo de fallback automático em memória caso o banco Postgres não esteja ativo no momento).*

2. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm start
   ```
   *(O Angular estará acessível em `http://localhost:4200`).*

---

## 🛣️ Rotas da Aplicação (SPA)

| Rota no Navegador | Descrição |
| :--- | :--- |
| `/` | **Showcase Oficial do RotaBus** com estética Apple, mockups 3D, simulador e lista VIP |
| `/produtos` | Listagem de produtos (CRUD didático original) |
| `/produtos/novo` | Cadastro de produto |
| `/produtos/:id/editar` | Edição de produto |

---

## 🔌 Endpoints da API REST

### Waitlist / Leads (RotaBus):
- `GET /api/waitlist` — Lista os inscritos na lista de espera
- `POST /api/waitlist` — Cadastra novo usuário na lista VIP
- `PUT /api/waitlist/:id` — Atualiza status ou dados do inscrito
- `DELETE /api/waitlist/:id` — Remove um inscrito

### Produtos (Legado):
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`

---

## 🧪 Como Demonstrar a Característica SPA para o Professor

1. Abra o **DevTools** do navegador (`F12` ou `Cmd + Option + I`).
2. Vá para a aba **Network (Rede)** e filtre por `Doc` e `Fetch/XHR`.
3. Navegue pela página e clique nas abas do **Showcase Interativo**.
4. Observe que **não ocorre recarregamento de página (full reload)**: nenhum novo documento HTML é solicitado após o carregamento inicial.
5. Ao realizar o cadastro na Lista VIP, apenas uma requisição assíncrona `JSON` via `POST /api/waitlist` trafega pela rede, com feedback imediato ao usuário.
