// "use client";

// import { useCallback, useEffect, useState } from "react";
// import Image from "next/image";
// import toast from "react-hot-toast";
// import Loading from "@/components/Loading";
// import { useUser } from "@clerk/nextjs";
// import axios from "axios";
// import { upload } from "@imagekit/next";

// import { assets } from "@/assets/assets";
// import { useRouter } from "next/navigation";


// export default function CreateStorePage() {

//   // ==========================================
//   // 1. STATE MANAGEMENT
//   // ==========================================

//   const [alreadySubmitted, setAlreadySubmitted] = useState(false);
//   const [status, setStatus] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [message, setMessage] = useState("");
//   const router = useRouter();

//   const [storeInfo, setStoreInfo] = useState({
//     name: "",
//     username: "",
//     description: "",
//     email: "",
//     contact: "",
//     address: "",
//     image: "",
//   });

//   // Selected logo File object
//   const [logoFile, setLogoFile] = useState(null);

//   // Temporary logo preview URL
//   const [imagePreview, setImagePreview] = useState("");

//   // Clerk authentication
//   const { user, isLoaded } = useUser();

//   // ==========================================
//   // 2. SAFE IMAGE SOURCE
//   // ==========================================

//   const existingLogo =
//     typeof storeInfo.image === "string" &&
//     storeInfo.image.trim() !== ""
//       ? storeInfo.image.trim()
//       : null;

//   const logoSrc = imagePreview || existingLogo;

//   // ==========================================
//   // 3. IMAGE PREVIEW MANAGEMENT
//   // ==========================================

//   useEffect(() => {
//     if (!logoFile) {
//       setImagePreview("");
//       return;
//     }

//     const objectUrl = URL.createObjectURL(logoFile);

//     setImagePreview(objectUrl);

//     return () => {
//       URL.revokeObjectURL(objectUrl);
//     };
//   }, [logoFile]);

//   // ==========================================
//   // 4. FORM INPUT HANDLER
//   // ==========================================

//   const onChangeHandler = (e) => {
//     const { name, value } = e.target;

//     setStoreInfo((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   // ==========================================
//   // 5. FETCH SELLER REGISTRATION STATUS
//   // ==========================================

//   const fetchSellerStatus = useCallback(async () => {
//     try {
//       const { data } = await axios.get("/api/store/create");

//       const sellerStatus = (
//         data.status || "not registered"
//       ).toLowerCase();

//       if (sellerStatus !== "not registered") {

//         setAlreadySubmitted(true);
//         setStatus(sellerStatus);

//         // Application messages
//         if (sellerStatus === "approved") {
//           setMessage("Your store has been approved!");
//           router.push("/store");
//         } else if (sellerStatus === "rejected") {
//           setMessage(
//             "Your store request has been rejected. Please contact the admin for more details."
//           );
//         } else {
//           setMessage(
//             "Your store application is waiting for admin approval."
//           );
//         }

//         // Populate existing store details
//         if (data.store && typeof data.store === "object") {

//           const storeImage =
//             typeof data.store.imageUrl === "string"
//               ? data.store.imageUrl
//               : typeof data.store.image === "string"
//                 ? data.store.image
//                 : "";

//           setStoreInfo((prev) => ({
//             ...prev,
//             ...data.store,
//             image: storeImage || prev.image,
//           }));
//         }

//       } else {

//         setAlreadySubmitted(false);
//         setStatus("");
//         setMessage("");

//       }

//     } catch (error) {

//       console.error("Seller status error:", error);

//       toast.error(
//         error?.response?.data?.error ||
//         error?.response?.data?.message ||
//         error.message ||
//         "Unable to fetch seller status"
//       );

//     } finally {

//       setLoading(false);

//     }
//   }, []);

//   // ==========================================
//   // 6. CLERK AUTHENTICATION
//   // ==========================================

//   useEffect(() => {
//     if (!isLoaded) return;

