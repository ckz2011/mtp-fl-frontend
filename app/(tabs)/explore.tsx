import React, { useState } from "react";
import { StyleSheet, View, SafeAreaView, Text, Button, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Badge } from "react-native-elements";

const HomeScreen = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const generateSampleWeights = () => {
    // Create a sample JSON object to represent the weights
    return {
      weights_path: {
        layer1: [0.1, 0.2, 0.3],
        layer2: [0.4, 0.5, 0.6],
        layer3: [0.7, 0.8, 0.9]
      }
    };
  };

  const updateWeights = async () => {
    setLoading(true);
    setMessage(null);

    const data = generateSampleWeights();

    try {
      let response = await fetch('http://192.168.1.12:5002/update_weights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data), // Send the JSON data in the request body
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
      <View style={styles.contentContainer}>
        <Button title="Update Model Weights" onPress={updateWeights} style={styles.button} />
        {loading && <ActivityIndicator size="large" color="#0000ff" />}
        {message && (
          <View style={styles.resultContainer}>
            <Text style={styles.resultText}>{message}</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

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
});

export default HomeScreen;