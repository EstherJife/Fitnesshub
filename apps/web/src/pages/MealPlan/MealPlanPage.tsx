import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./MealPlanPage.css";

export default function MealPlanPage() {
  const meals = [
    {
      id: 1,
      title: "Breakfast: Avocado Toast",
      description:
        "Whole grain toast with avocado, cherry tomatoes, and a poached egg.",
    },
    {
      id: 2,
      title: "Lunch: Grilled Chicken Salad",
      description:
        "Mixed greens, grilled chicken, quinoa, and balsamic vinaigrette.",
    },
    {
      id: 3,
      title: "Snack: Protein Smoothie",
      description: "Banana, spinach, protein powder, and almond milk.",
    },
    {
      id: 4,
      title: "Dinner: Salmon & Veggies",
      description: "Baked salmon with roasted vegetables and brown rice.",
    },
  ];

  const [eatenMeals, setEatenMeals] = useState<number[]>([]);

  // Load saved meals from localStorage
  useEffect(() => {
    const savedMeals = JSON.parse(localStorage.getItem("eatenMeals") || "[]");
    setEatenMeals(savedMeals);
  }, []);

  // Save updates to localStorage
  useEffect(() => {
    localStorage.setItem("eatenMeals", JSON.stringify(eatenMeals));
  }, [eatenMeals]);

  // Toggle meal as eaten or not
  const toggleMealEaten = (mealId: number) => {
    setEatenMeals((prev) =>
      prev.includes(mealId)
        ? prev.filter((id) => id !== mealId)
        : [...prev, mealId]
    );

    // Track timestamp if newly eaten
    if (!eatenMeals.includes(mealId)) {
      const mealLog = JSON.parse(localStorage.getItem("mealLog") || "{}");
      mealLog[mealId] = new Date().toISOString();
      localStorage.setItem("mealLog", JSON.stringify(mealLog));
    }
  };

  return (
    <div className="mealplan-page">
      {/* Navigation Bar */}
      <nav className="navbar">
        <h1 className="logo">FitnessHub</h1>
        <div className="nav-links">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/workouts">Workouts</Link>
          <Link to="/login">Logout</Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="mealplan-main">
        <h2 className="page-title">Meal Plan</h2>

        <div className="meal-grid">
          {meals.map((meal) => (
            <div key={meal.id} className="meal-card">
              <h3>{meal.title}</h3>
              <p>{meal.description}</p>
              <button
                onClick={() => toggleMealEaten(meal.id)}
                className={eatenMeals.includes(meal.id) ? "completed" : ""}
              >
                {eatenMeals.includes(meal.id)
                  ? "✅ Marked as Eaten"
                  : "Mark as Eaten"}
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
