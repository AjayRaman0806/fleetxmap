const express =  require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const linkGenerate  = require("./Router/vehiclemap.js");


require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());
app.use("/",linkGenerate);
// Test route
app.get("/", (req, res) => {
  res.send("API Running...");
});

app.listen(3005,()=>{
    console.log("Ajay to the port number 3005");
})