import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,   
  Modal,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { saveExpense } from '../utils/storage';

export default function AddExpenseScreen({ navigation }) {
  const [vehicle, setVehicle] = useState('');
  const [type, setType] = useState('');
  const [amount, setAmount] = useState(''); // Raw numeric value as string
  const [date, setDate] = useState(new Date());

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [showTypeModal, setShowTypeModal] = useState(false);

  const VEHICLES = ['Ashok Leyland', 'TATA', 'Bharat Benz'];
  const EXPENSE_TYPES = [
    'Diesel',
    'Toll Naka',
    'Driver Bhata',
    'Food Expenses',
    'Maintenance',
    'Driver Salary',
  ];

  // ---------------- Indian Number Formatter ----------------
  const formatAmount = (value) => {
    if (!value) return '';
    // Remove any non-numeric characters including commas
    const numericValue = value.replace(/,/g, '');
    // Format in Indian style (lakh, crore)
    return Number(numericValue).toLocaleString('en-IN');
  };

  const handleAmountChange = (text) => {
    // Keep only numeric characters for storage
    const numericValue = text.replace(/[^0-9]/g, '');
    setAmount(numericValue);
  };

  // ---------------- Save Expense ----------------
  const handleSave = async () => {
    Keyboard.dismiss();

    if (!vehicle || !type || !amount) {
      alert('Please fill all fields');
      return;
    }

    await saveExpense({
      vehicleName: vehicle,
      type,
      amount: Number(amount), // Store raw number
      date: date.toISOString().split('T')[0],
    });

    
    navigation.goBack();
  };

  const onDateChange = (event, selectedDate) => {
    if (event.type === 'set' && selectedDate) {
      setDate(selectedDate);
    }
    setShowDatePicker(false);
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <LinearGradient colors={['#6a11cb', '#2575fc']} style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView keyboardShouldPersistTaps="handled">
            <View style={styles.card}>
              <Text style={styles.title}>Add Expense</Text>

              {/* Vehicle */}
              <Text style={styles.label}>Vehicle</Text>
              <TouchableOpacity
                style={styles.selector}
                onPress={() => {
                  Keyboard.dismiss();
                  setShowVehicleModal(true);
                }}
              >
                <Text style={styles.selectorText}>
                  {vehicle || 'Select Vehicle'}
                </Text>
              </TouchableOpacity>

              {/* Expense Type */}
              <Text style={styles.label}>Expense Type</Text>
              <TouchableOpacity
                style={styles.selector}
                onPress={() => {
                  Keyboard.dismiss();
                  setShowTypeModal(true);
                }}
              >
                <Text style={styles.selectorText}>
                  {type || 'Select Expense Type'}
                </Text>
              </TouchableOpacity>

              {/* Amount */}
              <Text style={styles.label}>Amount</Text>
              <View style={styles.inputContainer}>
                <MaterialIcons name="attach-money" size={22} color="#2575fc" />
                <TextInput
                  placeholder="Amount"
                  keyboardType="numeric"
                  value={formatAmount(amount)} // Display formatted
                  onChangeText={handleAmountChange} // Store raw numeric
                  style={styles.input}
                  onSubmitEditing={Keyboard.dismiss}
                />
              </View>

              {/* Date */}
              <Text style={styles.label}>Date</Text>
              <TouchableOpacity
                style={styles.selector}
                onPress={() => {
                  Keyboard.dismiss();
                  setShowDatePicker(true);
                }}
              >
                <Text style={styles.selectorText}>
                  {date.toISOString().split('T')[0]}
                </Text>
              </TouchableOpacity>

              {showDatePicker && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display={Platform.OS === 'android' ? 'spinner' : 'inline'}
                  onChange={onDateChange}
                  minimumDate={new Date(2000, 0, 1)}
                  maximumDate={new Date(2100, 11, 31)}
                />
              )}

              {/* Save */}
              <TouchableOpacity onPress={handleSave}>
                <LinearGradient
                  colors={['#2575fc', '#6a11cb']}
                  style={styles.button}
                >
                  <Text style={styles.buttonText}>Save Expense</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={styles.back}>Back to Home</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* VEHICLE MODAL */}
        <Modal transparent visible={showVehicleModal} animationType="fade">
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setShowVehicleModal(false)}
          >
            <View style={styles.centerModal}>
              <Text style={styles.modalTitle}>Select Vehicle</Text>
              {VEHICLES.map((v) => (
                <TouchableOpacity
                  key={v}
                  style={styles.modalItem}
                  onPress={() => {
                    setVehicle(v);
                    setShowVehicleModal(false);
                  }}
                >
                  <Text style={styles.modalText}>{v}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>

        {/* EXPENSE TYPE MODAL */}
        <Modal transparent visible={showTypeModal} animationType="fade">
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setShowTypeModal(false)}
          >
            <View style={styles.centerModal}>
              <Text style={styles.modalTitle}>Select Expense Type</Text>
              {EXPENSE_TYPES.map((t) => (
                <TouchableOpacity
                  key={t}
                  style={styles.modalItem}
                  onPress={() => {
                    setType(t);
                    setShowTypeModal(false);
                  }}
                >
                  <Text style={styles.modalText}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>
      </LinearGradient>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  card: {
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 20,
    padding: 25,
    marginTop: 60,
    elevation: 8,
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2575fc',
    textAlign: 'center',
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    color: '#555',
  },

  selector: {
    padding: 15,
    backgroundColor: '#f1f2f6',
    borderRadius: 12,
    marginBottom: 15,
  },

  selectorText: {
    fontSize: 16,
    color: '#333',
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f2f6',
    borderRadius: 12,
    padding: 10,
    marginBottom: 15,
  },

  input: {
    flex: 1,
    fontSize: 16,
    paddingLeft: 8,
  },

  button: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 10,
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  back: {
    textAlign: 'center',
    marginTop: 12,
    color: '#2575fc',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  centerModal: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 10,
    elevation: 10,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },

  modalItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },

  modalText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#333',
  },
});
