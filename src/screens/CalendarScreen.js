import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { LinearGradient } from 'expo-linear-gradient';
import { getExpenses, getIncomes } from '../utils/storage';
import { Ionicons } from '@expo/vector-icons';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental &&
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const VEHICLES = ['All', 'TATA', 'Ashok Leyland', 'Bharat Benz'];

export default function CalendarScreen({ navigation }) {
  const [selectedDate, setSelectedDate] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState('All');

  const [dailyIncomeRecords, setDailyIncomeRecords] = useState([]);
  const [dailyExpenseRecords, setDailyExpenseRecords] = useState([]);

  const formatAmount = (num) => {
    return Number(num || 0).toLocaleString('en-IN');
  };

  /* ================= LOAD DATA ================= */

  const loadDataByDate = async (date, vehicleFilter) => {
    const incomes = await getIncomes();
    const expenses = await getExpenses();

    let incomeForDate = incomes.filter(i => i.date?.startsWith(date));
    let expenseForDate = expenses.filter(e => e.date?.startsWith(date));

    if (vehicleFilter !== 'All') {
      incomeForDate = incomeForDate.filter(i => i.vehicleName === vehicleFilter);
      expenseForDate = expenseForDate.filter(e => e.vehicleName === vehicleFilter);
    }

    setDailyIncomeRecords(incomeForDate);
    setDailyExpenseRecords(expenseForDate);
  };

  const onDayPress = (day) => {
    setSelectedDate(day.dateString);
    loadDataByDate(day.dateString, selectedVehicle);
    LayoutAnimation.easeInEaseOut();
    setShowCalendar(false);
  };

  const toggleCalendar = () => {
    LayoutAnimation.easeInEaseOut();
    setShowCalendar(!showCalendar);
  };

  const onVehicleChange = (vehicle) => {
    setSelectedVehicle(vehicle);
    if (selectedDate) {
      loadDataByDate(selectedDate, vehicle);
    }
  };

  /* ================= CALCULATIONS ================= */

  const incomeTotal = dailyIncomeRecords.reduce((sum, i) => sum + Number(i.amount), 0);
  const expenseTotal = dailyExpenseRecords.reduce((sum, e) => sum + Number(e.amount), 0);
  const balance = incomeTotal - expenseTotal;

  return (
    <LinearGradient colors={['#0f2027', '#203a43', '#2c5364']} style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>

        <Text style={styles.title}>📊 Date-Wise Records</Text>

        {/* DATE SELECT BUTTON */}
        <TouchableOpacity style={styles.dateButton} onPress={toggleCalendar}>
          <Ionicons name="calendar-outline" size={20} color="#fff" />
          <Text style={styles.dateButtonText}>
            {selectedDate || 'Select Date'}
          </Text>
        </TouchableOpacity>

        {/* CALENDAR */}
        {showCalendar && (
          <View style={styles.calendarWrapper}>
            <Calendar
              onDayPress={onDayPress}
              markedDates={{
                [selectedDate]: {
                  selected: true,
                  selectedColor: '#00c6ff',
                },
              }}
              theme={{
                backgroundColor: '#fff',
                calendarBackground: '#fff',
                todayTextColor: '#00c6ff',
                arrowColor: '#00c6ff',
              }}
            />
          </View>
        )}

        {/* VEHICLE FILTER */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.vehicleContainer}
        >
          {VEHICLES.map((v) => (
            <TouchableOpacity
              key={v}
              style={[
                styles.vehicleBtn,
                selectedVehicle === v && styles.vehicleActive,
              ]}
              onPress={() => onVehicleChange(v)}
            >
              <Text
                style={[
                  styles.vehicleText,
                  selectedVehicle === v && { color: '#fff' },
                ]}
              >
                {v}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* RECORDS CARD */}
        {selectedDate !== '' && (
          <View style={styles.card}>

            <Text style={styles.dateText}>📅 {selectedDate}</Text>

            {/* INCOME */}
            <Text style={styles.sectionTitle}>💰 Income</Text>
            {dailyIncomeRecords.length === 0 && (
              <Text style={styles.emptyText}>No income</Text>
            )}
            {dailyIncomeRecords.map((i, idx) => (
              <View key={idx} style={styles.row}>
                <Text style={styles.itemText}>{i.source}</Text>
                <Text style={styles.income}>
                  ₹ {formatAmount(i.amount)}
                </Text>
              </View>
            ))}

            {/* EXPENSE */}
            <Text style={styles.sectionTitle}>💸 Expense</Text>
            {dailyExpenseRecords.length === 0 && (
              <Text style={styles.emptyText}>No expense</Text>
            )}
            {dailyExpenseRecords.map((e, idx) => (
              <View key={idx} style={styles.row}>
                <Text style={styles.itemText}>{e.type}</Text>
                <Text style={styles.expense}>
                  ₹ {formatAmount(e.amount)}
                </Text>
              </View>
            ))}

            {/* TOTALS */}
            <View style={styles.divider} />

            <View style={styles.row}>
              <Text style={styles.label}>Total Income</Text>
              <Text style={styles.income}>
                ₹ {formatAmount(incomeTotal)}
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Total Expense</Text>
              <Text style={styles.expense}>
                ₹ {formatAmount(expenseTotal)}
              </Text>
            </View>

            <View style={styles.balanceRow}>
              <Text style={styles.balanceLabel}>Balance</Text>
              <Text
                style={[
                  styles.balance,
                  { color: balance >= 0 ? '#00e676' : '#ff5252' },
                ]}
              >
                ₹ {formatAmount(balance)}
              </Text>
            </View>
          </View>
        )}

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>⬅ Back to Home</Text>
        </TouchableOpacity>

      </ScrollView>
    </LinearGradient>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1 },

  title: {
    fontSize: 24,
    paddingTop: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },

  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00c6ff',
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
    elevation: 5,
  },

  dateButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
  },

  calendarWrapper: {
    borderRadius: 15,
    overflow: 'hidden',
    marginBottom: 15,
  },

  vehicleContainer: {
    marginVertical: 10,
  },

  vehicleBtn: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 25,
    backgroundColor: '#ffffff30',
    marginRight: 10,
  },

  vehicleActive: {
    backgroundColor: '#00c6ff',
  },

  vehicleText: {
    fontWeight: '600',
    color: '#fff',
  },

  card: {
    backgroundColor: '#ffffffee',
    padding: 20,
    borderRadius: 20,
    marginTop: 15,
    elevation: 8,
  },

  dateText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 5,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 5,
  },

  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },

  itemText: {
    fontSize: 14,
  },

  income: {
    color: '#2e7d32',
    fontWeight: 'bold',
  },

  expense: {
    color: '#c62828',
    fontWeight: 'bold',
  },

  divider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 12,
  },

  label: {
    fontWeight: 'bold',
  },

  balanceLabel: {
    fontWeight: 'bold',
    fontSize: 16,
  },

  balance: {
    fontSize: 16,
    fontWeight: 'bold',
  },

  emptyText: {
    fontStyle: 'italic',
    color: '#555',
  },

  back: {
    textAlign: 'center',
    marginTop: 25,
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
