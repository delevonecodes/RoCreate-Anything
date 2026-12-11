const express = require("express");
const path = require("node:path");

const app = express();
const PORT = 3000;

const CLIENT_DIST = path.join(__dirname, "client", "dist");

// The React app (built with `npm run build`) is served from client/dist.
app.use(express.static(CLIENT_DIST));

// ---------- Roblox helpers ----------

const CACHE_MS = 60 * 1000;
const sortCache = new Map();

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Roblox request failed (${response.status}): ${url}`);
    }
    return response.json();
}

// Adds an `icon` URL to each game, looked up by universe ID
async function attachIcons(games) {
    if (!games.length) return games;

    const ids = games.map((g) => g.universeId).join(",");
    const data = await fetchJson(
        `https://thumbnails.roblox.com/v1/games/icons?universeIds=${ids}&size=150x150&format=Png&isCircular=false`
    ).catch(() => ({ data: [] }));

    const icons = new Map(data.data.map((t) => [t.targetId, t.imageUrl]));
    return games.map((g) => ({ ...g, icon: icons.get(g.universeId) }));
}

function rating(up, down) {
    const total = up + down;
    return total ? Math.round((up / total) * 100) : null;
}

// Gets a sort from Roblox's Explore page, e.g. "top-trending" or "top-playing-now"
/*
async function getExploreSort(sortId, limit = 48) {
    const cached = sortCache.get(sortId);
    if (cached && Date.now() - cached.time < CACHE_MS) return cached.games;

    const data = await fetchJson(
        "https://apis.roblox.com/explore-api/v1/get-sorts?sessionId=rca&device=computer&country=all"
    );

    const sort = data.sorts.find((s) => s.sortId === sortId);
    const raw = (sort?.games ?? []).filter((g) => !g.isSponsored).slice(0, limit);

    const games = await attachIcons(
        raw.map((g) => ({
            universeId: g.universeId,
            rootPlaceId: g.rootPlaceId,
            name: g.name,
            genre: g.genreL1,
            playerCount: g.playerCount,
            rating: rating(g.totalUpVotes, g.totalDownVotes)
        }))
    );

    sortCache.set(sortId, { time: Date.now(), games });
    return games;
}
*/
async function getExploreSort(sortId, limit = 48) {
    const cached = sortCache.get(sortId);
    if (cached && Date.now() - cached.time < CACHE_MS) return cached.games;

    const data = await fetchJson(
        `https://apis.roblox.com/explore-api/v1/get-sort-content?sessionId=rca&sortId=${sortId}`
    );

    const sort = data.games;
    const raw = (sort ?? []).filter((g) => !g.isSponsored).slice(0, limit);

    const games = await attachIcons(
        raw.map((g) => ({
            universeId: g.universeId,
            rootPlaceId: g.rootPlaceId,
            name: g.name,
            genre: g.genreL1,
            playerCount: g.playerCount,
            rating: rating(g.totalUpVotes, g.totalDownVotes)
        }))
    );

    sortCache.set(sortId, { time: Date.now(), games });
    return games;
}

// ---------- API routes for the React app ----------

const exploreSorts = {
    top: "top-playing-now",
    trending: "top-trending",
    earning: "top-earning",
};

app.get("/api/explore/:sort", async (req, res) => {
    const sortId = exploreSorts[req.params.sort];
    if (!sortId) {
        return res.status(404).json({ error: "Unknown category" });
    }

    try {
        res.json({ games: await getExploreSort(sortId) });
    } catch (error) {
        console.error(error);
        res.status(502).json({ error: "Couldn't load games from Roblox. Try again shortly." });
    }
});

app.get("/api/players/:id", async (req, res) => {
    const id = req.params.id;

    if (!/^\d+$/.test(id)) {
        return res.status(400).json({ error: "User IDs are numbers only." });
    }

    try {
        const userResponse = await fetch(`https://users.roblox.com/v1/users/${id}`);
        if (userResponse.status === 404) {
            return res.status(404).json({ error: `No Roblox user with ID ${id}.` });
        }
        if (!userResponse.ok) throw new Error(`User lookup failed (${userResponse.status})`);
        const player = await userResponse.json();

        const gamesData = await fetchJson(
            `https://games.roblox.com/v2/users/${id}/games?accessFilter=Public&limit=50`
        );
        const games = await attachIcons(
            gamesData.data.map((g) => ({
                universeId: g.id,
                rootPlaceId: g.rootPlace.id,
                name: g.name,
                visits: g.placeVisits
            }))
        );

        res.json({ player, games });
    } catch (error) {
        console.error(error);
        res.status(502).json({ error: "Couldn't reach Roblox. Try again shortly." });
    }
});

app.get("/api/groups/:id", async (req, res) => {
    const id = req.params.id;

    if (!/^\d+$/.test(id)) {
        return res.status(400).json({ error: "Group IDs are numbers only." });
    }

    try {
        const userResponse = await fetch(`https://groups.roblox.com/v1/groups/${id}`);
        if (userResponse.status === 404) {
            return res.status(404).json({ error: `No Roblox Group with ID ${id}.` });
        }
        if (!userResponse.ok) throw new Error(`Group lookup failed (${userResponse.status})`);
        const group = await userResponse.json();

        const gamesData = await fetchJson(
            `https://games.roblox.com/v2/groups/${id}/games?accessFilter=Public&limit=50`
        );
        const games = await attachIcons(
            gamesData.data.map((g) => ({
                universeId: g.id,
                rootPlaceId: g.rootPlace.id,
                name: g.name,
                visits: g.placeVisits
            }))
        );

        res.json({ group, games });
    } catch (error) {
        console.error(error);
        res.status(502).json({ error: "Couldn't reach Roblox. Try again shortly." });
    }
});

// Unknown /api routes get a JSON 404 instead of the React page
app.use("/api", (req, res) => {
    res.status(404).json({ error: "Not found" });
});

// Every other GET is a React route (/, /top, /player, ...): send the app and let React Router handle it
app.get("/{*splat}", (req, res, next) => {
    res.sendFile("index.html", { root: CLIENT_DIST }, (error) => {
        if (error) next(new Error("React app not built yet. Run \"npm run build\" or use \"npm run dev\"."));
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});