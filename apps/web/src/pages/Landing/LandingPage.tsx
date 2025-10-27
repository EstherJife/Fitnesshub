import React from "react";
import { Link } from "react-router-dom";
import { Dumbbell, Heart, Sparkles } from "lucide-react";
import "./LandingPage.css"; // plain CSS file

export default function LandingPage() {
  return (
    <div className="landing-page">
      {/* Header */}
      <header className="header">
        <h1 className="logo">
          <Dumbbell className="logo-icon" />
          <span>FitnessHub</span>
        </h1>

        <nav className="nav">
          <div className="nav-links">
            <Link to="/workouts">Workouts</Link>
            <Link to="/mealplan">MealPlan</Link>
            <Link to="/dashboard">Dashboard</Link>
          </div>

          <div className="nav-buttons">
            <Link to="/signup" className="btn-primary">
              SignUp
            </Link>
            <Link to="/login" className="btn-outline">
              Login
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <h2>Empower Your Fitness Journey</h2>
        <p>
          Join <span className="highlight">FitnessHub</span> — your ultimate space for personalized workouts,
          healthy meal plans, and stylish motivation to help you feel your best every day.
        </p>
        <div className="hero-buttons">
          <Link to="/signup" className="btn-primary">
            Get Started
          </Link>
          <Link to="/workouts" className="btn-outline">
            Explore Workouts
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
