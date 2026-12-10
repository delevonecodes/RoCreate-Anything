import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Landing from "./pages/Landing.jsx";
import GameList from "./pages/GameList.jsx";
import Player from "./pages/Player.jsx";
import NotFound from "./pages/NotFound.jsx";
import Group from "./pages/Group.jsx";

export default function App() {
    return (
        <div className="app">
            <Sidebar />
            <main className="content">
                <Routes>
                    <Route path="/" element={<Landing />} />
                    <Route
                        path="/top"
                        element={
                            <GameList
                                key="top"
                                sort="top"
                                heading="Top Games"
                                description="The games with the most players online right now."
                            />
                        }
                    />
                    <Route
                        path="/trending"
                        element={
                            <GameList
                                key="trending"
                                sort="trending"
                                heading="Trending"
                                description="Games gaining momentum on Roblox right now."
                            />
                        }
                    />
                    <Route
                        path="/earning"
                        element={
                            <GameList
                                key="earning"
                                sort="earning"
                                heading="Top Earning"
                                description="The games generating the most revenue on Roblox."
                            />
                        }
                    />
                    <Route path="/groups" element={<Group />} />
                    <Route path="/player" element={<Player />} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </main>
        </div>
    );
}
