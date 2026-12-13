require("dotenv").config();

const express = require("express");

require("./database/initDatabase");

const itemRoutes = require("./routes/itemRoutes");

const tagRoutes = require("./routes/tagRoutes");

const folderRoutes = require("./routes/folderRoutes");

const app = express();

app.use(express.json());

app.use("/items", itemRoutes);

app.use("/tags", tagRoutes);

app.use("/folders", folderRoutes);

app.get("/", (req, res) => {
    res.send("Vaultly Backend Running");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});