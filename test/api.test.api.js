const { expect } = require("chai");
const request = require("supertest");

const app = require("../src/app");
const database = require("../src/models/database");

const validUser = {
  name: "Maria Silva",
  email: "maria@email.com",
  password: "123456"
};

const validPortfolio = {
  name: "Meu Portfolio React",
  url: "https://meusite.dev/portfolio",
  mainTechnology: "React",
  status: "Concluido"
};

const updatePortfolioPayload = {
  name: "Meu Portfolio React Atualizado",
  url: "https://meusite.dev/portfolio-atualizado",
  mainTechnology: "React",
  status: "Em Desenvolvimento"
};

let server;
let api;

function expectUnauthorized(response) {
  expect(response.status).to.equal(401);
  expect(response.body).to.deep.equal({
    success: false,
    message: "Token ausente ou invalido",
    error: {
      code: "UNAUTHORIZED"
    }
  });
}

function expectBusinessError(response, details) {
  expect(response.status).to.equal(400);
  expect(response.body).to.deep.equal({
    success: false,
    message: "Dados invalidos",
    error: {
      code: "BUSINESS_ERROR",
      details
    }
  });
}

function expectInvalidJson(response) {
  expect(response.status).to.equal(400);
  expect(response.body).to.deep.equal({
    success: false,
    message: "Dados invalidos",
    error: {
      code: "INVALID_JSON",
      details: "JSON invalido no corpo da requisicao."
    }
  });
}

function expectDateString(value) {
  expect(value).to.be.a("string");
  expect(Number.isNaN(Date.parse(value))).to.equal(false);
}

function expectPortfolioRecord(portfolio, expected) {
  expect(portfolio).to.include(expected);
  expect(portfolio.id).to.be.a("number");
  expect(portfolio.userId).to.be.a("number");
  expectDateString(portfolio.createdAt);
  expectDateString(portfolio.updatedAt);
}

async function registerUser(payload = validUser) {
  return api.post("/api/auth/register").send(payload);
}

async function loginUser(payload) {
  return api.post("/api/auth/login").send(payload);
}

async function createAuthenticatedUser(overrides = {}) {
  const payload = {
    ...validUser,
    ...overrides
  };
  const response = await registerUser(payload);

  return {
    token: response.body.data.token,
    user: response.body.data.user
  };
}

async function createPortfolio(token, payload = validPortfolio) {
  return api
    .post("/api/portfolios")
    .set("Authorization", `Bearer ${token}`)
    .send(payload);
}

