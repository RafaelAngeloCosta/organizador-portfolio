module.exports = {
  secret: process.env.JWT_SECRET || "organizador-portfolio-secret",
  expiresIn: "1h"
};
