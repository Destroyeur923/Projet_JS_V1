import db from "./models/db.js";
import User from "./models/user.js";
import Ingredient from "./models/ingredient.js";
import Recipe from "./models/recipe.js";
import ShoppingList from "./models/shopping_list.js";
import ShoppingListItem from "./models/shopping_list_item.js";
import "./models/recipe_ingredient.js";


//jeu de donnees
//npm run seed

const INGREDIENTS = [
    { name: "Farine", unit: "g" },
    { name: "Lait", unit: "ml"},
    { name: "Oeuf", unit: "piece"},
    { name:"Sucre", unit: "g" },
    { name: "Beurre", unit: "g" },
    { name: "Tomate", unit:"piece" },
    { name: "Mozzarella", unit: "g" },
    { name: "Basilic", unit:"g"},
    { name: "Pomme de terre", unit: "kg" } ,
    { name:"Creme fraiche", unit: "ml" }
];



async function seed() {
    const deja = await User.findOne({ where: { username:"alice" } });
    if(deja){
        console.log("Le jeu de donnees ok");
        return;
    }




    //les comptes
    const admin = await User.create({ username:"admin", password: "admin1234", role:"ADMIN" });
    const alice = await User.create({ username:"alice", password:"alice1234"});
    const bob = await User.create({ username: "bob", password:"bob1234" });

    console.log("comptes crees ok");





    //les ingredients
    const ing = {};
    for(const definition of INGREDIENTS){
        const [ligne] = await Ingredient.findOrCreate({
            where: { name: definition.name },
            defaults: definition
        });
        ing[definition.name] = ligne;
    }

    console.log(INGREDIENTS.length +" ingredients disponibles ");






    // 3. les recettes
    const crepes = await Recipe.create({
        title: "Crepes ",
        description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
        steps: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",
        isPublic: true,
        ownerId: alice.id
    });
    await crepes.addIngredient(ing["Farine"], { through: { quantity: 250  } });
    await crepes.addIngredient(ing["Lait"], { through: { quantity: 500 } });
    await crepes.addIngredient(ing["Oeuf"], { through: { quantity: 3 } });
    await crepes.addIngredient(ing["Sucre"], { through: { quantity: 50 } });

    const gratin = await Recipe.create({
        title: "Gratin de pommes de terre",
        description: "Duis aute irure dolor in reprehenderit in voluptate velit esse.",
        steps: "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde omnis iste natus error sit voluptatem.",
        isPublic: false,
        ownerId: alice.id
    });
    await gratin.addIngredient(ing["Pomme de terre"], { through: { quantity: 1 } });
    await gratin.addIngredient(ing["Creme fraiche"], { through: { quantity: 200 }  });
    await gratin.addIngredient(ing["Beurre"], { through: { quantity: 30 }  });

    const salade = await Recipe.create({
        title: "Salade ",
        description: "Nemo enim ipsam voluptatem quia voluptas sit aspernatur.",
        steps: "At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias.",
        isPublic: true,
        ownerId: bob.id
    });
    await salade.addIngredient(ing["Tomate"], { through: { quantity: 4 }  });
    await salade.addIngredient(ing["Mozzarella"], { through: { quantity: 200 }  });
    await salade.addIngredient(ing["Basilic"], { through: { quantity: 10 } } );

    console.log("recettes creees ok");





    //les listes de courses
    const listeAlice = await ShoppingList.create({ name: "Courses pour ce week-end", ownerId: alice.id });
    await ShoppingListItem.create({ shoppingListId: listeAlice.id, ingredientId: ing["Farine"].id, quantity: 250 } );
    await ShoppingListItem.create({ shoppingListId: listeAlice.id, ingredientId: ing["Lait"].id, quantity: 500 });
    await ShoppingListItem.create({ shoppingListId: listeAlice.id, ingredientId: ing["Oeuf"].id, quantity: 6, checked: true } );

    const listeBob = await ShoppingList.create({ name: "Diner de  vendredi", ownerId: bob.id });
    await ShoppingListItem.create({ shoppingListId: listeBob.id, ingredientId: ing["Tomate"].id, quantity: 4 } );
    await ShoppingListItem.create({ shoppingListId: listeBob.id, ingredientId: ing["Mozzarella"].id, quantity: 200 } );

    console.log("listes de courses creees ok");
}







seed()
    .then(() => console.log("Jeu de donnees termine"))
    .catch((error) => console.error("Le seed a echoue :", error.message))
    .finally(() => db.close());
