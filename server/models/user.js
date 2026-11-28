import { Model, DataTypes } from "sequelize";
import bcrypt from "bcryptjs";
import connection from "./db.js";



class User extends Model { }



User.init({
    id:{
        type: DataTypes.UUID,
        defaultValue:DataTypes.UUIDV4,
        primaryKey: true
    },
    username:{
        type:DataTypes.STRING,
        unique: true,
        allowNull: false},
    password:{
        type: DataTypes.STRING,
        allowNull: false
    },
    role:{
        type: DataTypes.ENUM("USER", "ADMIN"),
        allowNull:false,
        defaultValue:"USER"
    }
}, {
    sequelize: connection
});




async function hashPassword(user){
    user.password=await bcrypt.hash(user.password, await bcrypt.genSalt() );
}




User.addHook("beforeCreate", hashPassword );

User.addHook("beforeUpdate", (user, {fields} ) => {
    if (fields.includes("password")) {
        return hashPassword(user);
    }
});



export default User;
