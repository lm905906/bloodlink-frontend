import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import AlertBanner from "./components/AlertBanner";
import RegisterDonor from "./pages/RegisterDonor";
import RequestBlood from "./pages/RequestBlood";
import DonorDashboard from "./pages/DonorDashboard";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <AlertBanner />
      <Routes>
        <Route path="/" element={<Navigate to="/register" replace />} />
        <Route path="/register" element={<RegisterDonor />} />
        <Route path="/request" element={<RequestBlood />} />
        <Route path="/dashboard" element={<DonorDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
