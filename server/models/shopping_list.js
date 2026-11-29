import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import User from "./user.js";

class ShoppingList extends Model {}

ShoppingList.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: true },
    },
  },
  { sequelize: connection }
);

ShoppingList.belongsTo(User, {
  as: "owner",
  foreignKey: { name: "ownerId", allowNull: false },
  onDelete: "CASCADE",
});
User.hasMany(ShoppingList, { foreignKey: "ownerId" });

export default ShoppingList;