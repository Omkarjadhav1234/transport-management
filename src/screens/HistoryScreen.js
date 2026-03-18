import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  Alert,
  Pressable,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons, Feather } from '@expo/vector-icons';
import { Swipeable } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import { getExpenses, getIncomes, deleteItem } from '../utils/storage';

const VEHICLES = ['Ashok Leyland', 'TATA', 'Bharat Benz'];

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];

const YEARS = Array.from({ length: 200 }, (_, i) => 1950 + i);

export default function HistoryScreen() {
  const navigation = useNavigation();

  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [activeTab, setActiveTab] = useState('EXPENSE');
  const [records, setRecords] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [showMonthModal, setShowMonthModal] = useState(false);
  const [showYearModal, setShowYearModal] = useState(false);

  useEffect(() => {
    loadHistory();
  }, [selectedVehicle, activeTab, selectedMonth, selectedYear]);

  const loadHistory = async () => {
    if (!selectedVehicle) {
      setRecords([]);
      setTotalAmount(0);
      return;
    }

    const source =
      activeTab === 'EXPENSE'
        ? await getExpenses()
        : await getIncomes();

    const monthKey = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}`;

    const filtered = source.filter(
      i =>
        i.vehicleName === selectedVehicle &&
        i.date?.startsWith(monthKey)
    );

    setRecords(filtered.reverse());
    setTotalAmount(
      filtered.reduce((s, i) => s + Number(i.amount || 0), 0)
    );
  };

  const handleDelete = (item) => {
    Alert.alert('Delete', 'Delete this record?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteItem(
            activeTab === 'EXPENSE' ? 'expenses' : 'incomes',
            item.id
          );
          loadHistory();
        },
      },
    ]);
  };

  const renderItem = ({ item }) => {
    const isExpense = activeTab === 'EXPENSE';

    return (
      <Swipeable
        renderRightActions={() => (
          <View style={styles.deleteWrapper}>
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => handleDelete(item)}
            >
              <Feather name="trash-2" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        )}
      >
        <View style={styles.transactionCard}>
          <LinearGradient
            colors={
              isExpense
                ? ['#ffe5e5', '#ffd6d6']
                : ['#e6f9f0', '#d4f5e4']
            }
            style={styles.iconContainer}
          >
            <Feather
              name={isExpense ? 'arrow-up-right' : 'arrow-down-left'}
              size={18}
              color={isExpense ? '#e57373' : '#2e7d32'}
            />
          </LinearGradient>

          <View style={styles.textContainer}>
            <Text style={styles.titleText}>
              {isExpense ? item.type : item.source}
            </Text>
            <Text style={styles.subText}>
              {item.vehicleName} • {item.date}
            </Text>
          </View>

          <Text
            style={[
              styles.amountText,
              isExpense ? styles.expenseAmount : styles.incomeAmount,
            ]}
          >
            ₹ {Number(item.amount).toLocaleString('en-IN')}
          </Text>
        </View>
      </Swipeable>
    );
  };

  return (
    <LinearGradient
      colors={['#f8fafc', '#eef2f7']}
      style={styles.container}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back-ios" size={22} color="#1e293b" />
        </TouchableOpacity>

        <Text style={styles.screenTitle}>History</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* FILTER BAR */}
      <View style={styles.filterBar}>
        <TouchableOpacity style={styles.filterBtn} onPress={() => setShowVehicleModal(true)}>
          <Text style={styles.filterText}>{selectedVehicle || 'Vehicle'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'EXPENSE' && styles.activeTab]}
          onPress={() => setActiveTab('EXPENSE')}
        >
          <Text style={activeTab === 'EXPENSE' ? styles.activeTabText : styles.tabText}>
            Expense
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'INCOME' && styles.activeTab]}
          onPress={() => setActiveTab('INCOME')}
        >
          <Text style={activeTab === 'INCOME' ? styles.activeTabText : styles.tabText}>
            Income
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.filterBtn} onPress={() => setShowMonthModal(true)}>
          <Text style={styles.filterText}>{MONTHS[selectedMonth]}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.filterBtn} onPress={() => setShowYearModal(true)}>
          <Text style={styles.filterText}>{selectedYear}</Text>
        </TouchableOpacity>
      </View>

      {!!selectedVehicle && (
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total {activeTab}</Text>
          <Text
            style={[
              styles.totalAmount,
              activeTab === 'EXPENSE'
                ? styles.expenseAmount
                : styles.incomeAmount,
            ]}
          >
            ₹ {totalAmount.toLocaleString('en-IN')}
          </Text>
        </View>
      )}

      {records.length === 0 ? (
        <Text style={styles.empty}>No records found</Text>
      ) : (
        <FlatList
          data={records}
          keyExtractor={i => i.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* ================= VEHICLE MODAL ================= */}
      <Modal transparent visible={showVehicleModal} animationType="fade">
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setShowVehicleModal(false)} />
          <View style={styles.bottomSheet}>
            <Text style={styles.modalTitle}>Select Vehicle</Text>
            {VEHICLES.map(v => (
              <TouchableOpacity
                key={v}
                style={styles.modalItem}
                onPress={() => {
                  setSelectedVehicle(v);
                  setShowVehicleModal(false);
                }}
              >
                <Text style={styles.modalText}>{v}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* ================= MONTH MODAL ================= */}
      <Modal transparent visible={showMonthModal} animationType="slide">
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setShowMonthModal(false)} />
          <View style={styles.bottomSheetLarge}>
            <Text style={styles.modalTitle}>Select Month</Text>
            <FlatList
              data={MONTHS}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={false}
              renderItem={({ item, index }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setSelectedMonth(index);
                    setShowMonthModal(false);
                  }}
                >
                  <Text style={styles.modalText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* ================= YEAR MODAL ================= */}
      <Modal transparent visible={showYearModal} animationType="slide">
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setShowYearModal(false)} />
          <View style={styles.bottomSheetLarge}>
            <Text style={styles.modalTitle}>Select Year</Text>
            <FlatList
              data={YEARS}
              keyExtractor={(y) => y.toString()}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setSelectedYear(item);
                    setShowYearModal(false);
                  }}
                >
                  <Text style={styles.modalText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

    </LinearGradient>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 15,
  },

  screenTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1e293b',
  },

  filterBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    marginBottom: 10,
  },

  filterBtn: {
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginBottom: 6,
    elevation: 3,
  },

  filterText: { fontWeight: '600', color: '#334155' },

  tabBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#e2e8f0',
    marginBottom: 6,
  },

  activeTab: { backgroundColor: '#1e293b' },

  tabText: { fontWeight: '600', color: '#475569' },
  activeTabText: { color: '#fff', fontWeight: '600' },

  totalCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 15,
    padding: 16,
    borderRadius: 24,
    alignItems: 'center',
    elevation: 6,
  },

  totalLabel: { fontSize: 13, color: '#64748b' },
  totalAmount: { fontSize: 22, fontWeight: '800', marginTop: 4 },

  transactionCard: {
    backgroundColor: '#fff',
    marginHorizontal: 18,
    marginVertical: 8,
    padding: 16,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 6,
  },

  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },

  textContainer: { flex: 1, marginLeft: 14 },

  titleText: { fontSize: 15, fontWeight: '600', color: '#1e293b' },
  subText: { fontSize: 12, color: '#64748b', marginTop: 3 },

  amountText: { fontSize: 16, fontWeight: '700' },

  expenseAmount: { color: '#d32f2f' },
  incomeAmount: { color: '#2e7d32' },

  empty: { textAlign: 'center', marginTop: 60, color: '#64748b' },

  deleteWrapper: { justifyContent: 'center', marginVertical: 8 },

  deleteBtn: {
    backgroundColor: '#ef4444',
    width: 70,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },

  bottomSheet: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  bottomSheetLarge: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '65%',
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 15,
    textAlign: 'center',
  },

  modalItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: '#f1f5f9',
  },

  modalText: {
    fontSize: 16,
    textAlign: 'center',
  },
});
