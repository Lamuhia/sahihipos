import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  get_access,
  get_refresh,
  getExpenses,
  getProducts,
  getSales,
  getSuppliers,
  loadShops,
} from "../Db/queries";
import { router } from "expo-router";
import { Alert } from "react-native";
import {
  addNewProductFromBackend,
  addNewSaleFromBackend,
  addNewShop,
  addNewShopFromBackend,
  deleteProductDB,
  deleteSale,
  deleteShop,
  editProductDB,
  editSaleStatusDB,
  editShopDB,
  getAllDBproducts,
  GetAllDBSales,
  getAllDBshops,
  getSaleItems,
} from "../Db/sqlDB";

export const URL_api = "https://mypocketduka.com/";

export const update_tokens = async () => {
  //get refresh
  let token = await get_refresh();
  console.log(token);

  // send post request to backend
  const response = await fetch(`${URL_api}api/token/refresh/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      refresh: String(token),
    }),
  });
  if (response.ok) {
    const data = await response.json();
    const access = data["access"];
    //update access
    const tokens = await AsyncStorage.getItem("tokens");
    const parsed = JSON.parse(tokens);
    parsed["access"] = String(access);
    await AsyncStorage.setItem("tokens", JSON.stringify(parsed));
  }
};

export const check_sub_status = async (access) => {
  const sub_url = `${URL_api}sub-status/`;

  const response = await fetch(sub_url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${access}`,
    },
  });
  if (response.ok) {
    const data = await response.json();
    console.log(data);
    // save data to Assync
    await AsyncStorage.setItem("sub_data", JSON.stringify(data));
    if (new Date() > new Date(data["endDate"])) {
      return false;
    } else {
      return true;
    }
  } else {
    const data = await response.json();
    console.log(data);
  }
};

export const get_shops = async () => {
  // get access token
  const access = await get_access();
  const response = await fetch(`${URL_api}get-shops/`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${access}`,
    },
  });
  return response.json();
};

export const get_products = async () => {
  // get access token
  const access = await get_access();
  const response = await fetch(`${URL_api}get-products/`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${access}`,
    },
  });
  return response.json();
};

