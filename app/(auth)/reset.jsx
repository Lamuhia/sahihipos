import {
  Alert,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import SafeLayout from "../../components/SafeLayout";
import { Ionicons } from "@expo/vector-icons";
import { router, useRouter } from "expo-router";
import {
  useFonts,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_400Regular,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
import { PaytoneOne_400Regular } from "@expo-google-fonts/paytone-one";
import logo from "../../assets/logo.png";
import { URL_api } from "../../apiCalls/calls";
import { useNetInfo } from "@react-native-community/netinfo";

const reset = () => {
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState("");
  const [validationError, setValidationError] = useState("");
  const [validationCheck, setValidationCheck] = useState(true);
  const [visible, setVisible] = useState(false);
  const [code, setCode] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [user, setUser] = useState("");
  const router = useRouter();
  const netinfo = useNetInfo();

  const sendVerificationRequest = async (phone) => {
    // send phone number to backend
    if (netinfo.isConnected === true) {
      const response = await fetch(`${URL_api}request-pass-change/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone_number: phone,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        const message = data["success"];
        Alert.alert("Request sent", message);
        //   setUser(toString(user));
      } else {
        const error = await response.json();
        Alert.alert(error["error"]);
      }
    } else {
      Alert.alert(
        "Network error",
        "Connect to the internet to send password reset request",
      );
    }
  };

  const verifyCode = async (code) => {
    console.log();
    const response = await fetch(`${URL_api}verify-code/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code }),
    });
    if (response.ok) {
      const data = await response.json();
      console.log("data:", data);
      router.push({
        pathname: "changePass/[phone]",
        params: { phone: data["user"] },
      });
    } else {
      const data = await response.json();
      Alert.alert(data["error"]);
    }
  };

  return (
    <SafeLayout style={styles.container}>
      {loading == false ? (
        <>
          <Modal
            transparent={true}
            animationType="fade"
            onRequestClose={() => setVisible(false)}
            visible={visible}
          >
            <Pressable
              onPress={() => setVisible(false)}
              style={{
                backgroundColor: "#00000086",
                flex: 1,
                width: "100%",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View
                style={{
                  backgroundColor: "white",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "80%",
                  gap: 20,
                  paddingVertical: 20,
                }}
              >
                <Text style={{ fontFamily: "Poppins_500Medium" }}>
                  Enter code to verify {phone}
                </Text>
                <View
                  style={{
                    width: "100%",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 5,
                  }}
                >
                  <TextInput
                    style={{
                      width: "80%",
                      height: 50,
                      borderWidth: 1,
                      borderColor: "#d5d5d5",
                      // backgroundColor: "#f3f3f3",
                      borderRadius: 20,
                      color: "black",
                    }}
                    placeholder="code..."
                    placeholderTextColor={"#414141"}
                    onChangeText={(text) => setCode(text)}
                  ></TextInput>
                  {/* <Text style={{ fontFamily: "Poppins_500Medium" }}>
                    Code expires in :{" "}
                  </Text> */}
                </View>
                <Pressable
                  onPress={() => verifyCode(code)}
                  style={{ ...styles.btn, width: "80%" }}
                >
                  <Text
                    style={{ color: "#fff", fontFamily: "Poppins_500Medium" }}
                  >
                    Verify
                  </Text>
                </Pressable>
                <Pressable>
                  <Text
                    style={{ color: "blue", fontFamily: "Poppins_500Medium" }}
                  >
                    Request another code
                  </Text>
                </Pressable>
              </View>
            </Pressable>
          </Modal>
          <View style={{ alignItems: "center", justifyContent: "center" }}>
            <Image
              source={logo}
              style={{ width: 80, height: 80, resizeMode: "contain" }}
            />
            <Text style={styles.title}>
              <Text style={{ color: "#09C398", fontSize: 24 }}>sahihi</Text>-POS
            </Text>
          </View>

          <Text style={{ fontFamily: "Poppins_700Bold", fontSize: 13 }}>
            Reset your password
          </Text>
          <View style={{ width: "80%", gap: 20 }}>
            <View>
              <Text style={styles.labels}> Phone number</Text>
              <View style={styles.fields}>
                <TextInput
                  onChangeText={(text) => {
                    setPhone(text);
                    if (phone.length != 9) {
                      setValidationCheck(true);
                      setValidationError(
                        "phone number must be 10 characters long eg(0712345678)",
                      );
                    } else {
                      setValidationCheck(false);
                    }
                  }}
                  style={{ flex: 1 }}
                  placeholder="Phone number..."
                  placeholderTextColor={"#414141"}
                  keyboardType="phone-pad"
                ></TextInput>
              </View>
              {validationCheck == true ? (
                <Text style={styles.error}>{validationError}</Text>
              ) : (
                <></>
              )}
            </View>
          </View>

          <Pressable
            onPress={() => {
              if (validationCheck === false) {
                sendVerificationRequest(phone);
              } else {
                Alert.alert("Enter the correct phone number");
              }
            }}
            style={styles.btn}
          >
            <Text style={{ fontFamily: "Poppins_600SemiBold", color: "#fff" }}>
              Reset
            </Text>
          </Pressable>
          <Text>or</Text>
          <Pressable
            style={{ flexDirection: "row" }}
            onPress={() => setVisible(true)}
          >
            <Text style={{ fontFamily: "Poppins_400Regular" }}>
              Already received code?{" "}
            </Text>
            <Text style={{ color: "blue", fontFamily: "Poppins_600SemiBold" }}>
              Verify code here
            </Text>
          </Pressable>
          <Text
            style={{
              fontFamily: "Poppins_500Medium",
              width: "70%",
              textAlign: "center",
              fontSize: 12,
            }}
          >
            Enter phone number used to register your account to receive
            verification code
          </Text>
        </>
      ) : (
        <Text>Loading...</Text>
      )}
    </SafeLayout>
  );
};

export default reset;

const styles = StyleSheet.create({
  error: {
    color: "red",
  },
  labels: {
    fontSize: 11,
    fontFamily: "Poppins_600SemiBold",
  },
  container: {
    width: "100%",
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  fields: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    // marginVertical: 20,
    // backgroundColor: "#fafafa",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#d5d5d5",
    padding: 2,
  },
  btn: {
    width: "40%",
    height: 50,
    backgroundColor: "#09C398",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    marginVertical: 20,
  },
  pressed: {
    borderWidth: 1,
    borderColor: "#fff",
    backgroundColor: "#07a07cff",
  },
  title: {
    fontFamily: "PaytoneOne_400Regular",
    fontSize: 24,
    marginVertical: 2,
  },
});
