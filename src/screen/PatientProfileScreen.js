import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, Button, ScrollView,
  StyleSheet, Alert, TouchableOpacity
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CUISINES = ["South Indian", "North Indian", "Bengali", "Gujarati", "Mughlai", "Other"];

const PatientProfileScreen = ({ route, navigation }) => {
  const { patient } = route.params || {};

  const [info, setInfo] = useState({
    foodPreference: '',
    comorbidities: '',
    cuisineType: [],
    lifestyle: '',
    medications: '',
    allergies: '',
    exerciseHabit: '',
  });

  useEffect(() => {
    if (!patient) {
      setTimeout(() => {
        Alert.alert('Error', 'No patient data found');
        navigation.goBack();
      }, 100);
    }
  }, []);

  const toggleCuisine = (cuisine) => {
    const current = info.cuisineType;
    if (current.includes(cuisine)) {
      setInfo({ ...info, cuisineType: current.filter(c => c !== cuisine) });
    } else {
      setInfo({ ...info, cuisineType: [...current, cuisine] });
    }
  };

  const handleSave = async () => {
    const { foodPreference, cuisineType, comorbidities, allergies } = info;

    if (!foodPreference || cuisineType.length === 0) {
      Alert.alert('Error', 'Please fill food preference and at least one cuisine');
      return;
    }

    const processedProfile = {
      ...patient,
      ...info,
      allergies: allergies.split(',').map(a => a.trim()).filter(Boolean),
      comorbidities: comorbidities.split(',').map(c => c.trim()).filter(Boolean),
    };

    await AsyncStorage.setItem('latestUserProfile', JSON.stringify(processedProfile));
    navigation.navigate('RegisterForm', { updatedPatient: processedProfile });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Health Profile for {patient?.name || 'Patient'}</Text>

      {/* Food Preference */}
      <Text style={styles.label}>Food Preference</Text>
      <Picker
        selectedValue={info.foodPreference}
        onValueChange={(value) => setInfo({ ...info, foodPreference: value })}
        style={styles.picker}
      >
        <Picker.Item label="Select" value="" />
        <Picker.Item label="Vegetarian" value="veg" />
        <Picker.Item label="Non-Vegetarian" value="non-veg" />
        <Picker.Item label="Eggetarian" value="egg" />
      </Picker>

      {/* Multi-Cuisine */}
      <Text style={styles.label}>Cuisine Preferences (Tap to select)</Text>
      <View style={styles.cuisineContainer}>
        {CUISINES.map(cuisine => (
          <TouchableOpacity
            key={cuisine}
            onPress={() => toggleCuisine(cuisine)}
            style={[
              styles.cuisineItem,
              info.cuisineType.includes(cuisine) && styles.cuisineSelected
            ]}
          >
            <Text>{cuisine}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Comorbidities */}
      <Text style={styles.label}>Comorbidities (comma-separated)</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., Hypertension, Kidney"
        value={info.comorbidities}
        onChangeText={(text) => setInfo({ ...info, comorbidities: text })}
      />

      {/* Medications */}
      <Text style={styles.label}>Current Medications</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., Metformin"
        value={info.medications}
        onChangeText={(text) => setInfo({ ...info, medications: text })}
      />

      {/* Allergies */}
      <Text style={styles.label}>Allergies (comma-separated)</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., Peanuts, Lactose"
        value={info.allergies}
        onChangeText={(text) => setInfo({ ...info, allergies: text })}
      />

      {/* Lifestyle */}
      <Text style={styles.label}>Lifestyle Type</Text>
      <Picker
        selectedValue={info.lifestyle}
        onValueChange={(value) => setInfo({ ...info, lifestyle: value })}
        style={styles.picker}
      >
        <Picker.Item label="Select" value="" />
        <Picker.Item label="Sedentary" value="sedentary" />
        <Picker.Item label="Moderate" value="moderate" />
        <Picker.Item label="Active" value="active" />
      </Picker>

      {/* Exercise Habit */}
      <Text style={styles.label}>Exercise Habit</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., Walk 30 mins"
        value={info.exerciseHabit}
        onChangeText={(text) => setInfo({ ...info, exerciseHabit: text })}
      />

      <Button title="Save Profile" onPress={handleSave} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff', flexGrow: 1 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  label: { fontSize: 16, fontWeight: '600', marginTop: 15 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    marginBottom: 10,
  },
  picker: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    marginBottom: 10,
  },
  cuisineContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: 10,
  },
  cuisineItem: {
    padding: 10,
    borderWidth: 1,
    borderRadius: 6,
    margin: 5,
    borderColor: '#aaa',
    backgroundColor: '#f0f0f0',
  },
  cuisineSelected: {
    backgroundColor: '#c0ffc0',
    borderColor: '#2a9d8f',
  },
});

export default PatientProfileScreen;
