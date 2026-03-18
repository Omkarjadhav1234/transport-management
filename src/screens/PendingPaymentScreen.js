import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Modal,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
  SafeAreaView,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Swipeable } from 'react-native-gesture-handler';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { saveIncome } from '../utils/storage';

const VEHICLES = ['Ashok Leyland', 'TATA', 'Bharat Benz'];

export default function PendingPaymentScreen() {
  const [vehicle, setVehicle] = useState('');
  const [note, setNote] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date());

  const [showDate, setShowDate] = useState(false);
  const [showVehicle, setShowVehicle] = useState(false);
  const [pendingList, setPendingList] = useState([]);

  /* ================= SAFE DATE FORMAT ================= */

  const formatDate = (value) => {
    const d = new Date(value);
    if (!value || isNaN(d.getTime())) return 'Select Date';

    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');

    return `${yyyy}-${mm}-${dd}`;
  };

  /* ================= AMOUNT ================= */

  const formatAmount = (value) => {
    if (!value) return '';
    return Number(value.replace(/,/g, '')).toLocaleString('en-IN');
  };

  const handleAmountChange = (text) => {
    const numericValue = text.replace(/[^0-9]/g, '');
    setAmount(numericValue);
  };

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'pendingPayments'), (snap) => {
      const data = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      setPendingList(data);
    });

    return unsub;
  }, []);

  /* ================= TOTAL ================= */

  const totalPending = useMemo(() => {
    return pendingList.reduce((sum, i) => sum + Number(i.amount || 0), 0);
  }, [pendingList]);

  /* ================= ADD ================= */

  const addPending = async () => {
    Keyboard.dismiss();

    if (!vehicle || !amount) {
      Alert.alert('Required', 'Vehicle & amount required');
      return;
    }

    try {
      await addDoc(collection(db, 'pendingPayments'), {
        vehicle,
        note,
        amount: Number(amount),
        date: date.toISOString(),
        createdAt: serverTimestamp(),
      });

      setVehicle('');
      setNote('');
      setAmount('');
      setDate(new Date());
    } catch (error) {
      Alert.alert('Error', 'Could not save pending');
    }
  };

  /* ================= DELETE ================= */

  const deletePending = async (id) => {
    await deleteDoc(doc(db, 'pendingPayments', id));
  };

  /* ================= MARK PAID ================= */

  const markPaid = async (item) => {
    try {
      const safeDate =
        item.date && !isNaN(new Date(item.date))
          ? new Date(item.date).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0];

      await saveIncome({
        vehicleName: item.vehicle,
        source: item.note || 'Pending Payment Cleared',
        amount: Number(item.amount),
        date: safeDate,
      });

      await deleteDoc(doc(db, 'pendingPayments', item.id));

      Alert.alert('Success', 'Added to Income History');
    } catch (error) {
      Alert.alert('Error', 'Something went wrong');
    }
  };

  /* ================= DATE CHANGE ================= */

  const onDateChange = (event, selectedDate) => {
    if (selectedDate && !isNaN(selectedDate.getTime())) {
      setDate(selectedDate);
    }

    // Close picker correctly
    if (Platform.OS === 'android') {
      setShowDate(false);
    } else {
      setTimeout(() => setShowDate(false), 200);
    }
  };

  /* ================= RENDER ITEM ================= */

  const renderItem = ({ item }) => {
    const safeDisplayDate =
      item.date && !isNaN(new Date(item.date))
        ? formatDate(item.date)
        : 'Invalid Date';

    return (
      <Swipeable
        renderLeftActions={() => (
          <TouchableOpacity
            style={[styles.swipeBtn, { backgroundColor: '#e74c3c' }]}
            onPress={() => deletePending(item.id)}
          >
            <MaterialIcons name="delete" size={22} color="#fff" />
            <Text style={styles.swipeText}>Delete</Text>
          </TouchableOpacity>
        )}
        renderRightActions={() => (
          <TouchableOpacity
            style={[styles.swipeBtn, { backgroundColor: '#2ecc71' }]}
            onPress={() => markPaid(item)}
          >
            <Ionicons name="checkmark-done" size={22} color="#fff" />
            <Text style={styles.swipeText}>Paid</Text>
          </TouchableOpacity>
        )}
      >
        <View style={styles.listItem}>
          <View style={{ width: '35%' }}>
            <Text style={styles.vehicle}>{item.vehicle}</Text>
          </View>

          <View style={{ width: '65%' }}>
            <Text style={styles.note}>{item.note || '—'}</Text>
            <Text style={styles.amount}>
              ₹ {Number(item.amount).toLocaleString('en-IN')}
            </Text>
            <Text style={styles.date}>{safeDisplayDate}</Text>
          </View>
        </View>
      </Swipeable>
    );
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <LinearGradient colors={['#eef2f3', '#dfe6e9']} style={{ flex: 1 }}>
        <SafeAreaView />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Pending Payments</Text>
            <Text style={styles.total}>
              Total: ₹ {totalPending.toLocaleString('en-IN')}
            </Text>
          </View>

          <View style={styles.card}>
            <TouchableOpacity
              style={styles.selector}
              onPress={() => setShowVehicle(true)}
            >
              <Text style={styles.selectorText}>
                {vehicle || 'Select Vehicle'}
              </Text>
            </TouchableOpacity>

            <TextInput
              placeholder="Amount"
              keyboardType="numeric"
              value={formatAmount(amount)}
              onChangeText={handleAmountChange}
              style={styles.input}
            />

            <TextInput
              placeholder="Note"
              value={note}
              onChangeText={setNote}
              style={styles.input}
            />

            <TouchableOpacity
              style={styles.selector}
              onPress={() => {
                Keyboard.dismiss();
                setShowDate(true);
              }}
            >
              <Text style={styles.selectorText}>{formatDate(date)}</Text>
            </TouchableOpacity>

            {showDate && (
              <DateTimePicker
                value={date}
                mode="date"
                display={Platform.OS === 'ios' ? 'inline' : 'calendar'}
                onChange={onDateChange}
                maximumDate={new Date(2100, 11, 31)}
              />
            )}

            <TouchableOpacity onPress={addPending}>
              <LinearGradient
                colors={['#6a11cb', '#2575fc']}
                style={styles.saveBtn}
              >
                <Text style={styles.saveText}>Add Pending</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <FlatList
            data={pendingList}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={{ padding: 15 }}
          />
        </KeyboardAvoidingView>

        {/* VEHICLE MODAL */}
        <Modal transparent visible={showVehicle} animationType="fade">
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setShowVehicle(false)}
          >
            <View style={styles.modalBox}>
              {VEHICLES.map((v) => (
                <Pressable
                  key={v}
                  style={styles.modalItem}
                  onPress={() => {
                    setVehicle(v);
                    setShowVehicle(false);
                  }}
                >
                  <Text style={styles.modalText}>{v}</Text>
                </Pressable>
              ))}
            </View>
          </Pressable>
        </Modal>
      </LinearGradient>
    </TouchableWithoutFeedback>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  header: { padding: 20, alignItems: 'center' },
  headerTitle: { fontSize: 22, fontWeight: '800' },
  total: { marginTop: 5, fontSize: 16, fontWeight: '700' },

  card: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    borderRadius: 18,
    padding: 20,
    elevation: 4,
  },

  selector: {
    padding: 15,
    backgroundColor: '#f1f2f6',
    borderRadius: 12,
    marginBottom: 15,
  },

  selectorText: { fontSize: 16, color: '#333' },

  input: {
    backgroundColor: '#f1f2f6',
    borderRadius: 12,
    padding: 14,
    marginBottom: 15,
  },

  saveBtn: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },

  saveText: { color: '#fff', fontWeight: '700' },

  listItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    elevation: 3,
  },

  vehicle: { fontWeight: '800', fontSize: 16 },
  note: { color: '#636e72' },
  amount: { color: '#27ae60', fontWeight: '800', marginTop: 3 },
  date: { fontSize: 12, color: '#95a5a6' },

  swipeBtn: {
    width: 90,
    justifyContent: 'center',
    alignItems: 'center',
  },

  swipeText: { color: '#fff', fontWeight: '600', marginTop: 4 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalBox: {
    backgroundColor: '#fff',
    width: '75%',
    borderRadius: 16,
    paddingVertical: 10,
  },

  modalItem: { padding: 15, alignItems: 'center' },
  modalText: { fontSize: 16, fontWeight: '700' },
});
