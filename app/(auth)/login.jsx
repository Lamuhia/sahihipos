import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import SafeLayout from "../../components/SafeLayout";
import { Ionicons } from "@expo/vector-icons";
// import { useFonts } from "expo-font";
import { useRouter } from "expo-router";
import {
  useFonts,
  Montserrat_900Black,
  Montserrat_400Regular,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  Montserrat_500Medium,
} from "@expo-google-fonts/montserrat";
import {
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_400Regular,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
import { PaytoneOne_400Regular } from "@expo-google-fonts/paytone-one";
import { check_sub_status, URL_api } from "../../apiCalls/calls";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { load_user_data } from "../../apiCalls/calls";
import logo from "../../assets/logo.png";
import { showTables } from "../../Db/sqlDB";

const login = () => {
  const [phone_number, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [validationCheck, setValidationCheck] = useState(false);
  const [visible, setvisible] = useState(false);

  const router = useRouter();

  useEffect(() => {
    const logs = async () => {
      console.log(await AsyncStorage.getAllKeys());
    };
    showTables();
    logs();
  }, []);

  const signin = async () => {
    const url = `${URL_api}login/`;
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone_number: phone_number,
          password: password,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        const tokens = data["tokens"];
        const user = data["user"];
        console.log("logged in user: ", user);
        await AsyncStorage.setItem("user", JSON.stringify(user));
        await AsyncStorage.setItem("tokens", JSON.stringify(tokens));
        // Load user data from backend here here
        await load_user_data();
        const subscription = await check_sub_status(tokens["access"]);
        if (subscription == true) {
          router.replace("root/");
        } else {
          router.replace("/subscription");
        }
      } else {
        setLoading(false);
        const data = await response.json();
        console.log(data);
        Alert.alert(data["error"]);
      }
    } catch (error) {
      alert(error);
      console.log(error);
    }
  };

  return (
    <SafeLayout style={styles.container}>
      {loading == false ? (
        <>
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
            Reliable . Accurate . Convenient
          </Text>
          <View style={{ width: "80%", gap: 20 }}>
            <View>
              <Text style={styles.labels}> Phone number</Text>
              <View style={styles.fields}>
                <TextInput
                  onChangeText={(text) => {
                    setPhoneNumber(text);
                    if (phone_number.length != 9) {
                      setValidationCheck(true);
                      setValidationError(
                        "phone number must be 10 characters long eg(0712345678)",
                      );
                    } else {
                      setValidationCheck(false);
                    }
                  }}
                  style={{
                    flex: 1,
                    fontFamily: "Poppins_400Regular",
                    color: "#000",
                  }}
                  placeholder="Phone number..."
                  keyboardType="phone-pad"
                  placeholderTextColor={"#414141"}
                ></TextInput>
              </View>
              {validationCheck == true ? (
                <Text style={styles.error}>{validationError}</Text>
              ) : (
                <></>
              )}
            </View>
            <View>
              <Text style={styles.labels}>Password</Text>
              <View style={styles.fields}>
                <TextInput
                  onChangeText={(text) => setPassword(text)}
                  style={{
                    flex: 1,
                    fontFamily: "Poppins_400Regular",
                    color: "#000",
                  }}
                  placeholder="Password..."
                  secureTextEntry={visible == true ? false : true}
                  placeholderTextColor={"#414141"}
                ></TextInput>
                <Pressable
                  style={{ padding: 10 }}
                  onPress={() => setvisible(!visible)}
                >
                  <Ionicons
                    name={visible == true ? "eye-off" : "eye"}
                    size={24}
                    color={"#414141"}
                  />
                </Pressable>
              </View>
            </View>

            <Pressable
              style={{ alignItems: "center", flexDirection: "row" }}
              onPress={() => router.push("reset/")}
            >
              <Text
                style={{
                  fontFamily: "Poppins_400Regular",
                  color: "black",
                  textAlignVertical: "bottom",
                  fontSize: 13,
                }}
              >
                Forgot password?{" "}
              </Text>
              <Text
                style={{
                  fontFamily: "Poppins_600SemiBold",
                  color: "blue",
                  textAlignVertical: "bottom",
                  fontSize: 13,
                }}
              >
                RESET HERE
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => {
              setLoading(true);
              signin();
            }}
            style={styles.btn}
          >
            <Text style={{ fontFamily: "Poppins_600SemiBold", color: "#fff" }}>
              Login
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              router.replace("/signup");
            }}
            style={{
              // backgroundColor: "blue",
              alignItems: "center",
              justifyContent: "center",
              textAlignVertical: "center",
              display: "flex",
              flexDirection: "row",
              padding: 3,
            }}
          >
            <Text style={{ fontFamily: "Poppins_400Regular" }}>
              Don't have an account?{" "}
            </Text>
            <Text style={{ color: "blue", fontFamily: "Poppins_600SemiBold" }}>
              Register here
            </Text>
          </Pressable>
        </>
      ) : (
        <Text>Loading...</Text>
      )}
    </SafeLayout>
  );
};

export default login;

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
