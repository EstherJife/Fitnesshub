import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css'; // custom styles
import LoginPage from "./pages/Auth/LoginPage";
import SignUpPage from "./pages/Auth/SignUpPage";
import ResetPasswordPage from "./pages/Auth/ResetPasswordPage";
import DashboardPage from "./pages/dashboard/DashboardPage";
import LandingPage from "./pages/Landing/LandingPage";
import MealPlanPage from "./pages/MealPlan/MealPlanPage";
import WorkoutsPage from "./pages/Workout/WorkoutsPage";
//import PrivateRoute from "./components/PrivateRoute"; 


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/mealplan" element={<MealPlanPage />} />
        <Route path="/workouts" element={<WorkoutsPage />} />
        
      </Routes>
    </Router>
  );
}

export default App;

