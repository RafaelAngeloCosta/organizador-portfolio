const database = require("./database");

function createUser(user) {
  database.users.push(user);
  return user;
}

function findUserByEmail(email) {
  return database.users.find((user) => user.email === email) || null;
}

function findUserById(id) {
  return database.users.find((user) => user.id === id) || null;
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById
};
