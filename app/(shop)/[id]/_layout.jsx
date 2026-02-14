import { StyleSheet, Text, View } from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import {
  Tabs,
  useFocusEffect,
  useLocalSearchParams,
  useSegments,
} from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { CartLength } from "../../../Db/queries";

const _layout = () => {
  const { id } = useLocalSearchParams();
  const [len, setLen] = useState();
  const segments = useSegments();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#1B2126",
          //   borderRadius: 30,
          height: 90,
        },
        tabBarActiveTintColor: "#0BE0AF",
        tabBarInactiveTintColor: "#cececeff",
        tabBarLabelStyle: { fontSize: 12 },
      }}
    >
      <Tabs.Screen
        name="products"
        initialParams={{ id }}
        options={{
          title: "products",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? "cube" : "cube-outline"}
              color={focused ? "#0BE0AF" : "#cececeff"}
              size={focused ? 24 : 20}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="dashboard"
        initialParams={{ id }}
        options={{
          title: "Dashboard",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? "stats-chart" : "stats-chart-outline"}
              color={focused ? "#0BE0AF" : "#cececeff"}
              size={focused ? 24 : 20}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        initialParams={{ id }}
        options={{
          title: "Cart",
          headerShown: false,
          tabBarBadge: len > 0 ? len : null,
          tabBarBadgeStyle: { backgroundColor: "#fd5f5fff", color: "white" },
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? "cart" : "cart-outline"}
              color={focused ? "#0BE0AF" : "#cececeff"}
              size={focused ? 24 : 20}
            />
          ),
        }}
      />
    </Tabs>
  );
};

export default _layout;

const styles = StyleSheet.create({});
