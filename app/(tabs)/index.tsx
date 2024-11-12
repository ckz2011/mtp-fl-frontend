import React, { useState } from "react";
import {
  StyleSheet,
  View,
  SafeAreaView,
  Text,
  Button,
  Image,
  ActivityIndicator
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Badge } from "react-native-elements";

import { HelloWave } from "@/components/HelloWave";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";

import * as ImagePicker from "expo-image-picker";

export default function HomeScreen() {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showUploadImageButton, setShowImageButton] = useState(false);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      setShowImageButton(true);
    }
  };

  const uploadImage = async () => {
    if (!image) {
      alert("Please select an image first.");
      return;
    }

    setLoading(true);
    let localUri = image;
    let filename = localUri.split('/').pop();
    let match = /\.(\w+)$/.exec(filename);
    let type = match ? `image/${match[1]}` : `image`;

    let formData = new FormData();
    formData.append('file', { uri: localUri, name: filename, type });

    try {
      let response = await fetch('http://192.168.1.12:5002/predict', {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      let result = await response.json();
      setResult(result);
      // setImage(null);
      setShowImageButton(false);
    } catch (error) {
      console.error(error);
      alert('An error occurred. Please try again.');
      setShowImageButton(false);
    } finally {
      setLoading(false);
      setShowImageButton(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={["#8e44ad", "#3498db"]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={styles.headerText}>A Localised Diagnosis Application</Text>
        {/* Add Badge to indicate app is in development */}
        <Badge
          value="In Development Phase. Only for Academic Purposes."
          badgeStyle={styles.badge}
          textStyle={styles.badgeText}
        />
      </LinearGradient>
      <ThemedView style={styles.contentContainer}>
        <ThemedView style={styles.titleContainer}>
          <ThemedText type="title">Welcome</ThemedText>
          <HelloWave />
        </ThemedView>
        <View style={styles.container}>
          <Button title="Pick an image from camera roll" onPress={pickImage} />
          <View>
            {image && <Image source={{ uri: image }} style={styles.image} />}
          </View>
          {image && showUploadImageButton && <Button title="Upload Image" onPress={uploadImage} />}
          {loading && <ActivityIndicator size="large" color="#0000ff" />}
          {result && (
            <View style={styles.resultContainer}>
              <Text style={styles.resultText}>{result.result}</Text>
              <Text style={styles.resultText}>
                Confidence: {result.confidence}%
              </Text>
            </View>
          )}
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  header: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  badge: {
    marginTop: 10,
    backgroundColor: "orange",
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
  },
  contentContainer: {
    flex: 1,
    padding: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
  },
  image: {
    width: 300,
    height: 300,
    resizeMode: 'contain',
    marginVertical: 16,
  },
  resultContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  resultText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
