import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, Alert } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';

type KaraokeStatus = 'idle' | 'loading' | 'ready' | 'playing' | 'processing' | 'completed' | 'error';

interface ControlPanelProps {
  status: KaraokeStatus;
  recordingUri: string | null;
  mixedUri: string | null;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  status,
  recordingUri,
  mixedUri,
  onStart,
  onStop,
  onReset,
}) => {
  /**
   * Share file via system share dialog (WhatsApp, AirDrop, etc.)
   */
  const handleShare = async (uri: string, title: string) => {
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      
      if (!isAvailable) {
        Alert.alert('Hata', 'Paylaşım bu cihazda desteklenmiyor.');
        return;
      }
      
      await Sharing.shareAsync(uri, {
        dialogTitle: title,
        mimeType: 'audio/mp4',
        UTI: 'public.audio',
      });
    } catch (error) {
      console.error('Error sharing file:', error);
      Alert.alert('Hata', 'Dosya paylaşılırken bir hata oluştu.');
    }
  };
  
  /**
   * "Save" - Shows file location info to user
   */
  const handleSaveInfo = (filename: string) => {
    Alert.alert(
      'Dosya Kaydedildi! 💾',
      `${filename} kaydedildi.\n\nDosya konumu:\n${FileSystem.documentDirectory}${filename}\n\nPaylaş butonunu kullanarak dosyayı WhatsApp, AirDrop veya diğer uygulamalara gönderebilirsiniz.`,
      [{ text: 'Tamam' }]
    );
  };
  
  const renderMainButton = () => {
    if (status === 'loading' || status === 'processing') {
      return (
        <View style={[styles.button, styles.primaryButton, styles.disabledButton]}>
          <ActivityIndicator color="#fff" size="small" />
          <Text style={styles.buttonText}>
            {status === 'loading' ? 'Hazırlanıyor...' : 'İşleniyor...'}
          </Text>
        </View>
      );
    }
    
    if (status === 'playing') {
      return (
        <TouchableOpacity
          style={[styles.button, styles.dangerButton]}
          onPress={onStop}
        >
          <Text style={styles.buttonText}>⏹ Durdur</Text>
        </TouchableOpacity>
      );
    }
    
    if (status === 'completed') {
      return (
        <TouchableOpacity
          style={[styles.button, styles.successButton]}
          onPress={onReset}
        >
          <Text style={styles.buttonText}>🔄 Yeniden Başla</Text>
        </TouchableOpacity>
      );
    }
    
    return (
      <TouchableOpacity
        style={[
          styles.button,
          styles.primaryButton,
          (status === 'idle' || status === 'error') && styles.disabledButton,
        ]}
        onPress={onStart}
        disabled={status === 'idle' || status === 'error'}
      >
        <Text style={styles.buttonText}>▶ Başlat</Text>
      </TouchableOpacity>
    );
  };
  
  return (
    <View style={styles.container}>
      {/* Main Action Button */}
      <View style={styles.mainButtonContainer}>
        {renderMainButton()}
      </View>
      
      {/* File Actions */}
      {status === 'completed' && (
        <View style={styles.shareButtonsContainer}>
          <Text style={styles.sectionTitle}>🎤 Ses Kaydınız</Text>
          
          {recordingUri && (
            <View style={styles.fileActions}>
              <TouchableOpacity
                style={[styles.button, styles.secondaryButton, styles.halfButton]}
                onPress={() => handleSaveInfo('voice.m4a')}
              >
                <Text style={styles.buttonText}>💾 Dosyalarda</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.button, styles.secondaryButton, styles.halfButton]}
                onPress={() => handleShare(recordingUri, 'Karaoke - Ses Kaydım')}
              >
                <Text style={styles.buttonText}>📤 Paylaş</Text>
              </TouchableOpacity>
            </View>
          )}
          
          <Text style={styles.sectionTitle}>🎵 Karaoke Mix</Text>
          
          {mixedUri && (
            <View style={styles.fileActions}>
              <TouchableOpacity
                style={[styles.button, styles.accentButton, styles.halfButton]}
                onPress={() => handleSaveInfo('karaoke_mix.m4a')}
              >
                <Text style={styles.buttonText}>💾 Dosyalarda</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.button, styles.accentButton, styles.halfButton]}
                onPress={() => handleShare(mixedUri, 'Karaoke Mix')}
              >
                <Text style={styles.buttonText}>📤 Paylaş</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
      
      {/* Status Text */}
      <Text style={styles.statusText}>
        {getStatusText(status)}
      </Text>
    </View>
  );
};

const getStatusText = (status: KaraokeStatus): string => {
  switch (status) {
    case 'idle':
      return 'Şarkı sözleri yükleniyor...';
    case 'loading':
      return 'Hazırlanıyor...';
    case 'ready':
      return 'Başlamaya hazır! 🎤';
    case 'playing':
      return '🎵 Şarkı çalıyor - Mikrofona konuş!';
    case 'processing':
      return 'Ses dosyaları birleştiriliyor...';
    case 'completed':
      return '✅ Tamamlandı! Dosyalarını paylaşabilirsin.';
    case 'error':
      return '❌ Bir hata oluştu. Tekrar dene.';
    default:
      return '';
  }
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  mainButtonContainer: {
    marginBottom: 16,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  primaryButton: {
    backgroundColor: '#00d2ff',
  },
  secondaryButton: {
    backgroundColor: '#6c5ce7',
  },
  accentButton: {
    backgroundColor: '#a29bfe',
  },
  successButton: {
    backgroundColor: '#00b894',
  },
  dangerButton: {
    backgroundColor: '#ff7675',
  },
  disabledButton: {
    backgroundColor: '#636e72',
    opacity: 0.6,
  },
  halfButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  shareButtonsContainer: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#dfe6e9',
    marginTop: 12,
    marginBottom: 8,
    marginLeft: 4,
  },
  fileActions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  statusText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#dfe6e9',
    marginTop: 12,
    fontWeight: '500',
  },
});
