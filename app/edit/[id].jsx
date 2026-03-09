import {
  Alert,
  StyleSheet,
  Text,
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  Pressable,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import {
  deleteProductDB,
  editProductDB,
  getDBproducts,
  getProductDB,
} from "../../Db/sqlDB";

const editProduct = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [product, setProduct] = useState({});
  const [prods, setProds] = useState([]);
  const [name, setName] = useState("");
  const [sp, setSp] = useState("");
  const [bp, setBp] = useState("");
  const [stock, setStock] = useState("");
  const [des, setDes] = useState("");
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      if (loading) return;

      const loadProduct = async () => {
        if (!id) return;
        // get product
        const prod = await getProductDB(id);
        console.log("This product", prod);

        try {
          setLoading(true);
          if (prod) {
            if (isActive == true) {
              setProduct(prod);
              setBp(prod.buying_price);
              setDes(prod.description);
              setName(prod.name);
              setSp(prod.selling_price);
              setStock(prod.stock);
            }
          } else {
            if (isActive) {
              setProduct({});
            }
          }
        } catch (error) {
          Alert.alert("", error);
        } finally {
          setLoading(false);
        }
      };
      loadProduct();

      return () => {
        isActive = false;
      };
    }, [id]),
  );

  // useEffect(() => {
  //   const loadProduct = async () => {
  //     // get product
  //     const prod = await getProductDB(id);
  //     console.log("This product", prod);

  //     if (prod) {
  //       setProduct(prod);
  //       setBp(prod.buying_price);
  //       setDes(prod.description);
  //       setName(prod.name);
  //       setSp(prod.selling_price);
  //       setStock(prod.stock);
  //     } else {
  //       setProduct({});
  //     }
  //   };
  //   loadProduct();
  // }, []);

  const updateProduct = async () => {
    console.log(name, bp, sp, stock, des);
    // validate data
    if (name && bp && sp && stock && des) {
      //
      await editProductDB(name, des, bp, sp, sp - bp, stock, id, 0, 0);
      Alert.alert("", "product updated successfully");
    } else {
      Alert.alert("", "some fields are missing");
    }
  };

  const deleteProduct = async () => {
    if (product.synced === 0) {
      await deleteProductDB(id);
    } else {
      await editProductDB(name, des, bp, sp, sp - bp, stock, id, 0, 1);
    }
    Alert.alert("Success", `${product.name} deleted successfully`);
    router.back();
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
                Update product
              </Text>
              <Text
                style={{
                  width: "60%",
                  fontFamily: "Poppins_400Regular",
                  fontSize: 15,
                }}
              >
                fill in the form bellow to Edit product
                <Text
                  style={{
                    color: "#1100FB",
                    fontFamily: "Poppins_600SemiBold",
                  }}
                ></Text>
              </Text>
              <Pressable
                onPress={() => {
                  Alert.alert(
                    "Delete Product",
                    `Are you sure you want to delete ${product.name}?`,
                    [
                      { text: "Cancel", onPress: () => {} },
                      {
                        text: "Delete",
                        style: "destructive",
                        onPress: () => {
                          deleteProduct();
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
                value={name}
                style={styles.textinput}
                placeholder="Product name"
                placeholderTextColor={"#585858ff"}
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
                  value={bp.toString()}
                  style={{ ...styles.textinput, width: "100%" }}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  placeholderTextColor={"#585858ff"}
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
                  value={sp.toString()}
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
                placeholder="0"
                placeholderTextColor={"#585858ff"}
                value={stock.toString()}
                onChangeText={setStock}
              />
            </View>

            <View
              style={{
                width: "90%",
                alignItems: "start",
              }}
            >
              <TextInput
                style={styles.textArea}
                multiline={true}
                numberOfLines={7}
                placeholder="description..."
                placeholderTextColor={"#585858ff"}
                textAlignVertical="top"
                value={product.description}
                onChangeText={setDes}
              />
            </View>

            <Pressable
              onPress={() => updateProduct()}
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
                Update Product
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default editProduct;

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
    fontFamily: "Poppins_400Regular",
    color: "black",
  },
});
