const bcrypt = require("bcrypt");

module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define(
        "User",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            firstName: { type: DataTypes.STRING, allowNull: false },
            lastName: { type: DataTypes.STRING, allowNull: false },
            email: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true,
                validate: { isEmail: true },
            },
            username: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true,
            },
            password: { type: DataTypes.STRING, allowNull: false },
        },
        {
            tableName: "users",
            timestamps: true,
        }
    );

    User.beforeCreate(async (user) => {
        user.password = await bcrypt.hash(user.password, 10);
    });
    User.beforeUpdate(async (user) => {
        if (user.changed("password"))
            user.password = await bcrypt.hash(user.password, 10);
    });

    return User;
};
