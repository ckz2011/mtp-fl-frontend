import React, { useState } from "react";
import { StyleSheet, View, SafeAreaView, Text, Button, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Badge } from "react-native-elements";
import { API_BASE_URL } from "@/constants/Api";

type Status = { round: number; pending_updates: number; min_clients: number };

const HomeScreen = () => {
  const [status, setStatus] = useState<Status | null>(null);
  const [checking, setChecking] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [aggregating, setAggregating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const checkStatus = async () => {
    setChecking(true);
    setStatusError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setStatus(await response.json());
    } catch (error) {
      console.error(error);
      setStatusError("Could not reach the server.");
    } finally {
      setChecking(false);
    }
  };

  const aggregate = async () => {
    setAggregating(true);
    setMessage(null);
    try {
      const response = await fetch(`${API_BASE_URL}/federated/aggregate`, { method: "POST" });
      const result = await response.json();
      setMessage(
        response.ok
          ? `Round ${result.round} complete: averaged ${result.clients} client updates (${result.samples} images).`
          : result.error
      );
      checkStatus();
    } catch (error) {
      console.error(error);
      setMessage("Could not reach the server.");
    } finally {
      setAggregating(false);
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
      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>This section shows the state of the federated learning server. In a real deployment, training and aggregation run automatically in the background.</Text>
      </View>
      <View style={styles.contentContainer}>
        <View style={styles.halfScreen}>
          <Text style={styles.explainText}>
            1. Clients (hospitals) train on their own X-rays and send only weight updates to the
            server (see scripts/fl_client.py in the server repository). Check how many updates are waiting.
          </Text>
          <Button title="Check Server Status" onPress={checkStatus} />
          {checking && <ActivityIndicator size="large" color="#0000ff" />}
          {status && (
            <View style={styles.resultContainer}>
              <Text style={styles.resultText}>
                Round {status.round} · {status.pending_updates} pending update(s) · needs {status.min_clients}
              </Text>
            </View>
          )}
          {statusError && (
            <View style={styles.resultContainer}>
              <Text style={styles.resultText}>{statusError}</Text>
            </View>
          )}
        </View>
        <View style={styles.halfScreen}>
          <Text style={styles.explainText}>
            2. Average the pending updates (FedAvg) into a new global model. Predictions on the Home tab use it immediately.
          </Text>
          <Button title="Run Aggregation Round" onPress={aggregate} />
          {aggregating && <ActivityIndicator size="large" color="#0000ff" />}
          {message && (
            <View style={styles.resultContainer}>
              <Text style={styles.resultText}>{message}</Text>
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
