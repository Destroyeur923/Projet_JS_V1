import {Router} from "express";
import securityRouter from "./security.js";
import userRouter from "./user.js";
import recipeRouter from "./recipe.js";
import ingredientRouter from "./ingredient.js";
import shoppingListRouter from "./shopping-list.js";



const router = new Router();




router.use("/security",securityRouter);
router.use("/users", userRouter);
router.use("/recipes", recipeRouter);
router.use("/ingredients",ingredientRouter);
router.use("/shopping-lists", shoppingListRouter );


export default router;
