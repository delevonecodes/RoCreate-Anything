import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getJson } from "../api.js";
import GameGrid from "../components/GameGrid.jsx";

export default function Group() {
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

        getJson(`/api/groups/${encodeURIComponent(id)}`, { signal: controller.signal })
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
            setError("Group IDs are numbers only.");
            return;
        }
        setSearchParams({ id: value });
    }

    const { group, games = [] } = result ?? {};

    return (
        <>
            <header className="page-header">
                <h1>Group Lookup</h1>
                <p className="muted">Paste a Roblox group ID to see the public games they've made.</p>
            </header>

            <form className="search" onSubmit={handleSubmit}>
                <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Group ID, e.g. 1"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                />
                <button className="btn" type="submit">Search</button>
            </form>

            {loading && <div className="notice">Looking up group…</div>}
            {error && <div className="notice error">{error}</div>}

            {group && (
                <>
                    <div className="player-card">
                        <h2>{group.name}</h2>
                        <p className="muted">
                            {group.description || "No description provided."}
                        </p>
                    </div>

                    {games.length === 0 ? (
                        <div className="notice">This group has no public games.</div>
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
