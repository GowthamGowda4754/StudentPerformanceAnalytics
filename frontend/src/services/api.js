const API_BASE_URL = "http:" + "//" + "localhost:8080" + "/api";

export function getSession() {
  const savedSession = localStorage.getItem("studentAnalyticsSession");

  if (!savedSession) return null;

  try {
    return JSON.parse(savedSession);
  } catch {
    localStorage.removeItem("studentAnalyticsSession");
    return null;
  }
}

export function saveSession(session) {
  localStorage.setItem("studentAnalyticsSession", JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem("studentAnalyticsSession");
}

export async function loginUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed. Check your credentials.");
  }

  saveSession(data);
  return data;
}

export async function apiFetch(endpoint, options = {}) {
  const session = getSession();

  const headers = {
    ...(options.headers || {}),
  };

  if (session?.token) {
    headers.Authorization = `Bearer ${session.token}`;
  }

  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    clearSession();
    window.dispatchEvent(new Event("auth-expired"));
  }

  return response;
}
