import { Link } from "react-router-dom";

export default function NotFound() {
    return (
        <header className="page-header">
            <h1>Page not found</h1>
            <p className="muted">
                That page doesn't exist. <Link to="/" className="link">Go home</Link>
            </p>
        </header>
    );
}
