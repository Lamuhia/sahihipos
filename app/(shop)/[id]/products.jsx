import {
  StyleSheet,
  Text,
  TextInput,
  View,
  FlatList,
  Image,
  Pressable,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import SafeLayout from "../../../components/SafeLayout";
import PageHeader from "../../../components/PageHeader";
import { Ionicons } from "@expo/vector-icons";
import ProductCard from "../../../components/ProductCard";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AddToCart, getProducts, loadShops } from "../../../Db/queries";
// import { FlatList } from "react-native/types_generated/index";

import logo from "../../../assets/logonotfound.png";
import { getAllDBproducts, getDBproducts, getDBshops } from "../../../Db/sqlDB";
import Toast from "react-native-toast-message";

const products = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [products, setProducts] = useState([]);
  const [shopname, setShopname] = useState("");
  const [cart, setCart] = useState([]);
  const [filterd, setfilterd] = useState([]);
  const [search, setSearch] = useState("");

  useFocusEffect(
    useCallback(() => {
      async function getShop() {
        const allShops = await getDBshops();
        // console.log("id:", id);
        const thisShop = allShops.find(
          (shop) => String(shop.id) === String(id),
        );
        setShopname(thisShop.name);
      }

      async function loadProducts() {
        const prods = await getDBproducts(id);
        if (prods) {
          // console.log("all products", prods);
          setProducts(prods);
          setfilterd(prods);
        } else {
          setProducts([]);
        }
      }

      getShop();
      loadProducts();
    }, []),
  );

  useEffect(() => {
    if (search.toLocaleLowerCase().trim() === "") {
      setfilterd(products);
    } else {
      setfilterd(
        products.filter((element) =>
          element.name.toLowerCase().includes(search.toLowerCase()),
        ),
      );
    }
  }, [search]);

  return (
    <SafeLayout>
      {products.length > 0 ? (
        <View style={{ padding: 0, flex: 1 }}>
          <PageHeader
            title="Products"
            desc={"Managing products for " + shopname}
            btn="Add Product"
            icon="add"
            press={() =>
              router.push({
                pathname: "/addproduct/[id]",
                params: { id },
              })
            }
          ></PageHeader>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              width: "100%",
              height: 40,
              justifyContent: "space-between",
              backgroundColor: "#FAFAFA",
              marginVertical: 10,
            }}
          >
            <TextInput
              style={{ flex: 1, color: "black" }}
              placeholder="Search..."
              placeholderTextColor={"#414141"}
              onChangeText={(text) => setSearch(text)}
            ></TextInput>
            <View
              style={{
                backgroundColor: "#363636",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                width: 40,
              }}
            >
              <Ionicons name="search" size={20} color={"#fff"} />
            </View>
          </View>
          <FlatList
            data={filterd}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <ProductCard
                name={item.name}
                profit={item.profit}
                price={item.selling_price}
                description={item.description}
                stock={item.stock}
                press={() => AddToCart(item, String(id))}
                edit={() =>
                  router.push({
                    pathname: "edit/[id]",
                    params: { id: item.id },
                  })
                }
              ></ProductCard>
            )}
          />
        </View>
      ) : (
        <View style={styles.empty}>
          <Image source={logo} style={styles.img} />
          <Text
            style={{
              ...styles.txt,
              width: "70%",
              fontSize: 14,
              color: "#414141",
              textAlign: "center",
            }}
          >
            You currently have no Products in: {shopname}
          </Text>
          <Pressable
            onPress={() =>
              router.push({ pathname: "/addproduct/[id]", params: { id } })
            }
            style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
          >
            <Ionicons name="add" size={24} color={"#fff"} />
            <Text style={{ ...styles.txt, fontSize: 16 }}>Add products</Text>
          </Pressable>
        </View>
      )}
      <Toast />
    </SafeLayout>
  );
};

export default products;

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  img: {
    width: 100,
    height: 100,
    resizeMode: "contain",
  },
  btn: {
    flexDirection: "row",
    width: "50%",
    height: 55,
    backgroundColor: "#09C398",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 20,
  },
  pressed: {
    backgroundColor: "#08aa84ff",
    borderWidth: 1,
    borderColor: "#fff",
  },
  txt: {
    color: "#fff",
    fontFamily: "Poppins_500Medium",
  },
});
