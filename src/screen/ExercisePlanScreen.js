import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';

const exercises = [
  { id: '1', activity: 'Walk for 30 minutes every day.' },
  { id: '2', activity: 'Do light stretching in the morning.' },
  { id: '3', activity: 'Try yoga or breathing exercises.' },
  { id: '4', activity: 'Include 15 minutes of strength training twice a week.' },
  { id: '5', activity: 'Take the stairs instead of the elevator.' },
];

const ExercisePlanScreen = () => {
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.text}>• {item.activity}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Exercise Plan</Text>
      <FlatList
        data={exercises}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

export default ExercisePlanScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff8e1',
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#e65100',
    textAlign: 'center',
    marginBottom: 20,
  },
  listContainer: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#ffe0b2',
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 2,
  },
  text: {
    fontSize: 16,
    color: '#4e342e',
  },
});
