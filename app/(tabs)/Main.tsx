import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  SafeAreaView,
  Text,
  Button,
  Image,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Badge } from "react-native-elements";
import * as tf from "@tensorflow/tfjs";
import * as tfReactNative from "@tensorflow/tfjs-react-native";

import { HelloWave } from "@/components/HelloWave";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";

import * as ImagePicker from "expo-image-picker";

export default function HomeScreen() {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showUploadImageButton, setShowUploadImageButton] = useState(false);
  const [showInfo, setShowInfo] = useState(true);
  const [localModel, setLocalModel] = useState(null);

  useEffect(() => {
    async function loadModel() {
      await tf.ready();
      const model = await tf.loadLayersModel("model.json");
      setLocalModel(model);
    }
    loadModel();
  }, []);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      setShowUploadImageButton(true);
      setResult(null);
      setShowInfo(false); // Hide the info container once an image is picked
    }
  };

  const uploadImage = async () => {
    if (!image) {
      alert("Please select an image first.");
      return;
    }

    setLoading(true);
    let localUri = image;
    let filename = localUri.split("/").pop();
    let match = /\.(\w+)$/.exec(filename);
    let type = match ? `image/${match[1]}` : `image`;

    let formData = new FormData();
    formData.append("file", { uri: localUri, name: filename, type });

    try {
      let response = await fetch("http://192.168.1.12:5002/predict", {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      let result = await response.json();
      setResult(result);
      setShowUploadImageButton(false);
    } catch (error) {
      console.error(error);
      alert("An error occurred. Please try again.");
      setShowUploadImageButton(false);
    } finally {
      setLoading(false);
      setShowUploadImageButton(false);
    }
  };

  const getLocalConfidenceScore = async () => {
    if (!localModel || !image) {
      alert("Model or image not loaded properly");
      return;
    }

    const img = new Image();
    img.src = image;
    img.onload = async () => {
      const inputTensor = tf.browser.fromPixels(img)
        .resizeNearestNeighbor([224, 224])
        .toFloat()
        .expandDims();

      const prediction = localModel.predict(inputTensor);
      const confidence = prediction.dataSync()[0] * 100;
      return confidence.toFixed(2);
    };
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
        {showInfo && (
          <View style={styles.infoContainer}>
            <Text style={styles.infoText}>
              Proceed to Select an X-Ray Image to detect the presence of Pneumonia. The applications fetches the predictions data from a global server via `/predict` api and also computes the results locally using TensorFlowJS
            </Text>
          </View>
        )}
        <View style={styles.container}>
          <Button
            title="Select an X-Ray to Diagnose for Pneumonia"
            onPress={pickImage}
            style={styles.button}
          />
          <View>
            {image && <Image source={{ uri: image }} style={styles.image} />}
          </View>
          {image && showUploadImageButton && (
            <Button title="Upload Image" onPress={uploadImage} />
          )}
          {loading && <ActivityIndicator size="large" color="#0000ff" />}

          {result && (
            <View style={styles.resultContainer}>
              <Text>Server Result: </Text>
              <Text
                style={[
                  styles.resultText,
                  {
                    color:
                      result.result === "Pneumonia Detected" ? "red" : "green",
                  },
                ]}
              >
                {result.result}
              </Text>
              <Text style={styles.confidenceText}>
                Confidence: {result.confidence}%
              </Text>
            </View>
          )}
          {result && (
            <View style={styles.resultContainer}>
              <Text>Local Result: </Text>
              <Text
                style={[
                  styles.resultText,
                  {
                    color:
                      result.result === "Pneumonia Detected" ? "red" : "green",
                  },
                ]}
              >
                {result.result}
              </Text>
              <Text style={styles.confidenceText}>
                Confidence: {getLocalConfidenceScore()}%
              </Text>
            </View>
          )}
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: "lightblue", // Light blue background
    borderRadius: 25, // Rounded edges
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
  },
  buttonText: {
    color: "white", // Text color
    fontSize: 16,
    fontWeight: "bold",
  },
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
    marginTop: 5,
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
    marginTop: 5,
  },
  image: {
    width: 300, // Width of the image
    height: 300, // Height of the image
    resizeMode: "contain", // Ensures the image is scaled while maintaining its aspect ratio
    marginVertical: 2, // Adds margin above and below the image
    borderRadius: 15, // Round the corners
    alignSelf: "center", // Centers the image horizontally
  },
  resultContainer: {
    marginTop: 10, // Adds space above the result container
    padding: 20, // Simpler padding
    borderRadius: 10, // Rounded corners
    backgroundColor: "#ecf0f1", // Light gray background for the result container
    alignItems: "center", // Centers the content horizontally
    justifyContent: "center", // Centers the content vertically
    maxWidth: 350, // Maximum width to control the container size
    marginHorizontal: 20, // Horizontal margin for better placement
  },
  resultText: {
    fontSize: 22, // Large font size for the result text
    fontWeight: "bold", // Bold result text
    textAlign: "center", // Centers the result text
    marginBottom: 2, // Adds spacing below the result text
  },
  confidenceText: {
    fontSize: 18, // Slightly smaller than the result text
    color: "#16a085", // Green color for the confidence percentage
    textAlign: "center", // Centers the confidence text
  },
  infoContainer: {
    padding: 20,
    backgroundColor: "#ecf0f1",
    borderRadius: 10,
    margin: 10,
  },
  infoText: {
    fontSize: 16,
    color: "#333",
    textAlign: "center",
  },
});
