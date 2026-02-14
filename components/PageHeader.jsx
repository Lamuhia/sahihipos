import { Pressable, StyleSheet, Text, View } from "react-native";
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";

const PageHeader = (props) => {
  const router = useRouter();

  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        padding: 5,
        marginTop: 10,
      }}
    >
      <View>
        <Text style={styles.title}>{props.title}</Text>
        <Text style={styles.desc}>{props.desc}</Text>
      </View>
      <View style={{ alignItems: "center", justifyContent: "center" }}>
        <Pressable
          onPress={props.press}
          style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
        >
          <Ionicons name={props.icon} size={24} color={"#fff"} />
          <Text
            style={{
              fontSize: 13,
              fontFamily: "Poppins_600SemiBold",
              textAlignVertical: "top",
              color: "#fff",
            }}
          >
            {/* <Ionicons name={props.icon} size={20} style={{ marginRight: 3 }} /> */}
            {props.btn}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

export default PageHeader;

const styles = StyleSheet.create({
  btn: {
    backgroundColor: "#09C398",
    borderRadius: 10,
    height: 50,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    gap: 10,
    paddingHorizontal: 10,
  },
  pressed: {
    backgroundColor: "#08b68dff",
    borderWidth: 1,
    borderColor: "#fff",
  },
  title: {
    fontSize: 30,
    // fontWeight: "bold",
    fontFamily: "Poppins_700Bold",
  },
  desc: {
    fontSize: 15,
    width: 200,
    fontFamily: "Poppins_400Regular",
  },
});
