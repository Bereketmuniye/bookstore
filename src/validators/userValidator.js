const { body } = require("express-validator");

const registerRules = [
    body("firstName").notEmpty().withMessage("firstName required"),
    body("lastName").notEmpty().withMessage("lastName required"),
    body("email").isEmail().withMessage("valid email required"),
    body("username").notEmpty().withMessage("username required"),
    body("password").isLength({ min: 6 }).withMessage("password min 6 chars"),
];

const loginRules = [
    body("email").isEmail().withMessage("valid email required"),
    body("password").notEmpty().withMessage("password required"),
];

module.exports = { registerRules, loginRules };
