// 'use client'
// import Loading from "@/components/Loading";
// import ProductDescription from "@/components/ProductDescription";
// import ProductDetails from "@/components/ProductDetails";
// import { useParams } from "next/navigation";
// import { useEffect, useState } from "react";
// import { useSelector } from "react-redux";

// export default function Product() {

//     const { productId } = useParams();
//     const [product, setProduct] = useState();
//     const products = useSelector(state => state.product.list);

//     const fetchProduct = async () => {
//         const product = products.find((product) => product.id === productId);
//         setProduct(product);
//     }

//     useEffect(() => {
//         if (products.length > 0) {
//             fetchProduct()
//         }
//         scrollTo(0, 0)
//     }, [productId,products]);

//     return (
//         <div className="mx-6">
//             <div className="max-w-7xl mx-auto">

//                 {/* Breadcrums */}
//                 <div className="  text-gray-600 text-sm mt-8 mb-5">
//                     Home / Products / {product?.category}
//                 </div>

//                 {/* Product Details */}
                
//                 {product && (<ProductDetails product={product} />)}

//                 {/* Description & Reviews */}
//                 {product && (<ProductDescription product={product} />)}
//             </div>
//         </div>
//     );
// }


'use client'

import ProductDescription from "@/components/ProductDescription";
import ProductDetails from "@/components/ProductDetails";
import ProductShimmer from "@/components/ProductShimmer";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

export default function Product() {

    const { productId } = useParams();

    const [product, setProduct] = useState(null);
    const products = useSelector(state => state.product.list);
    const productsLoading = useSelector(state => state.product.loading);

    useEffect(() => {
        const foundProduct = products.find(
            (product) => product.id === productId
        );

        setProduct(foundProduct || null);

        window.scrollTo(0, 0);

    }, [productId, products]);

    // Show shimmer while products are being fetched
    if (productsLoading || (!product && products.length === 0)) {
        return (
            <div className="mx-6">
                <div className="max-w-7xl mx-auto">
                    <ProductShimmer />
                </div>
            </div>
        );
    }

    // Product not found
    if (!product) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center px-6">
                <h2 className="text-2xl font-semibold text-gray-500">
                    Product not found
                </h2>
            </div>
        );
    }

    return (
        <div className="mx-6">
            <div className="max-w-7xl mx-auto">

                {/* Breadcrumbs */}
                <div className="text-gray-600 text-sm mt-8 mb-5">
                    Home / Products / {product.category}
                </div>

                {/* Product Details */}
                <ProductDetails product={product} />

                {/* Description & Reviews */}
                <ProductDescription product={product} />

            </div>
        </div>
    );
}
