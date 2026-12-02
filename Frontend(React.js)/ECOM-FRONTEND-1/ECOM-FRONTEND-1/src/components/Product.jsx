
import { useNavigate, useParams } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import AppContext from "../Context/Context";
import axios from "../axios";

const Product = () => {
  const { id } = useParams();

  const { addToCart, removeFromCart, refreshData } =
    useContext(AppContext);

  const [product, setProduct] = useState(null);
  const [imageUrl, setImageUrl] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    let objectUrl;

    const fetchProduct = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8091/api/product/${id}`
        );

        setProduct(response.data);

        const imageResponse = await axios.get(
          `http://localhost:8091/api/product/${id}/image`,
          { responseType: "blob" }
        );

        if (
          imageResponse.data.size > 0 &&
          imageResponse.headers["content-type"]?.startsWith("image/")
        ) {
          objectUrl = URL.createObjectURL(imageResponse.data);
          setImageUrl(objectUrl);
        } else {
          console.error("The image response is empty or is not an image.");
        }
      } catch (error) {
        console.error("Error fetching product or image:", error);
      }
    };

    fetchProduct();

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [id]);

  const deleteProduct = async () => {
    try {
      await axios.delete(
        `http://localhost:8091/api/product/${id}`
      );

      removeFromCart(id);
      alert("Product deleted successfully");

      refreshData();
      navigate("/");
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  };

  const handleEditClick = () => {
    navigate(`/product/update/${id}`);
  };

  const handleAddToCart = () => {
    addToCart(product);
    alert("Product added to cart");
  };

  if (!product) {
    return (
      <h2 className="text-center" style={{ padding: "10rem" }}>
        Loading...
      </h2>
    );
  }

  return (
    <>
      <div className="containers">
        <img
          className="left-column-img"
          src={imageUrl || undefined}
          alt={product.imageName || product.name}
        />

        <div className="right-column">
          <div className="product-description">
            <span>{product.category}</span>

            <h1>{product.name}</h1>

            <h5>{product.brand}</h5>

            <p>{product.description}</p>
          </div>

          <div className="product-price">
            <span>{"$" + product.price}</span>

            <button
              className={`cart-btn ${
                !product.available ? "disabled-btn" : ""
              }`}
              onClick={handleAddToCart}
              disabled={!product.available}
            >
              {product.available ? "Add to cart" : "Out of Stock"}
            </button>

            <h6>
              Stock Available:{" "}
              <i style={{ color: "green", fontWeight: "bold" }}>
                {product.quantity}
              </i>
            </h6>

            <div className="release-date">
              <h6>Product listed on:</h6>
              <i>{product.releaseDate}</i>
            </div>
          </div>

          <div className="update-button">
            <button
              className="btn btn-primary"
              type="button"
              onClick={handleEditClick}
            >
              Update
            </button>

            <button
              className="btn btn-primary"
              type="button"
              onClick={deleteProduct}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Product;
