import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./components/Home";
import Meeting from "./components/Meeting";

function App() {

    return (

        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/room/:roomId"
                    element={<Meeting />}
                />

            </Routes>

        </BrowserRouter>

    );
}

export default App;