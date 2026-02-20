import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import PageHeader from "../components/PageHeader";
import ShopCard from "../components/ShopCard";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useFocusEffect, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import logo from "../assets/logo.png";
import { loadShops } from "../Db/queries";
import { load_user_data } from "../apiCalls/calls";

import { getAllDBshops, getDBshops } from "../Db/sqlDB";

const Shop = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [shops, setShops] = useState([]);
  const [allshops, setallShops] = useState([]);
  const [sub, setSub] = useState();
  // loade user's details to assync
  useFocusEffect(
    useCallback(() => {
      async function getShops() {
        const [loadedshops, alloadedshops] = await Promise.all([
          getDBshops(),
          getAllDBshops(),
        ]);
        // console.log("valid shops", loadedshops);
        setShops(loadedshops);
        setallShops(alloadedshops);
        // console.log("all shops", alloadedshops);
      }

      const loadData = async () => {
        // load userdata from backend
        try {
          getShops();
        } catch (error) {
          console.log(error);
        }
      };
      loadData();
    }, []),
  );

  return (
    <SafeAreaView
      style={{ backgroundColor: "#ddd", flex: 1, paddingHorizontal: 10 }}
    >
      {shops.length !== 0 ? (
        <FlatList
          data={shops}
          keyExtractor={(item) => String(item.id)}
          ListHeaderComponent={() => (
            <PageHeader
              title="My Shops"
              desc="Manage your shops"
              btn="Add Shop"
              icon="add"
              press={() => router.push("/addshop")}
            ></PageHeader>
          )}
          renderItem={({ item }) => (
            <ShopCard
              name={item.name}
              description={item.description}
              press={String(item.id)}
            ></ShopCard>
          )}
        />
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
            You currently have no shop cartegory in your business
          </Text>
          <Pressable
            onPress={() => router.push("addshop/")}
            style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
          >
            <Ionicons name="add" size={24} color={"#fff"} />
            <Text style={{ ...styles.txt, fontSize: 16 }}>add shop</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
};

export default Shop;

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
    width: "40%",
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