export const get_sales = async () => {
  // get access token
  const access = await get_access();
  const response = await fetch(`${URL_api}get-sales/`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${access}`,
    },
  });
  return response.json();
};

export const create_shop = async (shop) => {
  const response = await fetch(`${URL_api}create-shop/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${await get_access()}`,
    },
    body: JSON.stringify({
      shopId: shop.id,
      name: shop.name,
      description: shop.description,
      date_created: shop.createdAt,
    }),
  });
  // update sync status
  if (response.ok) {
    console.log("shop created successfully");
    // mark synced = true
    await editShopDB(shop.id, shop.name, shop.description, 1, 0);
  } else {
    console.log("error syncing shop");
  }
};

export const create_product = async (element) => {
  console.log("body: ", {
    name: element.name,
    buying_price: parseFloat(element.buying_price),
    selling_price: parseFloat(element.selling_price),
    profit: parseFloat(element.profit),
    stock: parseInt(element.stock),
    description: element.description,
    shopId: element.shop_id,
    productId: String(element.id),
  });
  const response = await fetch(`${URL_api}create-product/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${await get_access()}`,
    },
    body: JSON.stringify({
      name: element.name,
      buying_price: parseFloat(element.buying_price),
      selling_price: parseFloat(element.selling_price),
      profit: parseFloat(element.profit),
      stock: parseInt(element.stock),
      description: element.description,
      shopId: String(element.shop_id),
      productId: String(element.id),
    }),
  });
  if (response.ok) {
    await editProductDB(
      element.name,
      element.description,
      element.buying_price,
      element.selling_price,
      element.profit,
      element.stock,
      element.id,
      1,
      0,
    );
  } else {
    const data = await response.json();
    console.log(data);
  }
};

export const update_product = async (product) => {
  const response = await fetch(
    `${URL_api}update-product/${String(product.id)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${await get_access()}`,
      },
      body: JSON.stringify({
        name: product.name,
        buying_price: product.buying_price,
        selling_price: product.selling_price,
        profit: product.profit,
        stock: product.stock,
        description: product.description,
        shopId: product.shop_id,
        productId: product.id,
      }),
    },
  );
  if (response.ok) {
    await editProductDB(
      product.name,
      product.description,
      product.buying_price,
      product.selling_price,
      product.profit,
      product.stock,
      product.id,
      1,
      0,
    );
  } else {
    const data = await response.json();
    console.log("error", data);
  }
};

export const delete_product = async (element) => {
  const response = await fetch(
    `${URL_api}delete-product/${String(element.id)}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${await get_access()}`,
      },
    },
  );

  if (response.ok) {
    // filter out product
    console.log(
      "product found and deleted-----------------------------------------",
    );
    await deleteProductDB(element.id);
  } else {
    console.log(
      "product NOT found!!!!!!!======================================",
    );
    console.log(await response.json());
  }
};

export const create_sale = async (element) => {
  const saleItems = await getSaleItems(element.id);
  const response = await fetch(`${URL_api}create-sale/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${await get_access()}`,
    },
    body: JSON.stringify({
      saleId: element.id,
      total: element.total,
      profit: element.profit,
      items: saleItems["b"],
      payment_method: element.payment_method,
      discount: element.discount,
      shopId: element.shop_id,
      createdAt: element.createdAt,
    }),
  });
  if (response.ok) {
    await editSaleStatusDB(element.id, 0, 1);
    console.log("created successfully", await response.json());
  } else {
    console.log("error syncing Sales", await response.json());
  }
};

export const update_sale = async (element) => {
  const response = await fetch(
    `${URL_api}update-sale/${String(element.saleId)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${await get_access()}`,
      },
      body: JSON.stringify({
        saleId: element.saleId,
        total: element.total,
        profit: element.profit,
        items: element.items,
        payment_method: element.payment_method,
        discount: element.discount,
        shopId: element.shopId,
      }),
    },
  );
  if (response.ok) {
    // mark shop synced to true
    const sales = await getSales();
    const upatedSales = sales.map((sale) => {
      if (String(sale.saleId) === String(element.saleId)) {
        console.log(sale);
        sale.synced = true;
        return sale;
      } else {
        return sale;
      }
    });
    console.log("updated Sales", upatedSales);
    await AsyncStorage.setItem("sales", JSON.stringify(upatedSales));
    console.log("updated sales  successfully");
  } else {
    const data = await response.json();
    console.log("error", data);
  }
};

export const delete_sale = async (sale) => {
  // call delete endpoint
  const response = await fetch(`${URL_api}delete-sale/${String(sale.id)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${await get_access()}` },
  });
  // remove from async
  if (response.ok) {
    await deleteSale(sale.id);
    console.log("deleted successfully", await response.json());
  } else {
    console.log("could not delete sales", await response.json());
  }
};

export const update_shop = async (element) => {
  const response = await fetch(`${URL_api}update-shop/${String(element.id)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${await get_access()}`,
    },
    body: JSON.stringify({
      shopId: element.id,
      name: element.name,
      description: element.description,
      date_created: element.createdAt,
    }),
  });
  if (response.ok) {
    // mark shop synced to true
    await editShopDB(element.id, element.name, element.description, 1, 0);
    console.log("updated successfully");
  } else {
    const data = await response.json();
    console.log("error", data);
  }
};

export const delete_shop = async (shop) => {
  const response = await fetch(`${URL_api}delete-shop/${String(shop.id)}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${await get_access()}`,
    },
  });
  if (response.ok) {
    console.log("response ok");
    await deleteShop(shop.id);
  } else {
    console.log("could not delete shop");
  }
};

export const sync_shops = async () => {
  // get all unsynced shops
  const shops = await getAllDBshops();
  if (shops) {
    const unsynced = shops.filter((element) => element.synced === 0);
    console.log("unsynced", unsynced);

    // check if the shops already in backend, if in backend send to update, else send to create
    const backend_shops = await get_shops();
    unsynced.forEach((element) => {
      // find item backend
      const found = backend_shops.find(
        (item) => String(element.id) === String(item.shopId),
      );
      console.log("found", found);
      if (found) {
        if (element.deleted === 1) {
          delete_shop(element);
        } else {
          update_shop(element);
        }
      } else {
        create_shop(element);
      }
    });
  }
};

export const sync_sales = async () => {
  // get all unsynced sales
  const sales = await GetAllDBSales();
  if (sales) {
    const unsynced = sales.filter((sale) => sale.synced === 0);

    // check if the sale already in backend, if in backend send to update, else send to create
    const backend_sales = await get_sales();
    console.log("unsynced sales: ", unsynced);
    unsynced.forEach((element) => {
      // find item backend
      const found = backend_sales.find(
        (item) => String(element.id) === String(item.saleId),
      );
      console.log("found sales", found);
      if (found) {
        if (element.deleted === 1) {
          delete_sale(element);
        }
      } else {
        create_sale(element);
      }
    });
  }
};

export const get_expenses = async () => {
  // get access
  const access = await get_access();
  const response = await fetch(`${URL_api}get-expenses/`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${access}`,
    },
  });

  if (response.ok) {
    const data = await response.json();
    console.log("backend expenses", data);
    return data;
  }
};

export const create_expense = async (expense) => {
  console.log("body: ", {
    name: expense.name,
    store: parseInt(expense.store),
    expense_id: expense.expense_id,
    date: expense.date,
    amount: parseFloat(expense.amount),
  });
  const response = await fetch(`${URL_api}create-expense/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${await get_access()}`,
    },
    body: JSON.stringify({
      name: expense.name,
      store: parseInt(expense.store),
      expense_id: expense.expense_id,
      date: expense.date,
      amount: parseFloat(expense.amount),
    }),
  });
  if (response.ok) {
    const expenses = await getExpenses();
    const updatedExpenses = expenses.map((expense) => {
      if (String(expense.expense_id) === String(expense.expense_id)) {
        return { ...expense, synced: true };
      } else {
        return expense;
      }
    });
    await AsyncStorage.setItem("expenses", JSON.stringify(updatedExpenses));
  } else {
    console.log(await response.json());
  }
};

