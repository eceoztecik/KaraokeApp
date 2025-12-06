export interface LyricLine {
  index: number;
  startTime: number;
  endTime: number;
  text: string;
}

/**
 * Converts SRT timestamp
 */
const timeToMs = (timeStr: string): number => {
  const [time, ms] = timeStr.split(',');
  const [hours, minutes, seconds] = time.split(':').map(Number);
  
  return (
    hours * 3600000 +
    minutes * 60000 +
    seconds * 1000 +
    Number(ms)
  );
};

export const parseSRT = (srtContent: string): LyricLine[] => {
  const normalized = srtContent.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  
  const blocks = normalized.trim().split(/\n\n+/);
  
  const lyrics: LyricLine[] = [];
  
  for (const block of blocks) {
    const lines = block.split('\n');
    
    if (lines.length < 3) continue;
    
    const index = parseInt(lines[0], 10);
    const [startStr, endStr] = lines[1].split(' --> ');
    const text = lines.slice(2).join(' ').trim();
    
    if (!isNaN(index) && startStr && endStr && text) {
      lyrics.push({
        index,
        startTime: timeToMs(startStr.trim()),
        endTime: timeToMs(endStr.trim()),
        text,
      });
    }
  }
  
  return lyrics;
};

/**
 * Finds the current lyric index based on current playback time
 */
export const getCurrentLyricIndex = (
  lyrics: LyricLine[],
  currentTimeMs: number
): number => {
  return lyrics.findIndex(
    (lyric) => currentTimeMs >= lyric.startTime && currentTimeMs <= lyric.endTime
  );
};
