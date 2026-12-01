import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Home from "./pages/Home.jsx";
import Destination from "./pages/Destination.jsx";
import AdminHealth from "./pages/AdminHealth.jsx";
import AdminAdvisory from "./pages/AdminAdvisory.jsx";
import AdminPoliticalRisk from "./pages/AdminPoliticalRisk.jsx";
import AdminDisasterRisk from "./pages/AdminDisasterRisk.jsx";
import MyTravelPlans from "./pages/MyTravelPlans.jsx";
import MyNotifications from "./pages/MyNotifications.jsx";
import RiskHistory from "./pages/RiskHistory.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import UserManagement from "./pages/UserManagement.jsx";
import AlertSettings from "./pages/AlertSettings.jsx";
import TravelChecklist from "./pages/TravelChecklist.jsx";
import EmergencyContacts from "./pages/EmergencyContacts.jsx";
import SafetyReports from "./pages/SafetyReports.jsx";
import AdminSafetyReports from "./pages/AdminSafetyReports.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/destination" element={<Destination />} />

        <Route path="/admin/health" element={<AdminHealth />} />
        <Route path="/admin/advisories" element={<AdminAdvisory />} />
        <Route path="/admin/political-risk" element={<AdminPoliticalRisk />} />
        <Route path="/admin/disaster-risks" element={<AdminDisasterRisk />} />
        <Route path="/admin/safety-reports" element={<AdminSafetyReports />} />

        <Route path="/my-travel-plans" element={<MyTravelPlans />} />
        <Route path="/my-notifications" element={<MyNotifications />} />
        <Route path="/alert-settings" element={<AlertSettings />} />
        <Route path="/travel-checklist" element={<TravelChecklist />} />

        <Route path="/risk-history" element={<RiskHistory />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<UserManagement />} />
        <Route path="/emergency-contacts" element={<EmergencyContacts />}/>
        <Route path="/safety-reports" element={<SafetyReports />} />
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;