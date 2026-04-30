const database = require("./database");

function createPortfolio(portfolio) {
  database.portfolios.push(portfolio);
  return portfolio;
}

function findPortfoliosByUserId(userId) {
  return database.portfolios.filter((portfolio) => portfolio.userId === userId);
}

function findPortfolioById(id) {
  return database.portfolios.find((portfolio) => portfolio.id === id) || null;
}

function updatePortfolio(id, payload) {
  const portfolio = findPortfolioById(id);

  if (!portfolio) {
    return null;
  }

  Object.assign(portfolio, payload);
  return portfolio;
}

function deletePortfolio(id) {
  const portfolioIndex = database.portfolios.findIndex((portfolio) => portfolio.id === id);

  if (portfolioIndex === -1) {
    return false;
  }

  database.portfolios.splice(portfolioIndex, 1);
  return true;
}

function findPortfolioByUrlAndUserId(url, userId) {
  return (
    database.portfolios.find(
      (portfolio) => portfolio.url === url && portfolio.userId === userId
    ) || null
  );
}

module.exports = {
  createPortfolio,
  findPortfoliosByUserId,
  findPortfolioById,
  updatePortfolio,
  deletePortfolio,
  findPortfolioByUrlAndUserId
};