//     if (user) {
//       setLoading(true);
//       fetchSellerStatus();
//     } else {
//       setLoading(false);
//       setAlreadySubmitted(false);
//     }
//   }, [isLoaded, user,router, fetchSellerStatus]);

//   // ==========================================
//   // 7. IMAGEKIT AUTHENTICATION
//   // ==========================================

//   const authenticator = async () => {

//     const response = await fetch("/api/imagekit/auth", {
//       method: "GET",
//       credentials: "include",
//       cache: "no-store",
//     });

//     const responseText = await response.text();

//     let data;

//     try {
//       data = JSON.parse(responseText);
//     } catch {
//       throw new Error(
//         `Invalid ImageKit authentication response. HTTP Status: ${response.status}`
//       );
//     }

//     if (!response.ok) {
//       throw new Error(
//         data.error || "ImageKit authentication failed"
//       );
//     }

//     return data;
//   };

//   // ==========================================
//   // 8. STORE FORM SUBMISSION
//   // ==========================================

//   const onSubmitHandler = async (e) => {

//     e.preventDefault();

//     if (submitting) return;

//     if (!user) {
//       throw new Error("Please login to continue");
//     }

//     // Validate logo
//     if (!(logoFile instanceof File)) {
//       throw new Error("Please select your store logo");
//     }

//     // Validate file type
//     const allowedTypes = [
//       "image/png",
//       "image/jpeg",
//       "image/webp",
//     ];

//     if (!allowedTypes.includes(logoFile.type)) {
//       throw new Error(
//         "Please select PNG, JPG or WEBP image"
//       );
//     }

//     // Validate file size
//     if (logoFile.size > 5 * 1024 * 1024) {
//       throw new Error(
//         "Image size must be below 5 MB"
//       );
//     }

//     setSubmitting(true);

//     try {

//       // STEP 1: Get ImageKit authentication

//       const authParams = await authenticator();

//       // STEP 2: Upload image to ImageKit

//       const uploadedImage = await upload({
//         ...authParams,
//         file: logoFile,
//         fileName: logoFile.name,
//         folder: "/logos",
//         useUniqueFileName: true,
//       });

//       const imageUrl = uploadedImage.url;
//       const imageFileId = uploadedImage.fileId;

//       if (
//         typeof imageUrl !== "string" ||
//         !imageUrl.trim() ||
//         typeof imageFileId !== "string" ||
//         !imageFileId.trim()
//       ) {
//         throw new Error(
//           "ImageKit did not return valid image information"
//         );
//       }

//       // STEP 3: Create FormData

//       const formData = new FormData();

//       formData.append("name", storeInfo.name.trim());
//       formData.append("username", storeInfo.username.trim());
//       formData.append(
//         "description",
//         storeInfo.description.trim()
//       );
//       formData.append("email", storeInfo.email.trim());
//       formData.append("contact", storeInfo.contact.trim());
//       formData.append("address", storeInfo.address.trim());

//       formData.append("imageUrl", imageUrl);
//       formData.append("imageFileId", imageFileId);

//       // STEP 4: Send store details to backend

//       const { data } = await axios.post(
//         "/api/store/create",
//         formData
//       );

//       // STEP 5: Update local store information

//       setStoreInfo((prev) => ({
//         ...prev,
//         image: imageUrl,
//       }));

//       // STEP 6: Remove selected local file
//       // Hosted ImageKit URL is now available

//       setLogoFile(null);

//       // STEP 7: Refresh actual application status

//       await fetchSellerStatus();

//       return data;

//     } catch (error) {

//       console.error("Store submission error:", error);

//       throw new Error(
//         error?.response?.data?.error ||
//         error?.response?.data?.message ||
//         error.message ||
//         "Something went wrong"
//       );

//     } finally {

//       setSubmitting(false);

//     }
//   };

//   // ==========================================
//   // 9. COMMON INPUT STYLING
//   // ==========================================

//   const inputClass =
//     "w-full bg-white border border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-700 placeholder:text-slate-400 outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100";

