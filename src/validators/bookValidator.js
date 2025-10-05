const { body } = require("express-validator");

const bookCreateRules = [
    body("title").notEmpty().withMessage("title required"),
    body("author").notEmpty().withMessage("author required"),
];

module.exports = { bookCreateRules };
