import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import Mainheader from "../components/Mainheader";
import { router, Stack, useRouter } from "expo-router";
import { StackScreen } from "react-native-screens";
import { StatusBar } from "expo-status-bar";
import SafeLayout from "../components/SafeLayout";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  sync_expenses,
  sync_products,
  sync_sales,
  sync_shops,
  sync_suppliers,
} from "../apiCalls/calls";
import { PaytoneOne_400Regular } from "@expo-google-fonts/paytone-one";
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_700Bold,
  Poppins_600SemiBold,
  Poppins_800ExtraBold,
  Poppins_300Light,
} from "@expo-google-fonts/poppins";
import { FlushDB, initDB } from "../Db/sqlDB";
import { useNetInfo } from "@react-native-community/netinfo";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { Redirect } from "expo-router";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const scheduleDailyReminder = async () => {
  const existing = await Notifications.getAllScheduledNotificationsAsync();
  if (existing.length > 0) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Sales Reminder 📊",
      body: "Don't forget to record today's sales",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
      channelId: "default",
      hour: 9,
      minute: 0,
      repeats: true,
    },
  });
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Daily Report 📊",
      body: "View and analyze your shop's performance",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
      channelId: "default",
      hour: 20,
      minute: 0,
      repeats: true,
    },
  });
};

const _layout = () => {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  const netinfo = useNetInfo();
  const [font] = useFonts({
    PaytoneOne_400Regular,
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_700Bold,
    Poppins_600SemiBold,
    Poppins_800ExtraBold,
    Poppins_300Light,
  });

  useEffect(() => {
    const checkUser = async () => {
      const tokens = await AsyncStorage.getItem("tokens");
      setUser(tokens);
    };
    checkUser();
    const syncData = async () => {
      if (netinfo.isConnected === false) {
        return;
      }
      try {
        setLoading(true);
        await Promise.all(
          sync_shops(),
          sync_products(),
          sync_sales(),
          sync_expenses(),
          sync_suppliers(),
        );
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    const setupNotifications = async () => {
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
          name: "default",
          importance: Notifications.AndroidImportance.HIGH,
        });
      }
      await scheduleDailyReminder();
    };

    setupNotifications();

    // load db
    initDB();
    syncData();
    // FlushDB();
  }, []);

  if (!font) {
    return null; // could return a splash screen instead
  }
  const router = useRouter();

  const flushAsync = async () => {
    await AsyncStorage.multiRemove([
      "cart",
      "checkout",
      "products",
      "sales",
      "shops",
      "sub_data",
      "tokens",
      "user",
      "expenses",
      "suppliers",
    ]);
    await FlushDB();
  };

  const syncdata = async (clearasync) => {
    await sync_products();
    await sync_sales();
    await sync_shops();
    await sync_expenses();
    await sync_suppliers();
    await clearasync();
  };

  const logout = async () => {
    try {
      if (netinfo.isConnected == true) {
        await syncdata(flushAsync);

        // await showTables();
        router.dismissTo("login/");
      } else {
        Alert.alert("Network Error", "You need to be online to logout");
      }
    } catch (error) {
      console.log(error);
    }
  };

  // const logout = async () => {
  //   try {
  //     await syncdata(flushAsync);
  //     router.replace("login/");
  //     setVisible(false);
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };

  if (user === null) {
    return <Redirect href="/login" />;
  }

  return loading === false ? (
    <>
      <Modal
        // style={{ width: 200, height: 200 }}
        transparent={true}
        visible={visible}
        animationType="none"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          onPress={() => setVisible(false)}
          style={{
            width: "100%",
            height: "100%",
            // backgroundColor: "red",
            alignItems: "flex-end",
            paddingVertical: "20%",
            paddingHorizontal: 10,
          }}
        >
          <View
            style={{
              width: "40%",
              // height: "40%",
              backgroundColor: "#252b30ff",
              elevation: 10,
              borderRadius: 5,
              gap: 5,
              paddingVertical: 10,
            }}
          >
            <Pressable
              onPress={() => {
                setVisible(false);
                router.push("profile/");
              }}
              style={({ pressed }) => [
                styles.options,
                pressed && styles.optionPressed,
              ]}
            >
              <Text style={{ fontSize: 15, color: "#e0e0e0ff" }}>
                {" "}
                Profile{" "}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setVisible(false);
                router.push("expenses/");
              }}
              style={({ pressed }) => [
                styles.options,
                pressed && styles.optionPressed,
              ]}
            >
              <Text style={{ fontSize: 15, color: "#e0e0e0ff" }}>
                {" "}
                Expenses{" "}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setVisible(false);
                router.push("suppliers/");
              }}
              style={({ pressed }) => [
                styles.options,
                pressed && styles.optionPressed,
              ]}
            >
              <Text style={{ fontSize: 15, color: "#e0e0e0ff" }}>
                {" "}
                Suppliers{" "}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
      <StatusBar style="dark" backgroundColor="#1b2126" />
      <SafeLayout style={{ paddingHorizontal: 0 }}>
        <Stack
          screenOptions={{
            headerShown: true,
            headerStyle: { backgroundColor: "#1b2126" },
            headerTintColor: "#fafafa",
            headerTitleStyle: { fontFamily: "PaytoneOne_400Regular" },
            headerTitle: () => (
              <Text
                style={{
                  color: "#09C398",
                  fontFamily: "PaytoneOne_400Regular",
                  fontSize: 24,
                }}
              >
                sahihi
                <Text
                  style={{
                    color: "#fff",
                    fontFamily: "PaytoneOne_400Regular",
                    fontSize: 24,
                  }}
                >
                  -POS
                </Text>
              </Text>
            ),
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="addshop" />

          <Stack.Screen name="(shop)/[id]" options={{ headerShown: false }} />
          <Stack.Screen
            name="addproduct/[id]"
            options={{ headerShown: true }}
          />
          <Stack.Screen name="edit/[id]" options={{ headerShown: true }} />
          {/* <Stack.Screen name="editSale/[id]" options={{ title: "Myduka" }} /> */}
          <Stack.Screen name="editShop/[id]" options={{ headerShown: true }} />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen
            name="root"
            options={{
              headerRight: () => (
                <Ionicons
                  onPress={() => setVisible(true)}
                  name="menu"
                  color={"white"}
                  size={24}
                />
              ),
            }}
          />

          <Stack.Screen
            name="subscription"
            options={{
              headerShown: true,
              headerBackVisible: false,
              headerRight: () => (
                <Pressable
                  onPress={() => {
                    logout();
                  }}
                >
                  <Ionicons name="log-out" size={24} color={"white"} />
                </Pressable>
              ),
            }}
          />
          <Stack.Screen
            name="stockalerts/[id]"
            options={{ headerShown: true }}
          />
          <Stack.Screen name="sales/[id]" options={{ headerShown: true }} />
          <Stack.Screen name="receipt/[id]" options={{ headerShown: true }} />
          <Stack.Screen name="profile" options={{ headerShown: false }} />
          <Stack.Screen name="expenses" options={{ headerShown: true }} />
          <Stack.Screen name="suppliers" options={{ headerShown: true }} />
        </Stack>
      </SafeLayout>
    </>
  ) : (
    <View style={styles.body}>
      <Text>Loading</Text>
    </View>
  );
};

export default _layout;

const styles = StyleSheet.create({
  body: {
    backgroundColor: "#ddd",
    flex: 1,
    padding: 10,
  },
  container: {
    flex: 1,
  },
  options: {
    height: 50,
    justifyContent: "center",
  },
  optionPressed: {
    backgroundColor: "#696969ff",
  },
});
