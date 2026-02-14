import { Pressable, StyleSheet, Text, View, Image } from "react-native";
import React from "react";
import { Ionicons } from "@expo/vector-icons";
// import edit from "../assets/edit_square.png";
import edit from "../assets/edit1.png";

const ProductCard = (props) => {
  return (
    <View style={styles.card}>
      <View
        style={{
          width: "100%",
          flexDirection: "row",
          alignItems: "flex-start",
          justifyContent: "space-between",
        }}
      >
        <View>
          <Text style={styles.title}>{props.name}</Text>
          <Text
            style={{
              ...styles.des,
              fontSize: 14,
              fontFamily: "Poppins_500Medium",
            }}
          >
            each @ {Number(props.price).toLocaleString()}/=
          </Text>
          <Text style={{ ...styles.des, fontSize: 12 }}>
            profit: {Number(props.profit).toLocaleString()}/=
          </Text>
        </View>
        <Pressable onPress={props.edit}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 30,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#9AD9D2",
            }}
          >
            <Image source={edit} style={{ width: 20, height: 20 }} />
          </View>
        </Pressable>
      </View>

      <View
        style={{
          width: "100%",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{
            ...styles.des,
            fontSize: 14,
            // width: "20%",
            fontFamily: "Poppins_500Medium",
          }}
        >
          {props.stock} in stock
        </Text>
        <Pressable
          onPress={props.press}
          style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
        >
          <Text style={{ color: "#fff", fontFamily: "Poppins_600SemiBold" }}>
            {" "}
            Add to cart
          </Text>
          <View
            style={{
              width: 30,
              height: 30,
              backgroundColor: "#fff",
              borderRadius: 30,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="cart-outline" size={20} color={"#09C398"} />
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default ProductCard;

const styles = StyleSheet.create({
  card: {
    // elevation: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#d5d5d5",
    marginTop: 15,
    width: "100%",
    justifyContent: "center",
    alignItems: "flex-start",
    gap: 15,
    backgroundColor: "#fff",
    padding: 10,
  },
  btn: {
    elevation: 2,
    backgroundColor: "#09C398",
    borderRadius: 30,
    paddingHorizontal: 5,
    width: "50%",
    height: 50,
    display: "flex",
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    backgroundColor: "#08b68dff",
  },
  title: {
    fontSize: 20,
    fontFamily: "Poppins_700Bold",
  },
  des: {
    fontSize: 12,
    // width: 200,
    fontFamily: "Poppins_400Regular",
    color: "#414141",
  },
});
