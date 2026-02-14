import {
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  View,
  Platform,
} from "react-native";
import React, { useState } from "react";
import SafeLayout from "../../components/SafeLayout";
import { Stack, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// import { useFonts } from "expo-font";

const _layout = () => {
  const router = useRouter();

  return (
    <>
      <KeyboardAvoidingView
        style={{ width: "100%", flex: 1, backgroundColor: "#ddd" }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Stack
          screenOptions={{
            // headerBackVisible: true,
            headerShown: true,
            headerStyle: { backgroundColor: "#1b2126" },
            headerTintColor: "#ddd",
            headerTitleStyle: { fontFamily: "Montserrat_600SemiBold" },
          }}
        >
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="signup" options={{ headerShown: false }} />
          <Stack.Screen name="reset" options={{ headerShown: false }} />
          <Stack.Screen
            name="changePass/[phone]"
            options={{ headerShown: false }}
          />
        </Stack>
      </KeyboardAvoidingView>
    </>
  );
};

export default _layout;

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    width: "100%",
    // backgroundColor: "blue",
  },
  title: {
    fontSize: 20,
    fontFamily: "Montserrat_400Regular",
  },
  links: {
    height: 50,
    width: "50%",
    borderRadius: 30,
    backgroundColor: "white",
    elevation: 1,
    margin: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
  },
  active: {
    backgroundColor: "#0BE0AF",
    width: "45%",
    alignItems: "center",
    justifyContent: "center",
    height: "70%",
    borderRadius: 30,
    elevation: 5,
  },
  inactive: {
    // backgroundColor: "#0BE0AF",
    width: "45%",
    alignItems: "center",
    justifyContent: "center",
    height: "70%",
  },
});
