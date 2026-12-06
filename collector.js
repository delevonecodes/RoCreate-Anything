async function getGameData(Id) {
    const url = `https://games.roblox.com/v1/games?universeIds=${Id}`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result = await response.json();
    return result.data;
}

async function getUniverseId(placeId) {
    const url = `https://apis.roblox.com/universes/v1/places/${placeId}/universe`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.universeId;
}

async function main() {
    const Id = 2753915549; // Replace with your desired placeId
    const universeId = await getUniverseId(Id);
    const gameData = await getGameData(universeId);
    // const paragraphElement = document.getElementById("data");
    // paragraphElement.textContent = `Name: ${gameData[0].name}`;
    console.log(gameData);
}


// document.querySelector("button").addEventListener("click", main);
main().catch(error => console.error(error));