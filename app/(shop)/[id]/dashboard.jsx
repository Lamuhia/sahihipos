import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import SafeLayout from "../../../components/SafeLayout";
import ProductCard from "../../../components/ProductCard";
import DashCard from "../../../components/DashCard";
import SaleCard from "../../../components/SaleCard";
import { Ionicons } from "@expo/vector-icons";
import {
  filterExpenses,
  filterProfits,
  filterSales,
  getProducts,
  getSales,
  loadShops,
  StockAlerts,
} from "../../../Db/queries";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker";

import { getDBproducts, getDBshops } from "../../../Db/sqlDB";

const dashboard = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [shopname, setShopname] = useState("");
  const [filter, setFilter] = useState("today");
  const [totalSales, setTotalSales] = useState();
  const [saleCount, setSaleCount] = useState();
  const [prodCount, setProdCount] = useState();
  const [stock, setStock] = useState();
  const [sales, setSales] = useState([]);
  const [visible, setVisible] = useState(false);
  const [Rvisible, setRVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [totalProfits, setTotalProfits] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [date, setDate] = useState(new Date());
  const [show, setShow] = useState(false);

  const refresh = async () => {
    const sales = await filterSales(filter);
    const profits = await filterProfits(filter);
    if (profits) {
      setTotalProfits(profits);
    } else {
      setTotalProfits(0);
    }
    if (sales) {
      const slen = sales.length;
      const st = sales.reduce((total, element) => {
        return (total += element.total);
      }, 0);
      setTotalSales(st);
      setSaleCount(slen);
    } else {
      setTotalSales(0);
      setSaleCount(0);
    }
  };

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const sales = await filterSales(filter, id);
        const products = await getDBproducts(id);
        const stocks = await StockAlerts(id);
        const profits = await filterProfits(filter, id);
        const shops = await getDBshops();

        if (shops) {
          const shop = shops.find((shop) => String(shop.id) === String(id));
          setShopname(shop.name);
        } else {
          setShopname("");
        }
        if (profits) {
          setTotalProfits(profits);
        } else {
          setTotalProfits(0);
        }
        if (sales) {
          // console.log(sales);
          const slen = sales.length;
          const st = sales.reduce((total, element) => {
            return (total += element.total);
          }, 0);
          setSales(sales);
          setTotalSales(st);
          setSaleCount(slen);
        } else {
          setTotalSales(0);
          setSaleCount(0);
        }
        if (products) {
          const prolen = products.length;
          setProdCount(prolen);
        } else {
          setProdCount(0);
        }
        if (stocks) {
          const stolen = stocks.length;
          setStock(stolen);
        } else {
          setStock(0);
        }
      };
      loadData();
    }, [filter]),
  );

  const onChange = (event, selectedDate) => {
    setShow(false);
    setVisible(false);
    setRVisible(true);
    setFilter(String(new Date(selectedDate).toISOString()));
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const getCash = (sales) => {
    // filter all cash sales
    const cashOnly = sales.filter(
      (sale) => String(sale.payment_method) === "cash",
    );
    return cashOnly.reduce((total, sale) => {
      return total + sale.total;
    }, 0);
  };
  const getMpesa = (sales) => {
    // filter all cash sales
    const cashOnly = sales.filter(
      (sale) => String(sale.payment_method) === "mpesa",
    );
    return cashOnly.reduce((total, sale) => {
      return total + sale.total;
    }, 0);
  };
  const getProfit = async () => {
    return totalProfits - (await filterExpenses(id, filter));
  };
  return (
    <SafeLayout>
      <Modal
        transparent={true}
        onRequestClose={() => setVisible(false)}
        visible={visible}
        animationType="slide"
      >
        <Pressable
          style={{
            width: "100%",
            flex: 1,
            backgroundColor: "#00000085",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              // height: "40%",
              backgroundColor: "#FAFAFA",
              width: "80%",
              padding: 20,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <Text
                style={{
                  fontFamily: "Poppins_700Bold",
                  fontSize: 18,
                  flex: 1,
                  textAlign: "center",
                }}
              >
                Quick Reports
              </Text>
              <Pressable onPress={() => setVisible(false)}>
                <Ionicons name="close" size={24} />
              </Pressable>
            </View>
            <View
              style={{
                width: "100%",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Pressable
                style={{ marginVertical: 10 }}
                onPress={() => {
                  setFilter("today");
                  setRVisible(true);
                  setVisible(false);
                }}
              >
                <Text style={styles.desc}>Today's report</Text>
              </Pressable>
              <Pressable
                style={{ marginVertical: 10 }}
                onPress={() => {
                  setFilter("this week");
                  setRVisible(true);
                  setVisible(false);
                }}
              >
                <Text style={styles.desc}>This Week's report</Text>
              </Pressable>
              <Pressable
                style={{ marginVertical: 10 }}
                onPress={() => {
                  setFilter("this month");
                  setRVisible(true);
                  setVisible(false);
                }}
              >
                <Text style={styles.desc}>This month's report</Text>
              </Pressable>
              <Pressable
                style={{ marginVertical: 10 }}
                onPress={() => setShow(true)}
              >
                <Text style={styles.desc}>Pick a date</Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>
      <View
        style={{
          padding: 0,
        }}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "flex-start",
              padding: 5,
              marginTop: 10,
            }}
          >
            <View>
              <Text style={styles.title}>Dashboard</Text>
              <Text style={styles.desc}>
                Overview of your shops performance
              </Text>
            </View>
            <Pressable
              style={{ flexDirection: "row", gap: 5 }}
              onPress={() => setVisible(true)}
            >
              <Text>Reports</Text>
              <Ionicons name="analytics-outline" size={24} />
            </Pressable>
          </View>
          <View style={styles.grid}>
            <DashCard
              name="Sales"
              icon="cash-outline"
              title={`ksh ${Number(totalSales).toLocaleString()}`}
              iconColor={"#A32424"}
              circleColor={"#F5B7B7"}
              footer={`${saleCount} Transactions ${
                filter === "today"
                  ? "Today"
                  : filter === "this week"
                    ? "This week"
                    : filter === "this month"
                      ? "This month"
                      : `on ${date.toDateString()}`
              }`}
              press={() =>
                router.push({ pathname: "sales/[id]", params: { id: id } })
              }
            ></DashCard>
            <DashCard
              name="Profits"
              icon="trending-up"
              title={`ksh ${Number(totalProfits).toLocaleString()}`}
              iconColor={"#00C3D0"}
              circleColor={"#CDEDEF"}
              footer={`${
                filter === "today"
                  ? "Today's profit"
                  : filter === "this week"
                    ? "This week's profits"
                    : filter === "this month"
                      ? "this month's profits"
                      : `Profits on ${date.toDateString()}`
              }`}
            ></DashCard>
            <DashCard
              name="Products"
              icon="cube"
              title={`${prodCount}`}
              iconColor={"#0088FF"}
              circleColor={"#C5E4FF"}
              footer={`Products for ${shopname}`}
            ></DashCard>
            <DashCard
              name="Stock Alerts"
              icon="warning-outline"
              title={stock}
              iconColor={"#FF8D28"}
              circleColor={"#FFDEC0"}
              footer="items in stock"
              press={() =>
                router.push({
                  pathname: "stockalerts/[id]",
                  params: { id: id },
                })
              }
            ></DashCard>
          </View>

          <View
            style={{
              width: "100%",
              alignItems: "center",
              justifyContent: "center",
              marginTop: 50,
              marginBottom: 10,
            }}
          ></View>
        </ScrollView>
      </View>
      <Modal
        transparent={true}
        onRequestClose={() => setRVisible(false)}
        visible={Rvisible}
        animationType="slide"
      >
        <Pressable
          style={{
            width: "100%",
            flex: 1,
            backgroundColor: "#00000085",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              // height: "40%",
              backgroundColor: "#FAFAFA",
              width: "80%",
              padding: 20,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <Text
                style={{
                  fontFamily: "Poppins_700Bold",
                  fontSize: 18,
                  flex: 1,
                  textAlign: "center",
                }}
              >
                {" "}
                {filter === "today"
                  ? "today's"
                  : filter === "this week"
                    ? "this week's"
                    : filter === "this month"
                      ? "This month's"
                      : `${date.toDateString()} `}
                Report
              </Text>
              <Pressable onPress={() => setRVisible(false)}>
                <Ionicons name="close" size={24}></Ionicons>
              </Pressable>
            </View>
            <View
              style={{
                width: "100%",
                alignItems: "flex-start",
                gap: 15,
                // justifyContent: "center",
              }}
            >
              <Text style={styles.desc}>Sales</Text>
              <View
                style={{
                  width: "100%",
                  backgroundColor: "#C5E4FF",
                  elevation: 2,
                  paddingHorizontal: 10,
                  borderRadius: 30,
                }}
              >
                <View style={styles.row}>
                  <Text>Total sales:</Text>
                  <Text>ksh {totalSales}</Text>
                </View>
                <View style={styles.row}>
                  <Text>Cash:</Text>
                  <Text>ksh {getCash(sales)}</Text>
                </View>
                <View style={styles.row}>
                  <Text>Mpesa:</Text>
                  <Text>ksh {getMpesa(sales)}</Text>
                </View>
              </View>
              <Text style={styles.desc}>Profit</Text>
              <View
                style={{
                  width: "100%",
                  backgroundColor: "#9AD9D2",
                  elevation: 2,
                  paddingHorizontal: 10,
                  borderRadius: 30,
                }}
              >
                <View style={styles.row}>
                  <Text>Expenses:</Text>
                  <Text>ksh {filterExpenses(id, filter)}</Text>
                </View>
                <View style={styles.row}>
                  <Text>Gross Profit:</Text>
                  <Text>ksh {totalProfits}</Text>
                </View>
                <View style={styles.row}>
                  <Text>Net Profit:</Text>
                  <Text>ksh {getProfit()}</Text>
                </View>
              </View>
            </View>
          </View>
        </Pressable>
      </Modal>
      {show && (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === "android" ? "default" : "spinner"}
          onChange={onChange}
        />
      )}
    </SafeLayout>
  );
};

export default dashboard;

const styles = StyleSheet.create({
  del: {
    height: 60,
    width: "80%",
    // borderWidth: 3,
    // // borderColor: "#af2020ff",
    borderRadius: 20,
    backgroundColor: "#b32222ff",

    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 20,
    elevation: 2,
  },
  grid: {
    flexWrap: "wrap",
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
    gap: 0,
  },
  title: {
    fontSize: 24,
    fontFamily: "Poppins_700Bold",
  },
  desc: {
    fontSize: 12,
    fontFamily: "Poppins_600SemiBold",
  },
  btn: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    backgroundColor: "#a1bbeaad",
    padding: 10,
    borderRadius: 30,
  },
  pressed: {
    backgroundColor: "#a1bbeaff",
  },
  dropdown: {
    width: "50%",
    borderRadius: 20,
    height: 30,
    borderWidth: 1,
    borderColor: "#d5d5d5",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginBottom: 5,
  },
  options: {
    width: "50%",
    borderWidth: 1,
    borderColor: "#d5d5d5",
    borderRadius: 20,
    gap: 10,
  },
  row: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 10,
  },
});
