async function loadGames() {
    const response = await fetch("/api/games");
    const games = await response.json();

    const list = document.getElementById("gameList");

    list.innerHTML = "";

    for (const game of games) {
        const item = document.createElement("li");

        item.textContent = game.name;

        list.appendChild(item);
    }
}

async function addGame() {
    const input = document.getElementById("gameName");
    const name = input.value.trim();

    if (!name) return;

    const response = await fetch("/api/games", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ name: name })
    });

    if (!response.ok) {
        alert("Failed to save game");
        return;
    }

    input.value = "";

    await loadGames();
}

document.getElementById("addButton")
    .addEventListener("click", addGame);

loadGames();