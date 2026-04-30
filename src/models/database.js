const database = {
  users: [],
  portfolios: [],
  counters: {
    userId: 0,
    portfolioId: 0
  }
};

function getNextUserId() {
  database.counters.userId += 1;
  return database.counters.userId;
}

function getNextPortfolioId() {
  database.counters.portfolioId += 1;
  return database.counters.portfolioId;
}

function resetDatabase() {
  database.users.length = 0;
  database.portfolios.length = 0;
  database.counters.userId = 0;
  database.counters.portfolioId = 0;
}

database.getNextUserId = getNextUserId;
database.getNextPortfolioId = getNextPortfolioId;
database.reset = resetDatabase;

module.exports = database;
