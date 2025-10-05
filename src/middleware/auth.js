const jwt = require("jsonwebtoken");
require("dotenv").config();
const { User } = require("../models");

async function authenticateToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Missing token" });

    jwt.verify(token, process.env.JWT_ACCESS_SECRET, async (err, payload) => {
        if (err)
            return res
                .status(403)
                .json({ message: "Invalid or expired token" });
        req.user = { id: payload.id, email: payload.email };
        next();
    });
}

module.exports = { authenticateToken };
