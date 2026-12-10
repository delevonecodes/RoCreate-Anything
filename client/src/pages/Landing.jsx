import { Link } from "react-router-dom";

export default function Landing() {
    return (
        <section className="hero">
            <h1 className="hero-title">RoCreate Anything</h1>
            <p className="hero-sub">
                Track what's rising on Roblox and look up the games any creator has published.
            </p>
            <div className="hero-actions">
                <Link className="btn" to="/trending">See what's trending</Link>
                <Link className="btn btn-ghost" to="/top">Top games</Link>
            </div>
        </section>
    );
}
