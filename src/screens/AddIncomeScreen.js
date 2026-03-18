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
import { saveIncome } from '../utils/storage';

export default function AddIncomeScreen({ navigation }) {
  const [vehicle, setVehicle] = useState('');
  const [source, setSource] = useState('');
  const [amount, setAmount] = useState(''); // formatted
  const [rawAmount, setRawAmount] = useState(''); // numeric only
  const [date, setDate] = useState(new Date());

  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const VEHICLES = ['TATA', 'Ashok Leyland', 'Bharat Benz'];

  // ✅ Format number with commas
  const formatAmount = (value) => {
    if (!value) return '';
    return value.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  const handleAmountChange = (text) => {
    const numericValue = text.replace(/,/g, '').replace(/[^0-9]/g, '');
    setRawAmount(numericValue);
    setAmount(formatAmount(numericValue));
  };

  const handleSave = async () => {
    Keyboard.dismiss();

    if (!vehicle || !source || !rawAmount) {
      alert('Please fill all fields');
      return;
    }

    await saveIncome({
      vehicleName: vehicle,
      source,
      amount: Number(rawAmount), // ✅ saved without commas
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
      <LinearGradient colors={['#11998e', '#38ef7d']} style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView keyboardShouldPersistTaps="handled">
            <View style={styles.card}>
              <Text style={styles.title}>Add Income</Text>

              {/* Vehicle */}
              <Text style={styles.label}>Vehicle</Text>
              <TouchableOpacity
                style={styles.selector}
                onPress={() => setShowVehicleModal(true)}
              >
                <Text style={styles.selectorText}>
                  {vehicle || 'Select Vehicle'}
                </Text>
              </TouchableOpacity>

              {/* Income Source */}
              <Text style={styles.label}>Income Source</Text>
              <View style={styles.inputContainer}>
                <MaterialIcons name="work" size={22} color="#11998e" />
                <TextInput
                  placeholder="Rent / Bhada / Contract"
                  value={source}
                  onChangeText={setSource}
                  style={styles.input}
                />
              </View>

              {/* Amount with commas */}
              <Text style={styles.label}>Amount</Text>
              <View style={styles.inputContainer}>
                <MaterialIcons name="attach-money" size={22} color="#11998e" />
                <TextInput
                  placeholder="0"
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={handleAmountChange}
                  style={styles.input}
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
                  maximumDate={new Date(2100, 11, 31)}
                />
              )}

              {/* Save */}
              <TouchableOpacity onPress={handleSave}>
                <LinearGradient
                  colors={['#38ef7d', '#11998e']}
                  style={styles.button}
                >
                  <Text style={styles.buttonText}>Save Income</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={styles.back}>Back to Home</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Vehicle Modal */}
        <Modal
          visible={showVehicleModal}
          transparent
          animationType="fade"
        >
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
    color: '#11998e',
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
    color: '#11998e',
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
  },
});
