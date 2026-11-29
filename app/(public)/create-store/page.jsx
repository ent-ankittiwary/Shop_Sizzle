// "use client";

// import { assets } from "@/assets/assets";
// import { useEffect, useState } from "react";
// import Image from "next/image";
// import toast from "react-hot-toast";
// import Loading from "@/components/Loading";
// import {useRouter} from "next/navigation";
// import {useUser,useAuth} from "@clerk/nextjs";
// import axios from "axios";

// export default function CreateStore() {
//   const [alreadySubmitted, setAlreadySubmitted] = useState(false);
//   const [status, setStatus] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [message, setMessage] = useState("");
//   const {user} = useUser();
//   const router = useRouter();
//   const {getToken} = useAuth();

//   const [storeInfo, setStoreInfo] = useState({
//     name: "",
//     username: "",
//     description: "",
//     email: "",
//     contact: "",
//     address: "",
//     image: "",
//   });

//   const onChangeHandler = (e) => {
//     setStoreInfo({
//       ...storeInfo,
//       [e.target.name]: e.target.value,
//     });
//   };

//   const fetchSellerStatus = async () => {
//     // Logic to check if the store is already submitted
//     setLoading(false);
//   };

//   const onSubmitHandler = async (e) => {
//     e.preventDefault();
//     // Logic to submit the store details
//     if (!user) {
//       toast.error("Please Login to continue");
//       return;
//     }

//     try {
//       const token = await getToken();

//       const formData = new FormData();
//       formData.append("name", storeInfo.name);
//       formData.append("description", storeInfo.description);
//       formData.append("username", storeInfo.username);
//       formData.append("email", storeInfo.email);
//       formData.append("contact", storeInfo.contact);
//       formData.append("address", storeInfo.address);

//       if (storeInfo.image instanceof File) {
//           formData.append("image", storeInfo.image)
//       }

//       const { data } = await axios.post("/api/store/create", formData, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       toast.success(data.message || "Store submitted successfully");

//       // Refresh seller status here if your API supports it
//       // await fetchSellerStatus();
//     } catch (error) {
//       toast.error(
//         error?.response?.data?.error ||
//           error?.response?.data?.message ||
//           error.message ||
//           "Something went wrong",
//       );
//     }
//   };
//   useEffect(() => {
//     fetchSellerStatus();
//   }, []);

//   if (!user) {
//     return (
//       <div
//         className="min-h-[80vh] mx-6 flex items-center justify-center
// text-slate-400"
//       >
//         <h1 className="text-2x1 sm: text-4xl font-semibold">
//           Please <span className="text-slate-500">Login</span> to continue
//         </h1>
//       </div>
//     );
//   }

//   return !loading ? (
//     <div>
//       {!alreadySubmitted ? (
//         <div className="mx-6 min-h-[70vh] my-16">
//           <form
//             onSubmit={(e) =>
//               toast.promise(onSubmitHandler(e), {
//                 loading: "Submitting data...",
//               })
//             }
//             className="max-w-7xl mx-auto flex flex-col items-start gap-3 text-slate-500"
//           >
//             {/* Title */}
//             <div>
//               <h1 className="text-3xl">
//                 Add Your{" "}
//                 <span className="text-slate-800 font-medium">Store</span>
//               </h1>
//               <p className="max-w-lg">
//                 To become a seller on GoCart, submit your store details for
//                 review. Your store will be activated after admin verification.
//               </p>
//             </div>

//             <label className="mt-10 cursor-pointer">
//               Store Logo
//               <Image
//                 src={
//                   storeInfo.image
//                     ? URL.createObjectURL(storeInfo.image)
//                     : assets.upload_area
//                 }
//                 className="rounded-lg mt-2 h-16 w-auto"
//                 alt=""
//                 width={150}
//                 height={100}
//               />
//               <input
//                 type="file"
//                 accept="image/*"
//                 onChange={(e) =>
//                   setStoreInfo({
//                     ...storeInfo,
//                     image: e.target.files?.[0] || "",
//                   })
//                 }
//                 hidden
//               />
//             </label>

//             <p>Username</p>
//             <input
//               name="username"
//               onChange={onChangeHandler}
//               value={storeInfo.username}
//               type="text"
//               placeholder="Enter your store username"
//               className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded"
//             />

//             <p>Name</p>
//             <input
//               name="name"
//               onChange={onChangeHandler}
//               value={storeInfo.name}
//               type="text"
//               placeholder="Enter your store name"
//               className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded"
//             />

//             <p>Description</p>
//             <textarea
//               name="description"
//               onChange={onChangeHandler}
//               value={storeInfo.description}
//               rows={5}
//               placeholder="Enter your store description"
//               className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded resize-none"
//             />

