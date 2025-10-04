import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  Linking,
  StyleSheet,
  Alert
} from 'react-native';

const DoctorContactScreen = () => {
  const [form, setForm] = useState({
    name: '',
    specialty: '',
    hospital: '',
    phone: '',
  });

  const [doctors, setDoctors] = useState([]);

  const handleAddDoctor = () => {
    const { name, specialty, hospital, phone } = form;

    if (!name || !phone) {
      Alert.alert('Missing Info', 'Please enter at least name and phone number.');
      return;
    }

    const newDoctor = {
      id: Date.now().toString(),
      name,
      specialty,
      hospital,
      phone,
    };

    setDoctors([newDoctor, ...doctors]);
    setForm({ name: '', specialty: '', hospital: '', phone: '' });
  };

  const handleDeleteDoctor = (id) => {
    setDoctors(doctors.filter((doc) => doc.id !== id));
  };

  const handleCallDoctor = (phone) => {
    Linking.openURL(`tel:${phone}`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Doctor Contact</Text>

      {['name', 'specialty', 'hospital', 'phone'].map((field) => (
        <TextInput
          key={field}
          placeholder={`Enter ${field}`}
          value={form[field]}
          keyboardType={field === 'phone' ? 'phone-pad' : 'default'}
          onChangeText={(text) => setForm({ ...form, [field]: text })}
          style={styles.input}
        />
      ))}

      <Button title="Save Doctor" onPress={handleAddDoctor} />

      <Text style={styles.subTitle}>Saved Doctors</Text>

      <FlatList
        data={doctors}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <Text>{item.specialty}</Text>
            <Text>{item.hospital}</Text>
            <Text>📞 {item.phone}</Text>
            <View style={styles.buttons}>
              <Button title="Call" onPress={() => handleCallDoctor(item.phone)} />
              <Button title="Delete" color="red" onPress={() => handleDeleteDoctor(item.id)} />
            </View>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
    flex: 1
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10
  },
  subTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 15
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    marginBottom: 10
  },
  card: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: '#f9f9f9'
  },
  name: {
    fontWeight: 'bold',
    fontSize: 16
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10
  }
});

export default DoctorContactScreen;
