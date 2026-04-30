const portfolioService = require("../services/portfolioService");

function createPortfolio(request, response, next) {
  try {
    const portfolio = portfolioService.createPortfolio(request.body, request.user.id);

    response.status(201).json({
      success: true,
      message: "Portfolio cadastrado com sucesso.",
      data: portfolio
    });
  } catch (error) {
    next(error);
  }
}

function listPortfolios(request, response, next) {
  try {
    const portfolios = portfolioService.listPortfolios(request.user.id);

    response.status(200).json({
      success: true,
      message: "Portfolios listados com sucesso.",
      data: portfolios
    });
  } catch (error) {
    next(error);
  }
}

function getPortfolioById(request, response, next) {
  try {
    const portfolio = portfolioService.getPortfolioById(request.params.id, request.user.id);

    response.status(200).json({
      success: true,
      message: "Portfolio encontrado com sucesso.",
      data: portfolio
    });
  } catch (error) {
    next(error);
  }
}

function updatePortfolio(request, response, next) {
  try {
    const portfolio = portfolioService.updatePortfolio(
      request.params.id,
      request.body,
      request.user.id
    );

    response.status(200).json({
      success: true,
      message: "Portfolio atualizado com sucesso.",
      data: portfolio
    });
  } catch (error) {
    next(error);
  }
}

function deletePortfolio(request, response, next) {
  try {
    portfolioService.removePortfolio(request.params.id, request.user.id);

    response.status(200).json({
      success: true,
      message: "Portfolio removido com sucesso.",
      data: null
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createPortfolio,
  listPortfolios,
  getPortfolioById,
  updatePortfolio,
  deletePortfolio
};
