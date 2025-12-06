import { useState, useEffect, useRef, useCallback } from 'react';
import { Alert } from 'react-native';
import { AVPlaybackStatus } from 'expo-av';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';
import { AudioService } from '../services/audioService';
import { AudioMixer, getOutputPath } from '../services/audioMixer';
import { LyricLine, parseSRT } from '../utils/srtParser';
import { requestAudioPermissions } from '../utils/permissions';

type KaraokeStatus = 'idle' | 'loading' | 'ready' | 'playing' | 'processing' | 'completed' | 'error';

interface UseKaraokeReturn {
  status: KaraokeStatus;
  lyrics: LyricLine[];
  currentTime: number;
  currentLyricIndex: number;
  duration: number;
  recordingUri: string | null;
  mixedUri: string | null;
  error: string | null;
  start: () => Promise<void>;
  stop: () => Promise<void>;
  reset: () => Promise<void>;
}

export const useKaraoke = (): UseKaraokeReturn => {
  const [status, setStatus] = useState<KaraokeStatus>('idle');
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [currentLyricIndex, setCurrentLyricIndex] = useState(-1);
  const [duration, setDuration] = useState(0);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [mixedUri, setMixedUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const audioServiceRef = useRef<AudioService>(new AudioService());
  const audioMixerRef = useRef<AudioMixer>(new AudioMixer());
  
  // Load lyrics on mount
  useEffect(() => {
    loadLyrics();
  }, []);
  
  useEffect(() => {
    if (lyrics.length === 0) return;
    
    const index = lyrics.findIndex(
      (lyric) => currentTime >= lyric.startTime && currentTime <= lyric.endTime
    );
    
    setCurrentLyricIndex(index);
  }, [currentTime, lyrics]);
  
  /**
   * Load and parse SRT lyrics file
   */
  const loadLyrics = async () => {
    try {
      setStatus('loading');
      
      const lyricsModule = require('../../assets/lyrics.srt');
      const asset = Asset.fromModule(lyricsModule);
      
      if (!asset.downloaded) {
        await asset.downloadAsync();
      }
      
      if (!asset.localUri) {
        throw new Error('Failed to load lyrics file');
      }
      
      const srtContent = await FileSystem.readAsStringAsync(asset.localUri);
      const parsedLyrics = parseSRT(srtContent);
      
      setLyrics(parsedLyrics);
      setStatus('ready');
    } catch (err) {
      console.error('Error loading lyrics:', err);
      setError('Şarkı sözleri yüklenirken hata oluştu');
      setStatus('error');
    }
  };
  
  const onPlaybackStatusUpdate = useCallback((playbackStatus: AVPlaybackStatus) => {
    if (!playbackStatus.isLoaded) return;
    
    setCurrentTime(playbackStatus.positionMillis);
    
    if (playbackStatus.durationMillis) {
      setDuration(playbackStatus.durationMillis);
    }
    
    if (playbackStatus.didJustFinish) {
      stop();
    }
  }, []);
  
  /**
   * Start karaoke session
   */
  const start = async () => {
    try {
      // Request permissions
      const hasPermission = await requestAudioPermissions();
      if (!hasPermission) {
        setError('Mikrofon izni gerekli');
        return;
      }
      
      setStatus('loading');
      setError(null);
      setCurrentTime(0);
      setCurrentLyricIndex(-1);
      
      // Load music
      const musicModule = require('../../assets/song.mp3');
      const musicAsset = Asset.fromModule(musicModule);
      
      if (!musicAsset.downloaded) {
        await musicAsset.downloadAsync();
      }
      
      if (!musicAsset.localUri) {
        throw new Error('Müzik dosyası yüklenemedi');
      }
      
      const audioService = audioServiceRef.current;
      await audioService.loadMusic(musicAsset.localUri);
      
      audioService.setOnPlaybackStatusUpdate(onPlaybackStatusUpdate);
      
      const { recordingUri: uri } = await audioService.startPlaybackAndRecording();
      
      setRecordingUri(uri);
      setStatus('playing');
    } catch (err) {
      console.error('Error starting karaoke:', err);
      setError('Karaoke başlatılırken hata oluştu');
      setStatus('error');
      Alert.alert('Hata', 'Karaoke başlatılırken bir hata oluştu.');
    }
  };
  
  /**
   * Stop karaoke session
   */
  const stop = async () => {
    try {
      setStatus('processing');
      
      const audioService = audioServiceRef.current;
      const uri = await audioService.stop();
      
      if (uri) {
        setRecordingUri(uri);
        await processRecording(uri);
      }
    } catch (err) {
      console.error('Error stopping karaoke:', err);
      setError('Durdurma sırasında hata oluştu');
      setStatus('error');
    }
  };
  
  /**
   * Process and mix the recording
   */
  const processRecording = async (voiceUri: string) => {
    try {
      setStatus('processing');
      
      // Get music URI
      const musicModule = require('../../assets/song.mp3');
      const musicAsset = Asset.fromModule(musicModule);
      
      if (!musicAsset.downloaded) {
        await musicAsset.downloadAsync();
      }
      
      if (!musicAsset.localUri) {
        throw new Error('Müzik dosyası bulunamadı');
      }
      
      // Mix audio files
      const outputPath = getOutputPath('karaoke_mix.m4a');
      const mixer = audioMixerRef.current;
      
      const mixedPath = await mixer.mixAudioFiles(
        musicAsset.localUri,
        voiceUri,
        outputPath
      );
      
      setMixedUri(mixedPath);
      setStatus('completed');
      
      Alert.alert(
        'Tamamlandı! 🎉',
        'Karaoke kaydınız hazır! Şimdi paylaşabilir veya indirebilirsiniz.',
        [{ text: 'Tamam' }]
      );
    } catch (err) {
      console.error('Error processing recording:', err);
      setError('Ses birleştirme sırasında hata oluştu');
      setStatus('error');
      Alert.alert('Hata', 'Ses dosyaları birleştirilirken bir hata oluştu.');
    }
  };
  
  /**
   * Reset to initial state
   */
  const reset = async () => {
    try {
      const audioService = audioServiceRef.current;
      await audioService.cleanup();
      
      setStatus('ready');
      setCurrentTime(0);
      setCurrentLyricIndex(-1);
      setRecordingUri(null);
      setMixedUri(null);
      setError(null);
    } catch (err) {
      console.error('Error resetting:', err);
    }
  };
  
  return {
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
  };
};
