import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { routes } from "./routes";
import AppInitializer from "./components/AppInitializer";

function App() {
  return (
    <AppInitializer>
      <Router>
        <Routes>
          {routes.map((route, index) => (
            <Route key={index} path={route.path} element={route.element} />
          ))}
        </Routes>
      </Router>
    </AppInitializer>
  );
}

export default App;
