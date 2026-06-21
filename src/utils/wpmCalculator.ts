/** Standard WPM: (characters typed / 5) / minutes */
export function calculateWPM(wordsTyped: number, elapsedSeconds: number): number {
  if (elapsedSeconds <= 0) return 0;
  const minutes = elapsedSeconds / 60;
  return Math.round(wordsTyped / minutes);
}

/** Accuracy as percentage 0-100 */
export function calculateAccuracy(correctKeystrokes: number, totalKeystrokes: number): number {
  if (totalKeystrokes === 0) return 100;
  return Math.round((correctKeystrokes / totalKeystrokes) * 100);
}

/** Star rating: 1-3 based on WPM, accuracy, and time performance */
export function calculateStars(
  wpm: number,
  accuracy: number,
  timeLimit: number,
  timeTaken: number
): number {
  let stars = 0;
  // WPM threshold (scale by difficulty expectation)
  if (wpm >= 30) stars++;
  if (wpm >= 50) stars++;
  // Accuracy threshold
  if (accuracy >= 90) stars++;
  if (accuracy >= 97) stars++;
  // Speed bonus
  const timeRatio = timeTaken / timeLimit;
  if (timeRatio < 0.5) stars++;

  return Math.min(3, Math.max(1, Math.floor(stars / 2)));
}

/** Score: combines WPM, accuracy, and max combo */
export function calculateScore(wpm: number, accuracy: number, maxCombo: number): number {
  return Math.round(wpm * 10 + accuracy * 5 + maxCombo * 50);
}
