import {
  StyleSheet,
  Text,
  View,
  Image,
  Pressable,
  TextInput,
  Alert,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import SafeLayout from "../../../components/SafeLayout";
import logo from "../../../assets/logo.png";
import { Ionicons } from "@expo/vector-icons";

import {
  useFonts,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_400Regular,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
import { PaytoneOne_400Regular } from "@expo-google-fonts/paytone-one";
import { URL_api } from "../../../apiCalls/calls";

const regex = /[0-9]/;

const changePass = () => {
  const router = useRouter();
  const { phone } = useLocalSearchParams();
  const [visible, setVisible] = useState(false);
  const [ValidationError, setValidationError] = useState("");
  const [pass1, setPass1] = useState("");
  const [pass2, setPass2] = useState("");
  const [pass2Error, setPass2Error] = useState(false);
  const [pass1Error, setPass1Error] = useState(false);
  const [fontsLoaded] = useFonts({
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_400Regular,
    Poppins_700Bold,
    PaytoneOne_400Regular,
  });

  useEffect(() => {
    console.log(phone);
  }, []);

  if (!fontsLoaded) {
    return <Text>Loading font...</Text>;
  }

  const reset = async (password) => {
    const response = await fetch(`${URL_api}change-password/`, {
      method: "POST",
      headers: { "Content-type": "application/json" },
      body: JSON.stringify({
        phone_number: phone,
        password: pass1,
      }),
    });

    if (response.ok) {
      Alert.alert(
        "Success",
        "password changed successfully log in to your account with the new password",
      );
      router.replace("login");
    } else {
      const data = await response.json();
      Alert.alert(data["error"]);
    }
  };
  return (
    <SafeLayout style={styles.container}>
      <View style={{ alignItems: "center", justifyContent: "center" }}>
        <Image
          source={logo}
          style={{ width: 80, height: 80, resizeMode: "contain" }}
        />
        <Text style={styles.title}>
          <Text style={{ color: "#09C398", fontSize: 24 }}>My</Text>-Duka
        </Text>
      </View>
      <View style={{ width: "80%", gap: 20 }}>
        <View>
          <Text style={styles.labels}>New Password</Text>
          <View style={styles.fields}>
            <TextInput
              onChangeText={(text) => {
                setPass1(text);
                if (pass1.length < 6) {
                  setValidationError("password too short");
                  setPass1Error(true);
                } else if (regex.test(pass1) === false) {
                  setValidationError(true);
                  setValidationError("password must contain atleast 1 number");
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
            ></TextInput>
            <Pressable
              style={{ padding: 10 }}
              onPress={() => setVisible(!visible)}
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
                  setValidationError("password must contain atleast 1 number");
                  setPass2Error(true);
                } else {
                  setPass2Error(false);
                }
                setPass2(text);
              }}
              style={{ flex: 1 }}
              placeholder="repeat password..."
              secureTextEntry={visible == true ? false : true}
            ></TextInput>
            {pass2Error === true ? (
              <Text style={styles.error}>{ValidationError}</Text>
            ) : (
              <></>
            )}
            <Pressable
              style={{ padding: 10 }}
              onPress={() => setVisible(!visible)}
            >
              <Ionicons
                name={visible == true ? "eye-off" : "eye"}
                size={24}
                color={"#414141"}
              />
            </Pressable>
          </View>
        </View>
      </View>
      <Pressable onPress={() => reset()} style={styles.btn}>
        <Text style={{ color: "#fff", fontFamily: "Poppins_500Medium" }}>
          Reset
        </Text>
      </Pressable>
    </SafeLayout>
  );
};

export default changePass;

const styles = StyleSheet.create({
  title: {
    fontFamily: "PaytoneOne_400Regular",
    fontSize: 24,
    marginVertical: 2,
  },
  error: {
    color: "red",
  },
  labels: {
    fontSize: 11,
    fontFamily: "Poppins_600SemiBold",
  },
  fields: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    // marginVertical: 20,
    backgroundColor: "#fafafa",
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
  container: {
    width: "100%",
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
});
