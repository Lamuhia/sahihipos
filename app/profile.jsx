import {
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Linking,
  Alert,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import SafeLayout from "../components/SafeLayout";
import { Ionicons } from "@expo/vector-icons";

import { PaytoneOne_400Regular } from "@expo-google-fonts/paytone-one";

import logo from "../assets/logosmile.png";
import { useFocusEffect, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getProducts, loadShops } from "../Db/queries";
import {
  sync_expenses,
  sync_products,
  sync_sales,
  sync_shops,
  sync_suppliers,
  update_tokens,
} from "../apiCalls/calls";
import { useNetInfo } from "@react-native-community/netinfo";
import {
  FlushDB,
  getAllDBproducts,
  getDBproducts,
  getDBshops,
  showTables,
} from "../Db/sqlDB";

const profile = () => {
  const router = useRouter();
  const netinfo = useNetInfo();
  const [user, setUser] = useState({});
  const [shops, setShops] = useState(0);
  const [shopsList, setShopsList] = useState([]);
  const [validShops, setValidShops] = useState([]);
  const [visible, setVisible] = useState(false);
  const [bvisible, setbVisible] = useState(false);
  const [hvisible, sethVisible] = useState(false);
  const [svisible, setsVisible] = useState(false);
  const [cvisible, setcVisible] = useState(false);
  const [products, setProducts] = useState(0);
  const [subData, setSubData] = useState({});
  const [daysLeft, setDaysLeft] = useState(0);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const loadUser = async () => {
        const user = await AsyncStorage.getItem("user");
        console.log(user);
        const subdata = await AsyncStorage.getItem("sub_data");
        const prods = await getAllDBproducts();
        const shops = await getDBshops();
        setValidShops(shops);
        setProducts(prods.length);
        setShops(shops.length);
        setShopsList(shops);
        if (subdata) {
          // console.log(subdata);

          const parsedsubdata = JSON.parse(subdata);
          // console.log("end: ", new Date(parsedsubdata["endDate"]).getDate());
          // console.log("start: ", new Date(parsedsubdata["endDate"]).getDate());
          const days = Math.ceil(
            (new Date(parsedsubdata["endDate"]) - new Date()) /
              (1000 * 60 * 60 * 24),
          );

          setDaysLeft(days);
          setSubData(parsedsubdata);
        } else {
          setSubData({});
        }
        if (user) {
          console.log(user);
          setUser(JSON.parse(user));
        } else {
          setUser({});
        }
      };
      loadUser();
    }, []),
  );

  const flushAsync = async () => {
    await AsyncStorage.multiRemove([
      "cart",
      "checkout",
      "products",
      "sales",
      "shops",
      "sub_data",
      "tokens",
      "user",
      "expenses",
      "suppliers",
    ]);
    await FlushDB();
  };

  const syncdata = async (clearasync) => {
    await Promise.allSettled([
      sync_products(),
      sync_sales(),
      sync_shops(),
      sync_expenses(),
      sync_suppliers(),
      clearasync(),
    ]);
  };

  const logout = async () => {
    try {
      if (netinfo.isConnected == true) {
        try {
          setLoading(true);
          await update_tokens();
          await syncdata(flushAsync);

          // await showTables();
          router.replace("login/");
        } catch (error) {
          Alert.alert("", error);
        } finally {
          setLoading(false);
        }
      } else {
        Alert.alert("Network Error", "You need to be online to logout");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const backupData = async () => {
    try {
      if (netinfo.isConnected == true) {
        try {
          // update tokens
          await update_tokens();
          // sync data
          await sync_products();
          await sync_sales();
          await sync_shops();
          await sync_expenses();
          await sync_suppliers();
          setbVisible(false);
          Alert.alert(
            "Back up Started",
            "back up has started successfully. you can continue using the app as back up runs in the background",
          );
        } catch (error) {
          Alert.alert("error", error);
        }
      } else {
        Alert.alert(
          "Network Error",
          "Ensure you are connected to the internet to backup your data",
        );
      }
    } catch (error) {
      console.log(error);
    }
  };

  const instagramProfileUrl = "instagram://user?username=sahihipos";
  const tiktokProfileUrl = "tiktok://user?username=sahihi_pos";

  const openInstagram = async () => {
    try {
      const supported = await Linking.canOpenURL(instagramProfileUrl);

      if (supported) {
        await Linking.openURL(instagramProfileUrl);
      } else {
        Alert.alert(`Don't know how to open this URL: ${instagramProfileUrl}`);
      }
    } catch (error) {
      console.error("An error occurred", error);
      Alert.alert("Could not open Instagram. Please try again later.");
    }
  };
  const openTikTok = async () => {
    try {
      const supported = await Linking.canOpenURL(tiktokProfileUrl);

      if (supported) {
        await Linking.openURL(tiktokProfileUrl);
      } else {
        Alert.alert(`Don't know how to open this URL: ${tiktokProfileUrl}`);
      }
    } catch (error) {
      console.error("An error occurred", error);
      Alert.alert("Could not open Instagram. Please try again later.");
    }
  };

  return loading == false ? (
    <SafeLayout
      style={{
        flex: 1,
        backgroundColor: "#fafafa",
        paddingHorizontal: 20,
      }}
    >
      <Modal
        visible={svisible}
        onRequestClose={() => setsVisible(false)}
        transparent={true}
      >
        <Pressable
          onPress={() => setsVisible(false)}
          style={{
            width: "100%",
            flex: 1,
            backgroundColor: "#00000088",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 20,
              backgroundColor: "#fafafa",
              borderRadius: 10,
              width: "90%",
              gap: 30,
            }}
          >
            <Text style={{ fontFamily: "Poppins_700Bold", fontSize: 15 }}>
              Manage Shops
            </Text>

            <FlatList
              data={validShops}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View
                  style={{
                    width: "90%",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderBottomWidth: 1,
                    borderBottomColor: "#D7D7D7",
                    padding: 5,
                  }}
                >
                  <View
                    style={{
                      //   flex: 1,
                      flexDirection: "row",
                      gap: 10,
                      alignItems: "center",
                    }}
                  >
                    <View
                      style={{
                        alignItems: "center",
                        justifyContent: "center",
                        padding: 20,
                        borderRadius: 50,
                        backgroundColor: "#5239e24f",
                      }}
                    >
                      <Ionicons name="storefront-outline" size={24} />
                    </View>
                    <Text style={{ fontFamily: "Poppins_500Medium" }}>
                      {item.name}
                    </Text>
                  </View>
                  <View
                    style={{
                      flex: 1,
                      flexDirection: "row",
                      gap: 10,
                      justifyContent: "flex-end",
                    }}
                  >
                    <Pressable
                      onPress={() => {
                        router.push({
                          pathname: "editShop/[id]/",
                          params: { id: String(item.id) },
                        });
                        setsVisible(false);
                      }}
                      style={{
                        width: 40,
                        height: 40,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Ionicons name="create" size={24} />
                    </Pressable>
                  </View>
                </View>
              )}
            />
          </View>
        </Pressable>
      </Modal>
      <Modal
        visible={bvisible}
        onRequestClose={() => setbVisible(false)}
        transparent={true}
      >
        <Pressable
          onPress={() => setbVisible(false)}
          style={{
            width: "100%",
            flex: 1,
            backgroundColor: "#00000088",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              alignItems: "center",
              justifyContent: "space-evenly",
              paddingVertical: 20,
              backgroundColor: "#fafafa",
              borderRadius: 10,
              width: "90%",
              gap: 30,
            }}
          >
            <Text style={{ fontFamily: "Poppins_700Bold", fontSize: 15 }}>
              Subscription
            </Text>

            <View
              style={{
                width: 150,
                height: 150,
                borderRadius: 100,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#5239e24f",
              }}
            >
              <Ionicons name="cloud-upload-outline" size={76} />
            </View>
            <Text
              style={{
                fontFamily: "Poppins_400Regular",
                textAlign: "center",
                width: "80%",
              }}
            >
              Back up data to the cloud. This process is done automatically when
              you are connected to the internet, but it is advisable to backup
              once in a while
            </Text>

            <Pressable
              onPress={() => {
                backupData();
              }}
              style={({ pressed }) => [
                {
                  width: 130,
                  height: 50,
                  backgroundColor: "#5239E2",
                  borderRadius: 10,
                  alignItems: "center",
                  justifyContent: "center",
                },
                pressed && { backgroundColor: "#5239e298" },
              ]}
            >
              <Text style={{ color: "#fff", fontFamily: "Poppins_500Medium" }}>
                Start Backup
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
      <Modal
        visible={visible}
        onRequestClose={() => setVisible(false)}
        transparent={true}
      >
        <Pressable
          onPress={() => setVisible(false)}
          style={{
            width: "100%",
            flex: 1,
            backgroundColor: "#00000088",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              alignItems: "center",
              justifyContent: "space-evenly",
              paddingVertical: 0,
              backgroundColor: "#fafafa",
              borderRadius: 10,
              width: "70%",
              gap: 20,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                width: 100,
                height: 100,
                backgroundColor: "#09c39852",
                borderRadius: 50,
                alignItems: "center",
                justifyContent: "center",
                marginTop: 20,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  width: 75,
                  height: 75,
                  backgroundColor: "#09C398",
                  borderRadius: 50,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="checkmark-outline" color={"#fff"} size={38} />
              </View>
            </View>
            <Text
              style={{
                fontFamily: "Poppins_400Regular",
                fontSize: 24,
                color: "#000",
              }}
            >
              Active
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                marginTop: 20,
              }}
            >
              <Text style={{ textAlign: "right", flex: 1 }}>
                Last renewed:{" "}
              </Text>
              <View
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  flex: 1,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Poppins_500Medium",
                    fontSize: 12,
                    backgroundColor: "#09c39852",
                    paddingHorizontal: 5,
                    borderRadius: 20,
                  }}
                >
                  {new Date(subData.startDate).toDateString()}
                </Text>
              </View>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ textAlign: "right", flex: 1 }}>Due on: </Text>
              <View
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  flex: 1,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Poppins_500Medium",
                    fontSize: 12,
                    backgroundColor: "#09c39852",
                    paddingHorizontal: 5,
                    borderRadius: 20,
                  }}
                >
                  {new Date(subData.endDate).toDateString()}
                </Text>
              </View>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ textAlign: "right", flex: 1 }}>Days Left: </Text>
              <View
                style={{
                  alignItems: "center",
                  justifyContent: "flex-start",
                  paddingHorizontal: 5,
                  borderRadius: 20,
                  flex: 1,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Poppins_500Medium",
                    fontSize: 15,
                    paddingHorizontal: 5,
                    borderRadius: 20,
                  }}
                >
                  {daysLeft}
                </Text>
              </View>
            </View>
            {/* <Pressable
              style={{
                width: "100%",
                height: 40,
                backgroundColor: "#09C398",
                borderBottomLeftRadius: 10,
                borderBottomRightRadius: 10,
                alignItems: "center",
                justifyContent: "center",
                marginTop: 20,
              }}
            >
              <Text style={{ color: "#fff", fontFamily: "Poppins_500Medium" }}>
                Renew
              </Text>
            </Pressable> */}
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={cvisible}
        onRequestClose={() => setcVisible(false)}
        transparent={true}
      >
        <Pressable
          onPress={() => setcVisible(false)}
          style={{
            width: "100%",
            flex: 1,
            backgroundColor: "#00000088",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              alignItems: "center",
              justifyContent: "space-evenly",
              paddingVertical: 20,
              backgroundColor: "#fafafa",
              borderRadius: 10,
              width: "90%",
              gap: 30,
            }}
          >
            <Text style={{ fontFamily: "Poppins_700Bold", fontSize: 18 }}>
              Get in Touch
            </Text>

            <Text
              style={{
                fontFamily: "Poppins_400Regular",
                textAlign: "center",
                width: "80%",
              }}
            >
              Have any inquaeries? get in touch with us. We will be happy to
              help you
            </Text>

            <Pressable
              onPress={() => {
                Linking.openURL("tel:+254115314375");
              }}
              style={{
                width: "90%",

                borderRadius: 50,
                alignItems: "center",
                justifyContent: "flex-start",
                flexDirection: "row",
                borderWidth: 1,
                gap: 30,
                padding: 20,
              }}
            >
              <Ionicons name="call-outline" size={24} />
              <Text style={{ color: "#000", fontFamily: "Poppins_500Medium" }}>
                +254115314375
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                Linking.openURL("mailto:support@mypocketduka.com");
              }}
              style={{
                width: "90%",
                borderRadius: 50,
                alignItems: "center",
                justifyContent: "flex-start",
                flexDirection: "row",
                borderWidth: 1,
                gap: 30,
                padding: 20,
              }}
            >
              <Ionicons name="mail-open-outline" size={24} />
              <Text style={{ color: "#000", fontFamily: "Poppins_500Medium" }}>
                support@mypocketduka.com
              </Text>
            </Pressable>

            <Text style={{ fontFamily: "Poppins_700Bold", fontSize: 18 }}>
              Social Media
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-around",
                width: "60%",
              }}
            >
              <Pressable
                onPress={() => openInstagram()}
                style={{
                  width: 60,
                  height: 60,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#be3ac03d",
                  borderRadius: 60,
                }}
              >
                <View
                  style={{
                    width: 45,
                    height: 45,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#be3ac0",
                    borderRadius: 60,
                  }}
                >
                  <Ionicons name="logo-instagram" size={32} color={"#fafafa"} />
                </View>
              </Pressable>
              <Pressable
                onPress={() => openTikTok()}
                style={{
                  width: 60,
                  height: 60,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#00000048",
                  borderRadius: 60,
                }}
              >
                <View
                  style={{
                    width: 45,
                    height: 45,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#000",
                    borderRadius: 60,
                  }}
                >
                  <Ionicons name="logo-tiktok" size={32} color={"#fafafa"} />
                </View>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={hvisible}
        onRequestClose={() => sethVisible(false)}
        transparent={true}
      >
        <Pressable
          onPress={() => sethVisible(false)}
          style={{
            width: "100%",
            flex: 1,
            backgroundColor: "#00000088",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              alignItems: "center",
              justifyContent: "space-evenly",
              paddingVertical: 20,
              backgroundColor: "#fafafa",
              borderRadius: 10,
              width: "90%",
              gap: 30,
            }}
          >
            <Text style={{ fontFamily: "Poppins_700Bold", fontSize: 18 }}>
              Need help with something?
            </Text>

            <Text
              style={{
                fontFamily: "Poppins_400Regular",
                textAlign: "center",
                width: "80%",
              }}
            >
              Visit any of our social media pages to learn how to use the app
              more efficiently
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-around",
                width: "60%",
              }}
            >
              <Pressable
                onPress={() => openInstagram()}
                style={{
                  width: 60,
                  height: 60,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#be3ac03d",
                  borderRadius: 60,
                }}
              >
                <View
                  style={{
                    width: 45,
                    height: 45,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#be3ac0",
                    borderRadius: 60,
                  }}
                >
                  <Ionicons name="logo-instagram" size={32} color={"#fafafa"} />
                </View>
              </Pressable>
              <Pressable
                onPress={() => openTikTok()}
                style={{
                  width: 60,
                  height: 60,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#00000048",
                  borderRadius: 60,
                }}
              >
                <View
                  style={{
                    width: 45,
                    height: 45,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#000",
                    borderRadius: 60,
                  }}
                >
                  <Ionicons name="logo-tiktok" size={32} color={"#fafafa"} />
                </View>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ flex: 1, gap: 20 }}
      >
        <View
          style={{
            flexDirection: "row",
            gap: 20,
            marginVertical: 10,
            alignItems: "center",
          }}
        >
          <Pressable
            onPress={() => router.back()}
            style={{ alignItems: "center", justifyContent: "center" }}
          >
            <Ionicons name="chevron-back" size={24} />
          </Pressable>

          <Text style={{ fontFamily: "Poppins_600SemiBold", fontSize: 24 }}>
            Profile
          </Text>
        </View>

        <View style={{ flexDirection: "row", marginVertical: 20 }}>
          <Image
            source={logo}
            style={{ resizeMode: "contain", width: 80, height: 80 }}
          />
          <View>
            <Text
              style={{
                fontFamily: "PaytoneOne_400Regular",
                fontSize: 24,
                width: 150,
              }}
            >
              {user.name}
            </Text>
            <Text style={{ fontSize: 13, fontFamily: "Poppins_500Medium" }}>
              {user.phone_number}
            </Text>
          </View>
        </View>

        <View
          style={{
            width: "100%",
            flexDirection: "row",
            gap: 10,
            marginVertical: 10,
          }}
        >
          <View
            style={{
              flex: 1,
              height: 90,
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              backgroundColor: "#09c39867",
              borderRadius: 50,
            }}
          >
            <Text style={{ fontSize: 13, fontFamily: "Poppins_500Medium" }}>
              Products
            </Text>
            <Text style={{ fontSize: 24, fontFamily: "Poppins_500Medium" }}>
              {products}
            </Text>
          </View>
          <View
            style={{
              flex: 1,
              height: 90,
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              backgroundColor: "#C5E4FF",
              borderRadius: 50,
            }}
          >
            <Text style={{ fontSize: 13, fontFamily: "Poppins_500Medium" }}>
              Shops
            </Text>
            <Text style={{ fontSize: 24, fontFamily: "Poppins_500Medium" }}>
              {shops}
            </Text>
          </View>
        </View>
        <Text
          style={{
            fontFamily: "Poppins_700Bold",
            fontSize: 20,
            marginVertical: 10,
          }}
        >
          Actions
        </Text>

        <View
          style={{
            flexDirection: "row",
            width: "100%",
            // marginVertical: 10,
            borderBottomWidth: 1,
            borderBottomColor: "#e4e4e4ff",
            paddingVertical: 10,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View
              style={{
                width: 50,
                height: 50,
                borderRadius: 50,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#5239e25d",
              }}
            >
              <Ionicons name="storefront-outline" size={20} color={"#000"} />
            </View>
            <View>
              <Text style={{ fontSize: 15, fontFamily: "Poppins_500Medium" }}>
                Manage shops
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: "#6B6B6B",
                  fontFamily: "Poppins_600SemiBold",
                }}
              >
                Edit or delete shops
              </Text>
            </View>
          </View>
          <View style={{ flex: 1, alignItems: "flex-end" }}>
            <Pressable
              onPress={() => setsVisible(true)}
              style={{
                width: 30,
                height: 30,
                borderRadius: 10,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#d9d9d993",
              }}
            >
              <Ionicons name="chevron-forward" color="#414141ff" size={24} />
            </Pressable>
          </View>
        </View>
        <View
          style={{ flexDirection: "row", width: "100%", marginVertical: 10 }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View
              style={{
                width: 50,
                height: 50,
                borderRadius: 50,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#5239e25d",
              }}
            >
              <Ionicons name="cloud-upload-outline" size={20} color={"#000"} />
            </View>
            <View>
              <Text style={{ fontSize: 15, fontFamily: "Poppins_500Medium" }}>
                Backup data
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: "#6B6B6B",
                  fontFamily: "Poppins_600SemiBold",
                }}
              >
                save to cloud
              </Text>
            </View>
          </View>
          <View style={{ flex: 1, alignItems: "flex-end" }}>
            <Pressable
              onPress={() => setbVisible(true)}
              style={{
                width: 30,
                height: 30,
                borderRadius: 10,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#d9d9d993",
              }}
            >
              <Ionicons name="chevron-forward" color="#414141ff" size={24} />
            </Pressable>
          </View>
        </View>

        <Text
          style={{
            fontFamily: "Poppins_700Bold",
            fontSize: 20,
            marginVertical: 10,
          }}
        >
          Subscription
        </Text>

        <View
          style={{ flexDirection: "row", width: "100%", marginVertical: 10 }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View
              style={{
                width: 50,
                height: 50,
                borderRadius: 50,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#ffa6005b",
              }}
            >
              <Ionicons name="hourglass-outline" size={20} color={"#000"} />
            </View>
            <View>
              <Text style={{ fontSize: 15, fontFamily: "Poppins_500Medium" }}>
                {daysLeft} days left
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: "#09C398",
                  fontFamily: "Poppins_600SemiBold",
                }}
              >
                active
              </Text>
            </View>
          </View>
          <View style={{ flex: 1, alignItems: "flex-end" }}>
            <Pressable
              onPress={() => setVisible(true)}
              style={{
                width: 30,
                height: 30,
                borderRadius: 10,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#d9d9d993",
              }}
            >
              <Ionicons name="chevron-forward" color="#414141ff" size={24} />
            </Pressable>
          </View>
        </View>

        <Text
          style={{
            fontFamily: "Poppins_700Bold",
            fontSize: 20,
            marginVertical: 10,
          }}
        >
          Options
        </Text>

        <View
          style={{
            flexDirection: "row",
            width: "100%",
            // marginVertical: 10,
            borderBottomWidth: 1,
            borderBottomColor: "#e4e4e4ff",
            paddingVertical: 10,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View
              style={{
                width: 50,
                height: 50,
                borderRadius: 50,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#C5E4FF",
              }}
            >
              <Ionicons name="call-outline" size={20} color={"#000"} />
            </View>
            <View>
              <Text style={{ fontSize: 15, fontFamily: "Poppins_500Medium" }}>
                Contact us
              </Text>
            </View>
          </View>
          <View style={{ flex: 1, alignItems: "flex-end" }}>
            <Pressable
              onPress={() => setcVisible(true)}
              style={{
                width: 30,
                height: 30,
                borderRadius: 10,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#d9d9d993",
              }}
            >
              <Ionicons name="chevron-forward" color="#414141ff" size={24} />
            </Pressable>
          </View>
        </View>

        <View
          style={{ flexDirection: "row", width: "100%", marginVertical: 10 }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View
              style={{
                width: 50,
                height: 50,
                borderRadius: 50,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#C5E4FF",
              }}
            >
              <Ionicons name="help-circle-outline" size={20} color={"#000"} />
            </View>
            <View>
              <Text style={{ fontSize: 15, fontFamily: "Poppins_500Medium" }}>
                Help
              </Text>
            </View>
          </View>
          <View style={{ flex: 1, alignItems: "flex-end" }}>
            <Pressable
              onPress={() => sethVisible(true)}
              style={{
                width: 30,
                height: 30,
                borderRadius: 10,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#d9d9d993",
              }}
            >
              <Ionicons name="chevron-forward" color="#414141ff" size={24} />
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={() => logout()}
          style={{
            width: 90,
            height: 40,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 10,
            backgroundColor: "#D5EBFF",
            marginVertical: 20,
          }}
        >
          <Text
            style={{
              color: "#0061BC",
              fontFamily: "Poppins_500Medium",
            }}
          >
            Sign out
          </Text>
        </Pressable>
      </ScrollView>
    </SafeLayout>
  ) : (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text>Loading...</Text>
    </View>
  );
};

export default profile;

const styles = StyleSheet.create({});
