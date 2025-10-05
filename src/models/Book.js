module.exports = (sequelize, DataTypes) => {
    const Book = sequelize.define(
        "Book",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            title: { type: DataTypes.STRING, allowNull: false },
            author: { type: DataTypes.STRING, allowNull: false },
            userId: { type: DataTypes.INTEGER, allowNull: false },
        },
        {
            tableName: "books",
            timestamps: true,
        }
    );

    return Book;
};