export const delete_expense = async (expense) => {
  const response = await fetch(
    `${URL_api}delete-expense/${String(expense.expense_id)}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${await get_access()}`,
      },
    },
  );
  if (response.ok) {
    const expenses = await getExpenses();
    console.log("expenses", expenses);
    const filterdOut = expenses.filter(
      (item) => String(item.expense_id) !== String(expense.expense_id),
    );
    console.log("filterd out ", filterdOut);
    await AsyncStorage.setItem("expenses", JSON.stringify(filterdOut));
  } else {
    console.log("could not delete expense");
  }
};

export const sync_expenses = async () => {
  // get all unsynced expenses
  const expenses = await AsyncStorage.getItem("expenses");
  if (expenses) {
    const parsed = JSON.parse(expenses);
    const unsynced = parsed.filter((expense) => expense.synced === false);

    // check if the expense already in backend, if in backend send to update, else send to create
    const backend_expenses = await get_expenses();
    unsynced.forEach((element) => {
      // find item backend
      const found = backend_expenses.find(
        (item) => String(element.expense_id) === String(item.expense_id),
      );
      if (found) {
        if (element.deleted == true) {
          delete_expense(element);
        }
      } else {
        create_expense(element);
      }
    });
  }
};

export const get_suppliers = async () => {
  // get access
  const access = await get_access();
  const response = await fetch(`${URL_api}get-suppliers/`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${access}`,
    },
  });

  if (response.ok) {
    const data = await response.json();
    console.log("backend suppliers", data);
    return data;
  }
};

export const delete_supplier = async (supplier) => {
  const response = await fetch(
    `${URL_api}delete-supplier/${String(supplier.supplier_id)}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${await get_access()}`,
      },
    },
  );
  if (response.ok) {
    const suppliers = await getSuppliers();
    console.log("suppliers", suppliers);
    const filterdOut = suppliers.filter(
      (item) => String(item.supplier_id) !== String(supplier.supplier_id),
    );
    console.log("filterd out ", filterdOut);
    await AsyncStorage.setItem("suppliers", JSON.stringify(filterdOut));
  } else {
    console.log("could not delete supplier");
  }
};

export const create_supplier = async (supplier) => {
  const response = await fetch(`${URL_api}create-supplier/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${await get_access()}`,
    },
    body: JSON.stringify({
      name: supplier.name,
      supplier_id: supplier.supplier_id,
      product_name: supplier.product_name,
      phone_number: supplier.phone_number,
    }),
  });
  if (response.ok) {
    const suppliers = await getSuppliers();
    const updatedSuppliers = suppliers.map((supplier) => {
      if (String(supplier.supplier_id) === String(supplier.supplier_id)) {
        return { ...supplier, synced: true };
      } else {
        return supplier;
      }
    });
    await AsyncStorage.setItem("suppliers", JSON.stringify(updatedSuppliers));
  } else {
    console.log(await response.json());
  }
};

export const sync_suppliers = async () => {
  // get all unsynced expenses
  const suppliers = await AsyncStorage.getItem("suppliers");
  if (suppliers) {
    const parsed = JSON.parse(suppliers);
    const unsynced = parsed.filter((supplier) => supplier.synced === false);

    // check if the expense already in backend, if in backend send to update, else send to create
    const backend_suppliers = await get_suppliers();
    unsynced.forEach((element) => {
      // find item backend
      const found = backend_suppliers.find(
        (item) => String(element.supplier_id) === String(item.supplier_id),
      );
      if (found) {
        console.log("found", found);
        if (element.deleted == true) {
          delete_supplier(element);
        }
      } else {
        create_supplier(element);
      }
    });
  }
};

export const sync_products = async () => {
  // get all unsynced products
  const products = await getAllDBproducts();

  if (products) {
    // console.log("products:", products);
    const unsynced = products.filter((product) => {
      return product.synced === 0;
    });
    console.log("unsynced:", unsynced);
    // check if the products already in backend, if in backend send to update, else send to create
    const backend_products = await get_products();
    // console.log("backend prods:", backend_products);
    unsynced.forEach((element) => {
      // find item backend
      const found = backend_products.find(
        (item) => String(element.id) === String(item.productId),
      );
      console.log("found", found);
      if (found) {
        if (element.deleted == 1) {
          delete_product(element);
        } else {
          update_product(element);
        }
      } else {
        create_product(element);
      }
    });
  }
};

export const refresh_user_data = async () => {
  try {
    // get Items from backend
    const [shops, sales, products, expenses, suppliers] = await Promise.all([
      get_shops(),
      get_sales(),
      get_products(),
      get_expenses(),
      get_suppliers(),
    ]);

    const [
      front_shops,
      front_prods,
      front_sales,
      front_expenses,
      front_suppliers,
    ] = await Promise.all([
      getAllDBshops(),
      getAllDBproducts(),
      GetAllDBSales(),
      getExpenses(),
      getSuppliers(),
    ]);
    // Expenses
    const newExpenses = [];
    for (let exp of expenses) {
      const found = front_expenses.find(
        (fexp) => String(fexp.expense_id) === String(exp.expense_id),
      );

      if (!found) {
        newExpenses.push({
          store: exp.store,
          expense_id: exp.expense_id,
          name: exp.name,
          amount: exp.amount,
          synced: true,
          date: exp.date,
        });
      }
    }
    if (newExpenses.length > 0) {
      const updated = [...front_expenses, ...newExpenses];
      await AsyncStorage.setItem("expenses", JSON.stringify(updated));
    }
    // Suppliers
    const newSuppliers = [];
    for (let supp of suppliers) {
      const found = front_suppliers.find(
        (fsupp) => String(fsupp.supplier_id) === String(supp.supplier_id),
      );

      if (!found) {
        newSuppliers.push({
          name: supp.name,
          supplier_id: supp.supplier_id,
          product_name: supp.product_name,
          phone_number: supp.phone_number,
          synced: true,
        });
      }
    }
    if (newSuppliers.length > 0) {
      const updated = [...front_suppliers, ...newSuppliers];
      await AsyncStorage.setItem("suppliers", JSON.stringify(updated));
    }

    // filter shops that are not in frontend
    for (let bshop of shops) {
      const found = front_shops.find(
        (shop) => String(shop.shopId) === String(bshop.shopId),
      );
      if (!found) {
        // create shop
        await addNewShopFromBackend(
          bshop.name,
          bshop.description,
          bshop.date_created,
          bshop.shopId,
        );
      }
    }

    // filter product that are not in frontend
    for (let bprod of products) {
      const found = front_prods.find(
        (prod) => String(prod.productId) === String(bprod.productId),
      );
      if (!found) {
        // create product
        await addNewProductFromBackend(
          bprod.name,
          bprod.description,
          bprod.date_created,
          bprod.buying_price,
          bprod.selling_price,
          bprod.profit,
          bprod.stock,
          bprod.shopId,
          bprod.productId,
        );
      }
    }
    // filter sales that are not in frontend
    for (let bsale of sales) {
      const found = front_sales.find(
        (sale) => String(sale.saleId) === String(bsale.saleId),
      );
      if (!found) {
        const sale_items = await get_sale_items(bsale.saleId);
        // create sale
        await addNewSaleFromBackend(
          bsale.total,
          bsale.profit,
          bsale.discount,
          bsale.payment_method,
          bsale.shopId,
          bsale.createdAt,
          sale_items,
          bsale.saleId,
        );
      }
    }
  } catch (error) {
    console.log("Sync failed:", error);
  }
};

export const load_user_data = async () => {
  // get users shops, sales, products from backend
  const [shops, sales, products, expenses, suppliers] = await Promise.all([
    get_shops(),
    get_sales(),
    get_products(),
    get_expenses(),
    get_suppliers(),
  ]);

  // const shops = await get_shops();
  // const sales = await get_sales();
  // const products = await get_products();
  // const expenses = await get_expenses();
  // const suppliers = await get_suppliers();

  // avoid overighting Supplires
  const asncsup = (await AsyncStorage.getItem("suppliers"))
    ? JSON.parse(await AsyncStorage.getItem("suppliers"))
    : [];

  if (asncsup.length > 0 && suppliers.length > 0) {
    await AsyncStorage.setItem(
      "suppliers",
      JSON.stringify([...asncsup, suppliers]),
    );
  } else if (suppliers.length > 0 && asncsup.length === 0) {
    await AsyncStorage.setItem("suppliers", JSON.stringify(suppliers));
  }
  // avoid overighting Expenses
  const asncexp = (await AsyncStorage.getItem("expenses"))
    ? JSON.parse(await AsyncStorage.getItem("expenses"))
    : [];

  if (asncexp.length > 0 && expenses.length > 0) {
    await AsyncStorage.setItem(
      "expenses",
      JSON.stringify([...asncexp, expenses]),
    );
  } else if (expenses.length > 0 && asncexp.length === 0) {
    await AsyncStorage.setItem("expenses", JSON.stringify(expenses));
  }

  // load shops to db
  for (let shop of shops) {
    await addNewShopFromBackend(
      shop.name,
      shop.description,
      shop.date_created,
      shop.shopId,
    );
  }
  console.log("Shops added");

  // Load products to DB
  for (let product of products) {
    await addNewProductFromBackend(
      product.name,
      product.description,
      product.date_created,
      product.buying_price,
      product.selling_price,
      product.profit,
      product.stock,
      product.shopId,
      product.productId,
    );
  }
  console.log("products added");

  // Load sales to db

  for (let sale of sales) {
    console.log("sale : ", sale);
    // get sale Items of sale
    const sale_items = await get_sale_items(sale.saleId);
    console.log("sale_items : ", sale_items);
    // create sale
    await addNewSaleFromBackend(
      sale.total,
      sale.profit,
      sale.discount,
      sale.payment_method,
      sale.shopId,
      sale.createdAt,
      sale_items,
      sale.saleId,
    );
  }
  console.log("Sales added");
};

export const sub_activation = async (phoneNumber, subPackage) => {
  const access = await get_access();
  console.log(access);
  // validate phone number

  let phone = String(phoneNumber);
  phone = phone.trim();
  if (phone.length === 10) {
    if (phone.charAt(0) == "0") {
      phone = `254${phone.slice(1)}`;
      console.log(phone);
      // send stk
      const response = await fetch(`${URL_api}send-stk/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${await get_access()}`,
        },
        body: JSON.stringify({
          phone_number: phone,
          amount: subPackage === "daily" ? 1 : subPackage === "weekly" ? 2 : 3,
          package: subPackage,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        console.log(data);
        const checkout_id = data.checkout;
        await AsyncStorage.setItem("checkout", checkout_id);
        router.replace("processing/");
      } else {
        alert("somthing went wrong");
        console.log("error", await response.json());
      }
    }
  } else {
    Alert.alert("invalid phone number format");
  }
};

export const get_sale_items = async (sale) => {
  const response = await fetch(`${URL_api}get-sale-items/${sale}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${await get_access()}`,
      "Content-Type": "application/json",
    },
  });
  if (response.ok) {
    return await response.json();
  } else {
    console.log("error getting sale Items", await response.json());
  }
};
