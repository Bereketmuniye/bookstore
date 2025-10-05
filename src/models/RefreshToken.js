module.exports = (sequelize, DataTypes) => {
    const RefreshToken = sequelize.define(
        "RefreshToken",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            token: { type: DataTypes.TEXT, allowNull: false },
            expiresAt: { type: DataTypes.DATE, allowNull: true },
            userId: { type: DataTypes.INTEGER, allowNull: false },
        },
        {
            tableName: "refresh_tokens",
            timestamps: true,
        }
    );

    return RefreshToken;
};
