# Organizador de Portfolios API

API REST para autenticacao de usuarios e organizacao de links de portfolios pessoais, utilizando Express, JWT e banco de dados em memoria.

## Objetivo

Permitir que cada usuario:

- crie uma conta e faca login;
- cadastre links de projetos do seu portfolio;
- liste, consulte, atualize e remova seus proprios registros;
- acesse a documentacao Swagger pela propria API.

## Tecnologias

- Node.js
- Express
- JSON Web Token (JWT)
- Swagger UI Express
- YAMLJS

## Estrutura do Projeto

```text
src/
  app.js
  server.js
  config/
    jwt.js
  controllers/
    authController.js
    portfolioController.js
  middleware/
    authMiddleware.js
    errorMiddleware.js
  models/
    database.js
    portfolioModel.js
    userModel.js
  routes/
    authRoutes.js
    portfolioRoutes.js
  services/
    authService.js
    portfolioService.js
  utils/
    appError.js
    validators.js
resources/
  swagger.yaml
test/
  api.test.api.js
```

## Regras de Negocio

- O usuario precisa estar autenticado para acessar os endpoints de portfolios.
- Cada portfolio pertence a um unico usuario.
- Um usuario nao pode visualizar, editar ou excluir portfolios de outro usuario.
- Os campos `name`, `url`, `mainTechnology` e `status` sao obrigatorios no cadastro e atualizacao do portfolio.
- O campo `status` aceita apenas `Concluido` ou `Em Desenvolvimento`.
- A API tambem aceita `Concluído` como entrada e normaliza a resposta para `Concluido`.
- A URL deve ser valida e usar `http` ou `https`.
- Um mesmo usuario nao pode cadastrar a mesma URL duas vezes.
- Nome, email e senha sao obrigatorios no cadastro de usuario.
- A senha deve possuir no minimo 6 caracteres.
- O email do usuario deve ser unico.
- O email deve possuir formato valido.
- O corpo das requisicoes deve ser um JSON valido.
- Os campos `id` e `userId` sao numericos e seguem sequencia incremental iniciando em `1`.

## Padrao de Mensagens

- `400`: `Dados invalidos`
- `401`: `Credenciais invalidas` no login e `Token ausente ou invalido` nas rotas protegidas
- `403`: `Acesso negado`
- `404`: `Portfolio nao encontrado`
- `409`: `Email ja cadastrado` no cadastro de usuario e `URL ja cadastrada para o usuario` no portfolio

Quando necessario, a API retorna o detalhe da validacao em `error.details`.

## Armazenamento

Os dados sao armazenados em memoria no arquivo [`src/models/database.js`](/C:/ProjetosM20#3/organizador-portfolio/src/models/database.js). Isso significa que, ao reiniciar a aplicacao, os dados sao perdidos.

## Como Executar

### 1. Instalar dependencias

```bash
npm install
```

### 2. Iniciar a API

```bash
npm start
```

Para modo desenvolvimento:

```bash
npm run dev
```

## Endpoints

### Health

- `GET /health`

### Autenticacao

- `POST /api/auth/register`
- `POST /api/auth/login`

### Portfolios

- `POST /api/portfolios`
- `GET /api/portfolios`
- `GET /api/portfolios/:id`
- `PUT /api/portfolios/:id`
- `DELETE /api/portfolios/:id`

## Autenticacao

Os endpoints de portfolio exigem token JWT no header:

```text
Authorization: Bearer <token>
```

O token e retornado nos endpoints de cadastro e login.

## Swagger

A documentacao OpenAPI foi criada em arquivo na pasta [`resources/swagger.yaml`](/C:/ProjetosM20#3/organizador-portfolio/resources/swagger.yaml).

Endpoints da documentacao:

- UI Swagger: [http://localhost:3000/api/docs](http://localhost:3000/api/docs)
- Arquivo YAML: [http://localhost:3000/api/docs/swagger.yaml](http://localhost:3000/api/docs/swagger.yaml)

Com a API em execucao, abra a UI Swagger no navegador para visualizar e testar os endpoints.

## Exemplos de Uso

### Cadastro de usuario

```json
{
  "name": "Maria Silva",
  "email": "maria@email.com",
  "password": "123456"
}
```

### Login

```json
{
  "email": "maria@email.com",
  "password": "123456"
}
```

### Cadastro de portfolio

```json
{
  "name": "Meu Portfolio React",
  "url": "https://meusite.dev/portfolio",
  "mainTechnology": "React",
  "status": "Concluido"
}
```

### Exemplo de resposta com IDs sequenciais

```json
{
  "success": true,
  "message": "Portfolio cadastrado com sucesso.",
  "data": {
    "id": 1,
    "userId": 1,
    "name": "Meu Portfolio React",
    "url": "https://meusite.dev/portfolio",
    "mainTechnology": "React",
    "status": "Concluido",
    "createdAt": "2026-04-27T17:00:00.000Z",
    "updatedAt": "2026-04-27T17:00:00.000Z"
  }
}
```

## Resposta Padrao

### Sucesso

```json
{
  "success": true,
  "message": "Mensagem de sucesso",
  "data": {}
}
```

### Erro

```json
{
  "success": false,
  "message": "Dados invalidos",
  "error": {
    "code": "BUSINESS_ERROR",
    "details": "O email informado e invalido."
  }
}
```

## Testes

Para executar os testes automatizados manualmente no terminal, primeiro garanta que as dependencias foram instaladas com `npm install`.

Comando principal para rodar a suite de testes de API:

```bash
npm test
```

Esse comando executa os testes da pasta `test` com `Mocha`, fazendo chamadas HTTP na aplicacao com `Supertest` e validando os resultados com `Chai`.

Voce tambem pode usar o comando equivalente abaixo:

```bash
npm run test:api
```

Para gerar o relatorio HTML com `Mochawesome`, execute:

```bash
npm run test:api:report
```

Depois da execucao, abra o arquivo [`mochawesome-report/index.html`](/C:/ProjetosM20#3/organizador-portfolio/mochawesome-report/index.html) para visualizar o relatorio dos testes.

## Melhorias Futuras

- persistencia em banco real;
- hash de senha com `bcrypt`;
- refresh token;
- filtros por status e tecnologia;
- paginacao e busca.
