import { Pressable, StyleSheet, Text, View } from "react-native";
import React from "react";

const SaleCard = (props) => {
  return (
    <Pressable onPress={props.press} style={styles.card}>
      <View>
        <Text style={{ fontSize: 15, fontFamily: "Poppins_500Medium" }}>
          sale ID: {props.items}
        </Text>
        <Text
          style={{
            fontSize: 11,
            fontFamily: "Poppins_500Medium",
            color: "#000000ab",
          }}
        >
          {props.date}
        </Text>
        <Text
          style={{
            fontSize: 11,
            fontFamily: "Poppins_500Medium",
            color: "#000000ab",
          }}
        >
          {props.time}
        </Text>
      </View>
      <View>
        <Text style={{ fontSize: 15, fontFamily: "Poppins_600SemiBold" }}>
          {props.total}
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: "rgb(22 162 73)",
            fontFamily: "Poppins_500Medium",
          }}
        >
          {props.profit}
        </Text>
      </View>
    </Pressable>
  );
};

export default SaleCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#f0f0f0",
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 10,
    marginVertical: 10,
  },
  press: {},
});
