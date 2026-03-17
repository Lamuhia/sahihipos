import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  ScrollView,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import SafeLayout from "../components/SafeLayout";
// import { useFonts } from "expo-font";
import {
  useFonts,
  Montserrat_900Black,
  Montserrat_400Regular,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from "@expo-google-fonts/montserrat";
import {
  check_sub_status,
  sub_activation,
  update_tokens,
} from "../apiCalls/calls";
import {
  Poppins_300Light,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_700Bold,
  Poppins_800ExtraBold,
} from "@expo-google-fonts/poppins";
import { get_access } from "../Db/queries";
import { useFocusEffect, useRouter } from "expo-router";
import Toast from "react-native-toast-message";
import { useNetInfo } from "@react-native-community/netinfo";

const subscription = () => {
  const [phone, setPhone] = useState();
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [subPackage, setSubPackage] = useState("");
  const router = useRouter();
  const netinfo = useNetInfo();
  const [fontsLoaded] = useFonts({
    Montserrat_900Black,
    Montserrat_600SemiBold,
    Montserrat_400Regular,
    Montserrat_700Bold,
  });
  useFocusEffect(
    useCallback(() => {
      const subStatus = async () => {
        await update_tokens();
        const subscription = await check_sub_status(await get_access());

        if (subscription == true) {
          router.replace("root/");
        } else {
          router.canGoBack(false);
        }
      };
      subStatus();
    }, []),
  );

  const check = async () => {
    try {
      if (netinfo.isConnected == true) {
        const status = await check_sub_status(await get_access());
        if (status === true) {
          router.replace("root");
        } else {
          Alert.alert(
            "Failed",
            "Subscription was not activated. If you've already paid, Please call or WhatsApp 0115314375 for assistance.",
          );
        }
      } else {
        Toast.show({
          type: "error",
          text1: "Connect to the internet to activate",
          position: "top",
        });
      }
    } catch (error) {
      Alert.alert(error);
    }
  };

  return (
    <SafeLayout style={{ alignItems: "center" }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: "center" }}>
        <Modal
          visible={visible}
          animationType="fade"
          transparent={true}
          onRequestClose={() => setVisible(false)}
        >
          <View style={styles.modalbg}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Pay via Mpesa </Text>

              <Text>
                Paybill Number:{" "}
                <Text style={styles.modalTitle}>400200</Text>{" "}
              </Text>

              <Text>
                Account Number:{" "}
                <Text style={styles.modalTitle}>1241350</Text>{" "}
              </Text>

              <Text
                style={{
                  width: "80%",
                  fontFamily: "Poppins_500Medium",
                  textAlign: "center",
                }}
              >
                Pay{" "}
                {subPackage === "daily"
                  ? "kES 20"
                  : subPackage === "weekly"
                    ? "KES 100"
                    : "KES 300"}{" "}
                then send the payment details to +254 115314375 to be
                reconnected{" "}
              </Text>

              <Pressable
                style={styles.btn}
                onPress={() => {
                  Toast.show({
                    type: "info",
                    text1: "Checking...",
                    position: "top",
                  });
                  setVisible(false);
                  setLoading(true);
                  check();
                }}
              >
                <Text style={{ fontFamily: "Poppins_500Medium" }}>
                  Confirm subscription
                </Text>
              </Pressable>

              {/* <TextInput
              onChangeText={(text) => setPhone(text)}
              style={[styles.input]}
              placeholder="eg. 0712345678"
              keyboardType="number-pad"
              maxLength={10}
            ></TextInput>
            <Pressable
              onPress={() => {
                sub_activation(phone, subPackage);
                setVisible(false);
              }}
              style={styles.btn}
            >
              <Text
                style={{ fontSize: 15, fontFamily: "Montserrat_600SemiBold" }}
              >
                Send Prompt
              </Text>
            </Pressable> */}
            </View>
          </View>
        </Modal>
        <View style={styles.container}>
          <View>
            <Text style={{ ...styles.title }}>Subscription</Text>
            <Text style={{ fontFamily: "Poppins_400Regular" }}>
              Choose your desired package to continue
            </Text>
          </View>

          <Pressable
            onPress={() => {
              setSubPackage("daily");
              setVisible(true);
            }}
            style={({ pressed }) => [
              styles.pCard,
              pressed && styles.pCardPressed,
            ]}
          >
            <View style={styles.row}>
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 100,
                  borderWidth: 6,
                  borderColor: "#09c398",
                }}
              ></View>
              <View>
                <Text
                  style={{ fontFamily: "Poppins_800ExtraBold", fontSize: 15 }}
                >
                  DAILY
                </Text>
                <Text style={{ fontFamily: "Poppins_300Light", width: 100 }}>
                  Pay daily for 24hrs
                </Text>
              </View>
            </View>
            <View style={styles.row}>
              <Text>KES</Text>
              <Text
                style={{ fontFamily: "Poppins_800ExtraBold", fontSize: 24 }}
              >
                20
              </Text>
              <Text>/=</Text>
            </View>
          </Pressable>
          <Pressable
            onPress={() => {
              setSubPackage("weekly");
              setVisible(true);
            }}
            style={({ pressed }) => [
              styles.pCard,
              pressed && styles.pCardPressed,
            ]}
          >
            <View style={styles.row}>
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 100,
                  borderWidth: 6,
                  borderColor: "#FF8D28",
                }}
              ></View>
              <View>
                <Text
                  style={{ fontFamily: "Poppins_800ExtraBold", fontSize: 15 }}
                >
                  WEEKLY
                </Text>
                <Text style={{ fontFamily: "Poppins_300Light", width: 100 }}>
                  Pay weekly and save 5%
                </Text>
              </View>
            </View>
            <View style={styles.row}>
              <Text>KES</Text>
              <Text
                style={{ fontFamily: "Poppins_800ExtraBold", fontSize: 24 }}
              >
                100
              </Text>
              <Text>/=</Text>
            </View>
          </Pressable>
          <Pressable
            onPress={() => {
              setSubPackage("monthly");
              setVisible(true);
            }}
            style={({ pressed }) => [
              styles.pCard,
              pressed && styles.pCardPressed,
            ]}
          >
            <View style={styles.row}>
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 100,
                  borderWidth: 6,
                  borderColor: "#5239E2",
                }}
              ></View>
              <View>
                <Text
                  style={{ fontFamily: "Poppins_800ExtraBold", fontSize: 15 }}
                >
                  MONTHLY
                </Text>
                <Text style={{ fontFamily: "Poppins_300Light", width: 100 }}>
                  Pay monthly and save 5%
                </Text>
              </View>
            </View>
            <View style={styles.row}>
              <Text>KES</Text>
              <Text
                style={{ fontFamily: "Poppins_800ExtraBold", fontSize: 24 }}
              >
                300
              </Text>
              <Text>/=</Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </SafeLayout>
  );
};

