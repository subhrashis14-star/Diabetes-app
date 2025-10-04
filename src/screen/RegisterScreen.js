import React, { useState } from 'react';
import {
  View, Text, TextInput, Button, Alert,
  StyleSheet, FlatList, SafeAreaView,
  KeyboardAvoidingView, Platform
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { exportToCsv } from './utils/exportToCsv';

const RegisterScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({
    name: '', age: '', gender: '', contact: '', diabetesType: ''
  });

  useFocusEffect(
    React.useCallback(() => {
      if (route.params?.updatedPatient) {
        setPatients((prev) => {
          const filtered = prev.filter((p) => p.id !== route.params.updatedPatient.id);
          const updatedList = [...filtered, route.params.updatedPatient];
          exportToCsv(updatedList, 'patients.csv');
          return updatedList;
        });
        navigation.setParams({ updatedPatient: null });
      }
    }, [route.params])
  );

  const handleRegister = async () => {
    const { name, age, gender, contact, diabetesType } = form;
    if (!name || !age || !gender || !contact || !diabetesType) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    const newPatient = {
      ...form,
      id: Date.now().toString(),
    };

    const updatedPatients = [...patients, newPatient];
    setPatients(updatedPatients);
    setForm({ name: '', age: '', gender: '', contact: '', diabetesType: '' });

    await exportToCsv(updatedPatients, 'patients.csv');
    navigation.navigate('PatientProfile', { patient: newPatient });
  };

  const handleDelete = async (id) => {
    const updated = patients.filter((p) => p.id !== id);
    setPatients(updated);
    await exportToCsv(updated, 'patients.csv');
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ListHeaderComponent={
            <View style={styles.container}>
              <Text style={styles.title}>Register Patient</Text>
              {['name', 'age', 'gender', 'contact', 'diabetesType'].map((field) => (
                <TextInput
                  key={field}
                  style={styles.input}
                  placeholder={field}
                  value={form[field]}
                  onChangeText={(text) => setForm({ ...form, [field]: text })}
                />
              ))}

              <View style={styles.button}>
                <Button title="Register & Continue" onPress={handleRegister} />
              </View>

              <Text style={styles.subtitle}>Registered Patients</Text>
            </View>
          }
          data={patients}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.patientText}>
                {item.name} ({item.age}, {item.gender}){"\n"}
                Contact: {item.contact} | Diabetes: {item.diabetesType}{"\n"}
                Food: {item.foodPreference || 'N/A'} | Cuisine: {item.cuisineType || 'N/A'}{"\n"}
                Comorbid: {item.comorbidities || 'None'}
              </Text>
              <Button title="Delete" color="red" onPress={() => handleDelete(item.id)} />
            </View>
          )}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 15, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  subtitle: { fontSize: 18, marginTop: 20, fontWeight: '600' },
  input: {
    borderWidth: 1, borderColor: '#ccc',
    padding: 10, marginVertical: 6, borderRadius: 5
  },
  card: {
    backgroundColor: '#dff0ff',
    padding: 15,
    margin: 10,
    borderRadius: 10,
    elevation: 3,
  },
  patientText: { marginBottom: 10 },
  button: { marginVertical: 8 }
});

export default RegisterScreen;
