import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  SafeAreaView,
  Pressable,
  Modal,
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase/firebaseConfig';
import { getExpenses, getIncomes } from '../utils/storage';

const { width } = Dimensions.get('window');
const CARD_SIZE = (width - 60) / 2;
const DRAWER_WIDTH = width * 0.75;

const VEHICLES = ['All Vehicles', 'Ashok Leyland', 'TATA', 'Bharat Benz'];

const MONTHS = [
  'All Months',
  'January', 'February', 'March', 'April',
  'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December',
];

export default function HomeScreen({ navigation }) {
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [vehicle, setVehicle] = useState('All Vehicles');
  const [month, setMonth] = useState('All Months');
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [showMonthModal, setShowMonthModal] = useState(false);

  const logout = async () => {
    await signOut(auth);
    navigation.replace('Login');
  };

  const loadTotals = useCallback(async () => {
    const incomes = await getIncomes();
    const expenses = await getExpenses();

    const filterData = (item) => {
      const itemDate = new Date(item.date);
      const itemMonth = MONTHS[itemDate.getMonth() + 1];

      const vehicleMatch =
        vehicle === 'All Vehicles' ||
        item.vehicleName === vehicle;

      const monthMatch =
        month === 'All Months' ||
        itemMonth === month;

      return vehicleMatch && monthMatch;
    };

    const incomeSum = incomes
      .filter(filterData)
      .reduce((s, i) => s + Number(i.amount || 0), 0);

    const expenseSum = expenses
      .filter(filterData)
      .reduce((s, e) => s + Number(e.amount || 0), 0);

    setTotalIncome(incomeSum);
    setTotalExpense(expenseSum);
  }, [vehicle, month]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadTotals);
    return unsubscribe;
  }, [navigation, loadTotals]);

  useEffect(() => {
    loadTotals();
  }, [vehicle, month]);

  return (
    <LinearGradient
      colors={['#eef2ff', '#e0e7ff', '#f8fafc']}
      style={styles.container}
    >
      <SafeAreaView />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setDrawerOpen(true)}>
          <Ionicons name="menu" size={26} color="#1e293b" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Transport Manager</Text>

        <TouchableOpacity onPress={logout}>
          <Ionicons name="log-out-outline" size={22} color="#1e293b" />
        </TouchableOpacity>
      </View>

      {/* FILTERS */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={styles.filterCard}
          onPress={() => setShowVehicleModal(true)}
        >
          <Ionicons name="bus-outline" size={18} color="#475569" />
          <Text style={styles.filterText}>{vehicle}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.filterCard}
          onPress={() => setShowMonthModal(true)}
        >
          <Ionicons name="calendar-outline" size={18} color="#475569" />
          <Text style={styles.filterText}>{month}</Text>
        </TouchableOpacity>
      </View>

      {/* SUMMARY CARD */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.label}>Income</Text>
          <Text style={styles.income}>
            ₹ {totalIncome.toLocaleString('en-IN')}
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <Text style={styles.label}>Expense</Text>
          <Text style={styles.expense}>
            ₹ {totalExpense.toLocaleString('en-IN')}
          </Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.balance}>
          Balance: ₹ {(totalIncome - totalExpense).toLocaleString('en-IN')}
        </Text>
      </View>

      {/* GRID */}
      <ScrollView contentContainerStyle={styles.grid}>
        <PremiumCard
          title="Add Expense"
          icon="money-off"
          IconComponent={MaterialIcons}
          colors={['#ff758c', '#ff7eb3']}
          onPress={() => navigation.navigate('Add Expense')}
        />

        <PremiumCard
          title="Add Income"
          icon="cash-outline"
          IconComponent={Ionicons}
          colors={['#43e97b', '#38f9d7']}
          onPress={() => navigation.navigate('Add Income')}
        />

        <PremiumCard
          title="History"
          icon="history"
          IconComponent={MaterialIcons}
          colors={['#667eea', '#764ba2']}
          onPress={() => navigation.navigate('History')}
        />

        <PremiumCard
          title="Pending Payments"
          icon="pending-actions"
          IconComponent={MaterialIcons}
          colors={['#f7971e', '#ffd200']}
          onPress={() => navigation.navigate('Pending Payments')}
        />
      </ScrollView>

      {/* DRAWER */}
      {drawerOpen && (
        <View style={styles.drawerOverlay}>
          <View style={styles.drawer}>
            <Text style={styles.drawerTitle}>Menu</Text>

            <DrawerItem
              label="Monthly Summary"
              icon="calendar-outline"
              onPress={() => {
                setDrawerOpen(false);
                navigation.navigate('Monthly Summary');
              }}
            />

            <DrawerItem
              label="Yearly Summary"
              icon="calendar-clear-outline"
              onPress={() => {
                setDrawerOpen(false);
                navigation.navigate('Yearly Summary');
              }}
            />

            <DrawerItem
              label="Date-wise"
              icon="calendar-number-outline"
              onPress={() => {
                setDrawerOpen(false);
                navigation.navigate('Calendar');
              }}
            />
          </View>

          <Pressable
            style={styles.overlayClose}
            onPress={() => setDrawerOpen(false)}
          />
        </View>
      )}

      <PickerModal
        visible={showVehicleModal}
        data={VEHICLES}
        onSelect={(v) => {
          setVehicle(v);
          setShowVehicleModal(false);
        }}
        onClose={() => setShowVehicleModal(false)}
      />

      <PickerModal
        visible={showMonthModal}
        data={MONTHS}
        onSelect={(m) => {
          setMonth(m);
          setShowMonthModal(false);
        }}
        onClose={() => setShowMonthModal(false)}
      />
    </LinearGradient>
  );
}

