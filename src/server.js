require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { sequelize } = require("./models");
const redisClient = require("./config/redis");

const userRoutes = require("./routes/userRoutes");
const bookRoutes = require("./routes/bookRoutes");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/user", userRoutes);
app.use("/", bookRoutes);

app.get("/", (req, res) => res.send("Bookstore API"));

async function start() {
    try {
        await sequelize.authenticate();
        console.log("✅ DB connected");

        await sequelize.sync({ alter: true });
        console.log("✅ Sequelize sync complete");

        // connect redis
        await redisClient.connect();
        console.log("✅ Redis connected");

        const port = process.env.PORT || 4000;
        app.listen(port, () =>
            console.log(`🚀 Server running on http://localhost:${port}`)
        );
    } catch (err) {
        console.error("Startup error", err);
        process.exit(1);
    }
}

start();
