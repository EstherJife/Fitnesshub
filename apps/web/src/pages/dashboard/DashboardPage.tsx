import { Link, useNavigate } from "react-router-dom";
import "./DashboardPage.css";
import { signOut } from "firebase/auth";
import { auth } from "../../src/firebaseConfig"; // adjust path if needed

export default function DashboardPage() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
  
      // Clear any persisted login state if needed
      // (Optional if you store anything in localStorage or context)
  
      navigate("/"); // redirect to landing page
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };
  

  
  return (
    <div className="dashboard-container">
      {/* Navigation Bar */}
      <nav className="dashboard-nav">
        <h1>FitnessHub</h1>
        <div className="nav-links">
          <Link to="/mealplan">Meal Plan</Link>
          <Link to="/workouts">Workouts</Link>
          {/* Logout styled like a link */}
          <span
            onClick={handleLogout}
            style={{
              cursor: "pointer",
              color: "inherit",
              textDecoration: "none",
              marginLeft: "16px", // spacing from other links
            }}
          >
            Logout
          </span>
        </div>
      </nav>

      {/* Main Dashboard Content */}
      <main className="dashboard-main">
        <div className="dashboard-card">
          <h2>Welcome to Your Dashboard</h2>
          <p>
            Here you can track your workouts, plan your meals, and monitor your
            fitness progress.
          </p>

          {/* Quick Links */}
          <div className="quick-links">
            <Link to="/mealplan">Go to Meal Plan</Link>
            <Link to="/workouts">Go to Workouts</Link>
          </div>
        </div>
      </main>
    </div>
  );
}

