import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import logo from "../assets/mobileLogo.png";
import edit from "../assets/edit1.png";
import logosmall from "../assets/logosmall1.png";
import { useRouter } from "expo-router";

const ShopCard = (props) => {
  const router = useRouter();

  return (
    <View style={styles.card}>
      <Image
        source={logosmall}
        style={{ width: 24, height: 29, resizeMode: "contain" }}
      ></Image>
      <View style={{ height: "100%", alignItems: "flex-start" }}>
        <Text style={styles.title}>{props.name}</Text>
        <Text style={styles.des}>{props.description}</Text>
      </View>
      <View
        style={{
          height: "100%",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <Pressable
          onPress={() =>
            router.push({
              pathname: "/[id]/products",
              params: { id: props.press },
            })
          }
          style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
        >
          <Text style={{ fontFamily: "Poppins_400Regular" }}>view</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default ShopCard;

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#D5D5D5",
    marginVertical: 15,
    width: "100%",
    flexWrap: "wrap",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    backgroundColor: "#FAFAFA",
    padding: 10,
  },
  btn: {
    backgroundColor: "#9AD9D2",
    borderRadius: 30,
    width: 70,
    height: 40,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    backgroundColor: "#45d6c5ff",
  },
  title: {
    fontSize: 18,
    // fontWeight: "bold",
    fontFamily: "Poppins_500Medium",
  },
  des: {
    fontSize: 14,
    width: 200,
    fontFamily: "Poppins_400Regular",
  },
});
