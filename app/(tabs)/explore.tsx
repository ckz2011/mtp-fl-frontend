import React, { useState } from 'react';
import { StyleSheet, View, Button, ActivityIndicator, Text } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as DocumentPicker from 'expo-document-picker';

import ParallaxScrollView from '@/components/ParallaxScrollView';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';

export default function TabTwoScreen() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const pickFile = async () => {
    let result = await DocumentPicker.getDocumentAsync({
      type: 'application/octet-stream',
    });

    if (result.type === 'success') {
      updateWeights(result.uri);
    }
  };

  const updateWeights = async (uri) => {
    setLoading(true);
    setMessage(null);

    let localUri = uri;
    let filename = localUri.split('/').pop();
    let match = /\.(\w+)$/.exec(filename);
    let type = match ? `application/${match[1]}` : `application`;

    let formData = new FormData();
    formData.append('weights_path', { uri: localUri, name: filename, type });

    try {
      let response = await fetch('http://192.168.1.12:5002/update_weights', {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      let result = await response.json();
      setMessage(result.message || 'Weights updated successfully');
    } catch (error) {
      console.error(error);
      setMessage('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
      headerImage={<Ionicons size={310} name="code-slash" style={styles.headerImage} />}
    >
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Federated Learning Tools</ThemedText>
      </ThemedView>
      <ThemedText>Use this screen to update weights manually</ThemedText>
      <View style={styles.buttonContainer}>
        <Button title="Pick Weight File" onPress={pickFile} />
        {loading && <ActivityIndicator size="large" color="#0000ff" />}
        {message && <Text style={styles.messageText}>{message}</Text>}
      </View>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  buttonContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  messageText: {
    marginTop: 10,
    fontSize: 16,
    color: '#ff0000',
  },
});
