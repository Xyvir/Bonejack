/**
 * Web Vibration API Haptic Feedback Utilities for BONEJACK
 * Provides subtle tactile feedback for game actions.
 */

// Helper function to safely invoke navigator.vibrate
const triggerVibration = (pattern: number | number[]) => {
  if (typeof window !== 'undefined' && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore vibration errors (e.g., unsupported device or permission blocked)
    }
  }
};

/**
 * Subtle feedback when drawing a tile from the boneyard.
 */
export const triggerDrawTileHaptic = () => {
  triggerVibration(12);
};

/**
 * Warning vibration pattern when active pip total reaches >= 22 (bust).
 */
export const triggerBustHaptic = () => {
  triggerVibration([40, 50, 40]);
};

/**
 * Haptic feedback pattern when successfully scoring a hand.
 */
export const triggerScoreHandHaptic = () => {
  triggerVibration([60, 50, 25]);
};

/**
 * Special 5-pulse medium speed haptic feedback pattern when scoring a Bonejack.
 */
export const triggerBonejackHaptic = () => {
  triggerVibration([30, 40, 30, 40, 30, 40, 30, 40, 30]);
};

/**
 * Haptic feedback pattern when blocking/sacrificing a slot after a bust.
 */
export const triggerBlockHaptic = () => {
  triggerVibration([20, 40, 35, 40, 65]);
};

/**
 * Subtle snap feedback when locking a tile.
 */
export const triggerLockTileHaptic = () => {
  triggerVibration([15, 25, 15]);
};
