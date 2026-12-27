import { useCallback, useEffect, useRef, useState } from "react";
import fetchFromDb from "../utils/fetchFromDb";
const API_URL = import.meta.env.VITE_API_URL;
const useFetchProducts = () => {
     const [productData, setData] = useState([]);
     const [productLoaded, setProductLoaded] = useState(false);
    const [productError, setError] = useState(null);
    const [productLoading, setLoading] = useState(true);
    const [featuredProduct, setfeaturedProduct] = useState([]);
    const [featuredProductLoading, setFeaturedProductLoading] = useState(true);
    const [featuredProductError, setFeaturedProductError] = useState(null);
    const productQuery = useRef({page: 1, sort: "createdAt_desc", category: "all", search: ""});
    const productRequestId = useRef(0);


    const fetchProduct = useCallback(async(query = productQuery.current) => {
        const requestQuery = {...productQuery.current, ...query};
        const requestId = ++productRequestId.current;
        productQuery.current = requestQuery;
        setLoading(true);
        setError(null);
        try{
            const params = new URLSearchParams({
                page: String(requestQuery.page),
                sort: requestQuery.sort
            });
            if(requestQuery.category !== "all") {
                params.set("category", requestQuery.category);
            }
            if(requestQuery.search?.trim()) {
                params.set("search", requestQuery.search.trim());
            }
            const response = await fetchFromDb(`${API_URL}/product/get?${params}`, {method: "GET"});
            if(requestId === productRequestId.current) {
                setData(response);
                setProductLoaded(true);
            }
            return;
        }catch(err){
            if(requestId === productRequestId.current) {
                setError(err.message || 'Something went wrong');
                setProductLoaded(true);
            }
        }finally{
            if(requestId === productRequestId.current) {
                setLoading(false);
            }
        }
    }, []);

    const getFeaturedProducts = useCallback(async() => {
        try{
            setFeaturedProductLoading(true);
            setFeaturedProductError(null);
            const response = await fetchFromDb(`${API_URL}/product/get/featured`, {method: 'GET'});
            setfeaturedProduct(response);
            return response;
        }catch(err){
            setFeaturedProductError(err);
        }finally{
            setFeaturedProductLoading(false);
        }
    }, []);

    useEffect(() => {
        const refreshProducts = () => fetchProduct();
        window.addEventListener("products:refresh", refreshProducts);
        return () => window.removeEventListener("products:refresh", refreshProducts);
    }, [fetchProduct]);

    return {fetchProduct, productError, productData, productLoading, productLoaded, featuredProduct, featuredProductLoading, featuredProductError, getFeaturedProducts}
}

export default useFetchProducts;