describe("Automacao de testes da API REST", function () {
  before(function (done) {
    server = app.listen(0, () => {
      const { port } = server.address();
      api = request(`http://127.0.0.1:${port}`);
      done();
    });
  });

  after(function (done) {
    server.close(done);
  });

  beforeEach(function () {
    database.reset();
  });

  describe("User Story 2.1 - Cadastro de usuario", function () {
    it("2.1.1 deve cadastrar usuario com dados validos", async function () {
      const response = await registerUser();

      expect(response.status).to.equal(201);
      expect(response.body.success).to.equal(true);
      expect(response.body.message).to.equal("Usuario cadastrado com sucesso.");
      expect(response.body.data.token).to.be.a("string").and.not.empty;
      expect(response.body.data.user).to.deep.equal({
        id: 1,
        name: validUser.name,
        email: validUser.email
      });
    });

    [
      {
        title: "2.1.2 deve retornar erro ao cadastrar usuario sem name",
        payload: { email: validUser.email, password: validUser.password }
      },
      {
        title: "2.1.3 deve retornar erro ao cadastrar usuario sem email",
        payload: { name: validUser.name, password: validUser.password }
      },
      {
        title: "2.1.4 deve retornar erro ao cadastrar usuario sem password",
        payload: { name: validUser.name, email: validUser.email }
      }
    ].forEach(({ title, payload }) => {
      it(title, async function () {
        const response = await registerUser(payload);
        expectBusinessError(response, "Nome, email e senha sao obrigatorios.");
      });
    });

    it("2.1.5 deve retornar erro ao cadastrar usuario com email invalido", async function () {
      const response = await registerUser({
        ...validUser,
        email: "maria-email.com"
      });

      expectBusinessError(response, "O email informado e invalido.");
    });

    it("2.1.6 deve retornar erro ao cadastrar usuario com senha curta", async function () {
      const response = await registerUser({
        ...validUser,
        password: "12345"
      });

      expectBusinessError(response, "A senha deve possuir ao menos 6 caracteres.");
    });

    it("2.1.7 deve retornar conflito ao cadastrar usuario com email ja existente", async function () {
      await registerUser();

      const response = await registerUser();

      expect(response.status).to.equal(409);
      expect(response.body).to.deep.equal({
        success: false,
        message: "Email ja cadastrado",
        error: {
          code: "CONFLICT"
        }
      });
    });

    it("2.1.8 deve normalizar email em caixa mista", async function () {
      const response = await registerUser({
        ...validUser,
        email: "Maria@Email.Com"
      });

      expect(response.status).to.equal(201);
      expect(response.body.data.user.email).to.equal("maria@email.com");
    });
  });

  describe("User Story 2.2 - Login de usuario", function () {
    beforeEach(async function () {
      await registerUser();
    });

    it("2.2.1 deve autenticar usuario com credenciais validas", async function () {
      const response = await loginUser({
        email: validUser.email,
        password: validUser.password
      });

      expect(response.status).to.equal(200);
      expect(response.body.success).to.equal(true);
      expect(response.body.message).to.equal("Login realizado com sucesso.");
      expect(response.body.data.token).to.be.a("string").and.not.empty;
      expect(response.body.data.user).to.deep.equal({
        id: 1,
        name: validUser.name,
        email: validUser.email
      });
    });

    [
      {
        title: "2.2.2 deve retornar erro ao realizar login sem email",
        payload: { password: validUser.password }
      },
      {
        title: "2.2.3 deve retornar erro ao realizar login sem password",
        payload: { email: validUser.email }
      }
    ].forEach(({ title, payload }) => {
      it(title, async function () {
        const response = await loginUser(payload);
        expectBusinessError(response, "Email e senha sao obrigatorios.");
      });
    });

    it("2.2.4 deve retornar erro ao realizar login com email invalido", async function () {
      const response = await loginUser({
        email: "maria-email.com",
        password: validUser.password
      });

      expectBusinessError(response, "O email informado e invalido.");
    });

    [
      {
        title: "2.2.5 deve retornar 401 ao realizar login com senha incorreta",
        payload: { email: validUser.email, password: "654321" }
      },
      {
        title: "2.2.6 deve retornar 401 ao realizar login com email nao cadastrado",
        payload: { email: "naoexiste@email.com", password: validUser.password }
      }
    ].forEach(({ title, payload }) => {
      it(title, async function () {
        const response = await loginUser(payload);

        expect(response.status).to.equal(401);
        expect(response.body).to.deep.equal({
          success: false,
          message: "Credenciais invalidas",
          error: {
            code: "UNAUTHORIZED"
          }
        });
      });
    });

    it("2.2.7 deve autenticar usuario com email em caixa diferente", async function () {
      const response = await loginUser({
        email: "Maria@Email.Com",
        password: validUser.password
      });

      expect(response.status).to.equal(200);
      expect(response.body.data.user.email).to.equal("maria@email.com");
    });
  });

  describe("User Story 2.3 - Cadastro de portfolio", function () {
    let token;

    beforeEach(async function () {
      ({ token } = await createAuthenticatedUser());
    });

    it("2.3.1 deve cadastrar portfolio com dados validos", async function () {
      const response = await createPortfolio(token);

      expect(response.status).to.equal(201);
      expect(response.body.success).to.equal(true);
      expect(response.body.message).to.equal("Portfolio cadastrado com sucesso.");
      expectPortfolioRecord(response.body.data, {
        id: 1,
        userId: 1,
        ...validPortfolio
      });
    });

    it("2.3.2 deve retornar 401 ao cadastrar portfolio sem token", async function () {
      const response = await api.post("/api/portfolios").send(validPortfolio);
      expectUnauthorized(response);
    });

    it("2.3.3 deve retornar 401 ao cadastrar portfolio com token invalido", async function () {
      const response = await api
        .post("/api/portfolios")
        .set("Authorization", "Bearer token-invalido")
        .send(validPortfolio);

      expectUnauthorized(response);
    });

    [
      {
        title: "2.3.4 deve retornar erro ao cadastrar portfolio sem name",
        payload: {
          url: validPortfolio.url,
          mainTechnology: validPortfolio.mainTechnology,
          status: validPortfolio.status
        }
      },
      {
        title: "2.3.5 deve retornar erro ao cadastrar portfolio sem url",
        payload: {
          name: validPortfolio.name,
          mainTechnology: validPortfolio.mainTechnology,
          status: validPortfolio.status
        }
      },
      {
        title: "2.3.6 deve retornar erro ao cadastrar portfolio sem mainTechnology",
        payload: {
          name: validPortfolio.name,
          url: validPortfolio.url,
          status: validPortfolio.status
        }
      },
      {
        title: "2.3.7 deve retornar erro ao cadastrar portfolio sem status",
        payload: {
          name: validPortfolio.name,
          url: validPortfolio.url,
          mainTechnology: validPortfolio.mainTechnology
        }
      }
    ].forEach(({ title, payload }) => {
      it(title, async function () {
        const response = await createPortfolio(token, payload);
        expectBusinessError(
          response,
          "Nome do projeto, URL, tecnologia principal e status sao obrigatorios."
        );
      });
    });

    [
      {
        title: "2.3.8 deve retornar erro ao cadastrar portfolio com URL invalida",
        url: "meusite"
      },
      {
        title: "2.3.9 deve retornar erro ao cadastrar portfolio com protocolo de URL invalido",
        url: "ftp://meusite.dev/portfolio"
      }
    ].forEach(({ title, url }) => {
      it(title, async function () {
        const response = await createPortfolio(token, {
          ...validPortfolio,
          url
        });

        expectBusinessError(response, "A URL informada e invalida.");
      });
    });

    it("2.3.10 deve retornar erro ao cadastrar portfolio com status invalido", async function () {
      const response = await createPortfolio(token, {
        ...validPortfolio,
        status: "Pausado"
      });

      expectBusinessError(
        response,
        "O status informado e invalido. Use 'Concluido' ou 'Em Desenvolvimento'."
      );
    });

    it("2.3.11 deve aceitar Concluido acentuado e normalizar resposta", async function () {
      const response = await createPortfolio(token, {
        ...validPortfolio,
        status: "Concluído"
      });

      expect(response.status).to.equal(201);
      expect(response.body.data.status).to.equal("Concluido");
    });

    it("2.3.12 deve retornar conflito ao cadastrar a mesma URL para o mesmo usuario", async function () {
      await createPortfolio(token);

      const response = await createPortfolio(token, {
        ...validPortfolio,
        name: "Outro Portfolio React"
      });

      expect(response.status).to.equal(409);
      expect(response.body).to.deep.equal({
        success: false,
        message: "URL ja cadastrada para o usuario",
        error: {
          code: "CONFLICT"
        }
      });
    });

    it("2.3.13 deve permitir cadastrar a mesma URL para usuarios diferentes", async function () {
      await createPortfolio(token);
      const secondUser = await createAuthenticatedUser({
        name: "Joao Silva",
        email: "joao@email.com"
      });

      const response = await createPortfolio(secondUser.token, {
        ...validPortfolio,
        name: "Portfolio Compartilhado"
      });

      expect(response.status).to.equal(201);
      expectPortfolioRecord(response.body.data, {
        id: 2,
        userId: 2,
        ...validPortfolio,
        name: "Portfolio Compartilhado"
      });
    });

    it("2.3.14 deve retornar erro ao enviar JSON invalido", async function () {
      const response = await api
        .post("/api/portfolios")
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .send(
          '{"name":"Meu Portfolio React","url":"https://meusite.dev/portfolio","mainTechnology":"React","status":"Concluido",}'
        );

      expectInvalidJson(response);
    });
  });

  describe("User Story 2.4 - Listagem de portfolios do usuario", function () {
    it("2.4.1 deve listar portfolios do usuario autenticado", async function () {
      const { token } = await createAuthenticatedUser();
      await createPortfolio(token);

      const response = await api.get("/api/portfolios").set("Authorization", `Bearer ${token}`);

      expect(response.status).to.equal(200);
      expect(response.body.success).to.equal(true);
      expect(response.body.message).to.equal("Portfolios listados com sucesso.");
      expect(response.body.data).to.have.lengthOf(1);
      expectPortfolioRecord(response.body.data[0], {
        id: 1,
        userId: 1,
        ...validPortfolio
      });
    });

    it("2.4.2 deve retornar 401 ao listar portfolios sem token", async function () {
      const response = await api.get("/api/portfolios");
      expectUnauthorized(response);
    });

    it("2.4.3 deve retornar 401 ao listar portfolios com token invalido", async function () {
      const response = await api
        .get("/api/portfolios")
        .set("Authorization", "Bearer token-invalido");

      expectUnauthorized(response);
    });

    it("2.4.4 nao deve retornar portfolios de outro usuario", async function () {
      const firstUser = await createAuthenticatedUser();
      const secondUser = await createAuthenticatedUser({
        name: "Joao Silva",
        email: "joao@email.com"
      });

      await createPortfolio(firstUser.token);
      await createPortfolio(secondUser.token, {
        ...validPortfolio,
        name: "Portfolio do Joao",
        url: "https://meusite.dev/portfolio-joao"
      });

      const response = await api
        .get("/api/portfolios")
        .set("Authorization", `Bearer ${firstUser.token}`);

      expect(response.status).to.equal(200);
      expect(response.body.data).to.have.lengthOf(1);
      expect(response.body.data[0]).to.include({
        id: 1,
        userId: 1,
        name: validPortfolio.name
      });
    });

    it("2.4.5 deve retornar lista vazia quando nao houver registros", async function () {
      const { token } = await createAuthenticatedUser();

      const response = await api.get("/api/portfolios").set("Authorization", `Bearer ${token}`);

      expect(response.status).to.equal(200);
      expect(response.body).to.deep.equal({
        success: true,
        message: "Portfolios listados com sucesso.",
        data: []
      });
    });
  });

  describe("User Story 2.5 - Consulta de portfolio por ID", function () {
    it("2.5.1 deve consultar portfolio proprio por ID", async function () {
      const { token } = await createAuthenticatedUser();
      await createPortfolio(token);

      const response = await api
        .get("/api/portfolios/1")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).to.equal(200);
      expect(response.body.success).to.equal(true);
      expect(response.body.message).to.equal("Portfolio encontrado com sucesso.");
      expectPortfolioRecord(response.body.data, {
        id: 1,
        userId: 1,
        ...validPortfolio
      });
    });

    it("2.5.2 deve retornar 401 ao consultar portfolio sem token", async function () {
      const response = await api.get("/api/portfolios/1");
      expectUnauthorized(response);
    });

    it("2.5.3 deve retornar 401 ao consultar portfolio com token invalido", async function () {
      const response = await api
        .get("/api/portfolios/1")
        .set("Authorization", "Bearer token-invalido");

      expectUnauthorized(response);
    });

    it("2.5.4 deve retornar 404 ao consultar portfolio inexistente", async function () {
      const { token } = await createAuthenticatedUser();

      const response = await api
        .get("/api/portfolios/999")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).to.equal(404);
      expect(response.body).to.deep.equal({
        success: false,
        message: "Portfolio nao encontrado",
        error: {
          code: "NOT_FOUND"
        }
      });
    });

    it("2.5.5 deve retornar 403 ao consultar portfolio de outro usuario", async function () {
      const firstUser = await createAuthenticatedUser();
      const secondUser = await createAuthenticatedUser({
        name: "Joao Silva",
        email: "joao@email.com"
      });
      await createPortfolio(firstUser.token);

      const response = await api
        .get("/api/portfolios/1")
        .set("Authorization", `Bearer ${secondUser.token}`);

      expect(response.status).to.equal(403);
      expect(response.body).to.deep.equal({
        success: false,
        message: "Acesso negado",
        error: {
          code: "FORBIDDEN"
        }
      });
    });
  });

  describe("User Story 2.6 - Atualizacao de portfolio", function () {
    let token;

    beforeEach(async function () {
      ({ token } = await createAuthenticatedUser());
      await createPortfolio(token);
    });

    it("2.6.1 deve atualizar portfolio com dados validos", async function () {
      const response = await api
        .put("/api/portfolios/1")
        .set("Authorization", `Bearer ${token}`)
        .send(updatePortfolioPayload);

      expect(response.status).to.equal(200);
      expect(response.body.success).to.equal(true);
      expect(response.body.message).to.equal("Portfolio atualizado com sucesso.");
      expectPortfolioRecord(response.body.data, {
        id: 1,
        userId: 1,
        ...updatePortfolioPayload
      });
    });

    it("2.6.2 deve retornar 401 ao atualizar portfolio sem token", async function () {
      const response = await api.put("/api/portfolios/1").send(updatePortfolioPayload);
      expectUnauthorized(response);
    });

    it("2.6.3 deve retornar 401 ao atualizar portfolio com token invalido", async function () {
      const response = await api
        .put("/api/portfolios/1")
        .set("Authorization", "Bearer token-invalido")
        .send(updatePortfolioPayload);

      expectUnauthorized(response);
    });

    it("2.6.4 deve retornar 404 ao atualizar portfolio inexistente", async function () {
      const response = await api
        .put("/api/portfolios/999")
        .set("Authorization", `Bearer ${token}`)
        .send(updatePortfolioPayload);

      expect(response.status).to.equal(404);
      expect(response.body).to.deep.equal({
        success: false,
        message: "Portfolio nao encontrado",
        error: {
          code: "NOT_FOUND"
        }
      });
    });

    it("2.6.5 deve retornar 403 ao atualizar portfolio de outro usuario", async function () {
      const secondUser = await createAuthenticatedUser({
        name: "Joao Silva",
        email: "joao@email.com"
      });

      const response = await api
        .put("/api/portfolios/1")
        .set("Authorization", `Bearer ${secondUser.token}`)
        .send(updatePortfolioPayload);

      expect(response.status).to.equal(403);
      expect(response.body).to.deep.equal({
        success: false,
        message: "Acesso negado",
        error: {
          code: "FORBIDDEN"
        }
      });
    });

    [
      {
        title: "2.6.6 deve retornar erro ao atualizar portfolio sem name",
        payload: {
          url: updatePortfolioPayload.url,
          mainTechnology: updatePortfolioPayload.mainTechnology,
          status: updatePortfolioPayload.status
        }
      },
      {
        title: "2.6.7 deve retornar erro ao atualizar portfolio sem url",
        payload: {
          name: updatePortfolioPayload.name,
          mainTechnology: updatePortfolioPayload.mainTechnology,
          status: updatePortfolioPayload.status
        }
      },
      {
        title: "2.6.8 deve retornar erro ao atualizar portfolio sem mainTechnology",
        payload: {
          name: updatePortfolioPayload.name,
          url: updatePortfolioPayload.url,
          status: updatePortfolioPayload.status
        }
      },
      {
        title: "2.6.9 deve retornar erro ao atualizar portfolio sem status",
        payload: {
          name: updatePortfolioPayload.name,
          url: updatePortfolioPayload.url,
          mainTechnology: updatePortfolioPayload.mainTechnology
        }
      }
    ].forEach(({ title, payload }) => {
      it(title, async function () {
        const response = await api
          .put("/api/portfolios/1")
          .set("Authorization", `Bearer ${token}`)
          .send(payload);

        expectBusinessError(
          response,
          "Nome do projeto, URL, tecnologia principal e status sao obrigatorios."
        );
      });
    });

    [
      {
        title: "2.6.10 deve retornar erro ao atualizar portfolio com URL invalida",
        url: "meusite"
      },
      {
        title:
          "2.6.11 deve retornar erro ao atualizar portfolio com protocolo de URL invalido",
        url: "ftp://meusite.dev/portfolio"
      }
    ].forEach(({ title, url }) => {
      it(title, async function () {
        const response = await api
          .put("/api/portfolios/1")
          .set("Authorization", `Bearer ${token}`)
          .send({
            ...updatePortfolioPayload,
            url
          });

        expectBusinessError(response, "A URL informada e invalida.");
      });
    });

    it("2.6.12 deve retornar erro ao atualizar portfolio com status invalido", async function () {
      const response = await api
        .put("/api/portfolios/1")
        .set("Authorization", `Bearer ${token}`)
        .send({
          ...updatePortfolioPayload,
          status: "Pausado"
        });

      expectBusinessError(
        response,
        "O status informado e invalido. Use 'Concluido' ou 'Em Desenvolvimento'."
      );
    });

    it("2.6.13 deve aceitar Concluido acentuado na atualizacao", async function () {
      const response = await api
        .put("/api/portfolios/1")
        .set("Authorization", `Bearer ${token}`)
        .send({
          ...updatePortfolioPayload,
          status: "Concluído"
        });

      expect(response.status).to.equal(200);
      expect(response.body.data.status).to.equal("Concluido");
    });

    it("2.6.14 deve retornar conflito ao atualizar para URL ja usada em outro portfolio", async function () {
      await createPortfolio(token, {
        name: "Portfolio Existente",
        url: "https://meusite.dev/portfolio-existente",
        mainTechnology: "React",
        status: "Concluido"
      });

      const response = await api
        .put("/api/portfolios/1")
        .set("Authorization", `Bearer ${token}`)
        .send({
          ...updatePortfolioPayload,
          url: "https://meusite.dev/portfolio-existente"
        });

      expect(response.status).to.equal(409);
      expect(response.body).to.deep.equal({
        success: false,
        message: "URL ja cadastrada para o usuario",
        error: {
          code: "CONFLICT"
        }
      });
    });

    it("2.6.15 deve permitir atualizar mantendo a mesma URL do registro", async function () {
      const response = await api
        .put("/api/portfolios/1")
        .set("Authorization", `Bearer ${token}`)
        .send({
          ...updatePortfolioPayload,
          url: validPortfolio.url
        });

      expect(response.status).to.equal(200);
      expectPortfolioRecord(response.body.data, {
        id: 1,
        userId: 1,
        ...updatePortfolioPayload,
        url: validPortfolio.url
      });
    });

    it("2.6.16 deve retornar erro ao enviar JSON invalido na atualizacao", async function () {
      const response = await api
        .put("/api/portfolios/1")
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .send(
          '{"name":"Meu Portfolio React Atualizado","url":"https://meusite.dev/portfolio-atualizado","mainTechnology":"React","status":"Em Desenvolvimento",}'
        );

      expectInvalidJson(response);
    });
  });

  describe("User Story 2.7 - Exclusao de portfolio", function () {
    it("2.7.1 deve excluir portfolio proprio com sucesso", async function () {
      const { token } = await createAuthenticatedUser();
      await createPortfolio(token);

      const response = await api
        .delete("/api/portfolios/1")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).to.equal(200);
      expect(response.body).to.deep.equal({
        success: true,
        message: "Portfolio removido com sucesso.",
        data: null
      });
      expect(database.portfolios).to.have.lengthOf(0);
    });

    it("2.7.2 deve retornar 401 ao excluir portfolio sem token", async function () {
      const response = await api.delete("/api/portfolios/1");
      expectUnauthorized(response);
    });

    it("2.7.3 deve retornar 401 ao excluir portfolio com token invalido", async function () {
      const response = await api
        .delete("/api/portfolios/1")
        .set("Authorization", "Bearer token-invalido");

      expectUnauthorized(response);
    });

    it("2.7.4 deve retornar 404 ao excluir portfolio inexistente", async function () {
      const { token } = await createAuthenticatedUser();

      const response = await api
        .delete("/api/portfolios/999")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).to.equal(404);
      expect(response.body).to.deep.equal({
        success: false,
        message: "Portfolio nao encontrado",
        error: {
          code: "NOT_FOUND"
        }
      });
    });

    it("2.7.5 deve retornar 403 ao excluir portfolio de outro usuario", async function () {
      const firstUser = await createAuthenticatedUser();
      const secondUser = await createAuthenticatedUser({
        name: "Joao Silva",
        email: "joao@email.com"
      });
      await createPortfolio(firstUser.token);

      const response = await api
        .delete("/api/portfolios/1")
        .set("Authorization", `Bearer ${secondUser.token}`);

      expect(response.status).to.equal(403);
      expect(response.body).to.deep.equal({
        success: false,
        message: "Acesso negado",
        error: {
          code: "FORBIDDEN"
        }
      });
    });
  });
});
