import { useContext, useState } from "react";
import CartItems from "../Compoments/CartItems/CartItems";
import Checkout from "../Compoments/Checkout/Checkout";
import { AxiosContext } from "../Context/AxiosContext";

const Cart = () => {
  const { cart, handleDeleteFromCart, handleGetCart } = useContext(AxiosContext);
  const [showCheckout, setShowCheckout] = useState(false);

  const getTotalCartAmount = () => {
    if (!cart || cart.length === 0) return "0.00";
    const cartAmount = cart.reduce(
      (total, item) => total + Number(item?.new_price) * item?.quantity,
      0
    );
    return cartAmount.toFixed(2);
  };

  const handleOrderSuccess = (orderData) => {
    // Refresh cart sau khi đặt hàng thành công
    if (handleGetCart) {
      handleGetCart();
    }
    setShowCheckout(false);
  };

  if (showCheckout) {
    return (
      <div>
        <button
          onClick={() => setShowCheckout(false)}
          style={{
            margin: "20px",
            padding: "10px 20px",
            background: "#626262",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          ← Quay lại giỏ hàng
        </button>
        <Checkout
          cart={cart}
          totalAmount={getTotalCartAmount()}
          onOrderSuccess={handleOrderSuccess}
        />
      </div>
    );
  }

  return (
    <div>
      <CartItems
        cart={cart}
        onRemove={handleDeleteFromCart}
        onCheckout={() => setShowCheckout(true)}
        totalAmount={getTotalCartAmount()}
      />
    </div>
  );
};

export default Cart;
