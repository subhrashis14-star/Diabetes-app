import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import RNFS from 'react-native-fs';

const folderPath = '/storage/emulated/0/Download/MyExport';
const userFilePath = `${folderPath}/user_credentials.csv`;

const LoginScreen = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSignUp = async () => {
    try {
      if (!username || !password) {
        Alert.alert('Error', 'Username and password are required');
        return;
      }

      const folderExists = await RNFS.exists(folderPath);
      if (!folderExists) {
        await RNFS.mkdir(folderPath);
      }

      const fileExists = await RNFS.exists(userFilePath);
      if (!fileExists) {
        await RNFS.writeFile(userFilePath, `"username","password"\n`, 'utf8');
      }

      const data = await RNFS.readFile(userFilePath, 'utf8');
      const lines = data.split('\n').slice(1);

      const isDuplicate = lines.some(line => {
        const [user] = line.replace(/"/g, '').trim().split(',');
        return user === username.trim();
      });

      if (isDuplicate) {
        Alert.alert('Error', 'Username already exists');
        return;
      }

      const entry = `"${username.trim()}","${password.trim()}"\n`;
      await RNFS.appendFile(userFilePath, entry, 'utf8');
      Alert.alert('Success', 'User signed up successfully');
      console.log('✅ Credentials saved at:', userFilePath);
      onLoginSuccess();
    } catch (error) {
      Alert.alert('Error', 'Sign up failed');
      console.error('SignUp Error:', error);
    }
  };

  const handleLogin = async () => {
    try {
      if (!username || !password) {
        Alert.alert('Error', 'Enter both username and password');
        return;
      }

      const fileExists = await RNFS.exists(userFilePath);
      if (!fileExists) {
        Alert.alert('Error', 'No users found. Please sign up first.');
        return;
      }

      const data = await RNFS.readFile(userFilePath, 'utf8');
      const lines = data.split('\n').slice(1);

      for (let line of lines) {
        if (!line.trim()) continue; // skip empty lines
        const [user, pass] = line.replace(/"/g, '').trim().split(',');
        if (user === username.trim() && pass === password.trim()) {
          onLoginSuccess();
          return;
        }
      }

      Alert.alert('Error', 'Invalid username or password');
    } catch (error) {
      Alert.alert('Error', 'Login failed');
      console.error('Login Error:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Welcome</Text>
      <TextInput
        placeholder="Username"
        style={styles.input}
        onChangeText={setUsername}
        value={username}
        autoCapitalize="none"
      />
      <TextInput
        placeholder="Password"
        style={styles.input}
        onChangeText={setPassword}
        value={password}
        secureTextEntry
      />
      <View style={styles.buttonContainer}>
        <Button title="Login" onPress={handleLogin} />
      </View>
      <View style={styles.buttonContainer}>
        <Button title="Sign Up" onPress={handleSignUp} />
      </View>
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: '#E8F0F2',
  },
  header: {
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 30,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#888',
    padding: 10,
    borderRadius: 6,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  buttonContainer: {
    marginTop: 10,
  },
});
