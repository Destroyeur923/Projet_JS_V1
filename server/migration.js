import db from "./models/db.js";
import User from "./models/user.js";
import Ingredient from "./models/ingredient.js";
import Recipe from "./models/recipe.js";
import RecipeIngredient from "./models/recipe_ingredient.js";

db
    .sync({ alter: true})
    .then(()=>console.log("Database synchro "))
    .then(()=> db.close());
