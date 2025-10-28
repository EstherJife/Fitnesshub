import { useState, useEffect } from "react";
import { auth, db } from "../../src/firebaseConfig";
import { doc, updateDoc, getDoc, setDoc } from "firebase/firestore";
import Navigation from "../../components/shared/Navigation";
import Button from "../../components/shared/Button";

interface Meal {
  id: number;
  title: string;
  description: string;
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  prep_time: number;
  ingredients: string[];
  instructions: string[];
  tags: string[];
  image?: string;
}

interface MealLog {
  mealId: number;
  timestamp: string;
  portion: number; // 0.5 = half portion, 1 = full portion, etc.
  date: string; // YYYY-MM-DD
}

interface NutritionGoals {
  dailyCalories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  water: number; // in ml
}

interface DailyProgress {
  date: string;
  mealsEaten: MealLog[];
  waterIntake: number;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalFiber: number;
}

export default function MealPlanPage() {
  const meals: Meal[] = [
    {
      id: 1,
      title: "Protein-Packed Avocado Toast",
      description: "Whole grain toast with avocado, cherry tomatoes, and a poached egg.",
      category: 'breakfast',
      calories: 420,
      protein: 18,
      carbs: 35,
      fat: 24,
      fiber: 12,
      prep_time: 10,
      ingredients: [
        "2 slices whole grain bread",
        "1 ripe avocado",
        "1 poached egg",
        "6 cherry tomatoes",
        "Salt and pepper",
        "Lemon juice"
      ],
      instructions: [
        "Toast the bread slices until golden",
        "Mash avocado with lemon juice, salt, and pepper",
        "Spread avocado on toast",
        "Top with poached egg and halved cherry tomatoes"
      ],
      tags: ["high-protein", "healthy-fats", "vegetarian", "quick"]
    },
    {
      id: 2,
      title: "Mediterranean Grilled Chicken Salad",
      description: "Mixed greens, grilled chicken, quinoa, feta, and balsamic vinaigrette.",
      category: 'lunch',
      calories: 520,
      protein: 35,
      carbs: 28,
      fat: 22,
      fiber: 8,
      prep_time: 15,
      ingredients: [
        "150g grilled chicken breast",
        "2 cups mixed greens",
        "1/2 cup cooked quinoa",
        "50g feta cheese",
        "1/4 cucumber",
        "10 cherry tomatoes",
        "2 tbsp balsamic vinaigrette"
      ],
      instructions: [
        "Grill chicken breast and slice",
        "Cook quinoa according to package instructions",
        "Combine greens, quinoa, cucumber, and tomatoes",
        "Top with chicken and feta",
        "Drizzle with balsamic vinaigrette"
      ],
      tags: ["high-protein", "mediterranean", "gluten-free", "meal-prep"]
    },
    {
      id: 3,
      title: "Green Power Smoothie",
      description: "Banana, spinach, protein powder, and almond milk.",
      category: 'snack',
      calories: 280,
      protein: 25,
      carbs: 32,
      fat: 8,
      fiber: 6,
      prep_time: 5,
      ingredients: [
        "1 banana",
        "2 cups fresh spinach",
        "1 scoop vanilla protein powder",
        "1 cup unsweetened almond milk",
        "1 tbsp almond butter",
        "Ice cubes"
      ],
      instructions: [
        "Add all ingredients to blender",
        "Blend until smooth",
        "Add ice for desired consistency",
        "Serve immediately"
      ],
      tags: ["high-protein", "vegan", "post-workout", "green", "quick"]
    },
    {
      id: 4,
      title: "Herb-Crusted Salmon with Roasted Vegetables",
      description: "Baked salmon with herb crust, roasted vegetables, and brown rice.",
      category: 'dinner',
      calories: 650,
      protein: 42,
      carbs: 45,
      fat: 28,
      fiber: 9,
      prep_time: 30,
      ingredients: [
        "200g salmon fillet",
        "1/2 cup brown rice",
        "2 cups mixed vegetables (broccoli, carrots, bell peppers)",
        "2 tbsp olive oil",
        "Fresh herbs (dill, parsley)",
        "Lemon",
        "Garlic"
      ],
      instructions: [
        "Preheat oven to 400°F (200°C)",
        "Cook brown rice according to package instructions",
        "Season salmon with herbs, garlic, salt, and pepper",
        "Toss vegetables with olive oil and seasoning",
        "Bake salmon and vegetables for 20-25 minutes",
        "Serve with lemon wedges"
      ],
      tags: ["high-protein", "omega-3", "heart-healthy", "gluten-free"]
    }
  ];

  // State management
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [dailyProgress, setDailyProgress] = useState<DailyProgress>({
    date: selectedDate,
    mealsEaten: [],
    waterIntake: 0,
    totalCalories: 0,
    totalProtein: 0,
    totalCarbs: 0,
    totalFat: 0,
    totalFiber: 0
  });
  
  const [nutritionGoals] = useState<NutritionGoals>({
    dailyCalories: 2000,
    protein: 150,
    carbs: 200,
    fat: 65,
    fiber: 25,
    water: 2500
  });

  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Authentication state
  const [isLoggedIn, setIsLoggedIn] = useState(!!auth.currentUser);

  // Load daily progress
  useEffect(() => {
    loadDailyProgress();
  }, [selectedDate]);

  // Authentication state listener
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setIsLoggedIn(!!user);
    });
    return unsubscribe;
  }, []);

  const loadDailyProgress = async () => {
    if (!auth.currentUser) {
      loadFromLocalStorage();
      return;
    }

    try {
      const userId = auth.currentUser.uid;
      const userRef = doc(db, "users", userId);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        const mealProgress = userData.mealProgress || {};
        const dayData = mealProgress[selectedDate];
        
        if (dayData) {
          setDailyProgress(dayData);
        } else {
          resetDailyProgress();
        }
      } else {
        resetDailyProgress();
      }
    } catch (error) {
      console.error("Error loading meal progress:", error);
      loadFromLocalStorage();
    }
  };

  const loadFromLocalStorage = () => {
    const saved = localStorage.getItem(`mealProgress_${selectedDate}`);
    if (saved) {
      setDailyProgress(JSON.parse(saved));
    } else {
      resetDailyProgress();
    }
  };

  const resetDailyProgress = () => {
    setDailyProgress({
      date: selectedDate,
      mealsEaten: [],
      waterIntake: 0,
      totalCalories: 0,
      totalProtein: 0,
      totalCarbs: 0,
      totalFat: 0,
      totalFiber: 0
    });
  };

  // Save progress
  const saveDailyProgress = async (newProgress: DailyProgress) => {
    localStorage.setItem(`mealProgress_${selectedDate}`, JSON.stringify(newProgress));
    
    if (!auth.currentUser) return;

    try {
      const userId = auth.currentUser.uid;
      const userRef = doc(db, "users", userId);
      const userDoc = await getDoc(userRef);
      
      const mealProgress = userDoc.exists() ? userDoc.data().mealProgress || {} : {};
      mealProgress[selectedDate] = newProgress;

      if (userDoc.exists()) {
        await updateDoc(userRef, { mealProgress });
      } else {
        await setDoc(userRef, { mealProgress });
      }
    } catch (error) {
      console.error("Error saving meal progress:", error);
    }
  };

  // Add meal to log
  const logMeal = (meal: Meal, portion: number = 1) => {
    const mealLog: MealLog = {
      mealId: meal.id,
      timestamp: new Date().toISOString(),
      portion,
      date: selectedDate
    };

    const newProgress = {
      ...dailyProgress,
      mealsEaten: [...dailyProgress.mealsEaten, mealLog],
      totalCalories: dailyProgress.totalCalories + (meal.calories * portion),
      totalProtein: dailyProgress.totalProtein + (meal.protein * portion),
      totalCarbs: dailyProgress.totalCarbs + (meal.carbs * portion),
      totalFat: dailyProgress.totalFat + (meal.fat * portion),
      totalFiber: dailyProgress.totalFiber + (meal.fiber * portion)
    };

    setDailyProgress(newProgress);
    saveDailyProgress(newProgress);
    setSelectedMeal(null);
  };

  // Update water intake
  const updateWaterIntake = (amount: number) => {
    const newProgress = {
      ...dailyProgress,
      waterIntake: Math.max(0, dailyProgress.waterIntake + amount)
    };
    setDailyProgress(newProgress);
    saveDailyProgress(newProgress);
  };

  // Remove meal from log
  const removeMealFromLog = (index: number) => {
    const mealToRemove = dailyProgress.mealsEaten[index];
    const meal = meals.find(m => m.id === mealToRemove.mealId);
    
    if (!meal) return;

    const newProgress = {
      ...dailyProgress,
      mealsEaten: dailyProgress.mealsEaten.filter((_, i) => i !== index),
      totalCalories: dailyProgress.totalCalories - (meal.calories * mealToRemove.portion),
      totalProtein: dailyProgress.totalProtein - (meal.protein * mealToRemove.portion),
      totalCarbs: dailyProgress.totalCarbs - (meal.carbs * mealToRemove.portion),
      totalFat: dailyProgress.totalFat - (meal.fat * mealToRemove.portion),
      totalFiber: dailyProgress.totalFiber - (meal.fiber * mealToRemove.portion)
    };

    setDailyProgress(newProgress);
    saveDailyProgress(newProgress);
  };

  // Filter meals
  const filteredMeals = meals.filter(meal => {
    const matchesCategory = filterCategory === 'all' || meal.category === filterCategory;
    const matchesSearch = meal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         meal.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  // Calculate progress percentages
  const getProgressPercentage = (current: number, goal: number) => {
    return Math.min((current / goal) * 100, 100);
  };

  return (
    <div className="mealplan-page">
      {/* Navigation Bar */}
      <Navigation isLoggedIn={isLoggedIn} />

      {/* Main Content */}
      <main className="mealplan-main">
        <h2 className="page-title">Meal Plan & Nutrition Tracker</h2>

        {/* Date Selector */}
        <div className="date-selector">
          <label htmlFor="date">Select Date:</label>
          <input
            type="date"
            id="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
          />
        </div>

        {/* Nutrition Dashboard */}
        <div className="nutrition-dashboard">
          <div className="nutrition-overview">
            <h3>Daily Progress - {new Date(selectedDate).toLocaleDateString()}</h3>
            
            <div className="macro-progress">
              <div className="macro-item">
                <div className="macro-header">
                  <span>Calories</span>
                  <span>{Math.round(dailyProgress.totalCalories)}/{nutritionGoals.dailyCalories}</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill calories" 
                    style={{width: `${getProgressPercentage(dailyProgress.totalCalories, nutritionGoals.dailyCalories)}%`}}
                  ></div>
                </div>
              </div>

              <div className="macro-item">
                <div className="macro-header">
                  <span>Protein</span>
                  <span>{Math.round(dailyProgress.totalProtein)}g/{nutritionGoals.protein}g</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill protein" 
                    style={{width: `${getProgressPercentage(dailyProgress.totalProtein, nutritionGoals.protein)}%`}}
                  ></div>
                </div>
              </div>

              <div className="macro-item">
                <div className="macro-header">
                  <span>Carbs</span>
                  <span>{Math.round(dailyProgress.totalCarbs)}g/{nutritionGoals.carbs}g</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill carbs" 
                    style={{width: `${getProgressPercentage(dailyProgress.totalCarbs, nutritionGoals.carbs)}%`}}
                  ></div>
                </div>
              </div>

              <div className="macro-item">
                <div className="macro-header">
                  <span>Fat</span>
                  <span>{Math.round(dailyProgress.totalFat)}g/{nutritionGoals.fat}g</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill fat" 
                    style={{width: `${getProgressPercentage(dailyProgress.totalFat, nutritionGoals.fat)}%`}}
                  ></div>
                </div>
              </div>

              <div className="macro-item">
                <div className="macro-header">
                  <span>Fiber</span>
                  <span>{Math.round(dailyProgress.totalFiber)}g/{nutritionGoals.fiber}g</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill fiber" 
                    style={{width: `${getProgressPercentage(dailyProgress.totalFiber, nutritionGoals.fiber)}%`}}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Water Intake */}
          <div className="water-tracker">
            <h3>Water Intake</h3>
            <div className="water-display">
              <span className="water-amount">{dailyProgress.waterIntake}ml / {nutritionGoals.water}ml</span>
              <div className="water-progress">
                <div 
                  className="water-fill" 
                  style={{height: `${getProgressPercentage(dailyProgress.waterIntake, nutritionGoals.water)}%`}}
                ></div>
              </div>
            </div>
            <div className="water-controls">
              <button onClick={() => updateWaterIntake(250)}>+250ml</button>
              <button onClick={() => updateWaterIntake(500)}>+500ml</button>
              <button onClick={() => updateWaterIntake(-250)}>-250ml</button>
            </div>
          </div>
        </div>

        {/* Meal Log */}
        {dailyProgress.mealsEaten.length > 0 && (
          <div className="meal-log">
            <h3>Today's Meals</h3>
            <div className="logged-meals">
              {dailyProgress.mealsEaten.map((mealLog, index) => {
                const meal = meals.find(m => m.id === mealLog.mealId);
                if (!meal) return null;
                
                return (
                  <div key={index} className="logged-meal">
                    <div className="meal-info">
                      <span className="meal-title">{meal.title}</span>
                      <span className="meal-details">
                        {mealLog.portion !== 1 ? `${mealLog.portion}x ` : ''}
                        {Math.round(meal.calories * mealLog.portion)} cal
                      </span>
                    </div>
                    <button 
                      className="remove-meal"
                      onClick={() => removeMealFromLog(index)}
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Search and Filter */}
        <div className="meal-controls">
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search meals or tags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="category-filter">
            <button 
              className={filterCategory === 'all' ? 'active' : ''}
              onClick={() => setFilterCategory('all')}
            >
              All
            </button>
            <button 
              className={filterCategory === 'breakfast' ? 'active' : ''}
              onClick={() => setFilterCategory('breakfast')}
            >
              Breakfast
            </button>
            <button 
              className={filterCategory === 'lunch' ? 'active' : ''}
              onClick={() => setFilterCategory('lunch')}
            >
              Lunch
            </button>
            <button 
              className={filterCategory === 'dinner' ? 'active' : ''}
              onClick={() => setFilterCategory('dinner')}
            >
              Dinner
            </button>
            <button 
              className={filterCategory === 'snack' ? 'active' : ''}
              onClick={() => setFilterCategory('snack')}
            >
              Snacks
            </button>
          </div>
        </div>

        {/* Meal Grid */}
        <div className="meal-grid">
          {filteredMeals.map((meal) => (
            <div key={meal.id} className="meal-card">
              <div className="meal-header">
                <h3>{meal.title}</h3>
                <span className={`category-badge ${meal.category}`}>
                  {meal.category}
                </span>
              </div>
              
              <p className="meal-description">{meal.description}</p>
              
              <div className="meal-nutrition">
                <div className="nutrition-item">
                  <span>🔥 {meal.calories} cal</span>
                </div>
                <div className="nutrition-item">
                  <span>💪 {meal.protein}g protein</span>
                </div>
                <div className="nutrition-item">
                  <span>🌾 {meal.carbs}g carbs</span>
                </div>
                <div className="nutrition-item">
                  <span>🥑 {meal.fat}g fat</span>
                </div>
              </div>

              <div className="meal-tags">
                {meal.tags.map((tag, index) => (
                  <span key={index} className="tag">{tag}</span>
                ))}
              </div>

              <div className="meal-actions">
                <Button 
                  variant="secondary"
                  size="default"
                  onClick={() => setSelectedMeal(meal)}
                >
                  View Recipe
                </Button>
                <Button 
                  variant="primary"
                  size="default"
                  onClick={() => logMeal(meal)}
                >
                  Log Meal
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Recipe Modal */}
        {selectedMeal && (
          <div className="recipe-modal">
            <div className="recipe-modal-content">
              <div className="modal-header">
                <h2>{selectedMeal.title}</h2>
                <Button 
                  variant="secondary"
                  size="small"
                  onClick={() => setSelectedMeal(null)}
                >
                  ×
                </Button>
              </div>

              <div className="recipe-details">
                <div className="recipe-nutrition">
                  <div className="nutrition-grid">
                    <div>Calories: {selectedMeal.calories}</div>
                    <div>Protein: {selectedMeal.protein}g</div>
                    <div>Carbs: {selectedMeal.carbs}g</div>
                    <div>Fat: {selectedMeal.fat}g</div>
                    <div>Fiber: {selectedMeal.fiber}g</div>
                    <div>Prep Time: {selectedMeal.prep_time} min</div>
                  </div>
                </div>

                <div className="recipe-section">
                  <h3>Ingredients</h3>
                  <ul>
                    {selectedMeal.ingredients.map((ingredient, index) => (
                      <li key={index}>{ingredient}</li>
                    ))}
                  </ul>
                </div>

                <div className="recipe-section">
                  <h3>Instructions</h3>
                  <ol>
                    {selectedMeal.instructions.map((instruction, index) => (
                      <li key={index}>{instruction}</li>
                    ))}
                  </ol>
                </div>

                <div className="portion-selector">
                  <h3>Log This Meal</h3>
                  <div className="portion-buttons">
                    <Button onClick={() => logMeal(selectedMeal, 0.5)} variant="primary" size="default">Half Portion</Button>
                    <Button onClick={() => logMeal(selectedMeal, 1)} variant="primary" size="default">Full Portion</Button>
                    <Button onClick={() => logMeal(selectedMeal, 1.5)} variant="primary" size="default">1.5 Portions</Button>
                    <Button onClick={() => logMeal(selectedMeal, 2)} variant="primary" size="default">Double Portion</Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}