// import { PlusIcon, SquarePenIcon, XIcon } from 'lucide-react';
// import React, { useState } from 'react'
// import AddressModal from './AddressModal';
// import { useSelector } from 'react-redux';
// import toast from 'react-hot-toast';
// import { useRouter } from 'next/navigation';

// const OrderSummary = ({ totalPrice, items }) => {

//     const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '$';

//     const router = useRouter();

//     const addressList = useSelector(state => state.address.list);

//     const [paymentMethod, setPaymentMethod] = useState('COD');
//     const [selectedAddress, setSelectedAddress] = useState(null);
//     const [showAddressModal, setShowAddressModal] = useState(false);
//     const [couponCodeInput, setCouponCodeInput] = useState('');
//     const [coupon, setCoupon] = useState('');

//     const handleCouponCode = async (event) => {
//         event.preventDefault();

//     }

//     const handlePlaceOrder = async (e) => {
//         e.preventDefault();

//         router.push('/orders')
//     }

//     return (
//         <div className='w-full max-w-lg lg:max-w-[340px] bg-slate-50/30 border border-slate-200 text-slate-500 text-sm rounded-xl p-7'>
//             <h2 className='text-xl font-medium text-slate-600'>Payment Summary</h2>
//             <p className='text-slate-400 text-xs my-4'>Payment Method</p>
//             <div className='flex gap-2 items-center'>
//                 <input type="radio" id="COD" onChange={() => setPaymentMethod('COD')} checked={paymentMethod === 'COD'} className='accent-gray-500' />
//                 <label htmlFor="COD" className='cursor-pointer'>COD</label>
//             </div>
//             <div className='flex gap-2 items-center mt-1'>
//                 <input type="radio" id="STRIPE" name='payment' onChange={() => setPaymentMethod('STRIPE')} checked={paymentMethod === 'STRIPE'} className='accent-gray-500' />
//                 <label htmlFor="STRIPE" className='cursor-pointer'>Stripe Payment</label>
//             </div>
//             <div className='my-4 py-4 border-y border-slate-200 text-slate-400'>
//                 <p>Address</p>
//                 {
//                     selectedAddress ? (
//                         <div className='flex gap-2 items-center'>
//                             <p>{selectedAddress?.name}, {selectedAddress?.city}, {selectedAddress?.state}, {selectedAddress?.zip}</p>
//                             <SquarePenIcon onClick={() => setSelectedAddress(null)} className='cursor-pointer' size={18} />
//                         </div>
//                     ) : (
//                         <div>
//                             {
//                                 addressList.length > 0 && (
//                                     <select className='border border-slate-400 p-2 w-full my-3 outline-none rounded' onChange={(e) => setSelectedAddress(addressList[e.target.value])} >
//                                         <option value="">Select Address</option>
//                                         {
//                                             addressList.map((address, index) => (
//                                                 <option key={index} value={index}>{address.name}, {address.city}, {address.state}, {address.zip}</option>
//                                             ))
//                                         }
//                                     </select>
//                                 )
//                             }
//                             <button className='flex items-center gap-1 text-slate-600 mt-1' onClick={() => setShowAddressModal(true)} >Add Address <PlusIcon size={18} /></button>
//                         </div>
//                     )
//                 }
//             </div>
//             <div className='pb-4 border-b border-slate-200'>
//                 <div className='flex justify-between'>
//                     <div className='flex flex-col gap-1 text-slate-400'>
//                         <p>Subtotal:</p>
//                         <p>Shipping:</p>
//                         {coupon && <p>Coupon:</p>}
//                     </div>
//                     <div className='flex flex-col gap-1 font-medium text-right'>
//                         <p>{currency}{totalPrice.toLocaleString()}</p>
//                         <p>Free</p>
//                         {coupon && <p>{`-${currency}${(coupon.discount / 100 * totalPrice).toFixed(2)}`}</p>}
//                     </div>
//                 </div>
//                 {
//                     !coupon ? (
//                         <form onSubmit={e => toast.promise(handleCouponCode(e), { loading: 'Checking Coupon...' })} className='flex justify-center gap-3 mt-3'>
//                             <input onChange={(e) => setCouponCodeInput(e.target.value)} value={couponCodeInput} type="text" placeholder='Coupon Code' className='border border-slate-400 p-1.5 rounded w-full outline-none' />
//                             <button className='bg-slate-600 text-white px-3 rounded hover:bg-slate-800 active:scale-95 transition-all'>Apply</button>
//                         </form>
//                     ) : (
//                         <div className='w-full flex items-center justify-center gap-2 text-xs mt-2'>
//                             <p>Code: <span className='font-semibold ml-1'>{coupon.code.toUpperCase()}</span></p>
//                             <p>{coupon.description}</p>
//                             <XIcon size={18} onClick={() => setCoupon('')} className='hover:text-red-700 transition cursor-pointer' />
//                         </div>
//                     )
//                 }
//             </div>
//             <div className='flex justify-between py-4'>
//                 <p>Total:</p>
//                 <p className='font-medium text-right'>{currency}{coupon ? (totalPrice - (coupon.discount / 100 * totalPrice)).toFixed(2) : totalPrice.toLocaleString()}</p>
//             </div>
//             <button onClick={e => toast.promise(handlePlaceOrder(e), { loading: 'placing Order...' })} className='w-full bg-slate-700 text-white py-2.5 rounded hover:bg-slate-900 active:scale-95 transition-all'>Place Order</button>

