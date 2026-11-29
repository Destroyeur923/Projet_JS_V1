import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import User from "./user.js";

class Recipe extends Model { }
Recipe.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    description: {
        type: DataTypes.TEXT},
    steps: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            notEmpty: true
        }},
    isPublic: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false}
}, {
    sequelize: connection
});

Recipe.belongsTo(User, {
    as: "owner",
    foreignKey: { name: "ownerId", allowNull: false },
    onDelete: "CASCADE"
});
User.hasMany(Recipe, { foreignKey: "ownerId" });
export default Recipe;