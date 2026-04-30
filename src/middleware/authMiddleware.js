const jwt = require("jsonwebtoken");

const jwtConfig = require("../config/jwt");
const userModel = require("../models/userModel");

function unauthorizedResponse(response) {
  return response.status(401).json({
    success: false,
    message: "Token ausente ou invalido",
    error: {
      code: "UNAUTHORIZED"
    }
  });
}

function authMiddleware(request, response, next) {
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    return unauthorizedResponse(response);
  }

  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return unauthorizedResponse(response);
  }

  try {
    const payload = jwt.verify(token, jwtConfig.secret);
    const user = userModel.findUserById(payload.sub);

    if (!user) {
      return unauthorizedResponse(response);
    }

    request.user = {
      id: user.id,
      name: user.name,
      email: user.email
    };

    return next();
  } catch (error) {
    return unauthorizedResponse(response);
  }
}

module.exports = authMiddleware;
