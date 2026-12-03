import { Router } from "express";
import ShoppingList from "../models/shopping_list.js";
import ShoppingListItem from "../models/shopping_list_item.js";
import checkAuth from "../middlewares/check-auth.js";
import User from "../models/user.js";
import Recipe from "../models/recipe.js";
import "../models/recipe_ingredient.js";
const router = new Router();


router.use(checkAuth);
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// verifie le format de :id avant toutes les routes qui l'utilisent
router.param("id", (req, res, next, id) => {
  if (!UUID_REGEX.test(id)) return res.sendStatus(422);
  next();
});

// admin 
function canAccess(list, user) {
  return list.ownerId === user.id || user.role === "ADMIN";
}

router.get("/", async (req, res) => {
  const where = req.user.role === "ADMIN" ? {} : { ownerId: req.user.id };
  const lists = await ShoppingList.findAll({
    where,
    order: [["createdAt", "DESC"]],
    include: { model: User, as: "owner", attributes: ["id", "username"] },

  });
  res.json(lists);
});

router.get("/:id", async (req, res) => {
  const list = await ShoppingList.findByPk(req.params.id, {
    include: { model: ShoppingListItem, as: "items", include: "ingredient" },
  });
  if (!list || !canAccess(list, req.user)) return res.sendStatus(404);
  res.json(list);
});
router.post("/", async (req, res) => {
  try {
    const list = await ShoppingList.create({
      name: req.body.name,
      ownerId: req.user.id,
    });
    res.status(201).json(list);
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      return res.status(422).json(error.errors.map((e) => e.message));
    }
    res.sendStatus(500);
  }
});

router.patch("/:id", async (req, res) => {
  const list = await ShoppingList.findByPk(req.params.id);
  if (!list || !canAccess(list, req.user)) return res.sendStatus(404);
  try {
    await list.update({ name: req.body.name });
    res.json(list);
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      return res.status(422).json(error.errors.map((e) => e.message));
    }
    res.sendStatus(500);
  }
});

router.delete("/:id", async (req, res) => {
  const list = await ShoppingList.findByPk(req.params.id);
  if (!list || !canAccess(list, req.user)) return res.sendStatus(404);
  await list.destroy();
  res.sendStatus(204);
});
// verifie aussi le format de :itemId
router.param("itemId", (req, res, next, itemId) => {
  if (!UUID_REGEX.test(itemId)) return res.sendStatus(422);
  next();
});

router.post("/:id/items", async (req, res) => {
  const list = await ShoppingList.findByPk(req.params.id);
  if (!list || !canAccess(list, req.user)) return res.sendStatus(404);
  if (!UUID_REGEX.test(req.body.ingredientId ?? "")) return res.sendStatus(422);
  try {
    const item = await ShoppingListItem.create({
      shoppingListId: list.id,
      ingredientId: req.body.ingredientId,
      quantity: req.body.quantity,
    });
    res.status(201).json(item);
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      return res.status(422).json(error.errors.map((e) => e.message));
    }
    if (error.name === "SequelizeForeignKeyConstraintError") {
      return res.status(422).json(["Ingredient inconnu"]);
    }
    res.sendStatus(500);
  }
});

router.patch("/:id/items/:itemId", async (req, res) => {
  const list = await ShoppingList.findByPk(req.params.id);
  if (!list || !canAccess(list, req.user)) return res.sendStatus(404);
  const item = await ShoppingListItem.findOne({
    where: { id: req.params.itemId, shoppingListId: list.id },
  });
  if (!item) return res.sendStatus(404);

  const changes = {};
  if (req.body.quantity !== undefined) changes.quantity = req.body.quantity;
  if (req.body.checked !== undefined) changes.checked = req.body.checked;
  try {
    await item.update(changes);
    res.json(item);
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      return res.status(422).json(error.errors.map((e) => e.message));
    }
    res.sendStatus(500);
  }
});

router.delete("/:id/items/:itemId", async (req, res) => {
  const list = await ShoppingList.findByPk(req.params.id);
  if (!list || !canAccess(list, req.user)) return res.sendStatus(404);
  const item = await ShoppingListItem.findOne({
    where: { id: req.params.itemId, shoppingListId: list.id },
  });
  if (!item) return res.sendStatus(404);
  await item.destroy();
  res.sendStatus(204);
});

router.param("recipeId", (req, res, next, recipeId) => {
  if (!UUID_REGEX.test(recipeId)) return res.sendStatus(422);
  next();
});

// ajoute tous les ingredients d'une recette dans la liste
router.post("/:id/from-recipe/:recipeId", async (req, res) => {
  const list = await ShoppingList.findByPk(req.params.id);
  if (!list || !canAccess(list, req.user)) return res.sendStatus(404);

  const recipe = await Recipe.findByPk(req.params.recipeId, { include: "ingredients" });
  const canRead =
    recipe &&
    (recipe.isPublic || recipe.ownerId === req.user.id || req.user.role === "ADMIN");
  if (!canRead) return res.sendStatus(404);

  const items = await ShoppingListItem.bulkCreate(
    recipe.ingredients.map((ingredient) => ({
      shoppingListId: list.id,
      ingredientId: ingredient.id,
      quantity: ingredient.RecipeIngredient.quantity,
    }))
  );
  res.status(201).json(items);
});

export default router;