// storage.ts
let MMKVStorage: any = null;

console.log("🔧 Memulai inisialisasi MMKV Storage...");

try {
  // Import MMKV secara dinamis untuk menghindari type issues
  const mmkvModule = require("react-native-mmkv");
  MMKVStorage = mmkvModule.MMKV || mmkvModule.default;
  console.log("✅ Modul MMKV berhasil dimuat");
} catch (error) {
  console.warn("⚠️ Modul MMKV tidak dapat dimuat:", error);
}

// Interface untuk storage
interface StorageInterface {
  setString: (key: string, value: string) => void;
  getString: (key: string) => string | undefined;
  delete: (key: string) => void;
  set: (key: string, value: string) => void;
}

// Fallback storage untuk web
const fallbackStorage: StorageInterface = {
  setString: (key: string, value: string) => {
    console.log("💾 Using FALLBACK storage (localStorage)");
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(key, value);
      }
    } catch (e) {
      console.warn("Storage error:", e);
    }
  },
  getString: (key: string) => {
    console.log("📖 Reading from FALLBACK storage (localStorage)");
    try {
      if (typeof localStorage !== "undefined") {
        return localStorage.getItem(key) || undefined;
      }
    } catch (e) {
      console.warn("Storage error:", e);
    }
    return undefined;
  },
  delete: (key: string) => {
    console.log("🗑️ Deleting from FALLBACK storage (localStorage)");
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(key);
      }
    } catch (e) {
      console.warn("Storage error:", e);
    }
  },
  set: (key: string, value: string) => {
    console.log("💾 Setting in FALLBACK storage (localStorage)");
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(key, value);
      }
    } catch (e) {
      console.warn("Storage error:", e);
    }
  },
};

// Initialize MMKV dengan proper handling
let mmkvInstance: any = fallbackStorage;

console.log("🚀 Attempting to initialize MMKV instance...");

try {
  if (MMKVStorage && typeof MMKVStorage === "function") {
    mmkvInstance = new MMKVStorage();
    console.log("✅ MMKV instance created successfully - Using NATIVE storage");
  } else {
    console.log("⚠️ MMKV not available - Using FALLBACK storage");
    mmkvInstance = fallbackStorage;
  }
} catch (error) {
  console.warn("❌ MMKV initialization error:", error);
  console.log("⚠️ Falling back to localStorage");
  mmkvInstance = fallbackStorage;
}

export const storage = mmkvInstance;

// Key untuk menyimpan data sesi (diubah dari user_session)
export const AUTH_TOKEN_KEY = "auth_token";

// Interface untuk user data
interface UserData {
  userId: string;
  email: string;
  token: string;
}

export const saveUserData = (userId: string, email: string, token: string) => {
  const userData: UserData = { userId, email, token };
  storage.set(AUTH_TOKEN_KEY, JSON.stringify(userData));
};

export const getUserData = (): UserData | null => {
  try {
    const data = storage.getString(AUTH_TOKEN_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error getting user data:", error);
  }
  return null;
};

export const clearUserData = () => {
  storage.delete(AUTH_TOKEN_KEY);
};