import RNFS from 'react-native-fs';
import { PermissionsAndroid, Platform, Alert } from 'react-native';

const dirPath = '/storage/emulated/0/Download/MyExport';
const userFilePath = `${dirPath}/user_credentials.csv`;

// ✅ Request permission (Android only)
const requestStoragePermission = async () => {
  if (Platform.OS === 'android') {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      {
        title: 'Storage Permission',
        message: 'The app needs access to save user credentials to your storage.',
        buttonPositive: 'OK',
      }
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  }
  return true;
};

// ✅ Save user credentials during sign-up
export const saveUserCredentials = async (username, password) => {
  try {
    if (!username || !password) {
      Alert.alert('Error', 'Username and password are required');
      return;
    }

    const hasPermission = await requestStoragePermission();
    if (!hasPermission) {
      Alert.alert('Permission denied', 'Cannot write credentials to storage');
      return;
    }

    const exists = await RNFS.exists(userFilePath);
    if (!exists) {
      await RNFS.mkdir(dirPath);
      await RNFS.writeFile(userFilePath, 'username,password\n', 'utf8');
    }

    // 🔁 Prevent duplicate usernames
    const existing = await RNFS.readFile(userFilePath, 'utf8');
    if (existing.includes(`${username},`)) {
      Alert.alert('Signup Failed', 'Username already exists');
      return;
    }

    const line = `"${username}","${password}"\n`;
    await RNFS.appendFile(userFilePath, line, 'utf8');
    console.log('✅ Credentials saved successfully');
    Alert.alert('Signup Success', 'Account created. Please login.');
  } catch (error) {
    console.error('❌ Save Error:', error.message);
    Alert.alert('Save Error', error.message);
  }
};

// ✅ Validate login credentials
export const validateUserCredentials = async (username, password) => {
  try {
    if (!username || !password) return false;

    const exists = await RNFS.exists(userFilePath);
    if (!exists) return false;

    const data = await RNFS.readFile(userFilePath, 'utf8');
    const lines = data.split('\n').slice(1); // Skip header

    for (let line of lines) {
      if (!line.trim()) continue;
      const [user, pass] = line.replace(/"/g, '').trim().split(',');
      if (user === username && pass === password) return true;
    }
    return false;
  } catch (error) {
    console.error('❌ Validation Error:', error.message);
    return false;
  }
};
