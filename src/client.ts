// src/client.ts
const API_BASE = "http://localhost:8080";

export function resolveToken(): string | null {
  // 1. Check the URL for ?token=...
  const urlParams = new URLSearchParams(window.location.search);
  const urlToken = urlParams.get("token");

  if (urlToken) {
    console.log("✅ Token found in URL!");
    // Save it to BOTH storages to be safe
    sessionStorage.setItem("token", urlToken);
    localStorage.setItem("token", urlToken);
    
    // Remove ?token=... from the URL bar
    const cleanUrl = window.location.pathname;
    window.history.replaceState({}, "", cleanUrl);
    return urlToken;
  }

  // 2. Check sessionStorage (School App)
  const sessToken = sessionStorage.getItem("token");
  if (sessToken) return sessToken;

  // 3. Check localStorage (Bus App)
  const localToken = localStorage.getItem("token");
  if (localToken) return localToken;

  // 4. Nothing found
  console.error("❌ NO TOKEN ANYWHERE! URL, sessionStorage, and localStorage are empty.");
  return null;
}

export async function authFetch(path: string, options: RequestInit = {}) {
  const token = resolveToken();
  const headers = new Headers(options.headers || {});
  
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  
  console.log(`Fetching: ${API_BASE}${path} with token:`, token ? "YES" : "NO");

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error(`❌ Backend Error ${response.status} on ${path}:`, errorText);
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response;
}

export function clearToken() {
  sessionStorage.removeItem("token");
  localStorage.removeItem("token");
}