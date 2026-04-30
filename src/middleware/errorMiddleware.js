const AppError = require("../utils/appError");

function notFoundHandler(request, response) {
  response.status(404).json({
    success: false,
    message: "Rota nao encontrada",
    error: {
      code: "NOT_FOUND"
    }
  });
}

function errorHandler(error, request, response, next) {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return response.status(400).json({
      success: false,
      message: "Dados invalidos",
      error: {
        code: "INVALID_JSON",
        details: "JSON invalido no corpo da requisicao."
      }
    });
  }

  if (error instanceof AppError) {
    return response.status(error.statusCode).json({
      success: false,
      message: error.message,
      error: {
        code: error.errorCode,
        ...(error.details ? { details: error.details } : {})
      }
    });
  }

  console.error(error);

  return response.status(500).json({
    success: false,
    message: "Erro interno do servidor",
    error: {
      code: "INTERNAL_SERVER_ERROR"
    }
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
