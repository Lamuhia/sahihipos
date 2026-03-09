import {
  Alert,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  View,
  Platform,
} from "react-native";
import React, { useState, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import products from "./(shop)/[id]/products";
import { loadShops } from "../Db/queries";
import { create_shop } from "../apiCalls/calls";

import { addNewShop } from "../Db/sqlDB";

const Addshop = () => {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function getShops() {
      const loadedshops = await loadShops();
      // console.log(await AsyncStorage.getItem("shops"));
      setShops(loadedshops);
    }
    getShops();
  }, []);

  const addshop = async () => {
    if (loading) return;
    if (!name || !description) {
      Alert.alert("", "missing fields");
      return;
    }
    try {
      setLoading(true);
      const newShop = {
        name: name,
        description: description,
        shopId: Date.now(),
        date_created: new Date().toISOString(),
        synced: false,
      };
      const updatedShopList = [...shops, newShop];
      // add shop to database
      await addNewShop(name, description, new Date().toISOString());

      // await AsyncStorage.setItem("shops", JSON.stringify(updatedShopList));
      // create_shop(newShop);
      setName("");
      setDescription("");
      alert("added ");
      router.back();
    } catch (error) {
      Alert.alert("Error", "failed to add shop");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ width: "100%", flex: 1, backgroundColor: "#ddd" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View
        style={{
          backgroundColor: "#EFF1F1",
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View style={styles.form}>
          <View
            style={{
              flexDirection: "row",
              gap: 10,
              width: "100%",
              padding: 20,
            }}
          >
            {/* <Ionicons onPress={() => router.back()} name="arrow-back" size={24} /> */}
            <View>
              <Text
                style={{
                  fontSize: 32,
                  fontFamily: "Poppins_500Medium",
                  width: "70%",
                }}
              >
                Add Shop
              </Text>
              <Text
                style={{
                  width: "60%",
                  fontFamily: "Poppins_400Regular",
                  fontSize: 15,
                }}
              >
                Fill in the form bellow to create a new shop cartegory
              </Text>
            </View>
          </View>
          <View
            style={{
              width: "90%",
              height: 50,
            }}
          >
            <Text>Shop name</Text>
            <TextInput
              style={styles.textinput}
              placeholder="Shop name..."
              placeholderTextColor={"#585858ff"}
              value={name}
              onChangeText={setName}
            />
          </View>

          <View
            style={{
              width: "90%",
              alignItems: "start",
            }}
          >
            <Text>Description</Text>
            <TextInput
              value={description}
              style={styles.textArea}
              multiline={true}
              numberOfLines={7}
              placeholder="Describe the shop..."
              placeholderTextColor={"#585858ff"}
              textAlignVertical="top"
              onChangeText={setDescription}
            />
          </View>

          <Pressable
            onPress={() => addshop()}
            style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
          >
            <Text
              style={{
                fontSize: 15,
                fontFamily: "Poppins_500Medium",
                textAlignVertical: "top",
                color: "#fff",
              }}
            >
              Create shop
            </Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default Addshop;

const styles = StyleSheet.create({
  btn: {
    backgroundColor: "#00C8B3",
    borderRadius: 10,
    width: "70%",
    height: 55,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    backgroundColor: "#01a796ff",
    borderColor: "#fff",
    borderWidth: 1,
  },
  form: {
    width: "90%",
    alignItems: "center",
    justifyContent: "center",
    gap: 30,
  },
  textArea: {
    width: "100%",
    height: 150,
    borderColor: "gray",
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#D5D5D5",
    padding: 10,
    fontSize: 16,
    // backgroundColor: "#fff",
    fontFamily: "Poppins_400Regular",
  },
  textinput: {
    fontFamily: "Poppins_400Regular",
    width: "100%",
    borderColor: "#D5D5D5",
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    // backgroundColor: "#fff",
  },
});
