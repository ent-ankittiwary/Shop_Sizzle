"use client";

import { assets } from "@/assets/assets";
import { useAuth } from "@clerk/nextjs";
import axios from "axios";
import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { upload } from "@imagekit/next";

export default function StoreAddProduct() {
  const { getToken } = useAuth();

  // ==========================================
  // 1. STATES
  // ==========================================

  const [images, setImages] = useState({
    1: null,
    2: null,
    3: null,
    4: null,
  });

  const [imagePreviews, setImagePreviews] = useState({});

  const [productInfo, setProductInfo] = useState({
    name: "",
    description: "",
    mrp: "",
    price: "",
    category: "",
  });

  const [loading, setLoading] = useState(false);

  // ==========================================
  // 2. CATEGORIES
  // ==========================================

  const categories = [
    "Electronics",
    "Clothing",
    "Home & Kitchen",
    "Beauty & Health",
    "Toys & Games",
    "Sports & Outdoors",
    "Books & Media",
    "Food & Drink",
    "Hobbies & Crafts",
    "Others",
  ];

  // ==========================================
  // 3. IMAGE SELECTION HANDLER
  // ==========================================

  const onImageChange = (e, key) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    // Validate image type
    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed");
      e.target.value = "";
      return;
    }

    // Validate image size (5 MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB");
      e.target.value = "";
      return;
    }

    // Update selected image
    setImages((prev) => ({
      ...prev,
      [key]: file,
    }));

    // Allow selecting the same image again
    e.target.value = "";
  };

  // ==========================================
  // 4. GENERATE IMAGE PREVIEWS
  // ==========================================

  useEffect(() => {
    const previews = {};

    Object.entries(images).forEach(([key, file]) => {
      if (file instanceof File) {
        previews[key] = URL.createObjectURL(file);
      }
    });

    setImagePreviews(previews);

    // Cleanup temporary preview URLs
    return () => {
      Object.values(previews).forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, [images]);

  // ==========================================
  // 5. UPLOAD IMAGES TO IMAGEKIT
  // ==========================================

  const uploadProductImages = async (files) => {
    const uploadedImages = await Promise.all(
      files.map(async (file) => {
        // STEP 1: Get fresh authentication for each image
        const authResponse = await fetch("/api/imagekit/auth", {
          method: "GET",
          cache: "no-store",
        });

        if (!authResponse.ok) {
          const error = await authResponse.json();

          throw new Error(
            error.error || "ImageKit authentication failed"
          );
        }

        const authParams = await authResponse.json();

        // STEP 2: Upload image directly to ImageKit
        const result = await upload({
          ...authParams,
          file,
          fileName: file.name,
          folder: "/products",
          useUniqueFileName: true,
        });

        if (!result.url || !result.fileId) {
          throw new Error(`Upload failed for ${file.name}`);
        }

        // STEP 3: Return uploaded image details
        return {
          url: result.url,
          fileId: result.fileId,
        };
      })
    );

    return uploadedImages;
  };

  // ==========================================
  // 6. PRODUCT INPUT HANDLER
  // ==========================================

  const onChangeHandler = (e) => {
    const { name, value } = e.target;

    setProductInfo((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==========================================
  // 7. SUBMIT PRODUCT
  // ==========================================

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    if (loading) return;

    let toastId;

    try {
      // STEP 1: Collect selected image files
      const selectedImages = Object.values(images).filter(
        (file) => file instanceof File
      );

      if (selectedImages.length === 0) {
        toast.error("Please select at least one product image");
        return;
      }

      // STEP 2: Validate product information
      const mrp = Number(productInfo.mrp);
      const price = Number(productInfo.price);

      if (
        !productInfo.name.trim() ||
        !productInfo.description.trim() ||
        !productInfo.category ||
        !Number.isFinite(mrp) ||
        !Number.isFinite(price) ||
        mrp <= 0 ||
        price <= 0 ||
        price > mrp
      ) {
        toast.error("Please enter valid product details");
        return;
      }

      setLoading(true);

      // STEP 3: Upload images to ImageKit
      toastId = toast.loading("Uploading product images...");

      const uploadedImages = await uploadProductImages(
        selectedImages
      );

      // STEP 4: Extract permanent ImageKit URLs
      const imageUrls = uploadedImages.map(
        (image) => image.url
      );

      // STEP 5: Get Clerk authentication token
      toast.loading("Saving product details...", {
        id: toastId,
      });

      const token = await getToken();

      if (!token) {
        throw new Error("Authentication token not found");
      }

      // STEP 6: Prepare JSON payload
      const payload = {
        name: productInfo.name.trim(),
        description: productInfo.description.trim(),
        mrp,
        price,
        category: productInfo.category,
        images: imageUrls,
      };

      // STEP 7: Send product details to backend
      const { data } = await axios.post(
        "/api/store/product",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      // STEP 8: Show success message
      toast.success(
        data.message || "Product added successfully",
        { id: toastId }
      );

      // STEP 9: Reset form after successful database save
      setProductInfo({
        name: "",
        description: "",
        mrp: "",
        price: "",
        category: "",
      });

      setImages({
        1: null,
        2: null,
        3: null,
        4: null,
      });

    } catch (error) {
      console.error("Add Product Error:", error);

      toast.error(
        error?.response?.data?.error ||
          error.message ||
          "Something went wrong",
        { id: toastId }
      );

    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 8. UI
  // ==========================================

  return (
    <form
      onSubmit={onSubmitHandler}
      className="text-slate-500 mb-28"
    >
      <h1 className="text-2xl">
        Add New{" "}
        <span className="text-slate-800 font-medium">
          Products
        </span>
      </h1>

      <p className="mt-7">Product Images</p>

      {/* PRODUCT IMAGES */}

      <div className="flex flex-wrap gap-3 mt-4">
        {Object.keys(images).map((key) => (
          <label key={key} htmlFor={`images${key}`}>
            <Image
              width={300}
              height={300}
              className="h-15 w-auto border border-slate-200 rounded cursor-pointer"
              src={
                imagePreviews[key] || assets.upload_area
              }
              alt={`Product image ${key}`}
              unoptimized
            />

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              id={`images${key}`}
              onChange={(e) => onImageChange(e, key)}
              hidden
              disabled={loading}
            />
          </label>
        ))}
      </div>

      {/* PRODUCT NAME */}

      <label className="flex flex-col gap-2 my-6">
        Name

        <input
          type="text"
          name="name"
          onChange={onChangeHandler}
          value={productInfo.name}
          placeholder="Enter product name"
          className="w-full max-w-sm p-2 px-4 outline-none border border-slate-200 rounded"
          required
          disabled={loading}
        />
      </label>

      {/* DESCRIPTION */}

      <label className="flex flex-col gap-2 my-6">
        Description

        <textarea
          name="description"
          onChange={onChangeHandler}
          value={productInfo.description}
          placeholder="Enter product description"
          rows={5}
          className="w-full max-w-sm p-2 px-4 outline-none border border-slate-200 rounded resize-none"
          required
          disabled={loading}
        />
      </label>

      {/* PRODUCT PRICES */}

      <div className="flex flex-wrap gap-5">
        <label className="flex flex-col gap-2">
          Actual Price ($)

          <input
            type="number"
            name="mrp"
            min="0.01"
            step="0.01"
            onChange={onChangeHandler}
            value={productInfo.mrp}
            placeholder="0"
            className="w-full max-w-45 p-2 px-4 outline-none border border-slate-200 rounded"
            required
            disabled={loading}
          />
        </label>

        <label className="flex flex-col gap-2">
          Offer Price ($)

          <input
            type="number"
            name="price"
            min="0.01"
            step="0.01"
            onChange={onChangeHandler}
            value={productInfo.price}
            placeholder="0"
            className="w-full max-w-45 p-2 px-4 outline-none border border-slate-200 rounded"
            required
            disabled={loading}
          />
        </label>
      </div>

      {/* PRODUCT CATEGORY */}

      <select
        name="category"
        onChange={onChangeHandler}
        value={productInfo.category}
        className="w-full max-w-sm p-2 px-4 my-6 outline-none border border-slate-200 rounded"
        required
        disabled={loading}
      >
        <option value="">Select a category</option>

        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>

      <br />

      {/* SUBMIT BUTTON */}

      <button
        type="submit"
        disabled={loading}
        className="bg-slate-800 text-white px-6 mt-7 py-2 hover:bg-slate-900 rounded transition disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? "Adding Product..." : "Add Product"}
      </button>
    </form>
  );
}
