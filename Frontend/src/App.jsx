import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import Chat from "./pages/Chat.jsx";
import About from "./pages/About.jsx";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <nav className="menu">
        <NavLink to="/">Chat</NavLink>
        <NavLink to="/about">About</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<Chat />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </BrowserRouter>
  );
}