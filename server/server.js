import express from "express";
import cors from "cors";
import apiRouter from "./routes/api.js";
import connection from "./models/db.js";

const app =express();
const PORT = 3000;


app.use(express.json());
app.use(cors() );





//verif rep api
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});



app.use("/api", apiRouter);


app.listen(PORT, () => {
  console.log(`Serveur demarre sur http://localhost:${PORT}`);
});
