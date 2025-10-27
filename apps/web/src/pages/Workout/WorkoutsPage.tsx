import { useState } from "react";
import { Link } from "react-router-dom";
import "./WorkoutsPage.css";

export default function WorkoutsPage() {
  const workouts = [
    {
      id: 1,
      title: "Full Body Strength",
      description: "A complete strength workout for all major muscle groups.",
      exercises: ["Push-ups 10", "Squats 10", "Lunges 10", "Plank 10"],
    },
    {
      id: 2,
      title: "Cardio Blast",
      description: "High-intensity cardio to boost endurance and burn calories.",
      exercises: ["Jumping Jacks 10", "Burpees 10", "Mountain Climbers 10", "Sprints 10"],
    },
    {
      id: 3,
      title: "Yoga Flow",
      description: "A relaxing yoga session to improve flexibility and reduce stress.",
      exercises: ["Sun Salutation 10", "Downward Dog 10", "Child’s Pose 10", "Cobra Stretch"],
    },
    {
      id: 4,
      title: "Core & Abs",
      description: "Targeted exercises to strengthen your core and abs.",
      exercises: ["Crunches 10", "Leg Raises 10", "Bicycle Kicks 10", "Plank Hold 10"],
    },
  ];

  const [activeWorkout, setActiveWorkout] = useState<any>(null);
  const [currentExercise, setCurrentExercise] = useState(0);
  const [isWorkoutStarted, setIsWorkoutStarted] = useState(false);

  // Handle start workout
  const startWorkout = (workout: any) => {
    setActiveWorkout(workout);
    setCurrentExercise(0);
    setIsWorkoutStarted(true);
  };

  // Handle marking exercise as complete
  const completeExercise = () => {
    if (!activeWorkout) return;

    const nextExercise = currentExercise + 1;
    if (nextExercise < activeWorkout.exercises.length) {
      setCurrentExercise(nextExercise);
    } else {
      finishWorkout();
    }
  };

  // Handle finishing workout
  const finishWorkout = () => {
    alert(`🎉 You completed "${activeWorkout.title}"!`);
    setIsWorkoutStarted(false);

    // Update dashboard stats in localStorage
    const completedWorkouts =
      JSON.parse(localStorage.getItem("completedWorkouts") || "[]");
    if (!completedWorkouts.includes(activeWorkout.id)) {
      completedWorkouts.push(activeWorkout.id);
      localStorage.setItem("completedWorkouts", JSON.stringify(completedWorkouts));
    }

    setActiveWorkout(null);
    setCurrentExercise(0);
  };

  return (
    <div className="workouts-page">
      {/* Navbar */}
      <nav className="navbar">
        <h1 className="logo">FitnessHub</h1>
        <div className="nav-links">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/mealplan">Meal Plan</Link>
          <Link to="/login">Logout</Link>
        </div>
      </nav>

      {/* Main content */}
      <main className="workouts-main">
        <h2 className="page-title">Workouts</h2>

        <div className="workouts-grid">
          {workouts.map((workout) => (
            <div key={workout.id} className="workout-card">
              <h3>{workout.title}</h3>
              <p>{workout.description}</p>
              <button onClick={() => startWorkout(workout)}>Start Workout</button>
            </div>
          ))}
        </div>



        {/* Workout Modal */}
        {isWorkoutStarted && activeWorkout && (
          <div className="workout-modal">
            <div className="workout-modal-content">
              <h3>{activeWorkout.title}</h3>
              <p>
                Exercise {currentExercise + 1} of {activeWorkout.exercises.length}
              </p>
              <h4>{activeWorkout.exercises[currentExercise]}</h4>
              <button onClick={completeExercise}>Mark as Complete</button>
              <button
                className="close-btn"
                onClick={() => setIsWorkoutStarted(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
