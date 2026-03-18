import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getExpenses, getIncomes } from '../utils/storage';

export default function MonthlySummaryScreen({ navigation }) {
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);

  useEffect(() => {
    loadMonthlyData();
  }, []);

  const loadMonthlyData = async () => {
    const expenses = await getExpenses();
    const incomes = await getIncomes();

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyExpenses = expenses.filter(item => {
      const d = new Date(item.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const monthlyIncomes = incomes.filter(item => {
      const d = new Date(item.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const expenseTotal = monthlyExpenses.reduce(
      (sum, item) => sum + Number(item.amount),
      0
    );

    const incomeTotal = monthlyIncomes.reduce(
      (sum, item) => sum + Number(item.amount),
      0
    );

    setTotalExpense(expenseTotal);
    setTotalIncome(incomeTotal);
  };

  const profit = totalIncome - totalExpense;

  return (
    <LinearGradient colors={['#ff9966', '#ff5e62']} style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Monthly Summary</Text>

        <View style={styles.row}>
          <Text>Total Income</Text>
          <Text>₹{totalIncome}</Text>
        </View>

        <View style={styles.row}>
          <Text>Total Expense</Text>
          <Text>₹{totalExpense}</Text>
        </View>

        <View style={styles.row}>
          <Text style={profit >= 0 ? styles.profit : styles.loss}>
            {profit >= 0 ? 'Profit' : 'Loss'}
          </Text>
          <Text style={profit >= 0 ? styles.profit : styles.loss}>
            ₹{profit}
          </Text>
        </View>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.link}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: {
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 20,
    padding: 25,
    marginTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ff5e62',
    textAlign: 'center',
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  profit: { color: 'green', fontWeight: 'bold' },
  loss: { color: 'red', fontWeight: 'bold' },
  link: {
    textAlign: 'center',
    marginTop: 20,
    color: '#ff5e62',
  },
});
