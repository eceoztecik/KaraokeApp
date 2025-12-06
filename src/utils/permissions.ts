import { Audio } from 'expo-av';
import { Alert, Platform } from 'react-native';

export const requestAudioPermissions = async (): Promise<boolean> => {
  try {
    if (Platform.OS === 'android' || Platform.OS === 'ios') {
      const { status } = await Audio.requestPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'İzin Gerekli',
          'Karaoke uygulamasının çalışması için mikrofon izni gereklidir.',
          [{ text: 'Tamam' }]
        );
        return false;
      }
    }
    
    // Configure audio mode for recording and playback
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });
    
    return true;
  } catch (error) {
    console.error('Error requesting audio permissions:', error);
    Alert.alert(
      'Hata',
      'Ses izinleri alınırken bir hata oluştu.',
      [{ text: 'Tamam' }]
    );
    return false;
  }
};
