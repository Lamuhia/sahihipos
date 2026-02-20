import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import SafeLayout from "../../../components/SafeLayout";
import PageHeader from "../../../components/PageHeader";
import CartCard from "../../../components/CartCard";
import {
  CartLength,
  cartTotal,
  CheckOut,
  clearCart,
  getCart,
  getProfit,
  RemoveFromCart,
  updateQuantity,
} from "../../../Db/queries";
import { Ionicons } from "@expo/vector-icons";

import { useFocusEffect, useLocalSearchParams } from "expo-router";
import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
import Toast from "react-native-toast-message";

const cart = () => {
  const { id } = useLocalSearchParams();
  const [cart, setCart] = useState([]);
  const [cLength, setCLength] = useState(0);
  const [active, setActive] = useState("");
  const [visible, setVisible] = useState(false);
  const [method, setmethod] = useState("");
  const [discount, setDiscount] = useState(0);
  const [total, setTotal] = useState(0);
  const [profit, setProfit] = useState(0);

  useFocusEffect(
    useCallback(() => {
      const loadCart = async () => {
        const c = await getCart(id);
        // console.log("cart is:", c);
        setCart(c);
        const t = await cartTotal(id);
        const p = await getProfit(id);

        setTotal(t);
        setProfit(p);
        const len = await CartLength(id);
        setCLength(len);
      };
      loadCart();
    }, [cart]),
  );

  const handleChangeQty = async (id, change, shopId) => {
    await updateQuantity(id, change, shopId);
    // loadCart();
  };

  return (
    <SafeLayout>
      <Modal
        visible={visible}
        transparent={true}
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          onPress={() => {
            setVisible(false);
            setActive("");
            setmethod("");
          }}
          style={{
            flex: 1,
            width: "100%",
            backgroundColor: "#00000093",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View style={styles.payment}>
            <Text style={{ fontFamily: "Poppins_700Bold", fontSize: 20 }}>
              Order Summary
            </Text>
            <View
              style={{
                width: "100%",
                gap: 20,
                // flexDirection: "row",
                // alignItems: "flex-start",
                // justifyContent: "space-between",
              }}
            >
              <View style={{ gap: 20 }}>
                <View
                  style={{
                    width: "100%",
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Text style={{ fontFamily: "Poppins_600SemiBold" }}>
                    Total:
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Poppins_600SemiBold",
                    }}
                  >
                    KES {total - discount}.00
                  </Text>
                </View>

                <View
                  style={{
                    width: "100%",
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Poppins_600SemiBold",
                      // color: "#09C398",
                    }}
                  >
                    Profit:
                  </Text>

                  <Text
                    style={{
                      fontFamily: "Poppins_600SemiBold",
                      color: "#09C398",
                    }}
                  >
                    + KES {profit - discount}.00
                  </Text>
                </View>
              </View>

              <View
                style={{
                  // flex: 1,
                  width: "100%",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ fontFamily: "Poppins_600SemiBold" }}>
                  discount? (optional)
                </Text>
                <TextInput
                  onChangeText={(text) => setDiscount(text)}
                  style={{
                    // backgroundColor: "#fafafa",
                    borderBlockColor: "#d5d5d5",
                    borderRadius: 10,
                    height: 40,
                    width: "50%",
                    borderWidth: 1,
                    borderColor: "#d5d5d5",
                    textAlign: "right",
                    color: "black",
                  }}
                  placeholder="0.00"
                  placeholderTextColor={"#414141"}
                  keyboardType="decimal-pad"
                ></TextInput>
              </View>
            </View>
            <Text
              style={{
                fontSize: 13,
                fontFamily: "Poppins_600SemiBold",
              }}
            >
              payment method:
            </Text>
            {active === "" ? (
              <View
                style={{
                  flexDirection: "row",
                  width: "100%",
                  padding: 10,
                  alignItems: "center",
                  justifyContent: "space-around",
                }}
              >
                <Pressable
                  onPress={() => {
                    setmethod("cash");
                    setActive("cash");
                  }}
                  style={{
                    width: "40%",
                    height: 40,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: "#737373",
                    flexDirection: "row",
                    gap: 5,
                    alignItems: "center",
                    justifyContent: "flex-start",
                    paddingHorizontal: 5,
                  }}
                >
                  <View
                    style={{
                      borderWidth: 2,
                      width: 20,
                      height: 20,
                      borderRadius: 50,
                      borderColor: "#737373",
                    }}
                  ></View>
                  <Text style={{ fontFamily: "Poppins_400Regular" }}>Cash</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setmethod("mpesa");
                    setActive("mpesa");
                  }}
                  style={{
                    width: "40%",
                    height: 40,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: "#737373",
                    flexDirection: "row",
                    gap: 5,
                    alignItems: "center",
                    justifyContent: "flex-start",
                    paddingHorizontal: 5,
                  }}
                >
                  <View
                    style={{
                      borderWidth: 2,
                      width: 20,
                      height: 20,
                      borderRadius: 50,
                      borderColor: "#737373",
                    }}
                  ></View>
                  <Text style={{ fontFamily: "Poppins_400Regular" }}>
                    M-pesa
                  </Text>
                </Pressable>
              </View>
            ) : active === "cash" ? (
              <View
                style={{
                  flexDirection: "row",
                  width: "100%",
                  padding: 10,
                  alignItems: "center",
                  justifyContent: "space-around",
                }}
              >
                <Pressable
                  onPress={() => {
                    setmethod("cash");
                    setActive("cash");
                  }}
                  style={{
                    width: "40%",
                    height: 40,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: "#0088FF",
                    flexDirection: "row",
                    gap: 5,
                    alignItems: "center",
                    justifyContent: "flex-start",
                    paddingHorizontal: 5,
                  }}
                >
                  <View
                    style={{
                      borderWidth: 5,
                      width: 20,
                      height: 20,
                      borderRadius: 50,
                      borderColor: "#0088FF",
                    }}
                  ></View>
                  <Text
                    style={{
                      fontFamily: "Poppins_400Regular",
                      color: "#0088FF",
                    }}
                  >
                    Cash
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setmethod("mpesa");
                    setActive("mpesa");
                  }}
                  style={{
                    width: "40%",
                    height: 40,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: "#737373",
                    flexDirection: "row",
                    gap: 5,
                    alignItems: "center",
                    justifyContent: "flex-start",
                    paddingHorizontal: 5,
                  }}
                >
                  <View
                    style={{
                      borderWidth: 2,
                      width: 20,
                      height: 20,
                      borderRadius: 50,
                      borderColor: "#737373",
                    }}
                  ></View>
                  <Text style={{ fontFamily: "Poppins_400Regular" }}>
                    M-pesa
                  </Text>
                </Pressable>
              </View>
            ) : active === "mpesa" ? (
              <View
                style={{
                  flexDirection: "row",
                  width: "100%",
                  padding: 10,
                  alignItems: "center",
                  justifyContent: "space-around",
                }}
              >
                <Pressable
                  onPress={() => {
                    setmethod("cash");
                    setActive("cash");
                  }}
                  style={{
                    width: "40%",
                    height: 40,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: "#737373",
                    flexDirection: "row",
                    gap: 5,
                    alignItems: "center",
                    justifyContent: "flex-start",
                    paddingHorizontal: 5,
                  }}
                >
                  <View
                    style={{
                      borderWidth: 2,
                      width: 20,
                      height: 20,
                      borderRadius: 50,
                      borderColor: "#737373",
                    }}
                  ></View>
                  <Text style={{ fontFamily: "Poppins_400Regular" }}>Cash</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setmethod("mpesa");
                    setActive("mpesa");
                  }}
                  style={{
                    width: "40%",
                    height: 40,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: "#0088FF",
                    flexDirection: "row",
                    gap: 5,
                    alignItems: "center",
                    justifyContent: "flex-start",
                    paddingHorizontal: 5,
                  }}
                >
                  <View
                    style={{
                      borderWidth: 5,
                      width: 20,
                      height: 20,
                      borderRadius: 50,
                      borderColor: "#0088FF",
                    }}
                  ></View>
                  <Text
                    style={{
                      fontFamily: "Poppins_400Regular",
                      color: "#0088FF",
                    }}
                  >
                    M-pesa
                  </Text>
                </Pressable>
              </View>
            ) : null}

            <Pressable
              onPress={() => {
                method.length > 0
                  ? CheckOut(method, discount, id)
                  : Alert.alert("Alert", `You must select payment method`);
                setVisible(false);
              }}
              style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
            >
              <Ionicons name={"wallet"} size={24} color={"#fff"} />
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: "Poppins_600SemiBold",
                  textAlignVertical: "top",
                  color: "#fff",
                }}
              >
                Checkout
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      <View
        style={{
          padding: 0,
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "flex-start",
            alignItems: "flex-start",
            padding: 5,
            marginTop: 10,
            width: "100%",
            // backgroundColor: "red",
          }}
        >
          <View>
            <Text style={styles.title}>Cart</Text>
            <Text
              style={styles.desc}
            >{`you have ${cLength} items in your cart`}</Text>
          </View>
          {cLength > 0 ? (
            <>
              <View style={{ alignItems: "center", justifyContent: "center" }}>
                <Pressable
                  onPress={() => clearCart(id)}
                  style={({ pressed }) => [
                    styles.clear,
                    pressed && styles.clearPressed,
                  ]}
                >
                  <Text
                    style={{ fontFamily: "Poppins_400Regular", color: "#fff" }}
                  >
                    Clear cart
                  </Text>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 100,
                      backgroundColor: "#fafafa",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons name="trash-bin" size={24} color={"#C42E5E"} />
                  </View>
                </Pressable>
              </View>
            </>
          ) : (
            <></>
          )}
        </View>
        <View style={{ flex: 1 }}>
          {cLength > 0 ? (
            <FlatList
              data={cart}
              keyExtractor={(item) => item.id}
              nestedScrollEnabled={true}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <CartCard
                  name={item.name}
                  price={item.price}
                  total={item.quantity * item.price}
                  quantity={item.quantity}
                  increament={() => handleChangeQty(String(item.id), +1, id)}
                  decreament={() => handleChangeQty(String(item.id), -1, id)}
                  close={() => RemoveFromCart(item, id)}
                ></CartCard>
              )}
            />
          ) : (
            <View
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="cart-outline" size={50} />
              <Text
                style={{
                  width: "60%",
                  textAlign: "center",
                  fontFamily: "Poppins_500Medium",
                }}
              >
                You have an empty cart. Add Items to make a sale
              </Text>
            </View>
          )}
        </View>

        {cLength > 0 ? (
          <Pressable
            onPress={() =>
              cLength > 0 ? setVisible(true) : alert(`you have nothing in cart`)
            }
            style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
          >
            <Ionicons name={"wallet"} size={24} color={"#fff"} />
            <Text
              style={{
                fontSize: 13,
                fontFamily: "Poppins_600SemiBold",
                textAlignVertical: "top",
                color: "#fff",
              }}
            >
              Checkout
            </Text>
          </Pressable>
        ) : (
          <></>
        )}
      </View>
      <Toast />
    </SafeLayout>
  );
};

export default cart;

const styles = StyleSheet.create({
  dropdown: {
    borderWidth: 1,
    borderRadius: 10,
    borderColor: "#d5d5d5",
    // width: "70%",
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-around",
    padding: 10,
  },
  dropPress: {
    borderColor: "#4d4d4dff",
  },
  payment: {
    width: "90%",
    alignItems: "center",
    // justifyContent: "space-around",
    gap: 10,
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 10,
    // marginTop: 40,
  },
  btn: {
    backgroundColor: "#09C398",
    borderRadius: 10,
    height: 50,
    width: "50%",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 15,
    paddingHorizontal: 10,
    marginVertical: 20,
  },
  pressed: {
    backgroundColor: "#08b68dff",
    borderWidth: 1,
    borderColor: "#fff",
  },
  options: {
    width: "100%",
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  optionsPressed: {
    backgroundColor: "#c0c0c0ff",
  },
  choiceBox: {
    width: "50%",
    borderWidth: 1,
    borderColor: "#d5d5d5",
    backgroundColor: "#fafafa",
    borderRadius: 10,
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
  clear: {
    height: 60,
    borderRadius: 30,
    backgroundColor: "#C42E5E",
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "space-around",
    padding: 10,
  },
});
