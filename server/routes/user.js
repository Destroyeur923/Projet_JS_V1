import{Router }from "express";
import User from "../models/user.js";
import checkAuth from "../middlewares/check-auth.js";
import checkRole from "../middlewares/check-role.js";


const router =new Router();


router.use(checkAuth);

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

router.param("id", (req, res, next, id) => {
    if (!UUID_REGEX.test(id)) return res.sendStatus(422);
    next();
});




// liste des comptes
router.get("", checkRole("ADMIN"), async (req, res) => {
    try{
        //on affiche pas le mdp
        const users = await User.findAll({ attributes:{ exclude: ["password"] } });

        res.json(users);
    }catch (error){
        console.error(error);
        res.sendStatus(500);
    }
});




router.get("/:id", async (req, res) => {
    if(req.params.id !== req.user.id && req.user.role !== "ADMIN") return res.sendStatus(403);

    try{
        const user = await User.findByPk(req.params.id, { attributes:{ exclude: ["password"] } });
        if(!user) return res.sendStatus(404);

        res.json(user);
    }catch (error){
        console.error(error);
        res.sendStatus(500);
    }
});




//chnager le role d'un compte
router.patch("/:id", checkRole("ADMIN"), async (req, res) => {
    const{ role } = req.body;

    if(role !== "USER" && role !== "ADMIN"){
        return res.status(422).json({ erreur: "le role doit etre user ou admin" });
    }

    // changement de son propre role
    if(req.params.id === req.user.id){
        return res.status(403).json({ erreur: "on ne peut pas changer son propre role" });
    }

    try{
        const user= await User.findByPk(req.params.id);
        if(!user) return res.sendStatus(404);

        user.role = role;
        await user.save();

        res.json({ id: user.id, username: user.username, role: user.role });
    }catch (error){
        console.error(error);
        res.sendStatus(500);
    }
});




//delete un compte
router.delete("/:id", checkRole("ADMIN"), async (req, res) => {
    if(req.params.id === req.user.id){
        return res.status(403).json({ erreur: "on ne peut pas supprimer son propre compte" });
    }

    try{
        const user = await User.findByPk(req.params.id);
        if(!user) return res.sendStatus(404);

        await user.destroy();

        res.sendStatus(204);
    }catch (error){
        console.error(error);
        res.sendStatus(500);
    }
});



export default router;
