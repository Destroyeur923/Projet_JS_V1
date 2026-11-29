import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import ShoppingList from "./shopping_list.js";
import Ingredient from "./ingredient.js";

class ShoppingListItem extends Model {}

ShoppingListItem.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    quantity: {
      type: DataTypes.FLOAT,
      allowNull: false,
      validate: { min: 0 },
    },
    checked: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  { sequelize: connection }
);

ShoppingListItem.belongsTo(ShoppingList, {
  foreignKey: { name: "shoppingListId", allowNull: false },
  onDelete: "CASCADE",
});
ShoppingList.hasMany(ShoppingListItem, { as: "items", foreignKey: "shoppingListId" });

ShoppingListItem.belongsTo(Ingredient, {
  as: "ingredient",
  foreignKey: { name: "ingredientId", allowNull: false },
  onDelete: "CASCADE",
});

export default ShoppingListItem;