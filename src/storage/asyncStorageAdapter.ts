import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppError } from '@/models/errors';

export async function getStoredJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch (error) {
    throw new AppError('STORAGE_ERROR', `Failed to read local storage for ${key}`, error);
  }
}

export async function setStoredJson<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    throw new AppError('STORAGE_ERROR', `Failed to save local storage for ${key}`, error);
  }
}

export async function removeStoredKey(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    throw new AppError('STORAGE_ERROR', `Failed to remove local storage for ${key}`, error);
  }
}

export async function simulateLatency(ms = 160): Promise<void> {
  if (process.env.NODE_ENV === 'test') return;
  await new Promise((resolve) => setTimeout(resolve, ms));
}
