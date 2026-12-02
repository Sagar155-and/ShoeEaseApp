import React, { useState } from 'react';
import { View, Text, Button } from 'react-native';
import { storage } from '../../../../core/storage/async_storage';

export default function StorageTestScreen() {
  const [username, setUsername] = useState('');

  const saveUsername = async () => {
    await storage.set('username', 'Sagar');
    console.log('Username saved!');
  };

  const getUsername = async () => {
    const savedUsername = await storage.get('username');

    console.log('Retrieved username:', savedUsername);
    setUsername(savedUsername ?? '');
  };

  return (
    <View style={{ padding: 20, gap: 15 }}>
      <Button title="Save Username" onPress={saveUsername} />

      <Button title="Get Username" onPress={getUsername} />

      <Text>Username: {username}</Text>
    </View>
  );
}