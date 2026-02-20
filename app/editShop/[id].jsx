import {
  Alert,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  Platform,
} from "react-native";
import React, { useState, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getProducts, loadShops } from "../../Db/queries";

import {
  useFonts,
  Poppins_700Bold,
  Poppins_400Regular,
  Poppins_600SemiBold,
  Poppins_500Medium,
} from "@expo-google-fonts/poppins";
import {
  editProductDB,
  editShopDB,
  getDBproducts,
  getDBshop,
  getDBshops,
} from "../../Db/sqlDB";

const EditShop = () => {
  const [fontsLoaded] = useFonts({
    Poppins_700Bold,
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_500Medium,
  });

  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [shops, setShops] = useState([]);
  const [shop, setShop] = useState({});
  const { id } = useLocalSearchParams();

  useEffect(() => {
    async function getShops() {
      const loadedshops = await getDBshops();
      const thisShop = await getDBshop(id);
      setShops(loadedshops);
      if (thisShop) {
        setShop(thisShop);
        setName(thisShop.name);
        setDescription(thisShop.description);
      } else {
        setShop({});
      }
    }
    getShops();
  }, []);

  if (!fontsLoaded) {
    return <Text>Loading font...</Text>;
  }

  const addshop = async () => {
    if (name.length > 0 && description.length > 0) {
      await editShopDB(id, name, description, 0, 0);
      Alert.alert("Success", "Shop updated successfully");
      setName("");
      setDescription("");
      router.back();
    } else {
      Alert.alert("Error", "the fields should not be empty");
    }
  };

  const deleteShop = async () => {
    // mark shop as deleted
    await editShopDB(id, name, description, 0, 1);
    // delete shop's Products || deleted=1,synced=0
    const products = await getDBproducts(id);
    for (const product of products) {
      await editProductDB(
        product.name,
        product.description,
        product.buying_price,
        product.selling_price,
        product.profit,
        product.stock,
        product.id,
        0,
        1,
      );
    }
    Alert.alert("Success", "Deleted Successfully");
    router.back();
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
              alignItems: "flex-start",
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 32,
                  fontFamily: "Poppins_500Medium",
                  width: "70%",
                }}
              >
                Edit Shop
              </Text>
              <Text
                style={{
                  width: "60%",
                  fontFamily: "Poppins_400Regular",
                  fontSize: 15,
                }}
              >
                Fill in the form bellow to create a Edit shop
              </Text>
            </View>

            <Pressable
              onPress={() => {
                Alert.alert(
                  "Delete Shop",
                  "Are you sure you want to delete this shop? If you delete the shop, all sales and products of this shop will be deleted",
                  [
                    { text: "Cancel", onPress: () => {} },
                    {
                      text: "Delete",
                      style: "destructive",
                      onPress: () => {
                        deleteShop();
                      },
                    },
                  ],
                );
              }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
              }}
            >
              <Text
                style={{
                  fontFamily: "Poppins_600SemiBold",
                  color: "#9e0000ff",
                  textAlignVertical: "center",
                }}
              >
                Delete
              </Text>
              <Ionicons
                color={"#9e0000ff"}
                name="trash-bin-outline"
                size={24}
              />
            </Pressable>
          </View>
          <View
            style={{
              width: "90%",
              height: 50,
            }}
          >
            <TextInput
              style={styles.textinput}
              placeholder="Shop name..."
              placeholderTextColor={"#414141"}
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
            <TextInput
              value={description}
              style={styles.textArea}
              multiline={true}
              numberOfLines={7}
              placeholder="Describe the shop..."
              placeholderTextColor={"#414141"}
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
              Update shop
            </Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default EditShop;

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
    color: "black",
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
    color: "black",
  },
});
