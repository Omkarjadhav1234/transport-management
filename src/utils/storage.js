// storage.js (Firebase Firestore version)
import { getFirestore, collection, addDoc, getDocs, doc, deleteDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { app } from "../firebase/firebaseConfig";
const db = getFirestore(app);
const auth = getAuth(app);

// Helper: Get user-specific collection
const getUserCollection = (type) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated");
  // type = 'expenses' or 'incomes'
  return collection(db, "users", user.uid, type);
};

// Save expense
export const saveExpense = async (expense) => {
  try {
    const colRef = getUserCollection("expenses");
    const docRef = await addDoc(colRef, expense); // expense = {type, amount, date}
    return { id: docRef.id, ...expense };
  } catch (e) {
    console.log("Error saving expense:", e);
    throw e;
  }
};

// Get all expenses
export const getExpenses = async () => {
  try {
    const colRef = getUserCollection("expenses");
    const snapshot = await getDocs(colRef);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (e) {
    console.log("Error getting expenses:", e);
    return [];
  }
};

// Save income
export const saveIncome = async (income) => {
  try {
    const colRef = getUserCollection("incomes");
    const docRef = await addDoc(colRef, income); // income = {source, amount, date}
    return { id: docRef.id, ...income };
  } catch (e) {
    console.log("Error saving income:", e);
    throw e;
  }
};

// Get all incomes
export const getIncomes = async () => {
  try {
    const colRef = getUserCollection("incomes");
    const snapshot = await getDocs(colRef);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (e) {
    console.log("Error getting incomes:", e);
    return [];
  }
};

// Optional: Delete expense or income
export const deleteItem = async (type, id) => {
  try {
    const colRef = getUserCollection(type); // type = 'expenses' or 'incomes'
    const docRef = doc(colRef, id);
    await deleteDoc(docRef);
  } catch (e) {
    console.log("Error deleting item:", e);
    throw e;
  }
};
