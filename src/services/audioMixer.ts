import * as FileSystem from 'expo-file-system/legacy';
import { Audio } from 'expo-av';
import { Platform } from 'react-native';


export class AudioMixer {

  async mixAudioFiles(
    musicUri: string,
    voiceUri: string,
    outputPath: string
  ): Promise<string> {
    try {
      if (Platform.OS === 'web') {
        return await this.mixAudioWeb(musicUri, voiceUri, outputPath);
      } else {
       
        return await this.createMixInfoFile(musicUri, voiceUri, outputPath);
      }
    } catch (error) {
      console.error('Error mixing audio:', error);
      throw error;
    }
  }
  
  
  private async mixAudioWeb(
    musicUri: string,
    voiceUri: string,
    outputPath: string
  ): Promise<string> {
    throw new Error('Web audio mixing not fully implemented');
  }
  
  
  private async createMixInfoFile(
    musicUri: string,
    voiceUri: string,
    outputPath: string
  ): Promise<string> {
    
    const mixInfo = {
      musicUri,
      voiceUri,
      timestamp: new Date().toISOString(),
      note: 'Bu dosya bir referans kaydıdır.',
    };
    
    await FileSystem.copyAsync({
      from: voiceUri,
      to: outputPath,
    });
    
    // Save mix info as JSON
    const infoPath = outputPath.replace(/\.[^.]+$/, '_info.json');
    await FileSystem.writeAsStringAsync(infoPath, JSON.stringify(mixInfo, null, 2));
    
    return outputPath;
  }
  
  
  async mixWithFFmpeg(
    musicUri: string,
    voiceUri: string,
    outputPath: string
  ): Promise<string> {
   
    throw new Error(
      'FFmpeg not integrated. For production, install ffmpeg-kit-react-native and implement this method.'
    );
  }
}

export const getOutputPath = (filename: string): string => {
  const docDir = FileSystem.documentDirectory || '';
  return `${docDir}${filename}`;
};
