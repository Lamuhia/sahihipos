import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
  Pressable,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { getSales } from "../../Db/queries";
import SafeLayout from "../../components/SafeLayout";
import { Ionicons } from "@expo/vector-icons";
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
import CartCard from "../../components/CartCard";

import {
  CartLength,
  cartTotal,
  clearCart,
  getCart,
  getProfit,
  RemoveFromCart,
  updateQuantity,
  getProducts,
} from "../../Db/queries";
import AsyncStorage from "@react-native-async-storage/async-storage";

const EditSale = () => {
  const { id } = useLocalSearchParams();
  const [sale, setSale] = useState({});
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState("0");
  const [total, setTotal] = useState(0);
  const [profit, setProfit] = useState(0);
  const [fontsloaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  useEffect(() => {
    const loadSale = async () => {
      await clearCart();
      const sales = await getSales();
      if (sales) {
        console.log(sales);
        const s = sales.find((item) => String(item.saleId) === String(id));
        if (s) {
          console.log("discount", s.discount);
          setDiscount(s.discount);
        } else {
          setDiscount(0);
        }

        await AsyncStorage.setItem("cart", JSON.stringify(s.items));

        setCart(await getCart());
        // console.log("cart", await getCart());
        setSale(s);
        // console.log(s);
      } else {
        setSale({});
      }
    };
    loadSale();
  }, []);

  useFocusEffect(
    useCallback(() => {
      async function updatecart() {
        const cart = await getCart();
        const total = await cartTotal();
        const profit = await getProfit();
        setCart(cart);
        setTotal(total);
        setProfit(profit);
      }
      updatecart();
    }, [cart])
  );

  const handleChangeQty = async (id, change) => {
    await updateQuantity(id, change);
    // loadCart();
  };

  const saveSale = async (discount) => {
    // get cart items and sales
    const cart = await getCart();
    const sales = await getSales();
    // create a sale
    const updatedsale = {
      ...sale,
      status: "complete",
      profit: await getProfit(),
      items: cart,
      total: (await cartTotal()) - discount,
      synced: false,
      discount: discount,
    };
    // update stock
    //1. get products
    //2. get cart items
    //3. for each product, check if product in cart
    //  if in cart, get cart  item quantity, and decrease from product quantity
    const products = await getProducts();
    const updatedProducts = products.map((element) => {
      // find element in cart
      const found = cart.find((item) => item.id === element.productId);
      if (found) {
        const qty = element.stock - found.quantity;
        return { ...element, stock: qty, synced: false };
      } else {
        return element;
      }
    });

    // remove current sale from sales
    const updated = sales.filter((element) => element.saleId !== sale.saleId);
    // replace with new updated sale
    const updatedSales = [...updated, updatedsale];
    console.log(updatedSales);

    await AsyncStorage.setItem("sales", JSON.stringify(updatedSales));
    await AsyncStorage.setItem("products", JSON.stringify(updatedProducts));
    await clearCart();
    alert("sale updated successfully");
  };

  return (
    <SafeLayout
      style={{
        paddingHorizontal: 20,
        gap: 20,
      }}
    >
      <Text style={{ fontFamily: "Poppins_700Bold", fontSize: 32 }}>
        Edit Sale
      </Text>
      <View style={{ backgroundColor: "#fafafa", borderRadius: 5 }}>
        <View style={{ width: "100%", gap: 5, padding: 20 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ fontFamily: "Poppins_500Medium" }}>Total:</Text>
            <Text style={{ fontFamily: "Poppins_500Medium" }}>
              ksh {Number(total).toLocaleString()}
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={{ fontFamily: "Poppins_500Medium" }}>Discount:</Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Text style={{ fontFamily: "Poppins_500Medium" }}>ksh </Text>
              <TextInput
                value={discount.toString()}
                onChangeText={(text) => setDiscount(text)}
                editable={true}
                keyboardType="numeric"
                style={{
                  width: 150,
                  height: 40,
                  backgroundColor: "#eaeaea",
                  borderWidth: 1,
                  borderRadius: 5,
                  borderColor: "#b1b1b1",
                  // textAlign: "center",
                  // padding: 0,
                  // fontSize: 13,
                }}
              ></TextInput>
            </View>
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ fontFamily: "Poppins_500Medium" }}>Profit:</Text>
            <Text style={{ fontFamily: "Poppins_500Medium" }}>
              ksh {Number(profit).toLocaleString()}
            </Text>
          </View>
        </View>
        <View
          style={{
            width: "100%",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-around",
            marginVertical: 10,
          }}
        >
          <Pressable
            onPress={() => saveSale(discount)}
            style={{
              width: "30%",
              height: 40,
              borderRadius: 10,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "#09C398",
            }}
          >
            <Text style={{ color: "#fff" }}>Save</Text>
          </Pressable>
          <Pressable
            style={{
              width: "30%",
              height: 40,
              borderRadius: 10,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "#C42E5E",
            }}
          >
            <Text style={{ color: "#fff" }}>delete sale</Text>
          </Pressable>
        </View>
      </View>
      <Text style={{ fontFamily: "Poppins_700Bold", fontSize: 20 }}>
        {" "}
        Items
      </Text>
      <FlatList
        keyboardShouldPersistTaps="handled"
        data={cart}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CartCard
            name={item.name}
            price={item.price}
            total={item.quantity * item.price}
            quantity={item.quantity}
            increament={() => handleChangeQty(String(item.id), +1)}
            decreament={() => handleChangeQty(String(item.id), -1)}
            close={() => RemoveFromCart(item)}
          ></CartCard>
        )}
      />
    </SafeLayout>
  );
};

export default EditSale;

const styles = StyleSheet.create({});
