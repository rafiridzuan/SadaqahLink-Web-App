import { get, ref, child } from 'firebase/database';
import { rtdb } from './firebase';
import type { Donation } from './types';

export async function getAllDonations(): Promise<Donation[]> {
  try {
    const dbRef = ref(rtdb);
    const snapshot = await get(child(dbRef, 'transactions'));
    if (snapshot.exists()) {
      const data = snapshot.val();
      // Convert the object of objects into an array of objects
      return Object.keys(data).map(key => ({
        id: key,
        ...data[key]
      }));
    } else {
      console.log("No data available");
      return [];
    }
  } catch (error) {
    console.error("Error fetching donations:", error);
    return [];
  }
}
