import { Pressable, StyleSheet, Text, View } from "react-native";
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { updateQuantity } from "../Db/queries";
import { useLocalSearchParams } from "expo-router";

const CartCard = (props) => {
  const [qty, setQty] = useState(props.quantity);
  return (
    <View style={styles.card}>
      <View style={{ justifyContent: "space-around" }}>
        <View>
          <Text style={{ fontWeight: "bold", fontSize: 15 }}>{props.name}</Text>
          <Text style={styles.des}>{Number(props.price).toLocaleString()}</Text>
        </View>
        <View
          style={
            {
              // width: 100,
            }
          }
        >
          {/* <Text style={styles.des}>total:</Text> */}
          <Text style={styles.title}>
            {Number(props.total).toLocaleString()}{" "}
            <Text style={{ fontSize: 15 }}>/=</Text>
          </Text>
        </View>
      </View>
      <View
        style={{
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 20,
        }}
      >
        <Pressable onPress={props.close}>
          <Ionicons name="close-circle-outline" color={"#a00303ff"} size={24} />
        </Pressable>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            margin: 10,
          }}
        >
          <Pressable
            onPress={props.decreament}
            style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
          >
            <Ionicons name="remove" color={"black"} size={20} />
          </Pressable>
          <Text style={{ fontSize: 20 }}>{props.quantity}</Text>
          <Pressable
            style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
            onPress={props.increament}
          >
            <Ionicons name="add" color={"black"} size={20} />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default CartCard;

const styles = StyleSheet.create({
  card: {
    elevation: 2,
    borderRadius: 20,
    marginVertical: 10,
    // width: "90%",
    flexWrap: "wrap",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "top",
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
  },
  btn: {
    backgroundColor: "#e7e6e6ff",
    elevation: 3,
    borderColor: "black",
    borderStyle: "solid",
    // borderRadius: 30,
    width: 35,
    height: 35,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    backgroundColor: "#4c5972ff",
  },
  des: {
    fontSize: 12,
    width: 200,
    color: "#4d4d4dff",
  },
});
