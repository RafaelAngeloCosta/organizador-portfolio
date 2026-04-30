const express = require("express");

const portfolioController = require("../controllers/portfolioController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.post("/", portfolioController.createPortfolio);
router.get("/", portfolioController.listPortfolios);
router.get("/:id", portfolioController.getPortfolioById);
router.put("/:id", portfolioController.updatePortfolio);
router.delete("/:id", portfolioController.deletePortfolio);

module.exports = router;
