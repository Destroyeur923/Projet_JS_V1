import{ Sequelize} from "sequelize";


const connection= new Sequelize(process.env.DATABASE_URL);



connection.authenticate()
    .then(()=> console.log("Database conencté") )
    .catch((error) => console.error("Connection database échouée", error.message));




export default connection;