//             {showAddressModal && <AddressModal setShowAddressModal={setShowAddressModal} />}

//         </div>
//     )
// }

// export default OrderSummary

// import { PlusIcon, SquarePenIcon, XIcon } from 'lucide-react';
// import React, { useState } from 'react'
// import AddressModal from './AddressModal';
// import { useSelector } from 'react-redux';
// import toast from 'react-hot-toast';
// import { useRouter } from 'next/navigation';

// const OrderSummary = ({ totalPrice, items }) => {

//     const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '$';

//     const router = useRouter();

//     const addressList = useSelector(state => state.address.list ?? []);

//     const [paymentMethod, setPaymentMethod] = useState('COD');
//     const [selectedAddress, setSelectedAddress] = useState(null);
//     const [showAddressModal, setShowAddressModal] = useState(false);
//     const [couponCodeInput, setCouponCodeInput] = useState('');
//     const [coupon, setCoupon] = useState('');

//     const handleCouponCode = async (event) => {
//         event.preventDefault();

//         if (!couponCodeInput.trim()) {
//             throw new Error('Please enter a coupon code');
//         }

//         // Coupon validation logic goes here
//     }

// const handlePlaceOrder = async (e) => {
//     e.preventDefault();

//     const hasItems = Array.isArray(items)
//         ? items.length > 0
//         : items && typeof items === 'object'
//             ? Object.keys(items).length > 0
//             : false;

//     if (!hasItems) {
//         throw new Error('Your cart is empty');
//     }

//     if (!selectedAddress) {
//         throw new Error('Please select a delivery address');
//     }

//     router.push('/orders');
// };

//     return (
//         <div className='w-full max-w-lg lg:max-w-[340px] bg-slate-50/30 border border-slate-200 text-slate-500 text-sm rounded-xl p-7'>
//             <h2 className='text-xl font-medium text-slate-600'>Payment Summary</h2>
//             <p className='text-slate-400 text-xs my-4'>Payment Method</p>

//             <div className='flex gap-2 items-center'>
//                 <input type="radio" id="COD" name="payment" onChange={() => setPaymentMethod('COD')} checked={paymentMethod === 'COD'} className='accent-gray-500' />
//                 <label htmlFor="COD" className='cursor-pointer'>COD</label>
//             </div>

//             <div className='flex gap-2 items-center mt-1'>
//                 <input type="radio" id="STRIPE" name='payment' onChange={() => setPaymentMethod('STRIPE')} checked={paymentMethod === 'STRIPE'} className='accent-gray-500' />
//                 <label htmlFor="STRIPE" className='cursor-pointer'>Stripe Payment</label>
//             </div>

