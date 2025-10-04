import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  Dimensions,
  Alert,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';

export default () => {
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState({ date: '', time: '', level: '' });

  const handleAdd = () => {
    if (form.date && form.time && form.level) {
      const newEntry = { ...form, id: Date.now().toString() };
      setEntries([newEntry, ...entries]);
      setForm({ date: '', time: '', level: '' });
    } else {
      Alert.alert('Input Error', 'Please fill all the fields.');
    }
  };

  const handleClear = () => {
    Alert.alert('Clear Entries', 'Are you sure you want to clear all entries?', [
      { text: 'Cancel' },
      { text: 'Yes', onPress: () => setEntries([]) },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Blood Sugar Log</Text>

      {['date', 'time', 'level'].map((field) => (
        <TextInput
          key={field}
          placeholder={field}
          style={styles.input}
          keyboardType={field === 'level' ? 'numeric' : 'default'}
          value={form[field]}
          onChangeText={(text) => setForm({ ...form, [field]: text })}
        />
      ))}

      <Button title="Add Entry" onPress={handleAdd} />

      {entries.length > 0 && (
        <>
          <Text style={styles.subtitle}>Recent Entries</Text>
          <FlatList
            data={entries}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Text style={styles.entry}>
                {item.date} at {item.time} — {item.level} mg/dL
              </Text>
            )}
          />

          <Text style={styles.subtitle}>Sugar Level Chart</Text>
          <LineChart
            data={{
              labels: entries.map((e) => e.time).reverse().slice(0, 5),
              datasets: [{ data: entries.map((e) => parseFloat(e.level)).reverse().slice(0, 5) }],
            }}
            width={Dimensions.get('window').width - 30}
            height={200}
            yAxisSuffix=" mg"
            chartConfig={{
              backgroundColor: '#e0f7fa',
              backgroundGradientFrom: '#e0f7fa',
              backgroundGradientTo: '#80deea',
              decimalPlaces: 1,
              color: (opacity = 1) => `rgba(0, 150, 136, ${opacity})`,
              labelColor: () => '#004d40',
            }}
            bezier
            style={styles.chart}
          />

          <Button title="Clear Entries" color="#c62828" onPress={handleClear} />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#00695c',
  },
  input: {
    borderWidth: 1,
    borderColor: '#b2dfdb',
    borderRadius: 5,
    marginBottom: 10,
    padding: 10,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    marginVertical: 10,
  },
  entry: {
    fontSize: 16,
    paddingVertical: 4,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 10,
  },
});
