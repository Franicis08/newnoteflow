import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ConfirmProvider } from "./context/ConfirmContext";

createRoot(document.getElementById("root")).render(
  <StrictMode><BrowserRouter><ThemeProvider><AuthProvider><ConfirmProvider><App/></ConfirmProvider></AuthProvider></ThemeProvider></BrowserRouter></StrictMode>
);