//             <div className='my-4 py-4 border-y border-slate-200 text-slate-400'>
//                 <p>Address</p>
//                 {
//                     selectedAddress ? (
//                         <div className='flex gap-2 items-center'>
//                             <p>{selectedAddress?.name}, {selectedAddress?.city}, {selectedAddress?.state}, {selectedAddress?.zip}</p>
//                             <SquarePenIcon onClick={() => setSelectedAddress(null)} className='cursor-pointer' size={18} />
//                         </div>
//                     ) : (
//                         <div>
//                             {
//                                 addressList.length > 0 && (
//                                     <select
//                                         className='border border-slate-400 p-2 w-full my-3 outline-none rounded'
//                                         value=""
//                                         onChange={(e) => setSelectedAddress(addressList[Number(e.target.value)])}
//                                     >
//                                         <option value="">Select Address</option>
//                                         {
//                                             addressList.map((address, index) => (
//                                                 <option key={index} value={index}>{address.name}, {address.city}, {address.state}, {address.zip}</option>
//                                             ))
//                                         }
//                                     </select>
//                                 )
//                             }
//                             <button type="button" className='flex items-center gap-1 text-slate-600 mt-1' onClick={() => setShowAddressModal(true)}>
//                                 Add Address <PlusIcon size={18} />
//                             </button>
//                         </div>
//                     )
//                 }
//             </div>

//             <div className='pb-4 border-b border-slate-200'>
//                 <div className='flex justify-between'>
//                     <div className='flex flex-col gap-1 text-slate-400'>
//                         <p>Subtotal:</p>
//                         <p>Shipping:</p>
//                         {coupon && <p>Coupon:</p>}
//                     </div>
//                     <div className='flex flex-col gap-1 font-medium text-right'>
//                         <p>{currency}{totalPrice.toLocaleString()}</p>
//                         <p>Free</p>
//                         {coupon && <p>{`-${currency}${(coupon.discount / 100 * totalPrice).toFixed(2)}`}</p>}
//                     </div>
//                 </div>

//                 {
//                     !coupon ? (
//                         <form onSubmit={e => toast.promise(handleCouponCode(e), { loading: 'Checking Coupon...', success: 'Coupon applied!', error: err => err.message })} className='flex justify-center gap-3 mt-3'>
//                             <input onChange={(e) => setCouponCodeInput(e.target.value)} value={couponCodeInput} type="text" placeholder='Coupon Code' className='border border-slate-400 p-1.5 rounded w-full outline-none' />
//                             <button type="submit" className='bg-slate-600 text-white px-3 rounded hover:bg-slate-800 active:scale-95 transition-all'>Apply</button>
//                         </form>
//                     ) : (
//                         <div className='w-full flex items-center justify-center gap-2 text-xs mt-2'>
//                             <p>Code: <span className='font-semibold ml-1'>{coupon.code.toUpperCase()}</span></p>
//                             <p>{coupon.description}</p>
//                             <XIcon size={18} onClick={() => setCoupon('')} className='hover:text-red-700 transition cursor-pointer' />
//                         </div>
//                     )
//                 }
//             </div>

//             <div className='flex justify-between py-4'>
//                 <p>Total:</p>
//                 <p className='font-medium text-right'>{currency}{coupon ? (totalPrice - (coupon.discount / 100 * totalPrice)).toFixed(2) : totalPrice.toLocaleString()}</p>
//             </div>

//             <button
//                 type="button"
//                 onClick={e => toast.promise(handlePlaceOrder(e), {
//                     loading: 'Placing Order...',
//                     success: 'Redirecting...',
//                     error: err => err.message
//                 })}
//                 className='w-full bg-slate-700 text-white py-2.5 rounded hover:bg-slate-900 active:scale-95 transition-all'
//             >
//                 Place Order
//             </button>

//             {showAddressModal && <AddressModal setShowAddressModal={setShowAddressModal} />}

//         </div>
//     )
// }

// export default OrderSummary

"use client";

import { PlusIcon, XIcon } from "lucide-react";
import React, { useState } from "react";
import AddressModal from "./AddressModal";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { Show, useAuth, useUser } from "@clerk/nextjs";
import axios from "axios";
import { err } from "inngest/types";
import { fetchCart } from "@/lib/features/cart/cartSlice";

