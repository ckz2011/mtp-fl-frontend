# Federated Pneumonia Detection – Mobile App

Expo / React Native client for **[mtp-fl-disease-detection](https://github.com/ckz2011/mtp-fl-disease-detection)**, an M.Tech project (Artificial Intelligence, IIT Jodhpur, 2024) by Chandni Kulshrestha on federated learning for pneumonia detection from chest X-rays.

## Screens

- **Home**: pick a chest X-ray from the photo library and send it to the server's global model (`POST /predict`). Shows the prediction and confidence.
- **Federated Learning**: shows the server's current training round and pending client updates (`GET /health`), and can trigger a FedAvg aggregation round (`POST /federated/aggregate`).

## Run it

1. Start the server from the backend repository (`python app.py`, port 5002 by default).
2. Point the app at it. Create a `.env` file in this folder:

   ```
   EXPO_PUBLIC_API_URL=http://<your-computer's-LAN-IP>:5002
   ```

3. Install and start:

   ```bash
   npm install
   npx expo start
   ```

   Open the app in Expo Go on a phone on the same network, or in an Android/iOS simulator.

> For research and education only. Not a medical device.
