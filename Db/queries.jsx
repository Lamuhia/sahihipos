import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import {
  addNewSale,
  editProductDB,
  getDBproducts,
  getProductDB,
  getSaleItems,
  GetValidShopSales,
} from "./sqlDB";
import Toast from "react-native-toast-message";

export const get_access = async () => {
  const tokens = await AsyncStorage.getItem("tokens");
  if (tokens) {
    return JSON.parse(tokens)["access"];
  } else {
    return "";
  }
};
export const get_refresh = async () => {
  const tokens = await AsyncStorage.getItem("tokens");
  if (tokens) {
    return JSON.parse(tokens)["refresh"];
  } else {
    return "";
  }
};

export const loadShops = async () => {
  const shops = await AsyncStorage.getItem("shops");
  if (shops) {
    return JSON.parse(shops);
  } else {
    return [];
  }
};

export const getProducts = async () => {
  // get all products
  const products = await AsyncStorage.getItem("products");
  if (products) {
    return JSON.parse(products);
  } else {
    return [];
  }
};

export const getCart = async (shopId) => {
  const carts = await AsyncStorage.getItem("cart");
  if (carts) {
    const parsed = JSON.parse(carts);
    // console.log("carts", carts);
    // console.log("parsed", parsed);
    const found = parsed.find((cart) => String(cart.cartId) === String(shopId));
    // console.log("found", found);
    return found ? found.items : [];
  } else {
    return [];
  }
};

export const AddToCart = async (product, cartId) => {
  // get all carts
  const cartList = await AsyncStorage.getItem("cart");
  const allcarts = cartList ? JSON.parse(cartList) : [];
  //check if cart exists

  const found = allcarts.find((cart) => String(cart.cartId) === String(cartId));
  if (found) {
    // cart already exists
    // check if product in cart items

    const foundItem = found.items.find(
      (item) => String(product.id) === String(item.id),
    );
    const item = {
      name: product.name,
      id: product.id,
      price: product.selling_price,
      profit: product.profit,
      quantity: 1,
    };

    const newCart = foundItem
      ? found.items.map((item) => {
          if (String(item.id) === String(foundItem.id)) {
            const quantity = item.quantity + 1;
            return { ...item, quantity: quantity };
          } else {
            return item;
          }
        })
      : [...found.items, item];

    const cartlistUpdate = allcarts.map((cart) => {
      if (String(cart.cartId) === String(cartId)) {
        return { ...cart, items: newCart };
      } else {
        return cart;
      }
    });
    console.log(newCart);
    Toast.show({
      type: "success",
      text1: `${product.name} added to cart`,
      position: "bottom",
      visibilityTime: 1000,
    });
    // save cart
    await AsyncStorage.setItem("cart", JSON.stringify(cartlistUpdate));
  } else {
    //create new cart
    const item = {
      name: product.name,
      id: product.id,
      price: product.selling_price,
      profit: product.profit,
      quantity: 1,
    };
    const newCart = { cartId: String(cartId), items: [item] };
    await AsyncStorage.setItem("cart", JSON.stringify([...allcarts, newCart]));
    Toast.show({
      type: "success",
      text1: `${product.name} added to cart`,
      position: "bottom",
      visibilityTime: 1000,
    });
  }
};

export const RemoveFromCart = async (product, cartId) => {
  // get cart
  const cart = await getCart(cartId);
  console.log("cart: ", cart);
  // remove product from cart
  const filterd = cart.filter((item) => String(item.id) !== String(product.id));
  console.log("filterd: ", filterd);
  const allcarts = await AsyncStorage.getItem("cart");

  if (allcarts) {
    const parsed = JSON.parse(allcarts);
    console.log("all Carts: ", allcarts);
    const updatedCarts = parsed
      .map((item) => {
        if (String(item.cartId) === String(cartId)) {
          return { ...item, items: filterd };
        } else {
          return item;
        }
      })
      .filter(Boolean);
    console.log("updatedCarts: ", updatedCarts);
    Toast.show({
      type: "info",
      text1: "removed",
      text2: `removed ${product.name} from cart`,
      position: "bottom",
      visibilityTime: 1500,
    });
    await AsyncStorage.setItem("cart", JSON.stringify(updatedCarts));
  } else {
    Alert.alert("Error", "could not find carts");
  }
};

