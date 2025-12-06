import { Audio, AVPlaybackStatus } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';

export class AudioService {
  private sound: Audio.Sound | null = null;
  private recording: Audio.Recording | null = null;
  
  /**
   * Load and prepare the music file
   */
  async loadMusic(musicUri: string): Promise<Audio.Sound> {
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: musicUri },
        { 
          shouldPlay: false,
          progressUpdateIntervalMillis: 100,
        }
      );
      
      this.sound = sound;
      return sound;
    } catch (error) {
      console.error('Error loading music:', error);
      throw error;
    }
  }
  
  async startPlaybackAndRecording(): Promise<{
    sound: Audio.Sound;
    recording: Audio.Recording;
    recordingUri: string;
  }> {
    if (!this.sound) {
      throw new Error('Music not loaded. Call loadMusic() first.');
    }
    
    try {
      // Prepare recording
      const recordingOptions: Audio.RecordingOptions = {
        android: {
          extension: '.m4a',
          outputFormat: Audio.AndroidOutputFormat.MPEG_4,
          audioEncoder: Audio.AndroidAudioEncoder.AAC,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
        },
        ios: {
          extension: '.m4a',
          outputFormat: Audio.IOSOutputFormat.MPEG4AAC,
          audioQuality: Audio.IOSAudioQuality.HIGH,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: {
          mimeType: 'audio/webm',
          bitsPerSecond: 128000,
        },
      };
      
      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(recordingOptions);
      
      // Start both simultaneously
      await this.sound.playAsync();
      await recording.startAsync();
      
      this.recording = recording;
      
      const uri = recording.getURI() || '';
      
      return {
        sound: this.sound,
        recording,
        recordingUri: uri,
      };
    } catch (error) {
      console.error('Error starting playback and recording:', error);
      throw error;
    }
  }
  
  async stop(): Promise<string | null> {
    try {
      let recordingUri: string | null = null;
      
      // Stop recording first
      if (this.recording) {
        await this.recording.stopAndUnloadAsync();
        recordingUri = this.recording.getURI();
        this.recording = null;
      }
      
      // Stop playback
      if (this.sound) {
        await this.sound.stopAsync();
        await this.sound.unloadAsync();
        this.sound = null;
      }
      
      return recordingUri;
    } catch (error) {
      console.error('Error stopping audio:', error);
      throw error;
    }
  }
  
  async pause(): Promise<void> {
    try {
      if (this.sound) {
        await this.sound.pauseAsync();
      }
      
      if (this.recording) {
        await this.recording.pauseAsync();
      }
    } catch (error) {
      console.error('Error pausing audio:', error);
      throw error;
    }
  }
  
  async resume(): Promise<void> {
    try {
      if (this.sound) {
        await this.sound.playAsync();
      }
      
      if (this.recording) {
        await this.recording.startAsync();
      }
    } catch (error) {
      console.error('Error resuming audio:', error);
      throw error;
    }
  }
  
  async getCurrentPosition(): Promise<number> {
    if (!this.sound) return 0;
    
    try {
      const status = await this.sound.getStatusAsync();
      if (status.isLoaded) {
        return status.positionMillis;
      }
      return 0;
    } catch (error) {
      console.error('Error getting position:', error);
      return 0;
    }
  }
  
  setOnPlaybackStatusUpdate(callback: (status: AVPlaybackStatus) => void): void {
    if (this.sound) {
      this.sound.setOnPlaybackStatusUpdate(callback);
    }
  }
  
  /**
   * Cleanup resources
   */
  async cleanup(): Promise<void> {
    await this.stop();
  }
}