/* COMPONENTS */

function PremiumCard({ title, icon, IconComponent, colors, onPress }) {
  return (
    <TouchableOpacity
      style={styles.cardWrapper}
      activeOpacity={0.9}
      onPress={onPress}
    >
      <LinearGradient colors={colors} style={styles.card}>
        <View style={styles.iconCircle}>
          <IconComponent name={icon} size={26} color="#fff" />
        </View>
        <Text style={styles.cardText}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

function DrawerItem({ label, icon, onPress }) {
  return (
    <TouchableOpacity style={styles.drawerItem} onPress={onPress}>
      <Ionicons name={icon} size={20} color="#1e293b" />
      <Text style={styles.drawerItemText}>{label}</Text>
    </TouchableOpacity>
  );
}

function PickerModal({ visible, data, onSelect, onClose }) {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <View style={styles.modalBox}>
          {data.map((item) => (
            <Pressable
              key={item}
              style={styles.modalItem}
              onPress={() => onSelect(item)}
            >
              <Text style={styles.modalText}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

/* STYLES */

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 10,
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
  },

  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginTop: 20,
  },

  filterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },

  filterText: {
    marginLeft: 8,
    fontWeight: '600',
    color: '#334155',
  },

  summaryCard: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    marginHorizontal: 20,
    marginTop: 25,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  label: { fontSize: 15, color: '#64748b' },
  income: { color: '#16a34a', fontWeight: '700', fontSize: 17 },
  expense: { color: '#dc2626', fontWeight: '700', fontSize: 17 },

  divider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.05)',
    marginVertical: 12,
  },

  balance: {
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },

  grid: {
    paddingHorizontal: 20,
    marginTop: 30,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  cardWrapper: { marginBottom: 20 },

  card: {
    width: CARD_SIZE,
    height: CARD_SIZE,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },

  iconCircle: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    padding: 14,
    borderRadius: 50,
  },

  cardText: {
    marginTop: 12,
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },

  drawerOverlay: {
    position: 'absolute',
    flexDirection: 'row',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },

  drawer: {
    width: DRAWER_WIDTH,
    backgroundColor: '#ffffff',
    paddingTop: 60,
    paddingHorizontal: 25,
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
  },

  drawerTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 30,
    color: '#1e293b',
  },

  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },

  drawerItemText: {
    marginLeft: 15,
    fontSize: 16,
    fontWeight: '500',
    color: '#1e293b',
  },

  overlayClose: { flex: 1 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalBox: {
    backgroundColor: '#fff',
    width: '80%',
    borderRadius: 24,
    paddingVertical: 15,
  },

  modalItem: {
    paddingVertical: 18,
    alignItems: 'center',
  },

  modalText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
});
