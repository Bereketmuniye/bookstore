const express = require("express");
const router = express.Router();
const {
    register,
    login,
    refreshToken,
} = require("../controllers/authController");
const { registerRules, loginRules } = require("../validators/userValidator");
const { handleValidationErrors } = require("../middleware/validate");

router.post("/register", registerRules, handleValidationErrors, register);
router.post("/login", loginRules, handleValidationErrors, login);
router.post("/refreshToken", express.json(), refreshToken);
module.exports = router;
