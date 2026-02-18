import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import React, { useCallback, useEffect, useState } from "react";

import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { GetDBSale, getDBshop, getSaleItems } from "../../Db/sqlDB.jsx";
import SafeLayout from "../../components/SafeLayout.jsx";
import {
  Poppins_500Medium,
  Poppins_600SemiBold,
} from "@expo-google-fonts/poppins";

const receipt = () => {
  const { id } = useLocalSearchParams();
  const [sale, setSale] = useState({});
  const [shopname, setShopName] = useState();
  const [saleItems, setsaleItems] = useState([]);
  useFocusEffect(
    useCallback(() => {
      let active = true;

      const loadSale = async () => {
        if (!id) return;
        const [sale, Items] = await Promise.all([
          GetDBSale(id),
          getSaleItems(id),
        ]);

        // const sale = await GetDBSale(id);
        // const Items = await getSaleItems(id);

        if (sale) {
          const shop = await getDBshop(sale.shop_id);
          if (active) {
            setShopName(shop.name);
            setSale(sale);
          }
        }
        if (Items) {
          if (active) {
            setsaleItems(Items["f"]);
            console.log(Items["f"]);
          }
        }
      };
      loadSale();

      return () => {
        active = false;
      };
    }, [id]),
  );
  // useEffect(() => {
  //   const loadSale = async () => {
  //     const sale = await GetDBSale(id);
  //     const Items = await getSaleItems(id);
  //     if (sale) {
  //       const shop = await getDBshop(sale.shop_id);
  //       setShopName(shop.name);
  //       setSale(sale);
  //     }
  //     if (Items) {
  //       setsaleItems(Items["f"]);
  //       console.log(Items["f"]);
  //     }
  //   };
  //   loadSale();
  // }, [id]);

  return (
    <SafeLayout style={{ gap: 10 }}>
      <View style={styles.receipt}>
        <Text style={{ fontSize: 20, fontFamily: "Poppins_600SemiBold" }}>
          {shopname}
        </Text>
        <View style={styles.row}>
          <Text style={{ fontFamily: "Poppins_500Medium" }}>Products</Text>
          <Text style={{ fontFamily: "Poppins_500Medium" }}>Quantity</Text>
          <Text style={{ fontFamily: "Poppins_500Medium" }}>Price</Text>
        </View>

        <FlatList
          data={saleItems}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text>{item["name"]}</Text>
              <Text>{item["quantity"]}</Text>
              <Text>{item["price"]}</Text>
            </View>
          )}
        />

        <View style={styles.col}>
          <Text style={{ fontFamily: "Poppins_500Medium" }}>
            Total: ksh {sale.total}
          </Text>
          <Text style={{ fontFamily: "Poppins_500Medium" }}>
            Discount: {sale.discount}
          </Text>
          <Text style={{ fontFamily: "Poppins_500Medium" }}>
            Payment method: {sale.payment_method}
          </Text>
        </View>
        <View style={styles.footer}>
          <Text>powerd by My-Duka POS</Text>
        </View>
      </View>
      <Pressable style={styles.btn}>
        <Ionicons name="download-outline" size={24} color={"#fafafa"} />
        <Text style={{ color: "#fafafa" }}>Download Receipt</Text>
      </Pressable>
    </SafeLayout>
  );
};

export default receipt;

const styles = StyleSheet.create({
  receipt: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
    backgroundColor: "#fff",
    padding: 10,
  },
  row: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  col: {
    width: "100%",
    alignItems: "flex-start",
    gap: 5,
  },
  footer: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  btn: {
    width: "100%",
    padding: 10,
    flexDirection: "row",
    backgroundColor: "#111111ff",
    alignItems: "center",
    gap: 10,
    borderRadius: 10,
    justifyContent: "center",
  },
});
