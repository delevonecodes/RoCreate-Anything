const express = require("express");
const path = require("node:path");

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, "public")));

const games = [{ name: "Sample Game" }, { name: "Another Game" }];

app.use(express.json());

app.get("/api/games", (req, res) => {
    res.json(games);
});

app.post("/api/games", (req, res) => {
    const game = req.body;

    games.push(game);

    res.status(201).json(game);
});

app.get("/api/users/:id/games", async (req, res) => {
    const id = req.params.id;

    if (!/^\d+$/.test(id)) {
        return res.status(400).json({
            error: "Invalid user ID"
        });
    }

    try {
        const response = await fetch(
            `https://games.roblox.com/v2/users/${id}/games?accessFilter=Public&limit=50`
        );

        if (!response.ok) {
            return res.status(response.status).json({
                error: "Roblox API request failed"
            });
        }

        const data = await response.json();

        res.json(data);

    } catch (error) {
        console.error(error);

        res.status(502).json({
            error: "Failed to connect to Roblox"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});