//   const labelClass =
//     "block text-sm font-medium text-slate-700 mb-2";

//   // ==========================================
//   // 10. LOADING STATE
//   // ==========================================

//   if (!isLoaded || (user && loading)) {
//     return <Loading />;
//   }

//   // ==========================================
//   // 11. LOGIN CHECK
//   // ==========================================

//   if (!user) {
//     return (
//       <div className="min-h-[80vh] flex items-center justify-center px-5 bg-slate-50">

//         <div className="text-center">

//           <h1 className="text-2xl sm:text-3xl font-semibold text-slate-800">
//             Please Login to Continue
//           </h1>

//           <p className="text-slate-500 mt-2 text-sm sm:text-base">
//             Login to register your store on GoCart.
//           </p>

//         </div>

//       </div>
//     );
//   }

//   if (status === "approved") {
//     return <Loading />;
// }

//   // ==========================================
//   // 12. MAIN UI
//   // ==========================================

//   return (

//     <div className="min-h-screen bg-slate-50 w-full">

//       {/* ==================================
//           SELLER REGISTRATION FORM
//       ================================== */}

//       {!alreadySubmitted ? (

//         <main className="px-4 sm:px-6 py-8 sm:py-12 lg:py-16">

//           <div className="max-w-5xl mx-auto">

//             {/* PAGE HEADING */}

//             <div className="mb-8 sm:mb-10">

//               <p className="text-xs sm:text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">
//                 Seller Registration
//               </p>

//               <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-800">
//                 Create Your{" "}
//                 <span className="text-slate-500">
//                   Store
//                 </span>
//               </h1>

//               <p className="text-sm sm:text-base text-slate-500 mt-3 max-w-2xl leading-relaxed">
//                 Join GoCart as a seller. Provide your store
//                 information below to submit your application
//                 for admin verification.
//               </p>

//             </div>

//             {/* FORM CARD */}

//             <div className="bg-white border border-slate-200 rounded-xl sm:rounded-2xl shadow-sm overflow-hidden">

//               <form
//                 onSubmit={(e) =>
//                   toast.promise(onSubmitHandler(e), {
//                     loading:
//                       "Uploading logo and submitting store...",

//                     success:
//                       "Store submitted successfully!",

//                     error: (error) =>
//                       error.message ||
//                       "Something went wrong",
//                   })
//                 }
//               >

//                 {/* CARD HEADER */}

//                 <div className="px-5 sm:px-8 py-5 sm:py-6 border-b border-slate-100">

//                   <h2 className="text-lg sm:text-xl font-semibold text-slate-800">
//                     Store Information
//                   </h2>

//                   <p className="text-xs sm:text-sm text-slate-500 mt-1">
//                     Enter your business details accurately.
//                   </p>

//                 </div>

//                 {/* FORM BODY */}

//                 <div className="p-5 sm:p-8 space-y-7">

//                   {/* STORE LOGO */}

//                   <div>

//                     <label className={labelClass}>
//                       Store Logo
//                     </label>

//                     <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">

//                       {/* LOGO PREVIEW */}

//                       <label
//                         htmlFor="store-logo"
//                         className="w-32 h-32 sm:w-36 sm:h-36 shrink-0 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-slate-400 flex items-center justify-center overflow-hidden cursor-pointer transition"
//                       >

//                         {logoSrc ? (

//                           <Image
//                             src={storeInfo.image?URL.createObjectURL(storeInfo.image):assets.upload_area}
//                             alt="Store logo preview"
//                             width={144}
//                             height={144}
//                             unoptimized
//                             className="w-full h-full object-contain p-3"
//                           />
                          

//                         ) : (

//                           <div className="flex flex-col items-center justify-center gap-2 text-slate-400">

//                             <span className="text-3xl">
//                               +
//                             </span>

//                             <span className="text-xs font-medium">
//                               Upload Logo
//                             </span>

//                           </div>

//                         )}

//                       </label>

//                       {/* FILE UPLOAD */}

//                       <div className="space-y-2">

