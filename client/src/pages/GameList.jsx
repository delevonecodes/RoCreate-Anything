import { useEffect, useState } from "react";
import { getJson } from "../api.js";
import GameGrid from "../components/GameGrid.jsx";

export default function GameList({ sort, heading, description }) {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        getJson(`/api/explore/${sort}`, { signal: controller.signal })
            .then((data) => setGames(data.games))
            .catch((err) => {
                if (err.name !== "AbortError") setError(err.message);
            })
            .finally(() => setLoading(false));

        return () => controller.abort();
    }, [sort]);

    return (
        <>
            <header className="page-header">
                <h1>{heading}</h1>
                <p className="muted">{description}</p>
            </header>

            {loading ? (
                <div className="notice">Loading games…</div>
            ) : error ? (
                <div className="notice error">{error}</div>
            ) : games.length === 0 ? (
                <div className="notice">No games found right now. Try again in a minute.</div>
            ) : (
                <GameGrid games={games} ranked />
            )}
        </>
    );
}
