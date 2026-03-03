const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export async function startInterview(jobDescription: string, jobTitle: string, companyName: string) {
  const res = await fetch(`${API_BASE}/interviews/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jobDescription, jobTitle, companyName }),
  });
  return res.json();
}

export async function sendMessage(interviewId: string, content: string) {
  const res = await fetch(`${API_BASE}/interviews/${interviewId}/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
  return res.json();
}

export async function generateReport(interviewId: string) {
  const res = await fetch(`${API_BASE}/interviews/${interviewId}/report`, {
    method: 'POST',
  });
  return res.json();
}

export async function getHistory() {
  const res = await fetch(`${API_BASE}/history`);
  return res.json();
}

export async function getInterview(id: string) {
  const res = await fetch(`${API_BASE}/interviews/${id}`);
  return res.json();
}
