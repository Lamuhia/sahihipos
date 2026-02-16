import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
  Alert,
  Modal,
} from "react-native";
import React, { useEffect, useState } from "react";
import SafeLayout from "../../components/SafeLayout";
import { Ionicons } from "@expo/vector-icons";
// import { useFonts } from "expo-font";
import { useRouter } from "expo-router";
import logo from "../../assets/logo.png";

import {
  useFonts,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_400Regular,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
import { PaytoneOne_400Regular } from "@expo-google-fonts/paytone-one";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { check_sub_status, URL_api } from "../../apiCalls/calls";
import TermsAndPrivacyScreen from "../../components/terms";

const regex = /[0-9]/;

const signup = () => {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [pass1, setPass1] = useState("");
  const [pass2, setPass2] = useState("");
  const [tok, settok] = useState({});
  const [visible, setvisible] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [termsVisible, setermsVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ValidationError, setValidationError] = useState("");
  const [pass1Error, setPass1Error] = useState(false);
  const [pass2Error, setPass2Error] = useState(false);
  const [phoneValidationError, setphoneValidationError] = useState(false);
  const [nameValidationError, setnameValidationError] = useState(false);
  const router = useRouter();

  // useEffect(() => {
  //   //phone number validation

  //   }
  //   // name validation
  //   if (name.length < 3) {
  //     setnameValidationError("name is too short. enter your full name");
  //     setValidationError(true);
  //   }

  //   // password validation
  // }, [pass1, pass2, phone, name]);

  const register = async () => {
    // get data from inputs and send request
    const register_url = `${URL_api}register/`;
    if (agreed === true) {
      try {
        if (pass1 === pass2 && pass1.length > 0 && pass2.length > 0) {
          setLoading(true);
          const response = await fetch(register_url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              phoneNumber: phone,
              fullName: name,
              password: pass1,
            }),
          });
          // save tokens to local storage
          if (response.ok) {
            const data = await response.json();
            console.log(data);
            const tokens = data["tokens"];
            const user = data["user"];
            await AsyncStorage.setItem("user", JSON.stringify(user));
            await AsyncStorage.setItem("tokens", JSON.stringify(tokens));
            console.log("registerd successfully");
            // check subscription
            const sub_status = await check_sub_status(tokens["access"]);
            if (sub_status === true) {
              router.dismissTo("index/");
            } else {
              router.replace("subscription/");
            }
          } else {
            setLoading(false);
            const data = await response.json();
            response.status == 400
              ? Alert.alert("Error", data)
              : Alert.alert(
                  "an error occured check your connectiion and try again later",
                );
          }
        } else {
          setValidationError("passwords do not match");
          setPass1Error(true);
          setPass2Error(true);
        }
      } catch (err) {
        setLoading(false);
        alert(err);
        console.log(err);
      }
    } else {
      Alert.alert(
        "Alert!",
        "You must agree to the terms and policies before signing up",
      );
    }
  };

  if (loading === false) {
    return (
      <SafeLayout style={styles.container}>
        <Image
          source={logo}
          style={{ width: 60, height: 60, resizeMode: "contain" }}
        />
        <Text style={styles.title}>
          <Text style={{ color: "#09C398", fontSize: 24 }}>sahihi</Text>-POS
        </Text>
        <Text style={{ fontFamily: "Poppins_700Bold" }}>
          Reliable . Accurate . Convenient
        </Text>
        <View style={{ width: "80%", gap: 20 }}>
          <View>
            <Text style={styles.labels}>Phone number</Text>
            <View style={styles.fields}>
              <TextInput
                onChangeText={(text) => {
                  setPhone(text);
                  if (phone.length != 9) {
                    setphoneValidationError(true);
                    setValidationError(
                      "phone number must be 10 characters long eg(0712345678)",
                    );
                  } else {
                    setphoneValidationError(false);
                  }
                }}
                value={phone}
                style={{ flex: 1 }}
                keyboardType="phone-pad"
                placeholder="phone number"
                placeholderTextColor={"#414141"}
              ></TextInput>
            </View>
            {phoneValidationError === true ? (
              <Text style={styles.error}>{ValidationError}</Text>
            ) : (
              <></>
            )}
          </View>
          <View>
            <Text style={styles.labels}>Full Name</Text>
            <View style={styles.fields}>
              <TextInput
                onChangeText={(text) => {
                  setName(text);
                  if (name.length < 5) {
                    setValidationError("Enter a valid name");
                    setnameValidationError(true);
                  } else {
                    setnameValidationError(false);
                  }
                }}
                value={name}
                style={{ flex: 1 }}
                placeholder="Full name..."
                placeholderTextColor={"#414141"}
              ></TextInput>
            </View>
            {nameValidationError === true ? (
              <Text style={styles.error}>{ValidationError}</Text>
            ) : (
              <></>
            )}
          </View>
          <View>
            <Text style={styles.labels}>Password</Text>
            <View style={styles.fields}>
              <TextInput
                onChangeText={(text) => {
                  setPass1(text);
                  if (pass1.length < 6) {
                    setValidationError("password too short");
                    setPass1Error(true);
                  } else if (regex.test(pass1) === false) {
                    setValidationError(true);
                    setValidationError(
                      "password must contain atleast 1 number",
                    );
                    setPass1Error(true);
                  } else {
                    setValidationError("");
                    setPass1Error(false);
                  }
                }}
                value={pass1}
                style={{ flex: 1 }}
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
            {pass1Error === true ? (
              <Text style={styles.error}>{ValidationError}</Text>
            ) : (
              <></>
            )}
          </View>
          <View>
            <Text style={styles.labels}>Confirm Password</Text>
            <View style={styles.fields}>
              <TextInput
                value={pass2}
                onChangeText={(text) => {
                  if (pass2.length < 6) {
                    setValidationError("password too short");
                    setPass2Error(true);
                  } else if (regex.test(pass2) === false) {
                    setValidationError(
                      "password must contain atleast 1 number",
                    );
                    setPass2Error(true);
                  } else {
                    setPass2Error(false);
                  }
                  setPass2(text);
                }}
                style={{ flex: 1, color: "black" }}
                placeholder="Confirm password..."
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
            {pass2Error === true ? (
              <Text style={styles.error}>{ValidationError}</Text>
            ) : (
              <></>
            )}
          </View>
        </View>
        <View style={{ flexDirection: "row" }}>
          <Pressable onPress={() => setAgreed(!agreed)}>
            {agreed === true ? (
              <Ionicons name="checkbox" size={20} />
            ) : (
              <Ionicons name="square-outline" size={20} />
            )}
          </Pressable>
          <Text style={{ fontFamily: "Poppins_400Regular" }}> I Agree To </Text>
          <Pressable onPress={() => setermsVisible(true)}>
            <Text style={{ fontFamily: "Poppins_600SemiBold", color: "blue" }}>
              Terms And Privacy Policy
            </Text>
          </Pressable>
        </View>

        <Pressable onPress={() => register()} style={styles.btn}>
          <Text style={{ color: "#fff", fontFamily: "Poppins_500Medium" }}>
            Signup
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            router.replace("/login");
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
            Already have an account?{" "}
          </Text>
          <Text style={{ color: "blue", fontFamily: "Poppins_600SemiBold" }}>
            Login here
          </Text>
        </Pressable>
        <Modal
          visible={termsVisible}
          onRequestClose={() => setermsVisible(false)}
          transparent={true}
        >
          <View
            style={{
              width: "100%",
              backgroundColor: "#00000054",
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              padding: 15,
            }}
          >
            <View
              style={{
                width: "90%",
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <TermsAndPrivacyScreen
                press={() => {
                  setAgreed(true);
                  setermsVisible(false);
                }}
              ></TermsAndPrivacyScreen>
            </View>
          </View>
        </Modal>
      </SafeLayout>
    );
  } else {
    return (
      <SafeLayout style={styles.container}>
        <Text>Loading...</Text>
      </SafeLayout>
    );
  }
};

export default signup;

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
