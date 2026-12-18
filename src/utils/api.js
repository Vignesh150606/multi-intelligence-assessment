export const cloudflareDemo = import.meta.env.MODE === 'cloudflare';
export const assessmentApi = cloudflareDemo ? '' : 'http://localhost:3001';
export const textbookApi = cloudflareDemo ? '' : 'http://localhost:8000';

export async function loadDemoCurriculum(signal) {
  const response = await fetch('/curriculum/application-software.json', { signal });
  if (!response.ok) throw new Error('Could not load the demo curriculum');
  return response.json();
}
