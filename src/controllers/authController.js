const authService = require("../services/authService");

function register(request, response, next) {
  try {
    const authData = authService.register(request.body);

    response.status(201).json({
      success: true,
      message: "Usuario cadastrado com sucesso.",
      data: authData
    });
  } catch (error) {
    next(error);
  }
}

function login(request, response, next) {
  try {
    const authData = authService.login(request.body);

    response.status(200).json({
      success: true,
      message: "Login realizado com sucesso.",
      data: authData
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login
};
