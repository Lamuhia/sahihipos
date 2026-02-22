import {
  FlatList,
  StyleSheet,
  Text,
  View,
  Pressable,
  TextInput,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import SafeLayout from "../components/SafeLayout";
import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";

const suppliers = () => {
  const [visible, setVisible] = useState(false);
  const [allSuppliers, setAllSuppliers] = useState([]);
  const [ValidSuppliers, setValidSuppliers] = useState([]);
  const [filterd, setfilterd] = useState([]);
  const [supName, setSupName] = useState("");
  const [prodName, setProdName] = useState("");
  const [supPhone, setSupPhone] = useState("");
  const [search, setSearch] = useState("");

  useFocusEffect(
    useCallback(() => {
      loadSuppliers();
    }, []),
  );

  useEffect(() => {
    if (search.toLocaleLowerCase().trim() === "") {
      setfilterd(ValidSuppliers);
    } else {
      setfilterd(
        allSuppliers.filter((element) =>
          element.product_name.toLowerCase().includes(search.toLowerCase()),
        ),
      );
    }
  }, [search]);

  const loadSuppliers = async () => {
    const suppliers = await AsyncStorage.getItem("suppliers");
    if (suppliers) {
      const parsed = JSON.parse(suppliers);
      setAllSuppliers(parsed);
      console.log(parsed);
      const valid = parsed.filter((sup) => sup.deleted !== true);
      console.log(valid);
      setValidSuppliers(valid);
      setfilterd(valid);
    } else {
      setAllSuppliers([]);
    }
  };

  const saveSupplier = async () => {
    if ((supName.length > 0, prodName.length > 0, supPhone.length > 0)) {
      const supplier = {
        name: supName,
        supplier_id: Date.now(),
        product_name: prodName,
        phone_number: supPhone,
        synced: false,
      };

      // add supplier to all supppliers
      const updatedSuppliers = [...allSuppliers, supplier];
      await AsyncStorage.setItem("suppliers", JSON.stringify(updatedSuppliers));
      setProdName("");
      setSupName("");
      setSupPhone("");
      setVisible(false);
      Alert.alert("Success", "Supplier added successfully");
      await loadSuppliers();
    } else {
      Alert.alert("Error", "The Fields Should Not Be Empty");
    }
  };

  const deleteSupplier = async (id) => {
    const this_supplier = allSuppliers.find(
      (sup) => String(sup.supplier_id) === String(id),
    );
    if (this_supplier) {
      if (this_supplier.synced === false) {
        const suppliers = allSuppliers
          .map((supplier) => {
            if (supplier.supplier_id !== id) {
              return supplier;
            } else {
              return null;
            }
          })
          .filter(Boolean);
        await AsyncStorage.setItem("suppliers", JSON.stringify(suppliers));
        await loadSuppliers();
        Alert.alert("success", "Supplier was deleted successfully");
      } else {
        const suppliers = allSuppliers
          .map((supplier) => {
            if (supplier.supplier_id !== id) {
              return supplier;
            } else {
              return { ...supplier, synced: false, deleted: true };
            }
          })
          .filter(Boolean);
        // save suppliers to async

        await AsyncStorage.setItem("suppliers", JSON.stringify(suppliers));
        await loadSuppliers();
        Alert.alert("success", "Supplier was deleted successfully");
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ width: "100%", flex: 1, backgroundColor: "#ddd" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <SafeLayout>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            padding: 5,
            marginTop: 10,
          }}
        >
          <View>
            <Text style={styles.title}> Suppliers </Text>
          </View>
          <View style={{ alignItems: "center", justifyContent: "center" }}>
            <Pressable
              onPress={() => setVisible(true)}
              style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
            >
              <Ionicons name="add" size={24} color={"#fff"} />
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: "Poppins_600SemiBold",
                  textAlignVertical: "top",
                  color: "#fff",
                }}
              >
                {/* <Ionicons name={props.icon} size={20} style={{ marginRight: 3 }} /> */}
                Add new
              </Text>
            </Pressable>
          </View>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            width: "100%",
            height: 40,
            justifyContent: "space-between",
            backgroundColor: "#FAFAFA",
            marginVertical: 10,
          }}
        >
          <TextInput
            style={{ flex: 1, color: "black" }}
            placeholder="Search product name..."
            placeholderTextColor={"#414141"}
            onChangeText={(text) => setSearch(text)}
          ></TextInput>
          <View
            style={{
              backgroundColor: "#363636",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              width: 40,
            }}
          >
            <Ionicons name="search" size={20} color={"#fff"} />
          </View>
        </View>
        <FlatList
          data={filterd}
          keyExtractor={(item) => item.supplier_id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.row}>
                <View
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 50,
                    backgroundColor: "#2EC4B6",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 12, color: "#fff" }}>
                    {String(item.name).charAt(0)}
                  </Text>
                </View>
                <View style={styles.col}>
                  <Text style={{ ...styles.title, fontSize: 14 }}>
                    {item.name}
                  </Text>
                  <Text
                    style={{ ...styles.desc, fontSize: 12, color: "#434343" }}
                  >
                    {item.product_name}
                  </Text>
                </View>
              </View>
              <View style={styles.row}>
                <Text style={{ ...styles.desc, fontSize: 12 }}>
                  {item.phone_number}
                </Text>
                <Pressable
                  onPress={() => {
                    Alert.alert(
                      "Delete",
                      "Are you sure you want to delete this Supplier?",
                      [
                        {
                          text: "Cancel",
                          onPress: () => null,
                          style: "cancel",
                        },
                        {
                          text: "Delete",
                          onPress: () => {
                            deleteSupplier(item.supplier_id);
                          },
                          style: "destructive",
                        },
                      ],
                    );
                  }}
                >
                  <Ionicons name="trash-bin" size={24} />
                </Pressable>
              </View>
            </View>
          )}
        />

        <Modal
          onRequestClose={() => setVisible(false)}
          visible={visible}
          transparent={true}
        >
          <Pressable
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
                borderRadius: 20,
                width: "90%",
                paddingHorizontal: 10,
                paddingVertical: 20,
                alignItems: "center",
              }}
            >
              <View
                style={{
                  width: "90%",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  marginVertical: 10,
                  flexDirection: "row",
                }}
              >
                <View>
                  <Text style={styles.title}>Add Supplier</Text>
                  <Text style={styles.desc}>Save supplier contact</Text>
                </View>
                <Pressable onPress={() => setVisible(false)}>
                  <Ionicons name="close" size={24} />
                </Pressable>
              </View>

              <View style={[styles.inputs, { marginVertical: 10 }]}>
                <TextInput
                  style={{ flex: 1, color: "black" }}
                  onChangeText={(text) => setSupName(text)}
                  placeholder="Supplier name"
                  placeholderTextColor={"#414141"}
                ></TextInput>
              </View>

              <View style={[styles.inputs, { marginVertical: 10 }]}>
                <TextInput
                  style={{ flex: 1, color: "black" }}
                  onChangeText={(text) => setProdName(text)}
                  placeholder="Product name"
                  placeholderTextColor={"#414141"}
                ></TextInput>
              </View>
              <View style={[styles.inputs, { marginVertical: 10 }]}>
                <TextInput
                  style={{ flex: 1, color: "black" }}
                  onChangeText={(text) => setSupPhone(text)}
                  placeholder="Phone"
                  placeholderTextColor={"#414141"}
                  keyboardType="decimal-pad"
                ></TextInput>
              </View>

              <Pressable
                onPress={() => saveSupplier()}
                style={[styles.btn, { width: 200 }]}
              >
                <Text
                  style={{
                    color: "#fff",
                    fontSize: 15,
                    fontFamily: "Poppins_400Regular",
                  }}
                >
                  Save
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Modal>
      </SafeLayout>
    </KeyboardAvoidingView>
  );
};

export default suppliers;

const styles = StyleSheet.create({
  btn: {
    backgroundColor: "#09C398",
    borderRadius: 10,
    height: 50,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    gap: 10,
    paddingHorizontal: 10,
  },
  pressed: {
    backgroundColor: "#08b68dff",
    borderWidth: 1,
    borderColor: "#fff",
  },
  title: {
    // fontWeight: "bold",
    fontSize: 20,
    fontFamily: "Poppins_500Medium",
  },
  desc: {
    // width: 200,
    fontSize: 15,
    fontFamily: "Poppins_500Medium",
  },
  inputs: {
    // backgroundColor: "#fafafa",
    borderWidth: 1,
    borderRadius: 10,
    borderColor: "#d5d5d5",
    width: "90%",
    // height: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 3,
    color: "black",
  },
  card: {
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: 10,
    marginVertical: 5,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
});