//                         <label
//                           htmlFor="store-logo"
//                           className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-slate-800 text-white text-sm font-medium cursor-pointer hover:bg-slate-900 transition"
//                         >
//                           Choose Logo
//                         </label>

//                         <input
//                           id="store-logo"
//                           type="file"
//                           accept="image/png,image/jpeg,image/webp"
//                           className="hidden"
//                           onChange={(e) => {
//                             setLogoFile(
//                               e.target.files?.[0] || null
//                             );

//                             e.target.value = "";
//                           }}
//                         />

//                         <p className="text-xs sm:text-sm text-slate-500">
//                           Upload your store logo.
//                         </p>

//                         <p className="text-xs text-slate-400">
//                           PNG, JPG or WEBP · Maximum 5 MB
//                         </p>

//                         {logoFile && (
//                           <p className="text-xs text-slate-600 font-medium break-all">
//                             Selected: {logoFile.name}
//                           </p>
//                         )}

//                       </div>

//                     </div>

//                   </div>

//                   <div className="border-t border-slate-100" />

//                   {/* BUSINESS DETAILS */}

//                   <div>

//                     <h3 className="text-base font-semibold text-slate-800 mb-5">
//                       Business Details
//                     </h3>

//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">

//                       {/* USERNAME */}

//                       <div>

//                         <label className={labelClass}>
//                           Store Username
//                         </label>

//                         <input
//                           name="username"
//                           type="text"
//                           value={storeInfo.username}
//                           onChange={onChangeHandler}
//                           placeholder="Enter store username"
//                           className={inputClass}
//                           required
//                         />

//                       </div>

//                       {/* STORE NAME */}

//                       <div>

//                         <label className={labelClass}>
//                           Store Name
//                         </label>

//                         <input
//                           name="name"
//                           type="text"
//                           value={storeInfo.name}
//                           onChange={onChangeHandler}
//                           placeholder="Enter store name"
//                           className={inputClass}
//                           required
//                         />

//                       </div>

//                       {/* EMAIL */}

//                       <div>

//                         <label className={labelClass}>
//                           Business Email
//                         </label>

//                         <input
//                           name="email"
//                           type="email"
//                           value={storeInfo.email}
//                           onChange={onChangeHandler}
//                           placeholder="Enter business email"
//                           className={inputClass}
//                           required
//                         />

//                       </div>

//                       {/* CONTACT */}

//                       <div>

//                         <label className={labelClass}>
//                           Contact Number
//                         </label>

//                         <input
//                           name="contact"
//                           type="tel"
//                           value={storeInfo.contact}
//                           onChange={onChangeHandler}
//                           placeholder="Enter contact number"
//                           className={inputClass}
//                           required
//                         />

//                       </div>

//                       {/* DESCRIPTION */}

//                       <div className="md:col-span-2">

//                         <label className={labelClass}>
//                           Store Description
//                         </label>

//                         <textarea
//                           name="description"
//                           rows={4}
//                           value={storeInfo.description}
//                           onChange={onChangeHandler}
//                           placeholder="Describe your store and the products you sell..."
//                           className={`${inputClass} resize-none`}
//                           required
//                         />

//                       </div>

//                       {/* ADDRESS */}

//                       <div className="md:col-span-2">

//                         <label className={labelClass}>
//                           Business Address
//                         </label>

//                         <textarea
//                           name="address"
//                           rows={3}
//                           value={storeInfo.address}
//                           onChange={onChangeHandler}
//                           placeholder="Enter complete business address"
//                           className={`${inputClass} resize-none`}
//                           required
//                         />

//                       </div>

//                     </div>

//                   </div>

//                 </div>

//                 {/* FORM FOOTER */}

//                 <div className="px-5 sm:px-8 py-5 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

//                   <p className="text-xs sm:text-sm text-slate-500">
//                     Your store will be reviewed by our admin team.
//                   </p>

