import React, { useState } from "react";
import { StyleSheet, View, SafeAreaView, Text, Button, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Badge } from "react-native-elements";

const HomeScreen = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [fetching, setFetching] = useState(false);
  const [fetchMessage, setFetchMessage] = useState(null);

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

  const fetchWeights = () => {
    setFetching(true);
    setFetchMessage(null);

    // Simulate a delay to mock the activity
    setTimeout(() => {
      setFetching(false);
      setFetchMessage('Weights fetched successfully');
    }, 2000);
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
      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>This section is used only for demonstration purposes. In real-world applications, the core Federated Learning activities are done under the hood.</Text>
      </View>
      <View style={styles.contentContainer}>
        <View style={styles.halfScreen}>
          <Text style={styles.explainText}>1. Update the locally generated weights to the central server</Text>
          <Button title="Update Weights" onPress={updateWeights} />
          {loading && <ActivityIndicator size="large" color="#0000ff" />}
          {message && (
            <View style={styles.resultContainer}>
              <Text style={styles.resultText}>{message}</Text>
            </View>
          )}
        </View>
        <View style={styles.halfScreen}>
          <Text style={styles.explainText}>2. Fetch the averaged out weights from Global server and update locally</Text>
          <Button title="Fetch Weights" onPress={fetchWeights} />
          {fetching && <ActivityIndicator size="large" color="#0000ff" />}
          {fetchMessage && (
            <View style={styles.resultContainer}>
              <Text style={styles.resultText}>{fetchMessage}</Text>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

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
    marginTop: 5,
    backgroundColor: "orange",
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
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
  contentContainer: {
    flex: 1,
    flexDirection: "column",
  },
  halfScreen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    marginVertical: 10,
  },
  explainText: {
    fontSize: 16,
    color: "#333",
    textAlign: "center",
    marginBottom: 10,
  },
  resultContainer: {
    marginTop: 10,
    padding: 20,
    borderRadius: 10,
    backgroundColor: "#ecf0f1",
    alignItems: "center",
    justifyContent: "center",
    maxWidth: 350,
    marginHorizontal: 20,
  },
  resultText: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 2,
  },
});

export default HomeScreen;
