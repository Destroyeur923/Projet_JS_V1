import{Router }from "express";
import{Op} from "sequelize";
import Recipe from "../models/recipe.js";
import checkAuth from "../middlewares/check-auth.js";

const router =new Router();
router.use(checkAuth);
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

router.param("id", (req, res, next, id) => {
    if (!UUID_REGEX.test(id)) return res.sendStatus(422);
    next();
});

function canEdit(recipe, user) {
    return recipe.ownerId === user.id || user.role === "ADMIN";
}
function canRead(recipe, user) {
    return recipe.isPublic || canEdit(recipe, user);
}

router.get("", async (req, res) => {
    let where = {};
    if (req.user.role !== "ADMIN") {
        where = { [Op.or]: [{ ownerId: req.user.id }, { isPublic: true }] };
    }
    const recipes = await Recipe.findAll({ where, order: [["createdAt", "DESC"]] });
    res.json(recipes);
})

router.post("", async (req, res) => {
    const { title, description, steps, isPublic } = req.body;

    try {
        const recipe = await Recipe.create({
            title, description, steps, isPublic,
            ownerId: req.user.id
        });
        res.status(201).json(recipe);
    } catch (error) {
        if (error.name === "SequelizeValidationError") {
            return res.status(422).json({ erreur: "donnees invalides" });
        }
        console.error(error);
        res.sendStatus(500);
    }});
router.get("/:id", async (req, res) => {
    const recipe = await Recipe.findByPk(req.params.id);
    if (!recipe || !canRead(recipe, req.user)) return res.sendStatus(404);
    res.json(recipe);
});

router.patch("/:id", async (req, res) => {
    const recipe = await Recipe.findByPk(req.params.id);
    if (!recipe || !canRead(recipe, req.user)) return res.sendStatus(404);
    if (!canEdit(recipe, req.user)) return res.sendStatus(403);

    const { title, description, steps, isPublic } = req.body;
    try {
        await recipe.update({ title, description, steps, isPublic });
        res.json(recipe);
    } catch (error) {
        if (error.name === "SequelizeValidationError") {
            return res.status(422).json({ erreur: "donnees invalides" });
        }
        console.error(error);
        res.sendStatus(500);
    }
});

router.delete("/:id", async (req, res) => {
    const recipe = await Recipe.findByPk(req.params.id);
    if (!recipe || !canRead(recipe, req.user)) return res.sendStatus(404);
    if (!canEdit(recipe, req.user)) return res.sendStatus(403);

    await recipe.destroy();
    res.sendStatus(204);});


export default router;
