import "./CartItems.css";
import remove_icon from "../Assets/cart_cross_icon.png";

const CartItems = ({ cart, onRemove, onCheckout, totalAmount }) => {
  const getTotalCartAmount = () => {
    if (!cart || cart.length === 0) return 0;
    const cartAmount = cart.reduce(
      (total, item) => total + Number(item?.new_price) * item?.quantity,
      0
    );
    return cartAmount.toFixed(2);
  };
  
  const handleCheckout = () => {
    if (!cart || cart.length === 0) {
      alert("Giỏ hàng trống, không thể thanh toán");
      return;
    }
    if (onCheckout) {
      onCheckout();
    }
  };
  
  return (
    <div className="cartitems">
      <div className="cartitems-format-main">
        <p>Product</p>
        <p>Title</p>
        <p>Price</p>
        <p>Quatity</p>
        <p>Total</p>
        <p>Remove</p>
      </div>
      <hr />
      {cart && cart.length > 0 ? (
        cart.map((item) => (
          <div key={item?.id}>
            <div className="cartitems-format cartitems-format-main">
              <img src={item?.image} alt="" className="cartitems-product-icon" />
              <p>{item?.name}</p>
              <p>${item?.new_price}</p>
              <button className="cartitems-quatity">{item?.quantity}</button>
              <p>${Number(item?.new_price * item?.quantity).toFixed(2)}</p>
              <img
                className="cartitems-remove-icon"
                src={remove_icon}
                onClick={() => onRemove(item?.id)}
                alt=""
              />
            </div>
            <hr />
          </div>
        ))
      ) : (
        <div style={{ textAlign: "center", marginTop: "1rem" }}>
          <p>Your cart is empty</p>
        </div>
      )}
      <div className="cartitems-down">
        <div className="cartitems-total">
          <h1>Cart Total</h1>
          <div>
            <div className="cartitems-total-item">
              <p>Subtotal</p>
              <p>${getTotalCartAmount()}</p>
            </div>
            <hr />
            <div className="cartitems-total-item">
              <p>Shipping Free</p>
              <p>Free</p>
            </div>
            <hr />
            <div className="cartitems-total-item">
              <p>Total</p>
              <p>${getTotalCartAmount()}</p>
            </div>
          </div>
          <button onClick={handleCheckout}>PROCEED TO CHECKOUT</button>
        </div>
        <div className="cartitems-promocode">
          <p>If you have a promo code, Enter it here</p>
          <div className="cartitems-promobox">
            <input type="text" placeholder="Promo code" />
            <button>Submit</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItems;
