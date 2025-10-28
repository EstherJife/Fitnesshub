import { Link } from "react-router-dom";
import { Heart, Sparkles } from "lucide-react";
import Navigation from "../../components/shared/Navigation";
import Button from "../../components/shared/Button";

export default function LandingPage() {
  return (
    <div className="landing-page">
      {/* Header */}
      <Navigation isLoggedIn={false} />

      {/* Hero Section */}
      <section className="hero">
        <h2>Empower Your Fitness Journey</h2>
        <p>
          Join <span className="highlight">FitnessHub</span> — your ultimate space for personalized workouts,
          healthy meal plans, and stylish motivation to help you feel your best every day.
        </p>
        <div className="hero-buttons">
          <Link to="/signup" style={{ textDecoration: 'none' }}>
            <Button variant="primary" size="large">
              Get Started
            </Button>
          </Link>
          <Link to="/login" style={{ textDecoration: 'none' }}>
            <Button variant="secondary" size="large">
              Explore Workouts
            </Button>
          </Link>
        </div>
      </section>

      {/* Motivation Banner */}
      <div className="motivation-banner">
        <Heart className="icon" />
        <span>Strong. Confident. Beautiful.</span>
        <Sparkles className="icon" />
      </div>

      {/* Workouts Section */}
      <section id="workouts" className="workouts">
        <h3>Our Signature Workouts</h3>
        <div className="workouts-grid">
          <div className="workout-card beginner">
            <h4>Beginner Routine</h4>
            <p>
              Ease into your journey with bodyweight moves and gentle cardio designed to build consistency and strength.
            </p>
          </div>
          <div className="workout-card intermediate">
            <h4>Intermediate Routine</h4>
            <p>
              Step up your workouts with targeted muscle training and fat-burning exercises that keep your energy high.
            </p>
          </div>
          <div className="workout-card advanced">
            <h4>Advanced Routine</h4>
            <p>
              Challenge yourself with HIIT, weights, and endurance workouts built to push your strength and confidence.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        &copy; {new Date().getFullYear()} FitnessHub 💖 | Empowered by Passion & Strength
      </footer>
    </div>
  );
}
