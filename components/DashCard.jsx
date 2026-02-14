import { Pressable, StyleSheet, Text, View } from "react-native";
import React from "react";
import { Ionicons } from "@expo/vector-icons";

const DashCard = (props) => {
  return (
    <Pressable onPress={props.press} style={styles.card}>
      <View style={styles.col}>
        <Text style={{ fontSize: 15, fontFamily: "Poppins_600SemiBold" }}>
          {props.name}
        </Text>
        <Text style={{ ...styles.title, color: props.iconColor }}>
          {props.title}
        </Text>
        <Text style={styles.footer}>{props.footer}</Text>
      </View>
      <View
        style={{
          ...styles.col,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            width: 60,
            height: 60,
            borderRadius: 60,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: props.circleColor,
          }}
        >
          <Ionicons
            name={props.icon}
            color={props.iconColor}
            size={30}
          ></Ionicons>
        </View>
      </View>
    </Pressable>
  );
};

export default DashCard;

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 10,
    backgroundColor: "#FAFAFA",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#d5d5d5",
    padding: 20,
    gap: 20,
    width: "100%",
  },
  header: {
    justifyContent: "space-between",
  },
  title: {
    fontSize: 24,
    fontFamily: "Poppins_700Bold",
    color: "white",
  },
  footer: {
    fontSize: 12,
    fontFamily: "Poppins_600SemiBold",
    width: 100,
  },
  pressed: {
    backgroundColor: "#f5ddddff",
  },
});