//                   <button
//                     type="submit"
//                     disabled={submitting}
//                     className="w-full sm:w-auto min-w-40 bg-slate-800 text-white px-8 py-3 rounded-lg text-sm font-medium hover:bg-slate-900 active:scale-[0.98] transition disabled:opacity-50 disabled:cursor-not-allowed"
//                   >

//                     {submitting
//                       ? "Submitting..."
//                       : "Submit Application"}

//                   </button>

//                 </div>

//               </form>

//             </div>

//             {/* BOTTOM NOTE */}

//             <p className="text-center text-xs text-slate-400 mt-6">
//               By submitting, you agree to provide accurate
//               business information for verification.
//             </p>

//           </div>

//         </main>

//       ) : status === "rejected"(

//         /* ==================================
//            PENDING / REJECTED APPLICATION
//         ================================== */

//         <main className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 py-12">

//           <div className="w-full max-w-xl bg-white border border-slate-200 rounded-xl sm:rounded-2xl shadow-sm p-6 sm:p-10 text-center">

//             <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-6">

//               <span className="text-2xl text-slate-600">
//                 {status === "rejected" ? "!" : "…"}
//               </span>

//             </div>

//             <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">
//               Seller Application
//             </p>

//             <h1 className="text-xl sm:text-2xl font-semibold text-slate-800">
//               {status === "rejected"
//                 ? "Application Rejected"
//                 : "Application Under Review"}
//             </h1>

//             <p className="text-sm sm:text-base text-slate-500 leading-relaxed mt-3">
//               {message}
//             </p>

//             <div className="mt-7 pt-5 border-t border-slate-100">

//               <p className="text-xs text-slate-400">
//                 GoCart Seller Registration
//               </p>

//             </div>

//           </div>

//         </main>

//       )}

//     </div>
//   );
// }


"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import Loading from "@/components/Loading";
import { useUser } from "@clerk/nextjs";
import axios from "axios";
import { upload } from "@imagekit/next";
import { assets } from "@/assets/assets";
import { useRouter } from "next/navigation";