//             <p>Email</p>
//             <input
//               name="email"
//               onChange={onChangeHandler}
//               value={storeInfo.email}
//               type="email"
//               placeholder="Enter your store email"
//               className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded"
//             />

//             <p>Contact Number</p>
//             <input
//               name="contact"
//               onChange={onChangeHandler}
//               value={storeInfo.contact}
//               type="text"
//               placeholder="Enter your store contact number"
//               className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded"
//             />

//             <p>Address</p>
//             <textarea
//               name="address"
//               onChange={onChangeHandler}
//               value={storeInfo.address}
//               rows={5}
//               placeholder="Enter your store address"
//               className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded resize-none"
//             />

//             <button
//               type="submit"
//               className="bg-slate-800 text-white px-12 py-2 rounded mt-10 mb-40 active:scale-95 hover:bg-slate-900 transition"
//             >
//               Submit
//             </button>
//           </form>
//         </div>
//       ) : (
//         <div className="min-h-[80vh] flex flex-col items-center justify-center">
//           <p className="sm:text-2xl lg:text-3xl mx-5 font-semibold text-slate-500 text-center max-w-2xl">
//             {message}
//           </p>

//           {status === "approved" && (
//             <p className="mt-5 text-slate-400">
//               Redirecting to dashboard in{" "}
//               <span className="font-semibold">5 seconds</span>
//             </p>
//           )}
//         </div>
//       )}
//     </div>
//   ) : (
//     <Loading />
//   );
// }

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import Loading from "@/components/Loading";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import axios from "axios";
import { upload } from "@imagekit/next";
import { assets } from "../../../assets/assets";
export default function CreateStore() {
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const { user, isLoaded } = useUser();
  const router = useRouter();

  const [storeInfo, setStoreInfo] = useState({
    name: "",
    username: "",
    description: "",
    email: "",
    contact: "",
    address: "",
    image: "",
  });

  // Handle form input changes
  const onChangeHandler = (e) => {
    setStoreInfo({
      ...storeInfo,
      [e.target.name]: e.target.value,
    });
  };

  // Check seller registration status
  const fetchSellerStatus = async () => {
    try {
      const { data } = await axios.get("/api/store/create");

      if (data.status && data.status !== "not registered") {
        setAlreadySubmitted(true);
        setStatus(data.status);

        if (data.status === "approved") {
          setMessage("Your store has been approved!");
        } 
        else if(data.status ==="rejected"){
          setMessage("Your store request has been rejected, contact the admin for more details");
        }
        else {
          setMessage("Your store application is waiting for approval.");
        }
      }
    } catch (error) {
      console.error("Seller status error:", error);
      toast.error(error?.response?.data?.error || error.message)
    } finally {
      setLoading(false);
    }
  };

  // Generate ImageKit upload authentication

  const authenticator = async () => {
    const response = await fetch("/api/imagekit/auth", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    // Read response as text first
    const responseText = await response.text();

    console.log("ImageKit Auth Status:", response.status);
    console.log(
      "ImageKit Auth Content-Type:",
      response.headers.get("content-type"),
    );
    console.log("ImageKit Auth Response:", responseText);

    // Check whether server returned JSON
    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(
        `ImageKit API returned HTML instead of JSON. HTTP Status: ${response.status}. Check your API route and Clerk middleware.`,
      );
    }

    if (!response.ok) {
      throw new Error(data.error || "ImageKit authentication failed");
    }

    return data;
  };

  // Handle store form submission
  const onSubmitHandler = async (e) => {
    e.preventDefault();

    if (!user) {
      throw new Error("Please login to continue");
    }

    if (!(storeInfo.image instanceof File)) {
      throw new Error("Please select your store logo");
    }

    if (!storeInfo.image.type.startsWith("image/")) {
      throw new Error("Please select a valid image");
    }

    if (storeInfo.image.size > 5 * 1024 * 1024) {
      throw new Error("Image size must be below 5 MB");
    }

    // Step 1: Upload image to ImageKit
    const authParams = await authenticator();

    const uploadedImage = await upload({
      ...authParams,
      file: storeInfo.image,
      fileName: storeInfo.image.name,
      folder: "/logos",
      useUniqueFileName: true,
    });
    console.log("ImageKit Upload Result:", uploadedImage);

    console.log("Uploaded Image URL:", uploadedImage.url);

    console.log(
      "Configured ImageKit Endpoint:",
      process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT,
    );

    console.log("ImageKit upload response:", uploadedImage);

    // Step 2: Get uploaded image URL and file ID
    const imageUrl = uploadedImage.url;
    const imageFileId = uploadedImage.fileId;

    if (!imageUrl || !imageFileId) {
      throw new Error("ImageKit did not return image information");
    }
    console.log("Uploaded Image URL:", imageUrl);
    console.log("Uploaded Image File ID:", imageFileId);

    // Step 3: Create FormData
    const formData = new FormData();

    formData.append("name", storeInfo.name);
    formData.append("description", storeInfo.description);
    formData.append("username", storeInfo.username);
    formData.append("email", storeInfo.email);
    formData.append("contact", storeInfo.contact);
    formData.append("address", storeInfo.address);

    // IMPORTANT: Send ImageKit URL, not the original File
    formData.append("imageUrl", imageUrl);
    formData.append("imageFileId", imageFileId);

    // Step 4: Submit store information to backend
    const { data } = await axios.post("/api/store/create", formData);
    
    console.log("Store creation response:", data);
    
    // Step 5: Update UI after successful submission
    toast.success(data.message || "Store submitted successfully");
    
    if (data.status) {
      setAlreadySubmitted(true);
      setStatus(data.status);
      setMessage("Your store application is waiting for approval.");
    }
    
    await fetchSellerStatus();
    return data;
  };

  useEffect(() => {
    if (isLoaded && user) {
      fetchSellerStatus();
    } else if (isLoaded && !user) {
      setLoading(false);
    }
  }, [isLoaded, user]);

  if (!isLoaded) {
    return <Loading />;
  }

  if (!user) {
    return (
      <div className="min-h-[80vh] mx-6 flex items-center justify-center text-slate-400">
        <h1 className="text-2xl sm:text-4xl font-semibold">
          Please <span className="text-slate-500">Login</span> to continue
        </h1>
      </div>
    );
  }

  return !loading ? (
    <div>
      {!alreadySubmitted ? (
        <div className="mx-6 min-h-[70vh] my-16">
          <form
            onSubmit={(e) =>
              toast.promise(onSubmitHandler(e), {
                loading: "Uploading logo and submitting store...",
                success: "Store submitted successfully!",
                error: (error) => error.message || "Something went wrong",
              })
            }
            className="max-w-7xl mx-auto flex flex-col items-start gap-3 text-slate-500"
          >
            {/* Title */}
            <div>
              <h1 className="text-3xl">
                Add Your{" "}
                <span className="text-slate-800 font-medium">Store</span>
              </h1>

              <p className="max-w-lg">
                To become a seller on GoCart, submit your store details for
                review. Your store will be activated after admin verification.
              </p>
            </div>

            {/* Store Logo */}
            <label className="mt-10 cursor-pointer">
              Store Logo
              <Image
                src={
                  storeInfo.image
                    ? URL.createObjectURL(storeInfo.image)
                    : assets.upload_area
                }
                className="rounded-lg mt-2 h-16 w-auto"
                alt="Store logo preview"
                width={150}
                height={100}
              />
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) =>
                  setStoreInfo({
                    ...storeInfo,
                    image: e.target.files?.[0] || "",
                  })
                }
                hidden
              />
            </label>

            <p>Username</p>
            <input
              name="username"
              onChange={onChangeHandler}
              value={storeInfo.username}
              type="text"
              placeholder="Enter your store username"
              className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded"
              required
            />

            <p>Name</p>
            <input
              name="name"
              onChange={onChangeHandler}
              value={storeInfo.name}
              type="text"
              placeholder="Enter your store name"
              className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded"
              required
            />

            <p>Description</p>
            <textarea
              name="description"
              onChange={onChangeHandler}
              value={storeInfo.description}
              rows={5}
              placeholder="Enter your store description"
              className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded resize-none"
              required
            />

            <p>Email</p>
            <input
              name="email"
              onChange={onChangeHandler}
              value={storeInfo.email}
              type="email"
              placeholder="Enter your store email"
              className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded"
              required
            />

            <p>Contact Number</p>
            <input
              name="contact"
              onChange={onChangeHandler}
              value={storeInfo.contact}
              type="text"
              placeholder="Enter your store contact number"
              className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded"
              required
            />

            <p>Address</p>
            <textarea
              name="address"
              onChange={onChangeHandler}
              value={storeInfo.address}
              rows={5}
              placeholder="Enter your store address"
              className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded resize-none"
              required
            />

            <button
              type="submit"
              className="bg-slate-800 text-white px-12 py-2 rounded mt-10 mb-40 active:scale-95 hover:bg-slate-900 transition"
            >
              Submit
            </button>
          </form>
        </div>
      ) : (
        <div className="min-h-[80vh] flex flex-col items-center justify-center">
          <p className="sm:text-2xl lg:text-3xl mx-5 font-semibold text-slate-500 text-center max-w-2xl">
            {message}
          </p>

          {status === "approved" && (
            <p className="mt-5 text-slate-400">
              Redirecting to dashboard in{" "}
              <span className="font-semibold">5 seconds</span>
            </p>
          )}
        </div>
      )}
    </div>
  ) : (
    <Loading />
  );
}
