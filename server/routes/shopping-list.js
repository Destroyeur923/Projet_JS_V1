import { Router } from "express";
import ShoppingList from "../models/shopping_list.js";
import ShoppingListItem from "../models/shopping_list_item.js";
import checkAuth from "../middlewares/check-auth.js";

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
  const lists = await ShoppingList.findAll({ where, order: [["createdAt", "DESC"]] });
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

export default router;