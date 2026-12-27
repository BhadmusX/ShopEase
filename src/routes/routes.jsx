import { createBrowserRouter, Outlet } from "react-router";
import { Toaster, toast } from "react-hot-toast";
import { useEffect } from "react";
import AuthProvider from "../context/AuthProvider.jsx";
import { CartProvider } from "../context/cartProvider.jsx";
import WishProvider from "../context/wishprovider.jsx";
import ShopPage from "../pages/shopPage/shop-page.jsx";
import Homepage from "../pages/homePage/home-page.jsx";
import { CartPage } from "../pages/cartPage/cart-page.jsx";
import WishList from "../pages/wishListPage/wishList.jsx";
import { ErrorPage } from "../pages/errorPage/errorpage.jsx";
import SignUpPage from "../pages/signupPage/signupPage.jsx";
import SignInPage from "../pages/signinPage/signinPage.jsx";
import ProtectedRoute from "./protectedroute.jsx";
import SucessPage from "../pages/successPage/success.jsx";
import CancelPage from "../pages/cancelPage/cancelPage.jsx";
import AdminDashboard from "../admin/pages/admindashboard/admindashboard.jsx";
import CreateProductPage from "../admin/pages/createProductPage/createProductPage.jsx";
import ProductsPage from "../admin/pages/productsPage/productsPage.jsx";
import EditProductPage from "../admin/pages/editProductPage/editProductPage.jsx";
import AnalyticsPage from "../admin/pages/analyticsPage/analyticsPage.jsx";
import ForgotPassword from "../pages/forgotPasswordPage/forgotPassword.jsx";
import ResetPassword from "../pages/resetPasswordPage/resetPassword.jsx";
import AdminOrderPage from "../admin/pages/orderPage/orderPage.jsx";
import OrderPage from "../pages/orderPage/orderPage.jsx";
import OrderDetailPage from "../pages/orderDetailPage/orderDetailPage.jsx";

const RootLayout = () => {
    useEffect(() => {
        const handleOffline = () => {
            toast.error("You're offline. Check your connection and try again.");
        };
        if (!navigator.onLine) handleOffline();
        window.addEventListener("offline", handleOffline);
        return () => window.removeEventListener("offline", handleOffline);
    }, []);

    return (
        <AuthProvider>
            <CartProvider>
                <WishProvider>
                    <Toaster position="top-right" toastOptions={{style: {fontFamily: '"Space Grotesk", sans-serif'}}} />
                    <Outlet />
                </WishProvider>
            </CartProvider>
        </AuthProvider>
    );
};

const router = createBrowserRouter([

    {
        element: <RootLayout />,
        errorElement: <ErrorPage/>,
        children: [
            {
        index: true,
        element: <Homepage/>,
    },
    {
        path:'signup',
        element: <SignUpPage/>
    },
    {
        path:'signin',
        element: <SignInPage/>
    },
    {
        path: 'forgotpassword',
        element: <ForgotPassword/>
    },
    {
        path: "resetpassword/:token",
        element: <ResetPassword/>
    },
    {
        element: <ProtectedRoute/>,
        children: [
             {
        path: "shop",
        element: <ShopPage/>,
    },
    {
        path: 'purchase-success',
        element: <SucessPage/>
    },
    {
        path: 'purchase-cancel',
        element: <CancelPage/>
    },
    {
        path: "cart",
        element: <CartPage/>,
    },
    {
        path: "wishlist",
        element: <WishList/>,
    }, 
    {path: "orders",
        element: <OrderPage/>
    },
    {
        path: "orders/:id",
        element: <OrderDetailPage/>
    }
        ]
    },
    {
        element: <ProtectedRoute adminOnly={true}/>,
        children: [
            {
                path: "admin",
                element: <AdminDashboard/>,
                children: [
                    {
                        index: true,
                        element: <AnalyticsPage/>
                    },
                    {
                        path: 'analytics',
                        element: <AnalyticsPage/>
                    },
                    {
                        path: 'products',
                        element: <ProductsPage/>
                    },
                    {
                        path: "products/create",
                        element: <CreateProductPage/>
                    },
                    {
                        path: 'products/edit/:id',
                        element: <EditProductPage/>
                    },{
                        path: 'orders',
                        element: <AdminOrderPage/>
                    }
                ]
            }
        ]
    },
    {
        path: "*",
        element: <ErrorPage/>
    }
        ]
    }
])

export default router;