import { useCallback, useEffect,useState } from "react";
import { cartContext } from "./cartContext.jsx";
import fetchFromDb from "../utils/fetchFromDb";
import {ApiError} from "../utils/apiError";
import useAuth from "../hooks/useAuth";
import { useNavigate } from "react-router";
const API_URL = import.meta.env.VITE_API_URL;

export const CartProvider = ({children}) => {
  const { user, loading: authLoading } = useAuth();
    const [loadingProductId, setLoadingProductId] = useState(null);
  const [carterror, setError] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const navigate = useNavigate();

  const addtocart = async(product, qty=1) => {
    console.log(product);
    if (authLoading) {
      return false;
    }
    if(!user){
      navigate('/signin');
      return false;
    }
    const productId = String(product.id ?? product.productId ?? product._id);
    const stockValue = product.stock;
    const stock = Number(stockValue);
    const hasStockLimit =
      stockValue !== undefined &&
      stockValue !== null &&
      Number.isFinite(stock);
    if(hasStockLimit && stock <= 0) {
      throw new ApiError(`${product.title} is out of stock`, "INSUFFICIENT_STOCK");
    }
    const existingItem = cartItems.find(item => String(item.productId?._id || item.productId) === productId);
    if(hasStockLimit && existingItem && existingItem.qty + qty > stock) {
      throw new ApiError(`Only ${stock} units of ${product.title} are available`, "INSUFFICIENT_STOCK");
    }
    setLoadingProductId(productId);
    setError(null);
    try{
         await fetchFromDb(`${API_URL}/cart/create`, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            productId,
            title: product.title,
            category: product.category,
            price: product.price,
            source: product.source,
            imageUrl: product.imageUrl || product.image,
            qty,
          })
        });
         setCartItems(prev => {
          const exist = prev.find(i => String(i.productId?._id || i.productId) === productId);
          if(exist){
           return prev.map(i => {
            return String(i.productId?._id || i.productId) === productId ? {...i, qty: i.qty + qty }: i;
           })
          }
          return [...prev, {...product, productId, qty}];

        });
          return true;
    }catch(err){
        setError(err.message);
        throw err
    }finally{
      setLoadingProductId(null);
    }
  };

  const getCartItems = useCallback(async () => {
    try{
    const response = await fetchFromDb(`${API_URL}/cart/get`);
    setCartItems(response);
    console.log(cartItems);
    console.log(response);
    }catch(err){
        setError(err.message);
    }
  }, []);

  const removeCartItem = async (cartId) => {
    try{
      await fetchFromDb(`${API_URL}/cart/delete/${cartId}` ,{method: "DELETE"});
      setCartItems(prev => prev.filter(i => i._id !== cartId ));
    }catch(err){
      throw err;
    }
  }

  useEffect(() => {
    if (authLoading || !user) {
      return;
    }
    getCartItems();
  }, [authLoading, getCartItems, user]);

  const checkOut = async () => {
    try {
      const idempotencyKey = typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`;

      const session = await fetchFromDb(`${API_URL}/payment/checkoutsession`, {
        method: 'POST',
        body: JSON.stringify({products: cartItems}),
        headers: {
          'Content-Type': "application/json",
          'Idempotency-Key': idempotencyKey
        }
      });
      await getCartItems();
      window.dispatchEvent(new Event("products:refresh"));
      window.location.href = session.url;
    } catch(err) {
      await getCartItems();
      window.dispatchEvent(new Event("products:refresh"));

      if(err.code === "INSUFFICIENT_STOCK") {
        const match = err.message.match(/(?:^|:\s*)([a-f\d]{24})(?:$|\s)/i);
        const affectedId = match?.[1];
        const affectedItem = cartItems.find(item => {
          const itemId = item.productId?._id || item.productId;
          return String(itemId) === affectedId || String(item._id) === affectedId;
        });
        const affectedName = affectedItem?.title;

        if(affectedName) {
          err.message = `Insufficient stock for ${affectedName}`;
        }
      }
      throw err;
    }
  }

  const clearCart = async () => {
    try{
    await fetchFromDb(`${API_URL}/cart/delete`, {
      method: 'DELETE',
      headers: {'Content-Type' : "appplication/json"}
    });
    setCartItems([]);
  }catch(err){
    throw err
  }
  }

  const updateCartQuantity = async (qty, id) => {
    try{
      const item = cartItems.find(cartItem => cartItem._id === id);
      const stock = item?.stock ?? item?.productId?.stock;
      if(Number.isFinite(Number(stock))) {
        qty = Math.min(qty, Number(stock));
      }
      qty = Math.max(1, qty);
      await fetchFromDb(`${API_URL}/cart/update/${id}`, {
        method:'PUT',
        headers: {'Content-Type':"application/json"},
        body: JSON.stringify({qty: qty})
      });

      setCartItems(prev => prev.map(i => {
        console.log(i)
        return i._id === id ? {...i, qty: qty} : i      }))
    }catch(err){
      throw err
    }
  };



  const cartCount = cartItems.reduce((total, item) => total + item.qty, 0);


    return (
        <cartContext.Provider value={{loadingProductId, carterror, cartCount, getCartItems, addtocart, cartItems, removeCartItem, checkOut, clearCart, updateCartQuantity}}>
        {children}
        </cartContext.Provider>
    );
   
}