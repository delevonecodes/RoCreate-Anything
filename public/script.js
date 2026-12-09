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

async function searchUserId() {
    const input = document.getElementById("userId");
    const id = input.value.trim();

    if (!/^\d+$/.test(id)) {
        alert("Please enter a valid numeric ID");
        return;
    }

    try {
        const response = await fetch(
            `/api/users/${id}/games`
        );

        if (!response.ok) {
            alert("Failed to fetch games");
            return;
        }

        const data = await response.json();

        for (const game of data.data) {
            const response = await fetch("/api/games", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name: game.name })
            });

            if (!response.ok) {
                alert("Failed to save game");
            }
        }

        input.value = "";
        await loadGames();
        
    } catch (error) {
        console.error(error);
        alert("Failed to connect to the server");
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

document.getElementById("fetchButton")
    .addEventListener("click", searchUserId);

loadGames();