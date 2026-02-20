import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View, FlatList, Pressable } from "react-native";

import SafeLayout from "../../components/SafeLayout";
import { StockAlerts } from "../../Db/queries";
import { Ionicons } from "@expo/vector-icons";
import ProductCard from "../../components/ProductCard";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { Poppins_400Regular } from "@expo-google-fonts/poppins";

export default function stockalerts() {
  const { id } = useLocalSearchParams();
  const [products, setProducts] = useState([]);
  const router = useRouter();
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadProducts = async () => {
        if (!id) return;
        const prods = await StockAlerts(id);
        if (isActive) {
          if (prods) {
            setProducts(prods);
          } else {
            setProducts([]);
          }
        }
      };
      loadProducts();
      return () => {
        isActive = false;
      };
    }, [id]),
  );
  // useEffect(() => {
  //   const loadProducts = async () => {
  //     const prods = await StockAlerts(id);
  //     if (prods) {
  //       setProducts(prods);
  //     } else {
  //       setProducts([]);
  //     }
  //   };
  //   loadProducts();
  // });

  return (
    <SafeLayout edges={["left"]}>
      {products.length > 0 ? (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={() => (
            <>
              <View
                style={{
                  width: "100%",
                  paddingVertical: 20,
                  paddingHorizontal: 10,
                }}
              >
                <View style={{ flexDirection: "row" }}>
                  <Text style={{ ...styles.title, flex: 1 }}>Stock Alerts</Text>
                  <Ionicons
                    name="warning-outline"
                    color={"#b80202ff"}
                    size={32}
                  />
                </View>

                <Text style={styles.desc}>
                  Showing products less than 10 in stock
                </Text>
              </View>
            </>
          )}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 20 }}
              >
                <View style={styles.bt}></View>
                <View>
                  <Text
                    style={{
                      fontSize: 18,
                      fontFamily: "Poppins_600SemiBold",
                    }}
                  >
                    {item.name}
                  </Text>
                  <Text style={{ fontSize: 14 }}>
                    {item.stock} left in stock
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "edit/[id]/",
                    params: { id: String(item.id) },
                  })
                }
                style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
              >
                <Ionicons name="create-outline" size={20} />
              </Pressable>
            </View>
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
          <Ionicons name="checkmark-circle" color={"#09C398"} size={100} />
          <Text
            style={{
              width: "60%",
              textAlign: "center",
              fontFamily: "Poppins_400Regular",
            }}
          >
            You are not low on stock. Products that are less than 10 instock
            will be displayed here
          </Text>
        </View>
      )}
    </SafeLayout>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontFamily: "Poppins_700Bold",
  },
  desc: {
    fontSize: 15,
    width: 200,
    fontFamily: "Poppins_500Medium",
  },
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "white",
    padding: 20,
    height: 70,
    alignItems: "center",
    borderRadius: 30,
    marginHorizontal: 10,
    marginVertical: 20,
    elevation: 2,
  },
  bt: {
    width: 20,
    height: 20,
    borderWidth: 3,
    borderRadius: "50%",
    borderColor: "#00BF93",
  },
  btn: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    backgroundColor: "#d4d4d4ff",
  },
});
