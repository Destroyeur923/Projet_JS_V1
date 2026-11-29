import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import Recipe from "./recipe.js";
import Ingredient from "./ingredient.js";

class RecipeIngredient extends Model { }
RecipeIngredient.init({
    quantity: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
            min: 0
        }
    }}, 
{
    sequelize: connection
});

Recipe.belongsToMany(Ingredient, {
    through: RecipeIngredient,
    as: "ingredients",
    foreignKey: "recipeId",
    otherKey: "ingredientId"});

Ingredient.belongsToMany(Recipe, {
    through: RecipeIngredient,
    foreignKey: "ingredientId",
    otherKey: "recipeId"});
export default RecipeIngredient;