# Organizador de Portfólios API

API REST para autenticação de usuários e organização de links de portfólios pessoais, desenvolvida com Express, JWT e armazenamento em memória.

## Objetivo

Permitir que cada usuário:

- crie uma conta e faça login;
- cadastre links de projetos do seu portfólio;
- liste, consulte, atualize e remova apenas os seus próprios registros;
- acesse a documentação Swagger pela própria API.

## Tecnologias

- Node.js
- Express
- JSON Web Token (JWT)
- Swagger UI Express
- YAMLJS
- Mocha
- Chai
- Supertest
- Mochawesome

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

## Regras de Negócio

- O usuário precisa estar autenticado para acessar os endpoints de portfólios.
- Cada portfólio pertence a um único usuário.
- Um usuário não pode visualizar, editar ou excluir portfólios de outro usuário.
- Os campos `name`, `url`, `mainTechnology` e `status` são obrigatórios no cadastro e na atualização de portfólios.
- O campo `status` aceita apenas `Concluido` ou `Em Desenvolvimento`.
- A API também aceita `Concluído` como entrada e normaliza a resposta para `Concluido`.
- A URL deve ser válida e utilizar `http` ou `https`.
- Um mesmo usuário não pode cadastrar a mesma URL duas vezes.
- Nome, e-mail e senha são obrigatórios no cadastro de usuário.
- A senha deve possuir no mínimo 6 caracteres.
- O e-mail do usuário deve ser único.
- O e-mail deve possuir formato válido.
- O corpo das requisições deve ser um JSON válido.
- Os campos `id` e `userId` são numéricos e seguem sequência incremental iniciando em `1`.

## Padrão de Mensagens

- `400`: `Dados invalidos`
- `401`: `Credenciais invalidas` no login e `Token ausente ou invalido` nas rotas protegidas
- `403`: `Acesso negado`
- `404`: `Portfolio nao encontrado`
- `409`: `Email ja cadastrado` no cadastro de usuário e `URL ja cadastrada para o usuario` no portfólio

Quando necessário, a API retorna o detalhe da validação em `error.details`.

## Armazenamento

Os dados são armazenados em memória no arquivo [src/models/database.js](/C:/ProjetosM20#3/organizador-portfolio/src/models/database.js). Isso significa que, ao reiniciar a aplicação, todos os dados cadastrados são perdidos.

## Como Executar

### 1. Instalar dependências

```bash
npm install
```

### 2. Iniciar a API

```bash
npm start
```

Para executar em modo de desenvolvimento:

```bash
npm run dev
```

## Endpoints

### Health Check

- `GET /health`

### Autenticação

- `POST /api/auth/register`
- `POST /api/auth/login`

### Portfólios

- `POST /api/portfolios`
- `GET /api/portfolios`
- `GET /api/portfolios/:id`
- `PUT /api/portfolios/:id`
- `DELETE /api/portfolios/:id`

## Autenticação

Os endpoints de portfólio exigem um token JWT no cabeçalho da requisição:

```text
Authorization: Bearer <token>
```

O token é retornado nos endpoints de cadastro e login.

## Swagger

A documentação OpenAPI está disponível no arquivo [resources/swagger.yaml](/C:/ProjetosM20#3/organizador-portfolio/resources/swagger.yaml).

Endpoints da documentação:

- UI Swagger: [http://localhost:3000/api/docs](http://localhost:3000/api/docs)
- Arquivo YAML: [http://localhost:3000/api/docs/swagger.yaml](http://localhost:3000/api/docs/swagger.yaml)

Com a API em execução, abra a interface do Swagger no navegador para visualizar e testar os endpoints.

## Exemplos de Uso

### Cadastro de usuário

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

### Cadastro de portfólio

```json
{
  "name": "Meu Portfólio React",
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
    "name": "Meu Portfólio React",
    "url": "https://meusite.dev/portfolio",
    "mainTechnology": "React",
    "status": "Concluido",
    "createdAt": "2026-04-27T17:00:00.000Z",
    "updatedAt": "2026-04-27T17:00:00.000Z"
  }
}
```

## Resposta Padrão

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

Para executar os testes automatizados manualmente no terminal, primeiro garanta que as dependências foram instaladas com `npm install`.

Comando principal para executar a suíte de testes da API:

```bash
npm test
```

Esse comando executa os testes da pasta `test` com `Mocha`, realiza chamadas HTTP na aplicação com `Supertest` e valida os resultados com `Chai`.

Você também pode utilizar o comando equivalente abaixo:

```bash
npm run test:api
```

Para gerar o relatório HTML com `Mochawesome`, execute:

```bash
npm run test:api:report
```

Após a execução, abra o arquivo [mochawesome-report/index.html](/C:/ProjetosM20#3/organizador-portfolio/mochawesome-report/index.html) para visualizar o relatório dos testes.

## Melhorias Futuras

- persistência em banco de dados real;
- hash de senha com `bcrypt`;
- refresh token;
- filtros por status e tecnologia;
- paginação e busca.
