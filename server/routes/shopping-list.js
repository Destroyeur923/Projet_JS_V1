import { Router } from "express";
import ShoppingList from "../models/shopping_list.js";
import ShoppingListItem from "../models/shopping_list_item.js";
import checkAuth from "../middlewares/check-auth.js";

const router = new Router();


router.use(checkAuth);

// admin abuse !!! nn je rigole 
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

export default router;