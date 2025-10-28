import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./WorkoutsPage.css";
import { auth, db } from "../../src/firebaseConfig";
import { doc, updateDoc, arrayUnion, getDoc, setDoc } from "firebase/firestore";

interface WorkoutRecord {
  id: number;
  title: string;
  completedAt: string;
  totalTime: string;
  date: string; // YYYY-MM-DD format
}

interface StreakData {
  currentStreak: number;
  longestStreak: number;
  totalWorkouts: number;
  weeklyGoal: number;
  lastWorkoutDate: string | null;
  workoutDates: string[]; // Array of YYYY-MM-DD dates
}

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
      exercises: [
        "Jumping Jacks 10",
        "Burpees 10",
        "Mountain Climbers 10",
        "Sprints 10",
      ],
    },
    {
      id: 3,
      title: "Yoga Flow",
      description:
        "A relaxing yoga session to improve flexibility and reduce stress.",
      exercises: [
        "Sun Salutation 10",
        "Downward Dog 10",
        "Child's Pose 10",
        "Cobra Stretch 10",
      ],
    },
    {
      id: 4,
      title: "Core & Abs",
      description: "Targeted exercises to strengthen your core and abs.",
      exercises: [
        "Crunches 10",
        "Leg Raises 10",
        "Bicycle Kicks 10",
        "Plank Hold 10",
      ],
    },
  ];

  const [activeWorkout, setActiveWorkout] = useState<any>(null);
  const [currentExercise, setCurrentExercise] = useState(0);
  const [isWorkoutStarted, setIsWorkoutStarted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Timer states
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerMinutes, setTimerMinutes] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Streak states
  const [streakData, setStreakData] = useState<StreakData>({
    currentStreak: 0,
    longestStreak: 0,
    totalWorkouts: 0,
    weeklyGoal: 3,
    lastWorkoutDate: null,
    workoutDates: []
  });

  // Load streak data on component mount
  useEffect(() => {
    loadStreakData();
  }, []);

  // Timer effect
  useEffect(() => {
    if (isTimerRunning) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev === 59) {
            setTimerMinutes(prevMin => prevMin + 1);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isTimerRunning]);

  useEffect(() => {
    if (!isWorkoutStarted) {
      resetTimer();
    }
  }, [isWorkoutStarted]);

  // Load streak data from Firestore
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

  // Calculate streak based on workout dates
  const calculateStreak = (workoutDates: string[], newDate: string): { current: number, longest: number } => {
    const allDates = [...new Set([...workoutDates, newDate])].sort();
    
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    // Calculate current streak (consecutive days from today backwards)
    for (let i = 0; i < 30; i++) { // Check last 30 days
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const checkDateStr = checkDate.toISOString().split('T')[0];
      
      if (allDates.includes(checkDateStr)) {
        if (i === 0 || currentStreak > 0) {
          currentStreak++;
        }
      } else if (i > 0) {
        break;
      }
    }
    
    // Calculate longest streak ever
    for (let i = 0; i < allDates.length; i++) {
      const currentDate = new Date(allDates[i]);
      if (i === 0) {
        tempStreak = 1;
      } else {
        const prevDate = new Date(allDates[i - 1]);
        const dayDiff = Math.floor((currentDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (dayDiff === 1) {
          tempStreak++;
        } else {
          longestStreak = Math.max(longestStreak, tempStreak);
          tempStreak = 1;
        }
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);
    
    return { current: currentStreak, longest: longestStreak };
  };

  // Get weekly consistency (last 7 days)
  const getWeeklyConsistency = () => {
    const today = new Date();
    const weekDays = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      
      weekDays.push({
        date: dateStr,
        day: dayName,
        hasWorkout: streakData.workoutDates.includes(dateStr)
      });
    }
    
    return weekDays;
  };

  // Start workout
  const startWorkout = (workout: any) => {
    setActiveWorkout(workout);
    setCurrentExercise(0);
    setIsWorkoutStarted(true);
    resetTimer();
  };

  // Timer functions
  const startTimer = () => {
    setIsTimerRunning(true);
  };

  const pauseTimer = () => {
    setIsTimerRunning(false);
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimerSeconds(0);
    setTimerMinutes(0);
  };

  const formatTime = (minutes: number, seconds: number) => {
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Mark current exercise complete
  const completeExercise = async () => {
    if (!activeWorkout) return;

    const nextExercise = currentExercise + 1;
    if (nextExercise < activeWorkout.exercises.length) {
      setCurrentExercise(nextExercise);
      resetTimer();
    } else {
      await finishWorkout();
    }
  };

  // Finish workout and update Firestore with streak data
  const finishWorkout = async () => {
    if (!auth.currentUser) {
      alert("Please log in to save your workout progress.");
      return;
    }

    const userId = auth.currentUser.uid;
    const userRef = doc(db, "users", userId);
    setLoading(true);

    try {
      const userDoc = await getDoc(userRef);
      const today = new Date().toISOString().split('T')[0];
      
      const workoutRecord: WorkoutRecord = {
        id: activeWorkout.id,
        title: activeWorkout.title,
        completedAt: new Date().toISOString(),
        totalTime: formatTime(timerMinutes, timerSeconds),
        date: today
      };

      // Update streak data
      const newWorkoutDates = streakData.workoutDates.includes(today) 
        ? streakData.workoutDates 
        : [...streakData.workoutDates, today];
      
      const streakCalc = calculateStreak(streakData.workoutDates, today);
      
      const updatedStreakData: StreakData = {
        currentStreak: streakCalc.current,
        longestStreak: Math.max(streakCalc.longest, streakData.longestStreak),
        totalWorkouts: streakData.totalWorkouts + 1,
        weeklyGoal: streakData.weeklyGoal,
        lastWorkoutDate: today,
        workoutDates: newWorkoutDates
      };

      if (!userDoc.exists()) {
        await setDoc(userRef, { 
          completedWorkouts: [workoutRecord],
          streakData: updatedStreakData
        });
      } else {
        await updateDoc(userRef, {
          completedWorkouts: arrayUnion(workoutRecord),
          streakData: updatedStreakData
        });
      }

      setStreakData(updatedStreakData);
      
      // Show celebration message with streak info
      const streakMessage = updatedStreakData.currentStreak > 1 
        ? `🔥 ${updatedStreakData.currentStreak} day streak!` 
        : "Great job!";
      
      alert(`🎉 You completed "${activeWorkout.title}" in ${formatTime(timerMinutes, timerSeconds)}! ${streakMessage}`);
    } catch (error) {
      console.error("Error saving workout:", error);
      alert("Something went wrong while saving your workout progress.");
    } finally {
      setLoading(false);
      setIsWorkoutStarted(false);
      setActiveWorkout(null);
      setCurrentExercise(0);
      resetTimer();
    }
  };

  const weeklyConsistency = getWeeklyConsistency();
  const thisWeekWorkouts = weeklyConsistency.filter(day => day.hasWorkout).length;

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

        {/* Streak and Consistency Tracker */}
        <div className="streak-section">
          <div className="streak-cards">
            <div className="streak-card current-streak">
              <div className="streak-icon">🔥</div>
              <div className="streak-info">
                <h3>{streakData.currentStreak}</h3>
                <p>Current Streak</p>
              </div>
            </div>
            
            <div className="streak-card longest-streak">
              <div className="streak-icon">🏆</div>
              <div className="streak-info">
                <h3>{streakData.longestStreak}</h3>
                <p>Longest Streak</p>
              </div>
            </div>
            
            <div className="streak-card weekly-goal">
              <div className="streak-icon">🎯</div>
              <div className="streak-info">
                <h3>{thisWeekWorkouts}/{streakData.weeklyGoal}</h3>
                <p>Weekly Goal</p>
              </div>
            </div>
            
            <div className="streak-card total-workouts">
              <div className="streak-icon">💪</div>
              <div className="streak-info">
                <h3>{streakData.totalWorkouts}</h3>
                <p>Total Workouts</p>
              </div>
            </div>
          </div>

          {/* Weekly Consistency View */}
          <div className="weekly-consistency">
            <h3>This Week's Progress</h3>
            <div className="week-days">
              {weeklyConsistency.map((day, index) => (
                <div key={index} className={`day-indicator ${day.hasWorkout ? 'completed' : ''}`}>
                  <div className="day-name">{day.day}</div>
                  <div className="day-dot"></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="workouts-grid">
          {workouts.map((workout) => (
            <div key={workout.id} className="workout-card">
              <h3>{workout.title}</h3>
              <p>{workout.description}</p>
              <button onClick={() => startWorkout(workout)}>
                Start Workout
              </button>
            </div>
          ))}
        </div>

        {/* Workout Modal */}
        {isWorkoutStarted && activeWorkout && (
          <div className="workout-modal">
            <div className="workout-modal-content">
              <h3>{activeWorkout.title}</h3>
              
              {/* Timer Display */}
              <div className="timer-section">
                <div className="timer-display">
                  <h2 className="timer-time">{formatTime(timerMinutes, timerSeconds)}</h2>
                </div>
                
                <div className="timer-controls">
                  <button 
                    className="timer-btn start-btn" 
                    onClick={startTimer}
                    disabled={isTimerRunning}
                  >
                    Start
                  </button>
                  <button 
                    className="timer-btn pause-btn" 
                    onClick={pauseTimer}
                    disabled={!isTimerRunning}
                  >
                    Pause
                  </button>
                  <button 
                    className="timer-btn reset-btn" 
                    onClick={resetTimer}
                  >
                    Reset
                  </button>
                </div>
              </div>

              <p>
                Exercise {currentExercise + 1} of{" "}
                {activeWorkout.exercises.length}
              </p>
              <h4>{activeWorkout.exercises[currentExercise]}</h4>

              <button onClick={completeExercise} disabled={loading}>
                {loading ? "Saving..." : "Mark as Complete"}
              </button>
              <button
                className="close-btn"
                onClick={() => setIsWorkoutStarted(false)}
                disabled={loading}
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