import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import SafeLayout from "../components/SafeLayout";
// import { useFonts } from "expo-font";
import {
  useFonts,
  Montserrat_900Black,
  Montserrat_400Regular,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from "@expo-google-fonts/montserrat";
import { check_sub_status, sub_activation } from "../apiCalls/calls";
import {
  Poppins_300Light,
  Poppins_800ExtraBold,
} from "@expo-google-fonts/poppins";
import { get_access } from "../Db/queries";
import { useRouter } from "expo-router";

const subscription = () => {
  const [phone, setPhone] = useState();
  const [visible, setVisible] = useState(false);
  const [subPackage, setSubPackage] = useState("");
  const router = useRouter();
  const [fontsLoaded] = useFonts({
    Montserrat_900Black,
    Montserrat_600SemiBold,
    Montserrat_400Regular,
    Montserrat_700Bold,
  });
  useEffect(() => {
    const subStatus = async () => {
      const subscription = await check_sub_status(await get_access());

      if (subscription == true) {
        router.replace("root/");
      } else {
        router.canGoBack(false);
      }
    };
    subStatus();
  }, []);

  if (!fontsLoaded) {
    return <Text>Loading font...</Text>;
  }

  return (
    <SafeLayout style={{ alignItems: "center" }}>
      <Modal
        visible={visible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modalbg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Pay via Mpesa </Text>

            <Text>Paybill Number: 400200</Text>

            <Text>Account Number: 0115314375</Text>

            <TextInput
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
            </Pressable>
          </View>
        </View>
      </Modal>
      <View style={styles.container}>
        <View>
          <Text style={{ ...styles.title, fontFamily: "Montserrat_900Black" }}>
            Subscription
          </Text>
          <Text style={{ fontFamily: "Montserrat_400Regular" }}>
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
            <Text style={{ fontFamily: "Poppins_800ExtraBold", fontSize: 24 }}>
              30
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
            <Text style={{ fontFamily: "Poppins_800ExtraBold", fontSize: 24 }}>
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
            <Text style={{ fontFamily: "Poppins_800ExtraBold", fontSize: 24 }}>
              300
            </Text>
            <Text>/=</Text>
          </View>
        </Pressable>
      </View>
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
  },
  pCardPressed: {
    backgroundColor: "#dadadaff",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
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
    height: "40%",
    alignItems: "center",
    justifyContent: "space-evenly",
    borderRadius: 30,
    elevation: 5,
  },
  modalTitle: {
    fontFamily: "Montserrat_700Bold",
    fontSize: 18,
  },
  input: {
    borderRadius: 10,
    borderColor: "#ddd",
    borderWidth: 1,
    backgroundColor: "#f0f0f0ff",
    width: "80%",
    padding: 10,
    fontFamily: "Montserrat_600SemiBold",
  },
  container: {
    flex: 1,
    width: "90%",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    // fontFamily: "myfont",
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
  },
  feature: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 10,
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
    height: 70,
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
