import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import { LyricsDisplay } from './LyricsDisplay';
import { ControlPanel } from './ControlPanel';
import { ProgressBar } from './ProgressBar';
import { useKaraoke } from '../hooks/useKaraoke';

export const KaraokeScreen: React.FC = () => {
  const {
    status,
    lyrics,
    currentTime,
    currentLyricIndex,
    duration,
    recordingUri,
    mixedUri,
    error,
    start,
    stop,
    reset,
  } = useKaraoke();
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f0f1e" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🎤 Karaoke App</Text>
        <Text style={styles.subtitle}>Şarkıyla birlikte söyle!</Text>
      </View>
      
      {/* Error Message */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
        </View>
      )}
      
      {/* Lyrics Display */}
      <View style={styles.lyricsContainer}>
        <LyricsDisplay 
          lyrics={lyrics} 
          currentIndex={currentLyricIndex}
          currentTime={currentTime}
        />
      </View>
      
      {/* Progress Bar */}
      {(status === 'playing' || status === 'completed') && (
        <ProgressBar currentTime={currentTime} duration={duration} />
      )}
      
      {/* Control Panel */}
      <View style={styles.controlsContainer}>
        <ControlPanel
          status={status}
          recordingUri={recordingUri}
          mixedUri={mixedUri}
          onStart={start}
          onStop={stop}
          onReset={reset}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1e',
  },
  header: {
    paddingTop: 20,
    paddingBottom: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#8f8f8f',
    fontWeight: '500',
  },
  errorContainer: {
    backgroundColor: 'rgba(255, 118, 117, 0.2)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ff7675',
  },
  errorText: {
    color: '#ff7675',
    fontSize: 14,
    fontWeight: '600',
  },
  lyricsContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  controlsContainer: {
    paddingBottom: 20,
  },
});
