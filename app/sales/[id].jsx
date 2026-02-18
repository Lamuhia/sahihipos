import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import SafeLayout from "../../components/SafeLayout";
import SaleCard from "../../components/SaleCard";
import { Ionicons } from "@expo/vector-icons";
import { getProducts, getSales } from "../../Db/queries";

import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_700Bold,
  Poppins_600SemiBold,
} from "@expo-google-fonts/poppins";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  deleteSale,
  editProductDB,
  editSaleStatusDB,
  GetAllDBSales,
  GetDBSale,
  getProductDB,
  getSaleItems,
  GetValidSales,
  GetValidShopSales,
} from "../../Db/sqlDB";
import editProduct from "../edit/[id]";

const sales = () => {
  const { id } = useLocalSearchParams();
  const [sales, setSales] = useState([]);
  const [saleItems, setsaleItems] = useState([]);
  const [validSales, setValidSales] = useState([]);
  const [filterdSales, setfilterdSales] = useState([]);
  const [ModalData, setModalData] = useState({});
  const [visible, setVisible] = useState(false);
  const router = useRouter();
  const [monvisible, setmonvisible] = useState(false);
  const [msgvisible, setmsgVisible] = useState(false);
  const [message, setmsg] = useState("");

  const [fontsloaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadSales = async () => {
        if (!id) {
          return;
        }
        const validSales = await GetValidShopSales(id);
        if (isActive) {
          setValidSales(validSales);
          setfilterdSales(validSales);
        }
      };
      loadSales();
      return () => {
        isActive = false;
      };
    }, [id]),
  );

  const getdata = async (saleID) => {
    const data = await getSaleItems(saleID);
    // console.log(data);
    setsaleItems(data["f"]);
  };
  const getname = async (id) => {
    const data = await getProductDB(id);
    return data.name;
  };

  const formatTime = (time) => {
    let hrs = time.getHours();
    let mins = time.getMinutes();

    const ampm = hrs >= 12 ? "pm" : "am";
    hrs = hrs % 12 || 12;

    const minutes = mins < 10 ? `0${mins}` : mins;

    return `${hrs}:${minutes} ${ampm}`;
  };

  async function deleteAll(saleId) {
    //check of sale is synced
    const sale = await GetDBSale(saleId);
    if (sale.synced === 0) {
      await deleteSale(saleId);
    } else {
      // mark sale as deleted
      await editSaleStatusDB(saleId, 1, 0);
    }
    Alert.alert(
      "deleted successfull",
      "sale and sale products was deleted successfull",
    );
    await loadSales();
  }

  async function deleteAndKeep(saleId) {
    // get products of sale
    const saleItems = await getSaleItems(saleId);
    // console.log("saleItems:----- ", saleItems["b"]);
    // update quantities
    for (const item of saleItems["b"]) {
      const this_product = await getProductDB(item.product_id);
      // console.log("this product", this_product);
      const newQuantity = this_product.stock + item.quantity;
      await editProductDB(
        this_product.name,
        this_product.description,
        this_product.buying_price,
        this_product.selling_price,
        this_product.profit,
        newQuantity,
        this_product.id,
        0,
        0,
      );
    }

    // mark sale as deleted
    const sale = await GetDBSale(saleId);
    if (sale.synced === 0) {
      await editSaleStatusDB(saleId, 1, 0);
    } else {
      await deleteSale(saleId);
    }
    Alert.alert(
      "deleted successfull",
      "sale was deleted successfull but products were recovered",
    );
    await loadSales();
  }

  const DeleteSale = async (saleId) => {
    Alert.alert("Are you sure?", "Are you sure you want to delete this sale?", [
      { text: "Cancel", onPress: () => null },
      {
        text: "Delete",
        style: "destructive",
        onPress: () =>
          Alert.alert(
            "Delete Options",
            "Delete and keep products? (Click YES if this sale's products have been returned to the shop)",
            [
              {
                text: "keep products",
                onPress: () => deleteAndKeep(saleId),
              },
              {
                text: "delete all",
                onPress: () => deleteAll(saleId),
              },
            ],
          ),
      },
    ]);
  };

  const filterbymonth = async (month) => {
    console.log("valid sales: ", validSales);
    console.log(month);
    setmsgVisible(true);
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    const allsales = validSales;
    const filterd = allsales.filter((sale) => {
      console.log("sale month", new Date(sale.createdAt).getMonth());
      return new Date(sale.createdAt).getMonth() === month;
    });

    if (filterd.length > 0) {
      console.log("filterd: ", filterd);
      setfilterdSales(filterd);
      setmsg(`Showing sales for ${months[month]}`);
    } else {
      setfilterdSales([]);
      setmsg(`No sales for ${months[month]}`);
    }
  };

  return (
    <SafeLayout style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={{ fontSize: 32, fontFamily: "Poppins_700Bold" }}>
            Sales
          </Text>
          <Text style={{ fontFamily: "Poppins_500Medium" }}>
            Your recent sales
          </Text>
        </View>

        <Pressable
          onPress={() => setmonvisible(true)}
          style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
        >
          <Text style={{ color: "#fff", fontFamily: "Poppins_500Medium" }}>
            Filter
          </Text>
          <Ionicons name="funnel-outline" size={20} color={"#fff"} />
        </Pressable>
      </View>
      {msgvisible === true ? (
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            margin: 5,
          }}
        >
          <Text>{message}</Text>
          <Pressable
            onPress={() => {
              setfilterdSales(validSales);
              setmsgVisible(false);
            }}
            style={{
              flexDirection: "row",
              padding: 3,
              borderWidth: 2,
              borderColor: "#000",
              borderRadius: 20,
            }}
          >
            <Text>clear filter</Text>
            <Ionicons name="close" size={20} />
          </Pressable>
        </View>
      ) : null}

      <FlatList
        data={filterdSales}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SaleCard
            items={item.id}
            date={new Date(item.createdAt).toDateString()}
            total={`ksh ${Number(item.total).toLocaleString()}/=`}
            profit={`+ ksh${Number(item.profit).toLocaleString()}/=`}
            time={formatTime(new Date(item.createdAt))}
            press={() => {
              setVisible(true);
              setModalData(item);
              getdata(item.id);
            }}
          />
        )}
      />

      <Modal
        visible={monvisible}
        transparent={true}
        onRequestClose={() => setmonvisible(false)}
      >
        <Pressable
          onPress={() => setmonvisible(false)}
          style={{
            flex: 1,
            width: "100%",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#0000005e",
          }}
        >
          <View
            style={{
              backgroundColor: "#fff",
              borderRadius: 10,
              width: "75%",
              alignItems: "center",
            }}
          >
            <View
              style={{
                width: "100%",
                height: 50,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#09C398",
                borderTopLeftRadius: 10,
                borderTopRightRadius: 10,
              }}
            >
              <Text style={{ fontFamily: "Poppins_500Medium", color: "#fff" }}>
                Pick month
              </Text>
            </View>
            <View
              style={{
                display: "flex",
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "space-around",
                padding: 15,
              }}
            >
              <Pressable
                onPress={() => {
                  filterbymonth(0);
                  setmonvisible(false);
                }}
                style={styles.mon}
              >
                <Text style={styles.montxt}>Jan</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  filterbymonth(1);
                  setmonvisible(false);
                }}
                style={styles.mon}
              >
                <Text style={styles.montxt}>Feb</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  filterbymonth(2);
                  setmonvisible(false);
                }}
                style={styles.mon}
              >
                <Text style={styles.montxt}>Mar</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  filterbymonth(3);
                  setmonvisible(false);
                }}
                style={styles.mon}
              >
                <Text style={styles.montxt}>Apr</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  filterbymonth(4);
                  setmonvisible(false);
                }}
                style={styles.mon}
              >
                <Text style={styles.montxt}>May</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  filterbymonth(5);
                  setmonvisible(false);
                }}
                style={styles.mon}
              >
                <Text style={styles.montxt}>Jun</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  filterbymonth(6);
                  setmonvisible(false);
                }}
                style={styles.mon}
              >
                <Text style={styles.montxt}>Jul</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  filterbymonth(7);
                  setmonvisible(false);
                }}
                style={styles.mon}
              >
                <Text style={styles.montxt}>Aug</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  filterbymonth(8);
                  setmonvisible(false);
                }}
                style={styles.mon}
              >
                <Text style={styles.montxt}>Sep</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  filterbymonth(9);
                  setmonvisible(false);
                }}
                style={styles.mon}
              >
                <Text style={styles.montxt}>Oct</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  filterbymonth(10);
                  setmonvisible(false);
                }}
                style={styles.mon}
              >
                <Text style={styles.montxt}>Nov</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  filterbymonth(11);
                  setmonvisible(false);
                }}
                style={styles.mon}
              >
                <Text style={styles.montxt}>Dec</Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>

      <Modal
        transparent={true}
        visible={visible}
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          onPress={() => setVisible(false)}
          style={{
            flex: 1,
            width: "100%",
            backgroundColor: "#00000094",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              width: "90%",
              gap: 20,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#fafafa",
              paddingVertical: 20,
            }}
          >
            <Text style={{ fontSize: 20, fontFamily: "Poppins_700Bold" }}>
              Sale
            </Text>
            <FlatList
              style={{ width: "80%" }}
              data={saleItems}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View
                  style={{
                    width: "100%",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: 20,
                    backgroundColor: "#e6e6e6",
                    borderRadius: 20,
                    marginVertical: 5,
                  }}
                >
                  <Text
                    style={{ fontFamily: "Poppins_500Medium", width: "30%" }}
                  >
                    {item.name}
                  </Text>
                  <Text style={{ fontFamily: "Poppins_500Medium" }}>
                    {item.quantity}
                  </Text>
                  <Text style={{ fontFamily: "Poppins_500Medium" }}>
                    ksh {Number(item.price).toLocaleString()}
                  </Text>
                </View>
              )}
            />
            <View style={{ width: "80%", gap: 5 }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ fontFamily: "Poppins_500Medium" }}>Total:</Text>
                <Text style={{ fontFamily: "Poppins_500Medium" }}>
                  ksh {Number(ModalData.total).toLocaleString()}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ fontFamily: "Poppins_500Medium" }}>
                  Discount:
                </Text>
                <Text style={{ fontFamily: "Poppins_500Medium" }}>
                  ksh {Number(ModalData.discount).toLocaleString()}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ fontFamily: "Poppins_500Medium" }}>Profit:</Text>
                <Text style={{ fontFamily: "Poppins_500Medium" }}>
                  ksh {Number(ModalData.profit).toLocaleString()}
                </Text>
              </View>
            </View>
            <View
              style={{
                width: "80%",
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 5,
              }}
            >
              <Pressable
                onPress={() => {
                  setVisible(false);
                  router.push({
                    pathname: "receipt/[id]/",
                    params: { id: String(ModalData.id) },
                  });
                }}
                style={{
                  width: "45%",
                  height: 50,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 10,
                  backgroundColor: "#383838",
                }}
              >
                <Text
                  style={{ color: "#fff", fontFamily: "Poppins_500Medium" }}
                >
                  Receipt
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setVisible(false);
                  DeleteSale(ModalData.id);
                }}
                style={{
                  width: "45%",
                  height: 50,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 10,
                  backgroundColor: "#B3261E",
                }}
              >
                <Text
                  style={{ color: "#fff", fontFamily: "Poppins_500Medium" }}
                >
                  Delete
                </Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>
    </SafeLayout>
  );
};

export default sales;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  btn: {
    backgroundColor: "#09C398",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    flexDirection: "row",
    width: 100,
    height: 40,
    gap: 5,
  },
  pressed: {
    borderWidth: 1,
    borderColor: "#fff",
    backgroundColor: "#079473ff",
  },
  mon: {
    width: 65,
    height: 65,
    alignItems: "center",
    justifyContent: "center",
  },
  montxt: {
    fontFamily: "Poppins_400Regular",
    fontSize: 15,
  },
});