const EMPTY_ADDRESS_LIST = [];

const OrderSummary = ({ totalPrice, items }) => {
  const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$";

  const router = useRouter();

  const user = useUser();
  const {getToken} = useAuth();
  const dispatch = useDispatch(); 

  // Get addresses stored in Redux
  const addressList = useSelector(
    (state) => state.address?.list ?? EMPTY_ADDRESS_LIST,
  );

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [couponCodeInput, setCouponCodeInput] = useState("");
  const [coupon, setCoupon] = useState("");
  
  // Handle coupon code

  const handleCouponCode = async (event) => {
      event.preventDefault();
      
      try{
          
          // Coupon validation logic goes here
        if(!user){
            return toast('please login to proceed');
        }
        if (!couponCodeInput.trim()) {
          return toast("Please enter a coupon code");
        }
        const token = await getToken();
        const {data} = await axios.post('/api/coupon',{code:couponCodeInput},{
            headers:{Authorization:`Bearer ${token}`}})

         setCoupon(data.coupon);
         toast.success("Coupon Applied");   


    }catch(error){
        toast.error(error?.response?.data?.error || error.message);
    }
        


  };

  // Handle address selection
  const handleAddressChange = (event) => {
    const selectedId = event.target.value;

    const address = addressList.find((item) => String(item.id) === selectedId);

    setSelectedAddress(address || null);
  };

  // Handle placing order
  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    try{
        if(!user){
            return toast('Please login to place an order');
        }
        if (!selectedAddress) {
          throw new Error("Please select a delivery address");
        }

        const hasItems = Array.isArray(items)
          ? items.length > 0
          : items && typeof items === "object"
            ? Object.keys(items).length > 0
            : false;
        if (!hasItems) {
          throw new Error("Your cart is empty");
        }
        const token = await getToken();

        const orderData = {
            addressId:selectedAddress.id,
            items,
            paymentMethod
        }

        if(coupon){
            orderData.couponCode = coupon.code
        }

        //create order

        const {data} = await axios.post('/api/orders',orderData,{
            headers:{Authorization:`Bearer ${token}`}
        }) 

        if(paymentMethod===`STRIPE`){
            window.location.href = data.session.url;
        }
        else{
            toast.success(data.message);
            router.push('/orders');
            dispatch(fetchCart({getToken}));
        }




    }catch(error){
        toast.error(error?.response?.data?.error || error?.message)
    }







    router.push("/orders");
  };

  return (
    <div className="w-full max-w-lg lg:max-w-[340px] bg-slate-50/30 border border-slate-200 text-slate-500 text-sm rounded-xl p-7">
      <h2 className="text-xl font-medium text-slate-600">Payment Summary</h2>

      {/* Payment Method */}
      <p className="text-slate-400 text-xs my-4">Payment Method</p>

      <div className="flex gap-2 items-center">
        <input
          type="radio"
          id="COD"
          name="payment"
          onChange={() => setPaymentMethod("COD")}
          checked={paymentMethod === "COD"}
          className="accent-gray-500"
        />
        <label htmlFor="COD" className="cursor-pointer">
          COD
        </label>
      </div>

      <div className="flex gap-2 items-center mt-1">
        <input
          type="radio"
          id="STRIPE"
          name="payment"
          onChange={() => setPaymentMethod("STRIPE")}
          checked={paymentMethod === "STRIPE"}
          className="accent-gray-500"
        />
        <label htmlFor="STRIPE" className="cursor-pointer">
          Stripe Payment
        </label>
      </div>

      {/* Delivery Address */}
      <div className="my-4 py-4 border-y border-slate-200 text-slate-400">
        <p className="font-medium text-slate-600 mb-2">Delivery Address</p>

        {/* Address Dropdown */}
        <select
          className="border border-slate-300 p-3 w-full my-2 outline-none rounded-lg bg-white text-slate-600 cursor-pointer"
          value={selectedAddress?.id ? String(selectedAddress.id) : ""}
          onChange={(e) => {
            const address = addressList.find(
              (item) => String(item.id) === e.target.value,
            );

            setSelectedAddress(address || null);
          }}
        >
          <option value="">Select Delivery Address</option>

          {addressList.map((address) => (
            <option key={address.id} value={String(address.id)}>
              {address.name}, {address.city}, {address.state}, {address.zip}
            </option>
          ))}
        </select>

        {/* Selected Address Details */}
        {selectedAddress && (
          <div className="mt-3 p-3 rounded-lg border border-slate-200 bg-white text-slate-600">
            <div className="flex justify-between items-center">
              <p className="font-medium">{selectedAddress.name}</p>

              <button
                type="button"
                onClick={() => setSelectedAddress(null)}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                Change
              </button>
            </div>

            <p className="text-xs mt-1">
              {[
                selectedAddress.city,
                selectedAddress.state,
                selectedAddress.zip,
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
          </div>
        )}

        {/* Add New Address */}
        <button
          type="button"
          className="flex items-center gap-1 text-slate-600 mt-3 hover:text-black"
          onClick={() => setShowAddressModal(true)}
        >
          <PlusIcon size={18} />
          Add New Address
        </button>
      </div>

      {/* Price Summary */}
      <div className="pb-4 border-b border-slate-200">
        <div className="flex justify-between">
          <div className="flex flex-col gap-1 text-slate-400">
            <p>Subtotal:</p>
            <p>Shipping:</p>
            {coupon && <p>Coupon:</p>}
          </div>

          <div className="flex flex-col gap-1 font-medium text-right">
            <p>
              {currency}
              {totalPrice.toLocaleString()}
            </p>
            <Show when={{plan:"plus"}} fallback={`${currency}5`}>
              <p>Free</p>
            </Show>

            {coupon && (
              <p>
                {`-${currency}${((coupon.discount / 100) * totalPrice).toFixed(2)}`}
              </p>
            )}
          </div>
        </div>

        {/* Coupon Section */}
        {!coupon ? (
          <form
            onSubmit={(e) =>
              toast.promise(handleCouponCode(e), {
                loading: "Checking Coupon...",
                error: (err) => err.message,
              })
            }
            className="flex justify-center gap-3 mt-3"
          >
            <input
              onChange={(e) => setCouponCodeInput(e.target.value)}
              value={couponCodeInput}
              type="text"
              placeholder="Coupon Code"
              className="border border-slate-400 p-1.5 rounded w-full outline-none"
            />

            <button
              type="submit"
              className="bg-slate-600 text-white px-3 rounded hover:bg-slate-800 active:scale-95 transition-all"
            >
              Apply
            </button>
          </form>
        ) : (
          <div className="w-full flex items-center justify-center gap-2 text-xs mt-2">
            <p>
              Code:
              <span className="font-semibold ml-1">
                {coupon.code.toUpperCase()}
              </span>
            </p>

            <p>{coupon.description}</p>

            <XIcon
              size={18}
              onClick={() => setCoupon("")}
              className="hover:text-red-700 transition cursor-pointer"
            />
          </div>
        )}
      </div>

      {/* Total Amount */}
      <div className="flex justify-between py-4">
        <p>Total:</p>


        <p className="font-medium text-right">
            <Show when={{plan:"plus"}} fallback={`${currency}${coupon
            ? (totalPrice+5 - (coupon.discount / 100) * totalPrice).toFixed(2)
            : (totalPrice+5).toLocaleString()}`}>
                {currency}{coupon
            ? (totalPrice - (coupon.discount / 100) * totalPrice).toFixed(2)
            : (totalPrice).toLocaleString()
            }
         

            </Show>
        </p>
      </div>

      {/* Place Order */}
      <button
        type="button"
        onClick={(e) =>
          toast.promise(handlePlaceOrder(e), {
            loading: "Placing Order...",
            success: "Redirecting...",
            error: (err) => err.message,
          })
        }
        className="w-full bg-slate-700 text-white py-2.5 rounded hover:bg-slate-900 active:scale-95 transition-all"
      >
        Place Order
      </button>

      {/* Address Modal */}
      {showAddressModal && (
        <AddressModal setShowAddressModal={setShowAddressModal} />
      )}
    </div>
  );
};

export default OrderSummary;
