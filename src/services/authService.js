const jwt = require("jsonwebtoken");
const { createHash } = require("crypto");

const database = require("../models/database");
const userModel = require("../models/userModel");
const AppError = require("../utils/appError");
const jwtConfig = require("../config/jwt");
const { isNonEmptyString, isValidEmail } = require("../utils/validators");

function hashPassword(password) {
  return createHash("sha256").update(password).digest("hex");
}

function buildAuthResponse(user) {
  const token = jwt.sign({ sub: user.id }, jwtConfig.secret, {
    expiresIn: jwtConfig.expiresIn
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  };
}

function register(payload) {
  const { name, email, password } = payload || {};
  const normalizedEmail = email?.trim().toLowerCase();

  if (!isNonEmptyString(name) || !isNonEmptyString(email) || !isNonEmptyString(password)) {
    throw new AppError("Dados invalidos", 400, "BUSINESS_ERROR", "Nome, email e senha sao obrigatorios.");
  }

  if (!isValidEmail(email)) {
    throw new AppError("Dados invalidos", 400, "BUSINESS_ERROR", "O email informado e invalido.");
  }

  if (password.length < 6) {
    throw new AppError(
      "Dados invalidos",
      400,
      "BUSINESS_ERROR",
      "A senha deve possuir ao menos 6 caracteres."
    );
  }

  const existingUser = userModel.findUserByEmail(normalizedEmail);

  if (existingUser) {
    throw new AppError("Email ja cadastrado", 409, "CONFLICT");
  }

  const user = userModel.createUser({
    id: database.getNextUserId(),
    name: name.trim(),
    email: normalizedEmail,
    password: hashPassword(password),
    createdAt: new Date().toISOString()
  });

  return buildAuthResponse(user);
}

function login(payload) {
  const { email, password } = payload || {};

  if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
    throw new AppError("Dados invalidos", 400, "BUSINESS_ERROR", "Email e senha sao obrigatorios.");
  }

  if (!isValidEmail(email)) {
    throw new AppError("Dados invalidos", 400, "BUSINESS_ERROR", "O email informado e invalido.");
  }

  const user = userModel.findUserByEmail(email.trim().toLowerCase());

  if (!user || user.password !== hashPassword(password)) {
    throw new AppError("Credenciais invalidas", 401, "UNAUTHORIZED");
  }

  return buildAuthResponse(user);
}

module.exports = {
  register,
  login
};
