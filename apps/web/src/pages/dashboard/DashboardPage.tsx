import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { signOut } from "firebase/auth";
import { auth, db } from "../../src/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import Navigation from "../../components/shared/Navigation";
import Button from "../../components/shared/Button";

interface StreakData {
  currentStreak: number;
  longestStreak: number;
  totalWorkouts: number;
  weeklyGoal: number;
  lastWorkoutDate: string | null;
  workoutDates: string[];
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [streakData, setStreakData] = useState<StreakData>({
    currentStreak: 0,
    longestStreak: 0,
    totalWorkouts: 0,
    weeklyGoal: 3,
    lastWorkoutDate: null,
    workoutDates: []
  });

  useEffect(() => {
    loadStreakData();
  }, []);

  const loadStreakData = async () => {
    if (!auth.currentUser) return;

    const userId = auth.currentUser.uid;
    const userRef = doc(db, "users", userId);

    try {
      const userDoc = await getDoc(userRef);
      if (userDoc.exists()) {
        const userData = userDoc.data();
        if (userData.streakData) {
          setStreakData(userData.streakData);
        }
      }
    } catch (error) {
      console.error("Error loading streak data:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const getMotivationalMessage = () => {
    if (streakData.currentStreak === 0) {
      return "Ready to start your fitness journey? 💪";
    } else if (streakData.currentStreak === 1) {
      return "Great start! Keep the momentum going! 🚀";
    } else if (streakData.currentStreak < 7) {
      return `Amazing! ${streakData.currentStreak} days strong! 🔥`;
    } else if (streakData.currentStreak < 30) {
      return `Incredible dedication! ${streakData.currentStreak} day streak! 🏆`;
    } else {
      return `You're a fitness legend! ${streakData.currentStreak} days! 👑`;
    }
  };

  return (
    <div className="dashboard-container">
      {/* Navigation Bar */}
      <Navigation isLoggedIn={true} onLogout={handleLogout} />

      {/* Main Dashboard Content */}
      <main className="dashboard-main">
        <div className="dashboard-card">
          <h2>Welcome to Your Dashboard</h2>
          <p>
            Here you can track your workouts, plan your meals, and monitor your
            fitness progress.
          </p>

          {/* Streak Summary */}
          <div className="streak-summary">
            <div className="streak-highlight">
              <h3>{getMotivationalMessage()}</h3>
            </div>
            
            <div className="streak-stats">
              <div className="stat-item">
                <div className="stat-icon">🔥</div>
                <div className="stat-content">
                  <h4>{streakData.currentStreak}</h4>
                  <p>Day Streak</p>
                </div>
              </div>
              
              <div className="stat-item">
                <div className="stat-icon">🏆</div>
                <div className="stat-content">
                  <h4>{streakData.longestStreak}</h4>
                  <p>Best Streak</p>
                </div>
              </div>
              
              <div className="stat-item">
                <div className="stat-icon">💪</div>
                <div className="stat-content">
                  <h4>{streakData.totalWorkouts}</h4>
                  <p>Total Workouts</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="quick-links">
            <Link to="/mealplan" style={{ textDecoration: 'none' }}>
              <Button variant="primary" size="large">
                Go to Meal Plan
              </Button>
            </Link>
            <Link to="/workouts" style={{ textDecoration: 'none' }}>
              <Button variant="secondary" size="large">
                Go to Workouts
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
