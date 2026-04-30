const express = require("express");
const fs = require("fs");
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");

const authRoutes = require("./routes/authRoutes");
const portfolioRoutes = require("./routes/portfolioRoutes");
const { errorHandler, notFoundHandler } = require("./middleware/errorMiddleware");

const swaggerPath = path.join(__dirname, "..", "resources", "swagger.yaml");
const swaggerDocument = YAML.load(swaggerPath);

const app = express();

app.use(express.json());

app.get("/health", (request, response) => {
  response.status(200).json({
    success: true,
    message: "API em execucao.",
    data: {
      status: "ok"
    }
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/portfolios", portfolioRoutes);
app.get("/api/docs/swagger.yaml", (request, response) => {
  response.type("application/yaml").send(fs.readFileSync(swaggerPath, "utf8"));
});
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
