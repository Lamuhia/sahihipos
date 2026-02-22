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
import React, { useCallback, useEffect, useState } from "react";
import SafeLayout from "../components/SafeLayout";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { loadShops } from "../Db/queries";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { getAllDBshops } from "../Db/sqlDB";

const expenses = () => {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState(false);
  const [msgvisible, setmsgVisible] = useState(false);
  const [monvisible, setmonvisible] = useState(false);
  const [shopsvisible, setshopsVisible] = useState(false);
  const [shops, setShops] = useState([]);
  const [shop, setshop] = useState({});
  const [name, setName] = useState("Shop");
  const [expenseName, setExName] = useState("");
  const [message, setmsg] = useState("");
  const [alertText, setAlertText] = useState("");
  const [alertShop, setAlertShop] = useState("");
  const [alertAmount, setAlertAmount] = useState("");
  const [amount, setAmount] = useState(0);
  const [AssyncEx, setAssyncEx] = useState([]);
  const [allAssyncEx, setallAssyncEx] = useState([]);
  const [allEx, setallEx] = useState([]);

  const [date, setDate] = useState(new Date());
  const [show, setShow] = useState(false);

  useFocusEffect(
    useCallback(() => {
      // get shops
      const loadmyshops = async () => {
        const myshops = await getAllDBshops();
        if (myshops) {
          setShops(myshops);
        } else {
          setShops([]);
        }
      };

      loadmyshops();
      loadExpenses();
    }, []),
  );

  // getExpences
  const loadExpenses = async () => {
    const exp = await AsyncStorage.getItem("expenses");
    if (exp) {
      const parsed = JSON.parse(exp);
      console.log("all expenses: ", parsed);
      setallAssyncEx(parsed);
      const valid = parsed.filter((ex) => ex.deleted !== true);
      console.log("Valid:", valid);
      setAssyncEx(valid);
      setallEx(valid);
    } else {
      setAssyncEx([]);
    }
  };

  const ValidateName = () => {
    if (expenseName.length <= 0) {
      setAlertText("Expense name cannot be empty");
    } else {
      setAlertText("");
      return true;
    }
  };
  const ValidateAmount = () => {
    if (amount <= 0) {
      setAlertAmount("expense amount cannot be less than 1");
    } else {
      setAlertAmount("");
      return true;
    }
  };

  const validateExpense = () => {
    // check expense name
    const validated_name = ValidateName();
    const validated_amount = ValidateAmount();

    if (validated_name === true && validated_amount === true) {
      if (selected === false) {
        setAlertShop("You must specify the shop for this expense");
      } else {
        setAlertShop("");
      }
    }

    if (amount > 0 && selected === true && expenseName.length > 0) {
      return true;
    }
  };

  const saveExpense = async () => {
    const result = validateExpense();
    if (result === true) {
      const newExpense = {
        store: shop,
        expense_id: Date.now(),
        name: expenseName,
        amount: amount,
        synced: false,
        date: date,
      };

      // add expence to AssyncEx and save

      const updatedExpences = [...allAssyncEx, newExpense];
      await AsyncStorage.setItem("expenses", JSON.stringify(updatedExpences));
      setName("shop");
      setAmount(0);
      setExName("");
      setName("");
      setVisible(false);
      await loadExpenses();
      Alert.alert("success", "Expense was added successfully");
    } else {
      // console.log(shop.name.length);
      Alert.alert("Error", "something went wrong please try again later");
    }
  };

  const onChange = (event, selectedDate) => {
    setShow(false);
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const filterbymonth = async (month) => {
    console.log("assync ex: ", AssyncEx);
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

    const allExpense = allEx;
    const filterd = allExpense.filter((exp) => {
      console.log("expense month", new Date(exp.date).getMonth());
      return new Date(exp.date).getMonth() === month;
    });

    if (filterd.length > 0) {
      console.log("filterd: ", filterd);
      setAssyncEx(filterd);
      setmsg(`Showing expenses for ${months[month]}`);
    } else {
      setAssyncEx([]);
      setmsg(`No expenses for ${months[month]}`);
    }
  };
  const deleteExp = async (id) => {
    const this_expense = allAssyncEx.find(
      (exp) => String(exp.expense_id) === String(id),
    );
    if (this_expense) {
      if (this_expense.synced === false) {
        const expenses = allAssyncEx
          .map((expense) => {
            if (expense.expense_id !== id) {
              return expense;
            } else {
              return null;
            }
          })
          .filter(Boolean);
        await AsyncStorage.setItem("expenses", JSON.stringify(expenses));
        await loadExpenses();
        Alert.alert("success", "Expense was deleted successfully");
      } else {
        const expenses = allAssyncEx
          .map((expense) => {
            if (expense.expense_id !== id) {
              return expense;
            } else {
              return { ...expense, synced: false, deleted: true };
            }
          })
          .filter(Boolean);
        // save expenses to async

        await AsyncStorage.setItem("expenses", JSON.stringify(expenses));
        await loadExpenses();
        Alert.alert("success", "Expense was deleted successfully");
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
            <Text style={styles.title}> Expenses </Text>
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
        <Pressable
          onPress={() => setmonvisible(true)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            height: 40,
            justifyContent: "space-between",
            backgroundColor: "#FAFAFA",
            margin: 5,
            marginTop: 10,
          }}
        >
          <Text style={{ flex: 1, color: "#737373", marginLeft: 10 }}>
            Filter by month
          </Text>
          <View
            style={{
              backgroundColor: "#363636",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              width: 40,
            }}
          >
            <Ionicons name="funnel-outline" size={20} color={"#fff"} />
          </View>
        </Pressable>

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
                setAssyncEx(allEx);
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
          data={AssyncEx}
          keyExtractor={(item) => item.expense_id}
          renderItem={({ item }) => (
            <View
              style={{
                borderRadius: 10,
                backgroundColor: "#fafafa",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                padding: 10,
                marginVertical: 10,
              }}
            >
              <View>
                <Text style={{ fontSize: 14, fontFamily: "Poppins_700Bold" }}>
                  {item.name}
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    fontFamily: "Poppins_500Medium",
                    color: "#434343",
                  }}
                >
                  ksh {item.amount}
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    fontFamily: "Poppins_400Regular",
                    color: "#434343",
                  }}
                >
                  {new Date(item.date).toDateString()}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  Alert.alert(
                    "Delete",
                    "Are you sure you want to delete this expense?",
                    [
                      {
                        text: "Cancel",
                        onPress: () => null,
                        style: "cancel",
                      },
                      {
                        text: "Delete",
                        onPress: () => {
                          deleteExp(item.expense_id);
                        },
                        style: "destructive",
                      },
                    ],
                  );
                }}
              >
                <Ionicons name="trash-bin" color={"#701111ff"} size={24} />
              </Pressable>
            </View>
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
                <Text
                  style={{ fontFamily: "Poppins_500Medium", color: "#fff" }}
                >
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
                  <Text style={styles.title}>Add Expense</Text>
                  <Text style={styles.desc}>Add an expense for your shop</Text>
                </View>
                <Pressable
                  onPress={() => {
                    setVisible(false);
                    setshopsVisible(false);
                  }}
                >
                  <Ionicons name="close" size={24} />
                </Pressable>
              </View>

              <View>
                <Pressable
                  onPress={() => setshopsVisible(!shopsvisible)}
                  style={{
                    backgroundColor: "#fafafa",
                    borderWidth: 1,
                    borderRadius: 10,
                    borderColor: "#d5d5d5",
                    width: "90%",
                    height: 50,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: 3,
                  }}
                >
                  <Text>{name}</Text>
                  <Ionicons name="caret-down-sharp" size={20} />
                </Pressable>

                {shopsvisible ? (
                  <View
                    style={{
                      borderWidth: 2,
                      borderRadius: 5,
                      padding: 3,
                      borderColor: "#414141ff",
                    }}
                  >
                    <FlatList
                      data={shops}
                      style={{ flexGrow: 0 }}
                      keyExtractor={(item) => item.id}
                      renderItem={({ item }) => (
                        <Pressable
                          onPress={() => {
                            setshopsVisible(false);
                            setName(item.name);
                            setshop(item.id);
                            setSelected(true);
                          }}
                          style={({ pressed }) => [
                            {
                              width: "100%",
                              backgroundColor: "#fafafa",
                              height: 40,
                              flexDirection: "row",
                              alignItems: "center",
                              borderBottomWidth: 1,
                              borderColor: "#d5d5d5",
                            },
                            pressed && { backgroundColor: "#aaaaaaff" },
                          ]}
                        >
                          <Text>{item.name}</Text>
                        </Pressable>
                      )}
                    />
                  </View>
                ) : null}
              </View>
              <Text style={{ color: "#a01313ff" }}>{alertShop}</Text>

              <View style={[styles.inputs, { marginVertical: 10 }]}>
                <TextInput
                  style={{ width: "100%", color: "black" }}
                  onChangeText={(text) => {
                    setExName(text);
                  }}
                  placeholder="Expense name"
                  placeholderTextColor={"#414141"}
                ></TextInput>
              </View>
              <Text style={{ color: "#a01313ff" }}>{alertText}</Text>

              <View style={[styles.inputs, { marginVertical: 10 }]}>
                <TextInput
                  style={{ width: "100%", color: "black" }}
                  onChangeText={(text) => {
                    setAmount(text);
                  }}
                  placeholder="amount"
                  placeholderTextColor={"#414141"}
                  keyboardType="decimal-pad"
                ></TextInput>
              </View>
              <Text style={{ color: "#a01313ff" }}>{alertAmount}</Text>

              <Pressable
                onPress={() => setShow(true)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  height: 40,
                  justifyContent: "space-between",
                  backgroundColor: "#FAFAFA",
                  marginVertical: 10,
                  width: "90%",
                  borderWidth: 1,
                  borderColor: "#d5d5d5",
                }}
              >
                <Text style={{ flex: 1, color: "#737373", marginLeft: 10 }}>
                  {date.toDateString()}
                </Text>
                <View
                  style={{
                    backgroundColor: "#363636",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                    width: 40,
                  }}
                >
                  <Ionicons name="calendar" size={20} color={"#fff"} />
                </View>
              </Pressable>

              {show && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display="default"
                  onChange={onChange}
                />
              )}

              <Pressable
                onPress={() => saveExpense()}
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

export default expenses;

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
    width: 200,
    fontSize: 15,
    fontFamily: "Poppins_400Regular",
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
