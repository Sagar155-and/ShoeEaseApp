import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
    set: async(key :string , value :string):Promise<void> =>{
        await AsyncStorage.setItem(key,value);
    },

    get: async(key:string):Promise<string | null> =>{
        return await AsyncStorage.getItem(key);
    },
    
    remove: async (key: string): Promise<void> => {
    await AsyncStorage.removeItem(key);
  },
}