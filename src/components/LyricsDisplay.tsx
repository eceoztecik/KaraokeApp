import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LyricLine } from '../utils/srtParser';

interface LyricsDisplayProps {
  lyrics: LyricLine[];
  currentIndex: number;
  currentTime: number;
}

export const LyricsDisplay: React.FC<LyricsDisplayProps> = ({ lyrics, currentIndex, currentTime }) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const lyricRefs = useRef<{ [key: number]: View | null }>({});
  
  const visibleRange = 4;
  
  // Auto-scroll to keep current lyric at the top
  useEffect(() => {
    if (currentIndex >= 0 && lyricRefs.current[currentIndex]) {
      // Small delay to ensure layout is ready
      setTimeout(() => {
        lyricRefs.current[currentIndex]?.measureLayout(
          scrollViewRef.current as any,
          (x, y) => {
            // Scroll so current lyric is near the top
            scrollViewRef.current?.scrollTo({
              y: Math.max(0, y - 50),
              animated: true,
            });
          },
          () => {}
        );
      }, 50);
    }
  }, [currentIndex]);
  
  const getCharacterColors = (text: string) => {
    if (currentIndex < 0 || currentIndex >= lyrics.length) {
      return text.split('').map(() => '#8f8f8f');
    }
    
    const lyric = lyrics[currentIndex];
    const progress = Math.max(0, Math.min(1, 
      (currentTime - lyric.startTime) / (lyric.endTime - lyric.startTime)
    ));
    
    const characters = text.split('');
    const totalChars = characters.length;
    const highlightedChars = Math.floor(progress * totalChars);
    
    return characters.map((_, index) => 
      index < highlightedChars ? '#ffffff' : '#666666'
    );
  };
  
  return (
    <View style={styles.container}>
      <ScrollView 
        ref={scrollViewRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        scrollEnabled={true}
      >
        {lyrics.length === 0 ? (
          <Text style={styles.emptyText}>Şarkı sözleri yükleniyor...</Text>
        ) : (
          lyrics.map((lyric, index) => {
            const isCurrent = index === currentIndex;
            const isPast = index < currentIndex;
            const isFuture = index > currentIndex;
            const distance = Math.abs(index - currentIndex);
            
            const isVisible = (isPast && distance <= 1) || 
                             isCurrent || 
                             (isFuture && distance <= 5);
            
            if (!isVisible) return null;
            
            let opacity = 1;
            if (isPast) {
              opacity = Math.max(0.2, 1 - (distance * 0.2));
            } else if (isFuture) {
              opacity = Math.max(0.4, 1 - (distance * 0.15));
            }
            
            return (
              <View
                key={lyric.index}
                ref={(ref) => lyricRefs.current[index] = ref}
                style={[
                  styles.lyricLine,
                  isCurrent && styles.currentLyricLine,
                ]}
              >
                {isCurrent ? (
                  // Character-by-character colored text for current lyric
                  <Text
                    style={[
                      styles.lyricText,
                      styles.currentLyricText,
                    ]}
                    numberOfLines={3}
                  >
                    {lyric.text.split('').map((char, charIndex) => {
                      const charColors = getCharacterColors(lyric.text);
                      return (
                        <Text
                          key={charIndex}
                          style={{ color: charColors[charIndex] }}
                        >
                          {char}
                        </Text>
                      );
                    })}
                  </Text>
                ) : (
                  // Static text for other lyrics
                  <Text
                    style={[
                      styles.lyricText,
                      { opacity },
                    ]}
                    numberOfLines={3}
                  >
                    {lyric.text}
                  </Text>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginVertical: 20,
  },
  scrollContent: {
    alignItems: 'center',
    paddingTop: 20,   
    paddingBottom: 400,
  },
  lyricLine: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginVertical: 4,
    borderRadius: 8,
    minHeight: 60,
    justifyContent: 'center',
  },
  currentLyricLine: {
    backgroundColor: 'rgba(0, 210, 255, 0.15)',
    borderLeftWidth: 4,
    borderLeftColor: '#00d2ff',
  },
  lyricText: {
    fontSize: 18,
    textAlign: 'center',
    color: '#8f8f8f',
    lineHeight: 26,
  },
  currentLyricText: {
    fontSize: 24,
    fontWeight: '700',
    textShadowColor: 'rgba(0, 210, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  emptyText: {
    fontSize: 16,
    color: '#8f8f8f',
    textAlign: 'center',
  },
});
