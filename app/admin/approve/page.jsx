// 'use client'
// import { storesDummyData } from "@/assets/assets"
// import StoreInfo from "@/components/admin/StoreInfo"
// import Loading from "@/components/Loading"
// import { useAuth, useUser } from "@clerk/nextjs"
// import axios from "axios"
// import { useEffect, useState } from "react"
// import toast from "react-hot-toast"

// export default function AdminApprove() {

//     const {user} = useUser();
//     const {getToken} = useAuth();

//     const [stores, setStores] = useState([])
//     const [loading, setLoading] = useState(true)


//     const fetchStores = async () => {
//         try{
//             const token = await getToken();
//             const data = await axios.get('/api/admin/approve-store',{
//                 headers: {Authorization: `Bearer ${token}`}
//             })
//             setStores(data.stores)

//         }catch(error){
//             toast.error(error?.response?.data?.error || error.message)

//         }
//         setLoading(false)
//     }

//     const handleApprove = async ({ storeId, status }) => {
//         // Logic to approve a store

//         try{
//             const token = await getToken();
//             const {data} = await axios.post('/api/admin/approve-store',{storeId,status},{
//                 headers:{Authorization : `Bearer ${token}`}
//             })
//             toast.success(data.message);
//             await fetchStores();
        
//         }catch(error){
//             toast.error(error?.response?.data?.error || error.message);

//         }



//     }

//     useEffect(() => {
//         if(user){

//             fetchStores()
//         }
//     }, [user]);

//     return !loading ? (
//         <div className="text-slate-500 mb-28">
//             <h1 className="text-2xl">Approve <span className="text-slate-800 font-medium">Stores</span></h1>

//             {stores.length ? (
//                 <div className="flex flex-col gap-4 mt-4">
//                     {stores.map((store) => (
//                         <div key={store.id} className="bg-white border rounded-lg shadow-sm p-6 flex max-md:flex-col gap-4 md:items-end max-w-4xl" >
//                             {/* Store Info */}
//                             <StoreInfo store={store} />

//                             {/* Actions */}
//                             <div className="flex gap-3 pt-2 flex-wrap">
//                                 <button onClick={() => toast.promise(handleApprove({ storeId: store.id, status: 'approved' }), { loading: "approving" })} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm" >
//                                     Approve
//                                 </button>
//                                 <button onClick={() => toast.promise(handleApprove({ storeId: store.id, status: 'rejected' }), { loading: 'rejecting' })} className="px-4 py-2 bg-slate-500 text-white rounded hover:bg-slate-600 text-sm" >
//                                     Reject
//                                 </button>
//                             </div>
//                         </div>
//                     ))}

//                 </div>) : (
//                 <div className="flex items-center justify-center h-80">
//                     <h1 className="text-3xl text-slate-400 font-medium">No Application Pending</h1>
//                 </div>
//             )}
//         </div>
//     ) : <Loading />
// }


'use client';

import StoreInfo from "@/components/admin/StoreInfo";
import Loading from "@/components/Loading";
import { useAuth, useUser } from "@clerk/nextjs";
import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function AdminApprove() {

    const { user, isLoaded } = useUser();
    const { getToken } = useAuth();

    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch pending stores
    const fetchStores = useCallback(async () => {

        const token = await getToken();

        if (!token) {
            throw new Error("Authentication token not found");
        }

        const { data } = await axios.get(
            '/api/admin/approve-store',
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        // Ensure stores is always an array
        const storeList = Array.isArray(data.stores)
            ? data.stores
            : [];

        setStores(storeList);

        return storeList;

    }, [getToken]);

    // Approve or reject store
    const handleApprove = async ({ storeId, status }) => {

        const token = await getToken();

        if (!token) {
            throw new Error("Authentication token not found");
        }

        const { data } = await axios.post(
            '/api/admin/approve-store',
            {
                storeId,
                status
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        await fetchStores();

        return data.message;
    };

    // Fetch stores after Clerk authentication loads
    useEffect(() => {

        if (!isLoaded) return;

        if (!user) {
            setStores([]);
            setLoading(false);
            return;
        }

        let active = true;

        const loadStores = async () => {
            setLoading(true);

            try {
                await fetchStores();

            } catch (error) {
                if (active) {
                    toast.error(
                        error?.response?.data?.error ||
                        error.message ||
                        "Failed to fetch stores"
                    );
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadStores();

        return () => {
            active = false;
        };

    }, [user, isLoaded, fetchStores]);

    if (!isLoaded || loading) {
        return <Loading />;
    }

    return (
        <div className="text-slate-500 mb-28">

            <h1 className="text-2xl">
                Approve{" "}
                <span className="text-slate-800 font-medium">
                    Stores
                </span>
            </h1>

            {stores.length > 0 ? (

                <div className="flex flex-col gap-4 mt-4">

                    {stores.map((store) => (

                        <div
                            key={store.id}
                            className="bg-white border rounded-lg shadow-sm p-6 flex max-md:flex-col gap-4 md:items-end max-w-4xl"
                        >

                            {/* Store Information */}
                            <StoreInfo store={store} />

                            {/* Actions */}
                            <div className="flex gap-3 pt-2 flex-wrap">

                                <button
                                    onClick={() =>
                                        toast.promise(
                                            handleApprove({
                                                storeId: store.id,
                                                status: 'approved'
                                            }),
                                            {
                                                loading: "Approving...",
                                                success: (message) => message || "Store approved successfully",
                                                error: (error) =>
                                                    error?.response?.data?.error ||
                                                    error.message ||
                                                    "Approval failed"
                                            }
                                        )
                                    }
                                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                                >
                                    Approve
                                </button>

                                <button
                                    onClick={() =>
                                        toast.promise(
                                            handleApprove({
                                                storeId: store.id,
                                                status: 'rejected'
                                            }),
                                            {
                                                loading: "Rejecting...",
                                                success: (message) => message || "Store rejected successfully",
                                                error: (error) =>
                                                    error?.response?.data?.error ||
                                                    error.message ||
                                                    "Rejection failed"
                                            }
                                        )
                                    }
                                    className="px-4 py-2 bg-slate-500 text-white rounded hover:bg-slate-600 text-sm"
                                >
                                    Reject
                                </button>

                            </div>

                        </div>
                    ))}

                </div>

            ) : (

                <div className="flex items-center justify-center h-80">
                    <h1 className="text-3xl text-slate-400 font-medium">
                        No Application Pending
                    </h1>
                </div>

            )}

        </div>
    );
}
