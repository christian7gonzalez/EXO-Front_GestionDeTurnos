import { BrowserRouter, Routes, Route } from "react-router-dom";
import Registro from "./pages/register";
import Login from "./pages/login";
import Dashboard from "./pages/dashboard";


function App() {
  const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  return (
      <BrowserRouter>
        <Routes>
        {/* Rutas públicas */}
        <Route path="/" element={<Login />} />
        <Route path="/registro" element={<Registro />} />

        {/* Rutas protegidas - Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/dashboard/:menu" element={<Dashboard />} />
      
        </Routes>
      </BrowserRouter>
  );
}

export default App;