export const updateQuantity = async (id, change, cartId) => {
  try {
    const products = await getDBproducts(cartId);
    const product = products.find((item) => String(item.id) === id);
    console.log(product);
    const carts = await AsyncStorage.getItem("cart");
    const allcarts = carts ? JSON.parse(carts) : [];
    const cart = await getCart(cartId);

    const updatedCart = cart
      .map((item) => {
        if (Number(item.id) === Number(id)) {
          const newQty = item.quantity + change;

          // Remove if quantity ≤ 0
          if (newQty <= 0) {
            Toast.show({
              type: "info",
              text1: "removed",
              text2: `removed ${item.name} from cart`,
              position: "bottom",
              visibilityTime: 1500,
            });
            return null;
          }

          // Prevent exceeding stock
          if (newQty > product.stock) {
            alert("Cannot exceed number of items in stock");
            return item; // no change
          }

          return { ...item, quantity: newQty };
        }
        return item;
      })
      .filter(Boolean); // removes null items

    const updatedCarts = allcarts.map((c) => {
      if (String(c.cartId) === String(cartId)) {
        return { ...c, items: updatedCart };
      } else {
        return c;
      }
    });

    await AsyncStorage.setItem("cart", JSON.stringify(updatedCarts));
  } catch (e) {
    console.error("Error updating quantity:", e);
  }
};

export const clearCart = async (cartId) => {
  const allcarts = await AsyncStorage.getItem("cart");
  const carts = allcarts ? JSON.parse(allcarts) : [];
  const newCarts = carts
    .map((item) => {
      if (String(item.cartId) === String(cartId)) {
        return null;
      } else {
        return item;
      }
    })
    .filter(Boolean);
  await AsyncStorage.setItem("cart", JSON.stringify(newCarts));
  Toast.show({
    text1: "Cart cleared",
    position: "bottom",
    visibilityTime: 1500,
    type: "info",
  });
};

export const cartTotal = async (shopId) => {
  const cart = await getCart(String(shopId));
  // console.log("check for total", cart);
  const totalPrice = cart.reduce(
    (total, item) => total + item.quantity * item.price,
    0,
  );
  return totalPrice;
};

export const CartLength = async (cartId) => {
  const cart = await getCart(cartId);
  const totalItems = cart.reduce((total, item) => {
    return total + item.quantity;
  }, 0);
  return totalItems;
};

export const getProfit = async (cartId) => {
  const cart = await getCart(cartId);
  return cart.reduce((total, item) => {
    return total + item.profit * item.quantity;
  }, 0);
};

export const getSales = async (shopId) => {
  try {
    const sales = await AsyncStorage.getItem("sales");
    if (sales) {
      const parsed = JSON.parse(sales);
      const Shopsales = parsed
        .map((item) => {
          if (String(item.shopId) === String(shopId)) {
            return item;
          } else {
            return null;
          }
        })
        .filter(Boolean);
      return Shopsales;
    } else {
      return [];
    }
  } catch (error) {
    console.log(error);
  }
};

export const CheckOut = async (method, discount, cartId) => {
  // get cart items and sales
  const cart = await getCart(String(cartId));
  console.log(cart);

  try {
    // create a sale
    const resultID = await addNewSale(
      (await cartTotal(String(cartId))) - discount,
      (await getProfit(String(cartId))) - discount,
      discount,
      method,
      cartId,
      new Date().toISOString(),
      cart,
    );
    // update stock
    //1. get products
    //2. get cart items
    //3. for each product, check if product in cart
    //  if in cart, get cart  item quantity, and decrease from product quantity
    const saleItems = await getSaleItems(resultID);
    console.log("saleItems", saleItems["b"]);
    for (const item of saleItems["b"]) {
      // get product
      const product = await getProductDB(item.product_id);
      console.log("found product: ", product);
      const newStock = product.stock - item.quantity;
      await editProductDB(
        product.name,
        product.description,
        product.buying_price,
        product.selling_price,
        product.profit,
        newStock,
        product.id,
        0,
        0,
      );
    }
  } catch (error) {
    console.log("error creating sale", error);
  }

  await clearCart(cartId);
  Alert.alert("Success!", "Sale completed successfully");
};

export const StockAlerts = async (shopId) => {
  const products = await getDBproducts(shopId);
  const running_out = products.filter((element) => element.stock < 10);
  return running_out;
};

