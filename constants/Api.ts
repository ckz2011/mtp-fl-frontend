// Address of the federated-learning server (mtp-fl-disease-detection).
// Set EXPO_PUBLIC_API_URL in a .env file, e.g. EXPO_PUBLIC_API_URL=http://192.168.1.12:5002
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:5002";
