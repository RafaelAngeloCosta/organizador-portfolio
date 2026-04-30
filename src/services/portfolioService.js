const database = require("../models/database");
const portfolioModel = require("../models/portfolioModel");
const AppError = require("../utils/appError");
const {
  allowedStatuses,
  isNonEmptyString,
  normalizeStatus,
  isValidUrl
} = require("../utils/validators");

function validatePortfolioPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new AppError(
      "Dados invalidos",
      400,
      "BUSINESS_ERROR",
      "O corpo da requisicao deve ser um objeto JSON valido."
    );
  }

  const { name, url, mainTechnology, status } = payload;

  if (
    !isNonEmptyString(name) ||
    !isNonEmptyString(url) ||
    !isNonEmptyString(mainTechnology) ||
    !isNonEmptyString(status)
  ) {
    throw new AppError(
      "Dados invalidos",
      400,
      "BUSINESS_ERROR",
      "Nome do projeto, URL, tecnologia principal e status sao obrigatorios."
    );
  }

  if (!isValidUrl(url)) {
    throw new AppError("Dados invalidos", 400, "BUSINESS_ERROR", "A URL informada e invalida.");
  }

  if (!allowedStatuses.includes(status)) {
    throw new AppError(
      "Dados invalidos",
      400,
      "BUSINESS_ERROR",
      "O status informado e invalido. Use 'Concluido' ou 'Em Desenvolvimento'."
    );
  }
}

function createPortfolio(payload, userId) {
  validatePortfolioPayload(payload);

  const normalizedUrl = payload.url.trim();
  const existingPortfolio = portfolioModel.findPortfolioByUrlAndUserId(normalizedUrl, userId);

  if (existingPortfolio) {
    throw new AppError("URL ja cadastrada para o usuario", 409, "CONFLICT");
  }

  return portfolioModel.createPortfolio({
    id: database.getNextPortfolioId(),
    userId,
    name: payload.name.trim(),
    url: normalizedUrl,
    mainTechnology: payload.mainTechnology.trim(),
    status: normalizeStatus(payload.status),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });
}

function listPortfolios(userId) {
  return portfolioModel
    .findPortfoliosByUserId(userId)
    .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt));
}

function getPortfolioById(id, userId) {
  const portfolioId = Number(id);
  const portfolio = portfolioModel.findPortfolioById(portfolioId);

  if (!portfolio) {
    throw new AppError("Portfolio nao encontrado", 404, "NOT_FOUND");
  }

  if (portfolio.userId !== userId) {
    throw new AppError("Acesso negado", 403, "FORBIDDEN");
  }

  return portfolio;
}

function updatePortfolio(id, payload, userId) {
  validatePortfolioPayload(payload);

  const portfolio = getPortfolioById(id, userId);
  const normalizedUrl = payload.url.trim();
  const existingPortfolio = portfolioModel.findPortfolioByUrlAndUserId(normalizedUrl, userId);

  if (existingPortfolio && existingPortfolio.id !== portfolio.id) {
    throw new AppError("URL ja cadastrada para o usuario", 409, "CONFLICT");
  }

  return portfolioModel.updatePortfolio(portfolio.id, {
    name: payload.name.trim(),
    url: normalizedUrl,
    mainTechnology: payload.mainTechnology.trim(),
    status: normalizeStatus(payload.status),
    updatedAt: new Date().toISOString()
  });
}

function removePortfolio(id, userId) {
  const portfolio = getPortfolioById(id, userId);
  portfolioModel.deletePortfolio(portfolio.id);
}

module.exports = {
  createPortfolio,
  listPortfolios,
  getPortfolioById,
  updatePortfolio,
  removePortfolio
};
