import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getJson } from "../api.js";
import GameGrid from "../components/GameGrid.jsx";

export default function Player() {
    // The ID lives in the URL (?id=123) so lookups can be bookmarked and shared
    const [searchParams, setSearchParams] = useSearchParams();
    const id = searchParams.get("id") ?? "";

    const [input, setInput] = useState(id);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        setInput(id);
        setResult(null);
        setError(null);
        if (!id) return;

        const controller = new AbortController();
        setLoading(true);

        getJson(`/api/players/${encodeURIComponent(id)}`, { signal: controller.signal })
            .then(setResult)
            .catch((err) => {
                if (err.name !== "AbortError") setError(err.message);
            })
            .finally(() => setLoading(false));

        return () => controller.abort();
    }, [id]);

    function handleSubmit(event) {
        event.preventDefault();
        const value = input.trim();

        if (!/^\d+$/.test(value)) {
            setError("User IDs are numbers only.");
            return;
        }
        setSearchParams({ id: value });
    }

    const { player, games = [] } = result ?? {};

    return (
        <>
            <header className="page-header">
                <h1>Player Lookup</h1>
                <p className="muted">Paste a Roblox user ID to see the public games they've made.</p>
            </header>

            <form className="search" onSubmit={handleSubmit}>
                <input
                    type="text"
                    inputMode="numeric"
                    placeholder="User ID, e.g. 1"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                />
                <button className="btn" type="submit">Search</button>
            </form>

            {loading && <div className="notice">Looking up player…</div>}
            {error && <div className="notice error">{error}</div>}

            {player && (
                <>
                    <div className="player-card">
                        <h2>{player.displayName}</h2>
                        <p className="muted">
                            @{player.name} · joined {new Date(player.created).toLocaleDateString()}
                            {player.hasVerifiedBadge && " · verified"}
                        </p>
                    </div>

                    {games.length === 0 ? (
                        <div className="notice">This player has no public games.</div>
                    ) : (
                        <>
                            <h3 className="section-title">
                                {games.length} public game{games.length === 1 ? "" : "s"}
                            </h3>
                            <GameGrid games={games} />
                        </>
                    )}
                </>
            )}
        </>
    );
}
