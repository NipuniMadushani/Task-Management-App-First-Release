import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Image,
  ImageBackground,
} from "react-native";
import { useStripe, StripeProvider } from "@stripe/stripe-react-native";
import {
  ALERT_TYPE,
  AlertNotificationRoot,
  Dialog,
} from "react-native-alert-notification";

// Example colors and fonts (replace with your theme)
const Colors = { primaryColor: "#1d7905ff" };
const Fonts = {
  whiteColor22SemiBold: { color: "#fff", fontSize: 22, fontWeight: "600" },
  whiteColor16Medium: { color: "#fff", fontSize: 16, fontWeight: "500" },
};

const PaymentScreen = () => {
  const stripe = useStripe();
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSheetReady, setSheetReady] = useState(false);
  const [clientSecret, setClientSecret] = useState(null);

  // Fetch PaymentIntent from backend
  const fetchPaymentSheetParams = async () => {
    try {
      const response = await fetch(
        "http://16.16.91.39:8080/api/v1/payment/create",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount: Math.round(parseFloat(amount) * 100),
            currency: "usd",
          }),
        }
      );

      const data = await response.json();
      if (!data.clientSecret) {
        Alert.alert("Error", "Server did not return client secret");
        return null;
      }
      return data.clientSecret;
    } catch (err) {
      console.error("Error fetching payment intent:", err);
      Alert.alert("Error", "Unable to reach payment server");
      return null;
    }
  };

  // Initialize Payment Sheet
  const initializePaymentSheet = async () => {
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      Alert.alert("Invalid amount", "Please enter a valid amount to pay");
      return;
    }

    setLoading(true);

    const secret = await fetchPaymentSheetParams();
    if (!secret) {
      setLoading(false);
      return;
    }

    setClientSecret(secret);

    const { error } = await stripe.initPaymentSheet({
      paymentIntentClientSecret: secret,
      merchantDisplayName: "My App Payments",
      allowsDelayedPaymentMethods: false,
    });

    if (error) {
      console.error("initPaymentSheet error:", error);
      Alert.alert("Error initializing payment sheet", error.message);
      setLoading(false);
      return;
    }

    setSheetReady(true);
    setLoading(false);
    Alert.alert(
      "Payment sheet ready",
      "You can now press 'Pay Now' to complete payment"
    );
  };

  // Open Payment Sheet
  const openPaymentSheet = async () => {
    if (!isSheetReady || !clientSecret) {
      Alert.alert("Error", "Payment sheet is not ready");
      return;
    }

    setLoading(true);

    const { error } = await stripe.presentPaymentSheet({ clientSecret });

    if (error) {
      console.error("presentPaymentSheet error:", error);
      Dialog.show({
        type: ALERT_TYPE.DANGER,
        title: "Error",
        textBody: `${error.code}`,
        button: "Close",
        autoClose: 2000,
        closeOnOverlayTap: true,
      });
      // Alert.alert(`Error: ${error.code}`, error.message);
    } else {
      // Alert.alert("Success", "Payment confirmed successfully!");
      Dialog.show({
        type: ALERT_TYPE.SUCCESS,
        title: "Success",
        textBody: "Your Transaction has been processed successfully",
        button: "Close",
        autoClose: 2000, // auto-close after 3 seconds
        closeOnOverlayTap: true,
      });
      setAmount("");
      setSheetReady(false);
    }

    setLoading(false);
  };

  const Header = () => {
    return (
      <View style={{ backgroundColor: Colors.primaryColor, width: "100%" }}>
        <ImageBackground
          source={require("../../assets/images/top_image2.png")}
          style={{ width: "100%" }}
          resizeMode="cover"
        >
          <SafeAreaView />
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              padding: 16,
              alignItems: "center",
            }}
          >
            <View>
              <Text style={Fonts.whiteColor22SemiBold}>Payment Portal</Text>
              <Text style={{ ...Fonts.whiteColor16Medium, opacity: 0.8 }}>
                Transaction
              </Text>
            </View>
            <Image
              source={require("../../assets/images/pay-v2.png")}
              style={{ width: 95, height: 95 }}
            />
          </View>
        </ImageBackground>
      </View>
    );
  };

  return (
    <AlertNotificationRoot>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.container}
      >
        <Header />

        <View style={styles.header}>
          <Text style={styles.title}>Make a Payment</Text>
          <Text style={styles.subtitle}>Enter the amount you want to pay</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Amount (USD)</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter amount"
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />

          <TouchableOpacity
            style={[styles.payButton, loading && { opacity: 0.6 }]}
            onPress={isSheetReady ? openPaymentSheet : initializePaymentSheet}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.payButtonText}>
                {isSheetReady ? "Pay Now" : "Initialize Payment"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </AlertNotificationRoot>
  );
};

export default PaymentScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F8FF" },
  header: {
    width: "100%",
    marginTop: 20,
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  title: { fontSize: 24, fontWeight: "700", color: "#43b76aff" },
  subtitle: { fontSize: 14, color: "#777", marginTop: 6 },
  card: {
    marginHorizontal: 20,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  label: { fontSize: 16, color: "#444", marginBottom: 10, fontWeight: "600" },
  input: {
    backgroundColor: "#F3F1F7",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: "#333",
    marginBottom: 25,
  },
  payButton: {
    backgroundColor: "#43b76aff",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  payButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
