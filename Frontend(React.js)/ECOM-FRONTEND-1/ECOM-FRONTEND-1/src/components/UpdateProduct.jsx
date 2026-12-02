
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "../axios";

const UpdateProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState({
    name: "",
    brand: "",
    description: "",
    price: "",
    category: "",
    quantity: 0,
    releaseDate: "",
    available: true,
  });

  const [image, setImage] = useState(null);
  const [currentImage, setCurrentImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch existing product details
  useEffect(() => {
    let imageObjectUrl;

    const fetchProduct = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8091/api/product/${id}`
        );

        const data = response.data;

        setProduct({
          name: data.name ?? "",
          brand: data.brand ?? "",
          description: data.description ?? "",
          price: data.price ?? "",
          category: data.category ?? "",
          quantity: data.quantity ?? 0,
          releaseDate: data.releaseDate
            ? String(data.releaseDate).substring(0, 10)
            : "",
          available: data.available ?? true,
        });

        // Load current product image
        try {
          const imageResponse = await axios.get(
            `http://localhost:8091/api/product/${id}/image`,
            { responseType: "blob" }
          );

          if (
            imageResponse.data.size > 0 &&
            imageResponse.headers["content-type"]?.startsWith("image/")
          ) {
            imageObjectUrl = URL.createObjectURL(imageResponse.data);
            setCurrentImage(imageObjectUrl);
          }
        } catch (imageError) {
          console.error("Could not load current image:", imageError);
        }
      } catch (error) {
        console.error("Error fetching product:", error);
        alert("Could not load product details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();

    return () => {
      if (imageObjectUrl) {
        URL.revokeObjectURL(imageObjectUrl);
      }
    };
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setProduct((previousProduct) => ({
      ...previousProduct,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const selectedImage = e.target.files?.[0];
    if (selectedImage) {
      setImage(selectedImage);
    }
  };

  const submitHandler = async (event) => {
    event.preventDefault();

    const formData = new FormData();

    const updatedProduct = {
      ...product,
      price: product.price === "" ? "" : Number(product.price),
      quantity: Number(product.quantity),
    };

    formData.append(
      "product",
      new Blob([JSON.stringify(updatedProduct)], {
        type: "application/json",
      })
    );

    // Only attach an image if the user selected a new one.
    if (image) {
      formData.append("imageFile", image);
    }

    try {
      setSubmitting(true);

      await axios.put(
        `http://localhost:8091/api/product/${id}`,
        formData
      );

      alert("Product updated successfully!");
      navigate(`/product/${id}`);
    } catch (error) {
      console.error("Error updating product:", error);
      console.error("Backend response:", error.response?.data);

      alert(
        error.response?.data?.message ||
          (typeof error.response?.data === "string"
            ? error.response.data
            : "Product update failed. Check your backend endpoint.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <h3 className="text-center" style={{ padding: "5rem" }}>
        Loading product details...
      </h3>
    );
  }

  return (
    <div className="container">
      <div className="center-container">
        <form className="row g-3 pt-5" onSubmit={submitHandler}>
          <div className="col-12">
            <h2>Update Product</h2>
            <p>Product ID: {id}</p>
          </div>

          <div className="col-md-6">
            <label className="form-label">
              <h6>Name</h6>
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="Product Name"
              name="name"
              value={product.name}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">
              <h6>Brand</h6>
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter your Brand"
              name="brand"
              value={product.brand}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="col-12">
            <label className="form-label">
              <h6>Description</h6>
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="Add product description"
              name="description"
              value={product.description}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="col-md-5">
            <label className="form-label">
              <h6>Price</h6>
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="form-control"
              placeholder="Eg: 1000"
              name="price"
              value={product.price}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">
              <h6>Category</h6>
            </label>
            <select
              className="form-select"
              name="category"
              value={product.category}
              onChange={handleInputChange}
              required
            >
              <option value="">Select category</option>
              <option value="Laptop">Laptop</option>
              <option value="Headphone">Headphone</option>
              <option value="Mobile">Mobile</option>
              <option value="Electronics">Electronics</option>
              <option value="Toys">Toys</option>
              <option value="Fashion">Fashion</option>
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label">
              <h6>Stock Quantity</h6>
            </label>
            <input
              type="number"
              min="0"
              className="form-control"
              placeholder="Stock Remaining"
              name="quantity"
              value={product.quantity}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">
              <h6>Release Date</h6>
            </label>
            <input
              type="date"
              className="form-control"
              name="releaseDate"
              value={product.releaseDate}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">
              <h6>New Image (Optional)</h6>
            </label>
            <input
              className="form-control"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />
          </div>

          {currentImage && (
            <div className="col-12">
              <label className="form-label">
                <h6>Current Image</h6>
              </label>
              <div>
                <img
                  src={currentImage}
                  alt={product.name}
                  style={{
                    width: "180px",
                    height: "180px",
                    objectFit: "contain",
                  }}
                />
              </div>
            </div>
          )}

          {image && (
            <div className="col-12">
              <p>Selected new image: {image.name}</p>
            </div>
          )}

          <div className="col-12">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                name="available"
                id="available"
                checked={product.available}
                onChange={(e) =>
                  setProduct((previousProduct) => ({
                    ...previousProduct,
                    available: e.target.checked,
                  }))
                }
              />
              <label
                className="form-check-label"
                htmlFor="available"
              >
                Product Available
              </label>
            </div>
          </div>

          <div className="col-12">
            <button
              type="submit"
              className="btn btn-primary me-2"
              disabled={submitting}
            >
              {submitting ? "Updating..." : "Update Product"}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(`/product/${id}`)}
              disabled={submitting}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateProduct;
