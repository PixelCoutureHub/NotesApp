import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Network from 'expo-network';
import { Category } from './types';

const NOTES_CACHE_KEY = '@notes_cache';
const SOURCE_URL = 'https://notes-source.vercel.app/notes.json';

export const fetchCategories = async (): Promise<Category[]> => {
  try {
    const network = await Network.getNetworkStateAsync();
    const isConnected = network.isConnected;

    if (!isConnected) {
      const cached = await AsyncStorage.getItem(NOTES_CACHE_KEY);
      if (cached) return JSON.parse(cached);
      throw new Error('Offline and no cache available.');
    }

    const response = await fetch(SOURCE_URL);
    if (!response.ok) throw new Error('Failed to fetch categories');

    const data = await response.json();
    await AsyncStorage.setItem(NOTES_CACHE_KEY, JSON.stringify(data.categories));
    return data.categories;
  } catch (err) {
    console.error(err);
    const cached = await AsyncStorage.getItem(NOTES_CACHE_KEY);
    if (cached) return JSON.parse(cached);
    throw err;
  }
};
