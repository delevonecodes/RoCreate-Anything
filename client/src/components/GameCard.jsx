export default function GameCard({ game, rank }) {
    return (
        <a
            className="game-card"
            href={`https://www.roblox.com/games/${game.rootPlaceId}`}
            target="_blank"
            rel="noopener noreferrer"
        >
            {rank && <span className="rank">#{rank}</span>}

            {game.icon ? (
                <img className="game-icon" src={game.icon} alt="" loading="lazy" />
            ) : (
                <div className="game-icon placeholder" />
            )}

            <div className="game-info">
                <h3 className="game-name">{game.name}</h3>
                {game.genre && <span className="genre">{game.genre}</span>}
                <div className="stats">
                    {game.playerCount != null && (
                        <span>{game.playerCount.toLocaleString()} playing</span>
                    )}
                    {game.rating != null && <span>{game.rating}% liked</span>}
                    {game.visits != null && <span>{game.visits.toLocaleString()} visits</span>}
                </div>
            </div>
        </a>
    );
}