export default subscription;

const styles = StyleSheet.create({
  pCard: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    elevation: 5,
    backgroundColor: "#fafafa",
    borderRadius: 20,
    marginVertical: 20,
    flexWrap: "wrap",
  },
  pCardPressed: {
    backgroundColor: "#dadadaff",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  modalbg: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000000a8",
  },
  modalCard: {
    backgroundColor: "#fff",
    width: "80%",
    // height: "40%",
    paddingVertical: 30,
    alignItems: "center",
    justifyContent: "space-evenly",
    borderRadius: 30,
    elevation: 5,
    gap: 20,
  },
  modalTitle: {
    fontFamily: "Poppins_700Bold",
    fontSize: 18,
  },
  input: {
    borderRadius: 10,
    borderColor: "#ddd",
    borderWidth: 1,
    backgroundColor: "#f0f0f0ff",
    width: "80%",
    padding: 10,
    fontFamily: "Poppins_500Medium",
  },
  container: {
    flex: 1,
    width: "90%",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: "Poppins_800ExtraBold",
    fontSize: 30,
    // fontWeight: "900",
    // width: 200,
    // flexWrap: "wrap",
  },
  card: {
    borderWidth: 3,
    borderRadius: 30,
    width: "100%",
    paddingHorizontal: 30,
    paddingVertical: 10,
    marginVertical: 30,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 5,
    flexWrap: "wrap",
  },
  feature: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 10,
    flexWrap: "wrap",
  },
  bullet: {
    width: 10,
    height: 10,
    backgroundColor: "black",
    borderRadius: 50,
  },
  btn: {
    width: "80%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0BE0AF",
    // height: 70,
    paddingVertical: 18,
    borderRadius: 50,
    elevation: 2,
  },
  pressed: {
    backgroundColor: "#0affc6a1",
  },
  font: {
    fontFamily: "Montserrat_900Black",
  },
});
