import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import products from "../(shop)/[id]/products";
import { getProducts, loadShops } from "../../Db/queries";

import {
  useFonts,
  Poppins_700Bold,
  Poppins_400Regular,
  Poppins_600SemiBold,
  Poppins_500Medium,
} from "@expo-google-fonts/poppins";
import { addNewProduct, getDBproducts, getDBshops } from "../../Db/sqlDB";

const AddProduct = () => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [shop, setShop] = useState({});
  const [shops, setShops] = useState([]);
  const [shopname, setShopname] = useState();
  const [name, setName] = useState("");
  const [sp, setSp] = useState("");
  const [bp, setBp] = useState("");
  const [stock, setStock] = useState("");
  const [des, setDes] = useState("");
  const [products, setProducts] = useState([]);
  const [fontsLoaded] = useFonts({
    Poppins_700Bold,
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_500Medium,
  });

  useEffect(() => {
    async function getShop() {
      const allShops = await getDBshops();
      setShops(allShops);
      const thisShop = allShops.find(
        (element) => String(element.id) === String(id),
      );
      setShopname(thisShop.name);
      setShop(thisShop);
    }
    async function allprod() {
      const allProducts = await getDBproducts(id);
      if (allProducts) {
        setProducts(allProducts);
      } else {
        setProducts([]);
      }
    }
    allprod();
    getShop();
  }, []);

  if (!fontsLoaded) {
    return <Text>Loading font...</Text>;
  }

  const addProduct = async () => {
    if (loading) return;
    if (!name || !bp || !sp || !stock || !des) {
      Alert.alert("Missing fields");
      return;
    }
    try {
      setLoading(true);
      const buyingPrice = Number(bp);
      const sellingPrice = Number(sp);
      const quantity = Number(stock);

      await addNewProduct(
        name,
        des,
        new Date().toISOString(),
        buyingPrice,
        sellingPrice,
        sellingPrice - buyingPrice,
        quantity,
        id,
      );

      Alert.alert("", `${name} added successfully`);

      setName("");
      setDes("");
      setBp("");
      setSp("");
      setStock("");
    } catch (error) {
      console.log("Add product error:", error);
      Alert.alert("Error", "Failed to add product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ width: "100%", flex: 1, backgroundColor: "#EFF1F1" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView>
        <View
          style={{
            backgroundColor: "#EFF1F1",
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
          }}
        >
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
                }}
              >
                Add product
              </Text>
              <Text
                style={{
                  width: "60%",
                  fontFamily: "Poppins_400Regular",
                  fontSize: 15,
                }}
              >
                fill in the form bellow to add product to{" "}
                <Text
                  style={{
                    color: "#1100FB",
                    fontFamily: "Poppins_600SemiBold",
                  }}
                >
                  {shopname} shop
                </Text>
              </Text>
            </View>
          </View>

          <View style={styles.form}>
            <View
              style={{
                width: "90%",
                alignItems: "start",
              }}
            >
              <Text>Product Name</Text>
              <TextInput
                style={styles.textinput}
                placeholder="Product name"
                placeholderTextColor={"#585858ff"}
                value={name}
                onChangeText={setName}
              />
            </View>
            <View style={{ flexDirection: "row", gap: 10, width: "90%" }}>
              <View
                style={{
                  flex: 1,
                  flexDirection: "column",
                  alignItems: "start",
                  justifyContent: "center",
                }}
              >
                <Text>Buying Price</Text>
                <TextInput
                  style={{ ...styles.textinput, width: "100%" }}
                  keyboardType="decimal-pad"
                  placeholderTextColor={"#585858ff"}
                  placeholder="0.00"
                  value={bp}
                  onChangeText={setBp}
                />
              </View>
              <View
                style={{
                  flex: 1,
                  flexDirection: "column",
                  alignItems: "start",
                  justifyContent: "center",
                }}
              >
                <Text>Selling Price</Text>
                <TextInput
                  style={{ ...styles.textinput, width: "100%" }}
                  placeholder="0.00"
                  placeholderTextColor={"#585858ff"}
                  keyboardType="decimal-pad"
                  value={sp}
                  onChangeText={setSp}
                />
              </View>
            </View>
            <View
              style={{
                width: "90%",
                alignItems: "start",
              }}
            >
              <Text>Stock</Text>
              <TextInput
                style={styles.textinput}
                keyboardType="number-pad"
                placeholderTextColor={"#585858ff"}
                placeholder="0"
                value={stock}
                onChangeText={setStock}
              />
            </View>

            <View
              style={{
                width: "90%",
                alignItems: "start",
              }}
            >
              <Text>description</Text>
              <TextInput
                style={styles.textArea}
                placeholderTextColor={"#585858ff"}
                multiline={true}
                numberOfLines={7}
                placeholder="description..."
                textAlignVertical="top"
                value={des}
                onChangeText={setDes}
              />
            </View>

            <Pressable
              onPress={() => addProduct()}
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
                Save Product
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AddProduct;

const styles = StyleSheet.create({
  btn: {
    backgroundColor: "#09C398",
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
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  textArea: {
    width: "100%",
    height: 100,
    borderColor: "gray",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    fontSize: 16,
    // backgroundColor: "#fafafa",
    borderColor: "#D5D5D5",
    fontFamily: "Poppins_400Regular",
    color: "black",
  },
  textinput: {
    borderColor: "gray",
    borderWidth: 1,
    borderColor: "#D5D5D5",
    borderRadius: 10,
    padding: 10,
    fontSize: 16,
    // backgroundColor: "#fafafa",
    color: "black",
    fontFamily: "Poppins_400Regular",
  },
});
