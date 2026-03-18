import 'react-native-gesture-handler';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { app } from './src/firebase/firebaseConfig';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import AddExpenseScreen from './src/screens/AddExpenseScreen';
import AddIncomeScreen from './src/screens/AddIncomeScreen';
import MonthlySummaryScreen from './src/screens/MonthlySummaryScreen';
import YearlySummaryScreen from './src/screens/YearlySummaryScreen';
import CalendarScreen from './src/screens/CalendarScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import PendingPaymentScreen from './src/screens/PendingPaymentScreen';
const Stack = createNativeStackNavigator();

export default function App() {
  console.log('Firebase App initialized:', app.name);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Add Expense" component={AddExpenseScreen} />
          <Stack.Screen name="Add Income" component={AddIncomeScreen} />
          <Stack.Screen name="Pending Payments" component={PendingPaymentScreen} />
          <Stack.Screen name="Monthly Summary" component={MonthlySummaryScreen} />
          <Stack.Screen name="Yearly Summary" component={YearlySummaryScreen} />
          <Stack.Screen name="Calendar" component={CalendarScreen} />
          <Stack.Screen name="History" component={HistoryScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
