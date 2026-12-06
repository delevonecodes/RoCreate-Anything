const express = require("express");
const path = require("node:path");

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, "public")));

const games = [];

app.use(express.json());

app.get("/api/games", (req, res) => {
    res.json(games);
});

app.post("/api/games", (req, res) => {
    const game = req.body;

    games.push(game);

    res.status(201).json(game);
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});