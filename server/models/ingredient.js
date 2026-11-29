import {Model, DataTypes} from "sequelize";
import connection from "./db.js";

class Ingredient extends Model {}
Ingredient.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            notEmpty: true
        }
    },
    unit: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            isIn: [["g", "kg", "ml", "l", "piece"]]}
    }
}, {
    sequelize: connection
});

export default Ingredient;