import RNFS from 'react-native-fs';
import { Alert, PermissionsAndroid, Platform } from 'react-native';

const exportDir = '/storage/emulated/0/Download/MyExport';

export const exportToCsv = async (data, filename) => {
  try {
    if (!data || data.length === 0) {
      Alert.alert('Error', 'No data to export');
      return;
    }

    // Request storage permission for Android < 10
    if (Platform.OS === 'android' && Platform.Version < 29) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: 'Storage Permission',
          message: 'App needs access to your storage to export CSV files.',
          buttonPositive: 'OK',
        }
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert('Permission Denied', 'Cannot export without storage permission');
        return;
      }
    }

    // Ensure the directory exists
    const dirExists = await RNFS.exists(exportDir);
    if (!dirExists) {
      await RNFS.mkdir(exportDir);
    }

    // Create the full path for the file
    const filePath = `${exportDir}/${filename}`;

    // Create CSV content
    const csvHeader = Object.keys(data[0]).join(',') + '\n';
    const csvRows = data.map(row =>
      Object.values(row).map(val => {
        if (Array.isArray(val)) return `"${val.join(';')}"`;
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(',')
    ).join('\n');

    const csvContent = csvHeader + csvRows + '\n';

    // Write (overwrite) the file
    await RNFS.writeFile(filePath, csvContent, 'utf8');

    console.log('✅ CSV exported to:', filePath);
    Alert.alert('Success', `CSV saved to:\n${filePath}`);
  } catch (error) {
    console.error('❌ CSV export failed:', error.message);
    Alert.alert('Export Failed', error.message);
  }
};
