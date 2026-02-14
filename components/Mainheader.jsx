import { StyleSheet, Text, View } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

const Mainheader = () => {
  return (
    <SafeAreaView style={styles.header}>
      <Text style={{ color: "#FFFFFF", fontSize: 18 }}>My-Duka</Text>
      <Ionicons name="menu" size={24} color={"white"} />
    </SafeAreaView>
  );
};

export default Mainheader;

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    backgroundColor: "#1B2126",
  },
  logo: {},
});
