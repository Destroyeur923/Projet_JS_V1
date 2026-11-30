import{Router }from "express";
import Ingredient from "../models/ingredient.js";
import checkAuth from "../middlewares/check-auth.js";
import checkRole from "../middlewares/check-role.js";


const router =new Router();
router.use(checkAuth);
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
router.param("id", (req, res, next, id) => {
    if (!UUID_REGEX.test(id)) return res.sendStatus(422);
    next();
});

router.get("", async (req, res) => {
    const ingredients = await Ingredient.findAll({
        order: [["name", "ASC"]]
    });

    res.json(ingredients);
});

router.post("", checkRole("ADMIN"), async (req, res) => {
    const { name, unit } = req.body;

    try {
        const ingredient = await Ingredient.create({ name, unit });
        res.status(201).json(ingredient);
    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({ erreur: "cet ingredient existe deja" });
        }
        if (error.name === "SequelizeValidationError") {
            return res.status(422).json({ erreur: "donnees invalides" });
        }
        console.error(error);
        res.sendStatus(500);
    }
});

router.get("/:id", async (req, res) => {
    const ingredient =await Ingredient.findByPk(req.params.id);
    if (!ingredient) return res.sendStatus(404);
    res.json(ingredient);});

router.patch("/:id", checkRole("ADMIN"),async(req,res)=> {
    const ingredient =await Ingredient.findByPk(req.params.id);
    if (!ingredient) return res.sendStatus(404);

    const { name, unit } = req.body;
    try {
        await ingredient.update({ name, unit });
        res.json(ingredient);
    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({ erreur: "cet ingredient existe deja" });
        }
        if (error.name === "SequelizeValidationError") {
            return res.status(422).json({ erreur: "donnees invalides" });
        }
        console.error(error);
        res.sendStatus(500);
    }
});

router.delete("/:id", checkRole("ADMIN"), async (req, res) => {
    const nbDeleted = await Ingredient.destroy({
        where: { id: req.params.id }
    });

    if (!nbDeleted) return res.sendStatus(404);
    res.sendStatus(204);
});









export default router;
