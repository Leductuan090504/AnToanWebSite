import { useContext } from "react";
import "./ProductDisplay.css";
import star_icon from "../Assets/star_icon.png";
import star_dull_icon from "../Assets/star_dull_icon.png";
import { AxiosContext } from "../../Context/AxiosContext";

const ProductDisplay = (props) => {
  const { product } = props;
  const { handleAddToCart, loading } = useContext(AxiosContext);
  
  return (
    <div className="productdisplay">
      <div className="productdisplay-left">
        <div className="productdisplay-img-list">
          <img src={product?.image} alt="" />
          <img src={product?.image} alt="" />
          <img src={product?.image} alt="" />
          <img src={product?.image} alt="" />
        </div>
        <div className="productdisplay-img">
          <img
            className="productdisplay-main-img"
            src={product?.image}
            alt=""
          />
        </div>
      </div>
      <div className="productdisplay-right">
        <h1>{product?.name}</h1>
        <div className="productdisplay-right-star">
          <img src={star_icon} alt="" />
          <img src={star_icon} alt="" />
          <img src={star_icon} alt="" />
          <img src={star_icon} alt="" />
          <img src={star_dull_icon} alt="" />
          <p>(122)</p>
        </div>
        <div className="productdisplay-right-prices">
          <div className="productdisplay-right-price-old">
            ${product?.old_price}
          </div>
          <div className="productdisplay-right-price-new">
            ${product?.new_price}
          </div>
        </div>
        <div className="productdisplay-right-descripion">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras nec enim
          dignissim, tempus ante in, placerat tellus. Lorem ipsum dolor sit
          amet, consectetur adipiscing elit. Donec ultricies urna nibh, nec
          viverra mauris tempor ac. Phasellus at tellus enim. Fusce sed felis ut
          tortor ornare tincidunt.
        </div>
        <div className="productdisplay-right-size">
          <h1>Select Size</h1>
          <div className="productdisplay-right-sizes">
            <div>S</div>
            <div>M</div>
            <div>L</div>
            <div>XL</div>
            <div>XXL</div>
          </div>
        </div>
        <button
          onClick={() => handleAddToCart(product?.id, 1)}
          disabled={loading}
        >
          {loading ? "ADDING..." : "ADD TO CART"}
        </button>
        <p className="productdisplay-right-category">
          <span>Category :</span>Women, T-shirt, Crop Top
        </p>
        <p className="productdisplay-right-category">
          <span>Tags :</span>Modern, Latest
        </p>
      </div>
    </div>
  );
};

export default ProductDisplay;
