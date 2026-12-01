// What the last exports said, kept in memory for the widget and the scene
// action. The device states themselves live in Gladys; after a restart this is
// empty until the next export.
export const lastValues = new Map(); // metric key -> { value, date }
export const seenWorkouts = new Set(); // workout ids already announced
export const sync = { receivedAt: null }; // Date of the last export

const MAX_SEEN_WORKOUTS = 500;

export function rememberWorkout(id) {
  if (seenWorkouts.has(id)) return false;
  if (seenWorkouts.size >= MAX_SEEN_WORKOUTS) {
    seenWorkouts.delete(seenWorkouts.values().next().value);
  }
  seenWorkouts.add(id);
  return true;
}
