const express = require('express');
const app =express();
const PORT = 3000;


app.use(express.json());





//verif rep api
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});



app.listen(PORT, () => {
  console.log(`Serveur demarre sur http://localhost:${PORT}`);
});
