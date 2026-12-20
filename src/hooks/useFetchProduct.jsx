import { useCallback, useEffect, useState } from "react";
import fetchFromDb from "../utils/fetchFromDb";
import toast from "react-hot-toast";

const API_URL = import.meta.env.VITE_API_URL;
const PAGE_SIZE = 20;

const normalizeProducts = (response) => {
    if(Array.isArray(response)) return response;
    if(Array.isArray(response?.product)) return response.product;
    if(Array.isArray(response?.products)) return response.products;
    return [];
};

const useFetchproduct = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setCategory] = useState("all");
    const [sort, setSort] = useState("createdAt_desc");
    const [page, setPage] = useState(1);

    const setActiveCategory = useCallback((category) => {
        setCategory(category);
        setPage(1);
    }, []);

    const fetchproduct = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: String(page),
                sort
            });
            if(activeCategory !== "all") {
                params.set("category", activeCategory);
            }

            const response = await fetchFromDb(`${API_URL}/product/get?${params}`, {
                method: "GET",
                headers: {"Content-Type": "application/json"},
                cache: "no-store"
            });
            const fetchedProducts = normalizeProducts(response);
            setProducts(fetchedProducts);
            if(fetchedProducts.length === 0 && page === 1) {
                toast("You have not created any products yet.");
            }
        } catch(err) {
            toast.error(err.message);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    }, [activeCategory, page, sort]);

    useEffect(() => {
        const refreshProducts = () => fetchproduct();
        window.addEventListener("products:refresh", refreshProducts);
        return () => window.removeEventListener("products:refresh", refreshProducts);
    }, [fetchproduct]);

    const removeproduct = async (id) => {
        try {
            await fetchFromDb(`${API_URL}/product/delete/${id}`, {
                method: "DELETE",
                headers: {"Content-Type": "application/json"}
            });
            toast.success("Product deleted");
            if(products.length === 1 && page > 1) {
                setPage(currentPage => currentPage - 1);
            } else {
                await fetchproduct();
            }
        } catch(err) {
            toast.error(err.message);
        }
    };

    const toggleFeaturedProduct = async (id) => {
        try {
            const response = await fetchFromDb(`${API_URL}/product/togglefeature/${id}`, {
                method: "PUT",
                headers: {"Content-Type": "application/json"}
            });
            setProducts(currentProducts => currentProducts.map(product => (
                product.id === id
                    ? {...product, isFeatured: response.updatedProduct.isFeatured}
                    : product
            )));
            toast.success(response.updatedProduct.isFeatured ? "Product featured" : "Product unfeatured");
        } catch(err) {
            toast.error(err.message);
        }
    };

    return {
        fetchproduct,
        loading,
        products,
        removeproduct,
        toggleFeaturedProduct,
        setActiveCategory,
        activeCategory,
        sort,
        setSort,
        page,
        setPage,
        hasNextPage: products.length === PAGE_SIZE
    };
};

export default useFetchproduct;
