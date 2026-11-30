import{Router }from "express";
import Ingredient from "../models/ingredient.js";
import checkAuth from "../middlewares/check-auth.js";
import checkRole from "../middlewares/check-role.js";


const router =new Router();
router.use(checkAuth);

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






export default router;
