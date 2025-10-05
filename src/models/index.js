const Sequelize = require("sequelize");
const sequelize = require("../config/db");
const DataTypes = require("sequelize").DataTypes;

const User = require("./User")(sequelize, DataTypes);
const Book = require("./Book")(sequelize, DataTypes);
const RefreshToken = require("./RefreshToken")(sequelize, DataTypes);

User.hasMany(Book, { foreignKey: "userId", onDelete: "CASCADE" });
Book.belongsTo(User, { foreignKey: "userId" });

User.hasMany(RefreshToken, { foreignKey: "userId", onDelete: "CASCADE" });
RefreshToken.belongsTo(User, { foreignKey: "userId" });

module.exports = { sequelize, User, Book, RefreshToken };
