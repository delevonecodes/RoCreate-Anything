import GameCard from "./GameCard.jsx";

export default function GameGrid({ games, ranked = false }) {
    return (
        <div className="game-grid">
            {games.map((game, i) => (
                <GameCard key={game.universeId} game={game} rank={ranked ? i + 1 : undefined} />
            ))}
        </div>
    );
}
