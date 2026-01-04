const express = require("express");
const cors = require("cors");
require("dotenv").config();
const sequelize = require("./config/db");
const pasteRoutes = require("./routes/pasteroutes");
const healthRoutes = require("./routes/healthroute");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api", healthRoutes);
app.use("/api", pasteRoutes);
app.use("/p", pasteRoutes);

console.log("process.env.DB_USER",process.env.DB_USER)


sequelize.sync()
.then((res)=>{
     var port=3000;
    app.listen(port, () => console.log('Server starts....'))

})
.catch(err=>console.log(err));


module.exports = app;
