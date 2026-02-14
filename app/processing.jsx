import { Pressable, StyleSheet, Text, View } from "react-native";
import React from "react";
import SafeLayout from "../components/SafeLayout";
import { check_sub_status, URL_api } from "../apiCalls/calls";
import { get_access, get_checkout } from "../Db/queries";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";

const processing = () => {
  const check_payment_status = async () => {
    const access = await get_access();
    //get checkoutID
    const checkout_id = await get_checkout();
    const response = await fetch(`${URL_api}payment-status/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${access}`,
      },
      body: JSON.stringify({ id: checkout_id }),
    });
    const status = await response.json();
    if (status["status"] === "success") {
      alert("Payment recieved successfully");
      // update subdata
      await check_sub_status(access);
      // redirect
      router.replace("root/");
    }
  };
  return (
    <SafeLayout style={styles.container}>
      <Pressable onPress={() => check_payment_status()}>
        <Text>Confirm payment</Text>
      </Pressable>
    </SafeLayout>
  );
};

export default processing;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