export default function CreateStorePage() {
  // ==========================================
  // 1. STATE MANAGEMENT
  // ==========================================

  const router = useRouter();
  const { user, isLoaded } = useUser();

  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const [storeInfo, setStoreInfo] = useState({
    name: "",
    username: "",
    description: "",
    email: "",
    contact: "",
    address: "",
    image: "",
  });

  // Selected logo File
  const [logoFile, setLogoFile] = useState(null);

  // Temporary logo preview URL
  const [imagePreview, setImagePreview] = useState("");

  // ==========================================
  // 2. IMAGE SOURCE
  // ==========================================

  const existingLogo =
    typeof storeInfo.image === "string" &&
    storeInfo.image.trim() !== ""
      ? storeInfo.image.trim()
      : null;

  const logoSrc = imagePreview || existingLogo;

  // ==========================================
  // 3. IMAGE PREVIEW MANAGEMENT
  // ==========================================

  useEffect(() => {
    if (!logoFile) {
      setImagePreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(logoFile);

    setImagePreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [logoFile]);

  // ==========================================
  // 4. FORM INPUT HANDLER
  // ==========================================

  const onChangeHandler = (e) => {
    const { name, value } = e.target;

    setStoreInfo((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==========================================
  // 5. FETCH SELLER REGISTRATION STATUS
  // ==========================================

  const fetchSellerStatus = useCallback(async () => {
    try {
      const { data } = await axios.get("/api/store/create");

      const sellerStatus = (
        data.status || "not registered"
      ).toLowerCase();

      if (sellerStatus !== "not registered") {
        setAlreadySubmitted(true);
        setStatus(sellerStatus);

        if (sellerStatus === "approved") {
          setMessage("Your store has been approved!");
          router.replace("/store");
        } else if (sellerStatus === "rejected") {
          setMessage(
            "Your store request has been rejected. Please contact the admin for more details."
          );
        } else {
          setMessage(
            "Your store application is waiting for admin approval."
          );
        }

        // Populate existing store details
        if (data.store && typeof data.store === "object") {
          const storeImage =
            typeof data.store.imageUrl === "string"
              ? data.store.imageUrl
              : typeof data.store.image === "string"
                ? data.store.image
                : "";

          setStoreInfo((prev) => ({
            ...prev,
            ...data.store,
            image: storeImage || prev.image,
          }));
        }
      } else {
        setAlreadySubmitted(false);
        setStatus("");
        setMessage("");
      }
    } catch (error) {
      console.error("Seller status error:", error);

      toast.error(
        error?.response?.data?.error ||
          error?.response?.data?.message ||
          error.message ||
          "Unable to fetch seller status"
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  // ==========================================
  // 6. CLERK AUTHENTICATION
  // ==========================================

  useEffect(() => {
    if (!isLoaded) return;

    if (user) {
      setLoading(true);
      fetchSellerStatus();
    } else {
      setLoading(false);
      setAlreadySubmitted(false);
      setStatus("");
    }
  }, [isLoaded, user, fetchSellerStatus]);

  // ==========================================
  // 7. IMAGEKIT AUTHENTICATION
  // ==========================================

  const authenticator = async () => {
    const response = await fetch("/api/imagekit/auth", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const responseText = await response.text();

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(
        `Invalid ImageKit authentication response. HTTP Status: ${response.status}`
      );
    }

    if (!response.ok) {
      throw new Error(
        data.error || "ImageKit authentication failed"
      );
    }

    if (
      !data.token ||
      !data.expire ||
      !data.signature ||
      !data.publicKey
    ) {
      throw new Error(
        "Incomplete ImageKit authentication response"
      );
    }

    return data;
  };

  // ==========================================
  // 8. STORE FORM SUBMISSION
  // ==========================================

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    if (submitting) return;

    if (!user) {
      throw new Error("Please login to continue");
    }

    // Validate logo
    if (!(logoFile instanceof File)) {
      throw new Error("Please select your store logo");
    }

    // Validate file type
    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp",
    ];

    if (!allowedTypes.includes(logoFile.type)) {
      throw new Error(
        "Please select PNG, JPG or WEBP image"
      );
    }

    // Validate file size
    if (logoFile.size > 5 * 1024 * 1024) {
      throw new Error("Image size must be below 5 MB");
    }

    setSubmitting(true);

    try {
      // STEP 1: Get ImageKit authentication

      const authParams = await authenticator();

      // STEP 2: Upload image to ImageKit

      const uploadedImage = await upload({
        ...authParams,
        file: logoFile,
        fileName: logoFile.name,
        folder: "/logos",
        useUniqueFileName: true,
      });

      const imageUrl = uploadedImage.url;
      const imageFileId = uploadedImage.fileId;

      if (
        typeof imageUrl !== "string" ||
        !imageUrl.trim() ||
        typeof imageFileId !== "string" ||
        !imageFileId.trim()
      ) {
        throw new Error(
          "ImageKit did not return valid image information"
        );
      }

      // STEP 3: Create FormData

      const formData = new FormData();

      formData.append("name", storeInfo.name.trim());
      formData.append("username", storeInfo.username.trim());
      formData.append(
        "description",
        storeInfo.description.trim()
      );
      formData.append("email", storeInfo.email.trim());
      formData.append("contact", storeInfo.contact.trim());
      formData.append("address", storeInfo.address.trim());

      formData.append("imageUrl", imageUrl);
      formData.append("imageFileId", imageFileId);

      // STEP 4: Send store details to backend

      const { data } = await axios.post(
        "/api/store/create",
        formData
      );

      // STEP 5: Update local store information

      setStoreInfo((prev) => ({
        ...prev,
        image: imageUrl,
      }));

      // STEP 6: Clear selected local file

      setLogoFile(null);

      // STEP 7: Refresh application status

      await fetchSellerStatus();

      return data;
    } catch (error) {
      console.error("Store submission error:", error);

      throw new Error(
        error?.response?.data?.error ||
          error?.response?.data?.message ||
          error.message ||
          "Something went wrong"
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // 9. COMMON INPUT STYLING
  // ==========================================

  const inputClass =
    "w-full bg-white border border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-700 placeholder:text-slate-400 outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100";

  const labelClass =
    "block text-sm font-medium text-slate-700 mb-2";

  // ==========================================
  // 10. LOADING STATE
  // ==========================================

  if (!isLoaded || (user && loading)) {
    return <Loading />;
  }

  // ==========================================
  // 11. LOGIN CHECK
  // ==========================================

  if (!user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-5 bg-slate-50">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-800">
            Please Login to Continue
          </h1>

          <p className="text-slate-500 mt-2 text-sm sm:text-base">
            Login to register your store on GoCart.
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // 12. APPROVED SELLER REDIRECT
  // ==========================================

  if (status === "approved") {
    return <Loading />;
  }

  // ==========================================
  // 13. MAIN UI
  // ==========================================

  return (
    <div className="min-h-screen bg-slate-50 w-full">
      {!alreadySubmitted ? (
        /* ==================================
           SELLER REGISTRATION FORM
        ================================== */

        <main className="px-4 sm:px-6 py-8 sm:py-12 lg:py-16">
          <div className="max-w-5xl mx-auto">

            {/* PAGE HEADING */}

            <div className="mb-8 sm:mb-10">
              <p className="text-xs sm:text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">
                Seller Registration
              </p>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-800">
                Create Your{" "}
                <span className="text-slate-500">
                  Store
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-500 mt-3 max-w-2xl leading-relaxed">
                Join GoCart as a seller. Provide your store
                information below to submit your application
                for admin verification.
              </p>
            </div>

            {/* FORM CARD */}

            <div className="bg-white border border-slate-200 rounded-xl sm:rounded-2xl shadow-sm overflow-hidden">
              <form
                onSubmit={(e) =>
                  toast.promise(onSubmitHandler(e), {
                    loading:
                      "Uploading logo and submitting store...",
                    success:
                      "Store submitted successfully!",
                    error: (error) =>
                      error.message || "Something went wrong",
                  })
                }
              >

                {/* CARD HEADER */}

                <div className="px-5 sm:px-8 py-5 sm:py-6 border-b border-slate-100">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-800">
                    Store Information
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Enter your business details accurately.
                  </p>
                </div>

                {/* FORM BODY */}

                <div className="p-5 sm:p-8 space-y-7">

                  {/* STORE LOGO */}

                  <div>
                    <label className={labelClass}>
                      Store Logo
                    </label>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">

                      {/* LOGO PREVIEW */}

                      <label
                        htmlFor="store-logo"
                        className="w-32 h-32 sm:w-36 sm:h-36 shrink-0 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-slate-400 flex items-center justify-center overflow-hidden cursor-pointer transition"
                      >
                        {logoSrc ? (
                          <Image
                            src={logoSrc}
                            alt="Store logo preview"
                            width={144}
                            height={144}
                            unoptimized
                            className="w-full h-full object-contain p-3"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                            <span className="text-3xl">
                              +
                            </span>

                            <span className="text-xs font-medium">
                              Upload Logo
                            </span>
                          </div>
                        )}
                      </label>

                      {/* FILE UPLOAD */}

                      <div className="space-y-2">
                        <label
                          htmlFor="store-logo"
                          className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-slate-800 text-white text-sm font-medium cursor-pointer hover:bg-slate-900 transition"
                        >
                          Choose Logo
                        </label>

                        <input
                          id="store-logo"
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            setLogoFile(
                              e.target.files?.[0] || null
                            );
                            e.target.value = "";
                          }}
                        />

                        <p className="text-xs sm:text-sm text-slate-500">
                          Upload your store logo.
                        </p>

                        <p className="text-xs text-slate-400">
                          PNG, JPG or WEBP · Maximum 5 MB
                        </p>

                        {logoFile && (
                          <p className="text-xs text-slate-600 font-medium break-all">
                            Selected: {logoFile.name}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-100" />

                  {/* BUSINESS DETAILS */}

                  <div>
                    <h3 className="text-base font-semibold text-slate-800 mb-5">
                      Business Details
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">

                      {/* USERNAME */}

                      <div>
                        <label className={labelClass}>
                          Store Username
                        </label>

                        <input
                          name="username"
                          type="text"
                          value={storeInfo.username}
                          onChange={onChangeHandler}
                          placeholder="Enter store username"
                          className={inputClass}
                          required
                        />
                      </div>

                      {/* STORE NAME */}

                      <div>
                        <label className={labelClass}>
                          Store Name
                        </label>

                        <input
                          name="name"
                          type="text"
                          value={storeInfo.name}
                          onChange={onChangeHandler}
                          placeholder="Enter store name"
                          className={inputClass}
                          required
                        />
                      </div>

                      {/* EMAIL */}

                      <div>
                        <label className={labelClass}>
                          Business Email
                        </label>

                        <input
                          name="email"
                          type="email"
                          value={storeInfo.email}
                          onChange={onChangeHandler}
                          placeholder="Enter business email"
                          className={inputClass}
                          required
                        />
                      </div>

                      {/* CONTACT */}

                      <div>
                        <label className={labelClass}>
                          Contact Number
                        </label>

                        <input
                          name="contact"
                          type="tel"
                          value={storeInfo.contact}
                          onChange={onChangeHandler}
                          placeholder="Enter contact number"
                          className={inputClass}
                          required
                        />
                      </div>

                      {/* DESCRIPTION */}

                      <div className="md:col-span-2">
                        <label className={labelClass}>
                          Store Description
                        </label>

                        <textarea
                          name="description"
                          rows={4}
                          value={storeInfo.description}
                          onChange={onChangeHandler}
                          placeholder="Describe your store and the products you sell..."
                          className={`${inputClass} resize-none`}
                          required
                        />
                      </div>

                      {/* ADDRESS */}

                      <div className="md:col-span-2">
                        <label className={labelClass}>
                          Business Address
                        </label>

                        <textarea
                          name="address"
                          rows={3}
                          value={storeInfo.address}
                          onChange={onChangeHandler}
                          placeholder="Enter complete business address"
                          className={`${inputClass} resize-none`}
                          required
                        />
                      </div>

                    </div>
                  </div>
                </div>

                {/* FORM FOOTER */}

                <div className="px-5 sm:px-8 py-5 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <p className="text-xs sm:text-sm text-slate-500">
                    Your store will be reviewed by our admin team.
                  </p>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto min-w-40 bg-slate-800 text-white px-8 py-3 rounded-lg text-sm font-medium hover:bg-slate-900 active:scale-[0.98] transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting
                      ? "Submitting..."
                      : "Submit Application"}
                  </button>
                </div>

              </form>
            </div>

            {/* BOTTOM NOTE */}

            <p className="text-center text-xs text-slate-400 mt-6">
              By submitting, you agree to provide accurate
              business information for verification.
            </p>

          </div>
        </main>
      ) : (
        /* ==================================
           PENDING / REJECTED APPLICATION
        ================================== */

        <main className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 py-12">
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-xl sm:rounded-2xl shadow-sm p-6 sm:p-10 text-center">

            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-6">
              <span className="text-2xl text-slate-600">
                {status === "rejected" ? "!" : "…"}
              </span>
            </div>

            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">
              Seller Application
            </p>

            <h1 className="text-xl sm:text-2xl font-semibold text-slate-800">
              {status === "rejected"
                ? "Application Rejected"
                : "Application Under Review"}
            </h1>

            <p className="text-sm sm:text-base text-slate-500 leading-relaxed mt-3">
              {message}
            </p>

            <div className="mt-7 pt-5 border-t border-slate-100">
              <p className="text-xs text-slate-400">
                GoCart Seller Registration
              </p>
            </div>

          </div>
        </main>
      )}
    </div>
  );
}
