import { Image, StyleSheet, Text, View } from "react-native";
import React from "react";
import SafeLayout from "../components/SafeLayout";
import logo from "../assets/sahihi logo.png";
import { Link, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  sync_products,
  sync_sales,
  sync_shops,
  update_tokens,
} from "../apiCalls/calls";
import { useNetInfo } from "@react-native-community/netinfo";
import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const requestPermissions = async () => {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== "granted") {
    alert("Permission not granted!");
  }
};

const scheduleDailyReminder = async () => {
  const now = new Date();
  const target = new Date();
  const Pmtarget = new Date();

  // 9am notifications

  target.setHours(9);
  target.setMinutes(0);
  target.setSeconds(0);

  if (target <= now) {
    target.setDate(target.getDate() + 1);
  }

  const secondsUntil = Math.floor((target.getTime() - now.getTime()) / 1000);

  // 8pm notifications

  Pmtarget.setHours(20);
  Pmtarget.setMinutes(0);
  Pmtarget.setSeconds(0);

  if (Pmtarget <= now) {
    Pmtarget.setDate(Pmtarget.getDate() + 1);
  }

  const PMsecondsUntil = Math.floor((target.getTime() - now.getTime()) / 1000);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Sales Reminder 📊",
      body: "Don't forget to record today's sales",
    },
    trigger: {
      seconds: secondsUntil,
      repeats: true,
      type: "timeInterval",
    },
  });
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Daily Report 📊",
      body: "View and analyze your shop's performance",
    },
    trigger: {
      seconds: PMsecondsUntil,
      repeats: true,
      type: "timeInterval",
    },
  });
};

const root = () => {
  const router = useRouter();
  const netinfo = useNetInfo();

  useEffect(() => {
    requestPermissions();
    scheduleDailyReminder();
    const is_loggedin = async () => {
      //check if tokens exist
      const tokens = await AsyncStorage.getItem("tokens");
      // console.log(await AsyncStorage.getAllKeys());
      if (tokens) {
        return true;
      } else {
        return false;
      }
    };
    const subStatus = async () => {
      const status = await AsyncStorage.getItem("sub_data");
      if (status) {
        const parsed = JSON.parse(status);
        // console.log(parsed.status);
        const today = new Date();
        const endDate = new Date(parsed.endDate);
        if (today > endDate) {
          console.log("subscription depleted");
          return false;
        } else {
          console.log("subscription active");
          return true;
        }
      } else {
        return false;
      }
    };
    async function getShops() {
      if (netinfo.isConnected == true) {
        await update_tokens();
      }
      // check sub_ status
      const status = await subStatus();
      // await AsyncStorage.removeItem("shops");
      // await AsyncStorage.removeItem("products");
      // console.log(await AsyncStorage.getItem("shops"));

      const logged = await is_loggedin();
      if (logged == true) {
        if (status == true) {
          router.replace("/root");
        } else {
          router.replace("/subscription");
        }
      } else {
        router.replace("/(auth)/login/");
      }
    }
    getShops();

    // check if user is logged in
  }, []);

  // const backup = async () => {
  //   await sync_products();
  //   await sync_sales();
  //   await sync_shops();
  // };
  // if (netinfo.isConnected == true) {
  //   console.log("online");
  //   // sync data
  //   backup();
  // }
  return (
    <SafeLayout
      style={{
        backgroundColor: "#fff",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          width: "100%",
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Image
          source={logo}
          style={{ width: 120, height: 120, resizeMode: "contain" }}
        />
      </View>

      <Text> © {new Date().getFullYear()} Aden Muhia</Text>
    </SafeLayout>
  );
};

export default root;

const styles = StyleSheet.create({});
