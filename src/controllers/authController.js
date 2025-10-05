const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { User, RefreshToken } = require("../models");
require("dotenv").config();

function generateAccessToken(user) {
    return jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "15m" }
    );
}
function generateRefreshToken(user) {
    return jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET, {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "7d",
    });
}

async function register(req, res) {
    try {
        const { firstName, lastName, email, username, password } = req.body;
        const exists = await User.findOne({ where: { email } });
        if (exists)
            return res.status(409).json({ message: "Email already in use" });

        const user = await User.create({
            firstName,
            lastName,
            email,
            username,
            password,
        });
        return res
            .status(201)
            .json({
                message: "User registered",
                user: {
                    id: user.id,
                    email: user.email,
                    username: user.username,
                },
            });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email } });
        if (!user)
            return res.status(401).json({ message: "Invalid credentials" });

        const ok = await bcrypt.compare(password, user.password);
        if (!ok)
            return res.status(401).json({ message: "Invalid credentials" });

        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        // store refresh token in DB
        await RefreshToken.create({
            token: refreshToken,
            userId: user.id,
            expiresAt: null,
        });

        return res.json({ accessToken, refreshToken });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
}

async function refreshToken(req, res) {
    const { refreshToken } = req.body;
    if (!refreshToken)
        return res.status(400).json({ message: "refreshToken required" });

    try {
        // check existence in DB
        const dbToken = await RefreshToken.findOne({
            where: { token: refreshToken },
        });
        if (!dbToken)
            return res.status(403).json({ message: "Refresh token invalid" });

        jwt.verify(
            refreshToken,
            process.env.JWT_REFRESH_SECRET,
            async (err, payload) => {
                if (err)
                    return res
                        .status(403)
                        .json({ message: "Invalid refresh token" });
                const user = await User.findByPk(payload.id);
                if (!user)
                    return res.status(404).json({ message: "User not found" });

                const newAccessToken = generateAccessToken(user);
                return res.json({ accessToken: newAccessToken });
            }
        );
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
}

module.exports = { register, login, refreshToken };
