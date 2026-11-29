import {Router} from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import checkAuth from "../middlewares/check-auth.js";


const router =new Router();




//inscription
router.post("/register", async (req, res)=> {
    const{ username, password} = req.body;

    if(!username || !password){
        return res.status(400).json( { erreur: "il manque le pseudo ou le mot de passe" });
    }

    try{
        const user = await User.create({ username, password });

        res.status(201).json({ id: user.id, username: user.username, role: user.role });
    }catch (error) {
        if (error.name === "SequelizeUniqueConstraintError"){
            return res.status(409).json({ erreur: "ce pseudo est deja pris" });
        }
        if (error.name === "SequelizeValidationError") return res.status(422).json({erreur: "donnees invalides"});

        console.error(error);
        res.sendStatus(500);
    }
});




// connexion et renvoie le token
router.post("/login", async (req, res) => {
    const { username, password }= req.body;

    if(!username || !password){
        return res.status(400).json({ erreur: "il manque le pseudo ou le mot de passe" });
    }

    try{
        const user= await User.findOne({ where: {username} });
        // on repond pareil dans les deux cas pour pas dire si le pseudo existe deja
        if(!user) return res.status(401).json({ erreur: "pseudo ou mot de passe incorrect" });

        const motDePasseOk = await bcrypt.compare(password, user.password);
        if(!motDePasseOk) return res.status(401).json({ erreur: "pseudo ou mot de passe incorrect" });


        const token = jwt.sign({ role: user.role }, process.env.JWT_SECRET, {
            subject: user.id,
            expiresIn: "2h"
        });

        res.json({ token, user:{ id: user.id, username: user.username, role: user.role } });
    }catch (error){
        console.error(error);
        res.sendStatus(500);
    }
});




// utilisateur connecter
router.get("/me", checkAuth, (req, res) => {
    res.json({ id: req.user.id, username: req.user.username, role: req.user.role });
});



export default router;
