export async function searchExercises(query: string) {
  const res = await fetch(`/api/exercises?q=${query}`);
  return res.json();
}