export const get_checkout = async () => {
  const checkout = await AsyncStorage.getItem("checkout");
  if (checkout) {
    return checkout;
  } else {
    return "";
  }
};
export const filterProfits = async (Datetime, shopId) => {
  // get sales
  const validSales = await GetValidShopSales(shopId);
  // console.log("sales:", sales);
  // filter sales
  const today = new Date();
  let start = new Date();
  let end = new Date();
  const startofweek = () => {
    const now = new Date();
    const day = now.getDay(); // 0 = Sun
    const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday

    const start = new Date(now.setDate(diff));
    start.setHours(0, 0, 0, 0); // 🔥 important
    return start;
  };
  function startOfMonth() {
    return today.setDate(today.getDate() - today.getDate() + 1);
  }
  function formatDate(date) {
    let day = date.getDate();
    let month = date.getMonth();
    let year = date.getFullYear();
    return new Date(year, month, day);
  }
  const filterd = validSales.filter((sale) => {
    const saledate = new Date(sale.createdAt);
    if (Datetime === "today") {
      const today = new Date();
      const saledate = new Date(sale.createdAt);
      if (String(formatDate(saledate)) === String(formatDate(today))) {
        return sale;
      }
    }
    if (Datetime == "this week") {
      start = startofweek();
      end = today;
      // console.log(start, end);
      return saledate >= start && saledate <= end;
    } else if (Datetime == "this month") {
      start = new Date(startOfMonth());
      end = new Date();

      if (
        Date.parse(saledate) >= Date.parse(start) &&
        Date.parse(saledate) <= Date.parse(end)
      ) {
        return sale;
      }
    } else {
      if (
        String(formatDate(new Date(Datetime))) === String(formatDate(saledate))
      ) {
        return sale;
      }
    }
  });
  const total = filterd.reduce((total, sale) => {
    return total + sale.profit;
  }, 0);
  return total;
};

export const filterSales = async (Datetime, shopId) => {
  // get sales

  const validSales = await GetValidShopSales(shopId);
  // console.log("sales:", validSales);
  // filter sales
  let today = new Date();
  let start = new Date();
  let end = new Date();

  const startofweek = () => {
    const now = new Date();
    const day = now.getDay(); // 0 = Sun
    const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday

    const start = new Date(now.setDate(diff));
    start.setHours(0, 0, 0, 0); // 🔥 important
    return start;
  };

  function startOfMonth() {
    return today.setDate(today.getDate() - today.getDate() + 1);
  }
  function formatDate(date) {
    let day = date.getDate();
    let month = date.getMonth();
    let year = date.getFullYear();
    return new Date(year, month, day);
  }

  const filterd = validSales.filter((sale) => {
    const saledate = new Date(sale.createdAt);
    // console.log("start of month: ", formatDate(new Date(startOfMonth())));
    if (Datetime === "today") {
      if (String(formatDate(saledate)) === String(formatDate(today))) {
        // console.log("saledate", formatDate(saledate));
        // console.log(formatDate(today));

        return sale;
      }
    } else if (Datetime == "this week") {
      start = startofweek();
      console.log("start of week", start);
      end = today;
      return saledate >= start && saledate <= end;
    } else if (Datetime == "this month") {
      start = new Date(startOfMonth());
      end = new Date();

      if (
        Date.parse(saledate) >= Date.parse(start) &&
        Date.parse(saledate) <= Date.parse(end)
      ) {
        return sale;
      }
    } else {
      if (
        String(formatDate(new Date(Datetime))) === String(formatDate(saledate))
      ) {
        return sale;
      }
    }
  });
  // console.log(filterd);
  return filterd;
};

export const getExpenses = async () => {
  const allexp = await AsyncStorage.getItem("expenses");
  if (allexp) {
    return JSON.parse(allexp);
  } else {
    return [];
  }
};
export const getSuppliers = async () => {
  const allSuppliers = await AsyncStorage.getItem("suppliers");
  if (allSuppliers) {
    console.log(allSuppliers);
    return JSON.parse(allSuppliers);
  } else {
    return [];
  }
};

export const filterExpenses = async (shop, period) => {
  let today = new Date();
  let start = new Date();
  let end = new Date();
  function formatDate(date) {
    let day = date.getDate();
    let month = date.getMonth();
    let year = date.getFullYear();
    return new Date(year, month, day);
  }
  const startofweek = () => {
    const now = new Date();
    const day = now.getDay(); // 0 = Sun
    const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday

    const start = new Date(now.setDate(diff));
    start.setHours(0, 0, 0, 0); // 🔥 important
    return start;
  };

  function startOfMonth() {
    return today.setDate(today.getDate() - today.getDate() + 1);
  }
  const allExpenses = await getExpenses();

  const validExp = allExpenses.filter(
    (exp) => String(exp.store) === String(shop),
  );

  const filterd = validExp.filter((exp) => {
    const expdate = new Date(exp.date);
    if (period === "today") {
      if (String(formatDate(expdate)) === String(formatDate(today))) {
        return exp;
      }
    } else if (period == "this week") {
      start = startofweek();
      end = today;
      return expdate >= start && expdate <= end;
    } else if (period == "this month") {
      start = new Date(startOfMonth());
      end = new Date();

      if (
        Date.parse(expdate) >= Date.parse(start) &&
        Date.parse(expdate) <= Date.parse(end)
      ) {
        return exp;
      }
    } else {
      if (
        String(formatDate(new Date(period))) === String(formatDate(expdate))
      ) {
        return exp;
      }
    }
  });

  return filterd.reduce((total, exp) => {
    return total + parseInt(exp.amount);
  }, 0);
};
