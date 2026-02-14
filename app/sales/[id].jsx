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
  const [ModalData, setModalData] = useState({});
  const [visible, setVisible] = useState(false);
  const router = useRouter();
  const [fontsloaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  useFocusEffect(
    useCallback(() => {
      loadSales();
    }, []),
  );
  const loadSales = async () => {
    const validSales = await GetValidShopSales(id);
    setValidSales(validSales);
  };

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
          onPress={() => setVisible(true)}
          style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
        >
          <Text style={{ color: "#fff", fontFamily: "Poppins_500Medium" }}>
            Filter
          </Text>
          <Ionicons name="funnel-outline" size={20} color={"#fff"} />
        </Pressable>
      </View>

      <FlatList
        data={validSales}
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
});
