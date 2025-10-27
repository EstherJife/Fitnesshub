import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

// Initialize Firebase Admin SDK
initializeApp({
  credential: cert({
    projectId: "your-project-id",
    clientEmail: "your-client-email",
    privateKey: "your-private-key".replace(/\\n/g, "\n"),
  }),
});

const db = getFirestore();

async function seed() {
  // Add a test user
  await db.collection("users").doc("user1").set({
    uid: "user1",
    email: "test@example.com",
    goal: "build muscle",
    weight: 70,
  });

  // Add a test recipe
  await db.collection("recipes").doc("recipe1").set({
    id: "recipe1",
    name: "Protein Shake",
    ingredients: ["Protein powder", "Milk", "Banana"],
    calories: 250,
    protein: 20,
    carbs: 30,
    fat: 5,
  });

  console.log("Seeding complete!");
}

seed().catch(console.error);
