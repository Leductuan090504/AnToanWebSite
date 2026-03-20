import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import useAxiosJWT from "../../config/axiosConfig";
import { BASE_URL } from "../../config/utils";
import "./Checkout.css";

const Checkout = ({ cart, totalAmount, onOrderSuccess }) => {
  const user = useSelector((state) => state.auth?.user);
  const getAxiosJWT = useAxiosJWT();
  const axiosJWT = getAxiosJWT();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    shipping_name: user?.userWithoutPassword?.first_name
      ? `${user.userWithoutPassword.first_name} ${user.userWithoutPassword.last_name}`
      : "",
    shipping_phone: "",
    shipping_email: user?.userWithoutPassword?.email || "",
    shipping_address: "",
    shipping_city: "",
    shipping_postal_code: "",
    shipping_notes: "",
    bank_name: "",
    bank_account: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Giới hạn độ dài để tránh DoS
    const maxLengths = {
      shipping_name: 100,
      shipping_phone: 20,
      shipping_email: 100,
      shipping_address: 500,
      shipping_city: 100,
      shipping_postal_code: 20,
      shipping_notes: 500,
      bank_name: 100,
      bank_account: 50,
    };

    if (value.length <= (maxLengths[name] || 500)) {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));

      // Clear error khi user nhập lại
      if (errors[name]) {
        setErrors((prev) => ({
          ...prev,
          [name]: "",
        }));
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.shipping_name.trim()) {
      newErrors.shipping_name = "Vui lòng nhập tên người nhận";
    } else if (formData.shipping_name.trim().length < 2) {
      newErrors.shipping_name = "Tên người nhận phải có ít nhất 2 ký tự";
    }

    if (!formData.shipping_phone.trim()) {
      newErrors.shipping_phone = "Vui lòng nhập số điện thoại";
    } else {
      const phonePattern = /^[0-9\s\+\-\(\)]+$/;
      if (!phonePattern.test(formData.shipping_phone) || formData.shipping_phone.replace(/\D/g, "").length < 10) {
        newErrors.shipping_phone = "Số điện thoại không hợp lệ";
      }
    }

    if (!formData.shipping_email.trim()) {
      newErrors.shipping_email = "Vui lòng nhập email";
    } else {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(formData.shipping_email)) {
        newErrors.shipping_email = "Email không hợp lệ";
      }
    }

    if (!formData.shipping_address.trim()) {
      newErrors.shipping_address = "Vui lòng nhập địa chỉ";
    } else if (formData.shipping_address.trim().length < 10) {
      newErrors.shipping_address = "Địa chỉ phải có ít nhất 10 ký tự";
    }

    if (!formData.shipping_city.trim()) {
      newErrors.shipping_city = "Vui lòng nhập thành phố";
    }

    // Validate bank info (bắt buộc theo yêu cầu)
    if (!formData.bank_name.trim()) {
      newErrors.bank_name = "Vui lòng nhập tên ngân hàng";
    }

    if (!formData.bank_account.trim()) {
      newErrors.bank_account = "Vui lòng nhập số tài khoản";
    } else {
      const accountPattern = /^[0-9\-_/\s]+$/;
      if (!accountPattern.test(formData.bank_account) || formData.bank_account.replace(/\D/g, '').length < 5) {
        newErrors.bank_account = "Số tài khoản không hợp lệ";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user?.accessToken) {
      alert("Bạn cần đăng nhập để đặt hàng");
      navigate("/login");
      return;
    }

    if (!cart || cart.length === 0) {
      alert("Giỏ hàng trống, không thể đặt hàng");
      return;
    }

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const res = await axiosJWT.post(
        `${BASE_URL}/orders`,
        {
          ...formData,
          payment_method: "cash_on_delivery",
        },
        {
          headers: {
            Authorization: `Bearer ${user.accessToken}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      const result = res.data;
      if (result.success) {
        alert(`Đặt hàng thành công! Mã đơn hàng: ${result.data.order_number}`);

        // Gọi callback để cập nhật cart
        if (onOrderSuccess) {
          onOrderSuccess(result.data);
        }

        // Redirect đến trang đơn hàng hoặc trang chủ
        navigate("/");
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Đã xảy ra lỗi khi đặt hàng. Vui lòng thử lại.";
      alert(errorMessage);
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  if (!cart || cart.length === 0) {
    return (
      <div className="checkout-empty">
        <p>Giỏ hàng trống, không thể thanh toán</p>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <div className="checkout-content">
        <div className="checkout-form-section">
          <h2>Thông tin giao hàng</h2>
          <form onSubmit={handleSubmit} className="checkout-form">
            <div className="form-group">
              <label htmlFor="shipping_name">
                Họ và tên người nhận <span className="required">*</span>
              </label>
              <input
                type="text"
                id="shipping_name"
                name="shipping_name"
                value={formData.shipping_name}
                onChange={handleChange}
                className={errors.shipping_name ? "error" : ""}
                placeholder="Nhập họ và tên"
                maxLength={100}
                required
              />
              {errors.shipping_name && (
                <span className="error-text">{errors.shipping_name}</span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="shipping_phone">
                  Số điện thoại <span className="required">*</span>
                </label>
                <input
                  type="tel"
                  id="shipping_phone"
                  name="shipping_phone"
                  value={formData.shipping_phone}
                  onChange={handleChange}
                  className={errors.shipping_phone ? "error" : ""}
                  placeholder="0123456789"
                  maxLength={20}
                  required
                />
                {errors.shipping_phone && (
                  <span className="error-text">{errors.shipping_phone}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="shipping_email">
                  Email <span className="required">*</span>
                </label>
                <input
                  type="email"
                  id="shipping_email"
                  name="shipping_email"
                  value={formData.shipping_email}
                  onChange={handleChange}
                  className={errors.shipping_email ? "error" : ""}
                  placeholder="email@example.com"
                  maxLength={100}
                  required
                />
                {errors.shipping_email && (
                  <span className="error-text">{errors.shipping_email}</span>
                )}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="bank_name">
                  Tên ngân hàng <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="bank_name"
                  name="bank_name"
                  value={formData.bank_name}
                  onChange={handleChange}
                  className={errors.bank_name ? "error" : ""}
                  placeholder="VD: Vietcombank"
                  maxLength={100}
                  required
                />
                {errors.bank_name && (
                  <span className="error-text">{errors.bank_name}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="bank_account">
                  Số tài khoản <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="bank_account"
                  name="bank_account"
                  value={formData.bank_account}
                  onChange={handleChange}
                  className={errors.bank_account ? "error" : ""}
                  placeholder="0123456789"
                  maxLength={50}
                  required
                />
                {errors.bank_account && (
                  <span className="error-text">{errors.bank_account}</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="shipping_address">
                Địa chỉ <span className="required">*</span>
              </label>
              <input
                type="text"
                id="shipping_address"
                name="shipping_address"
                value={formData.shipping_address}
                onChange={handleChange}
                className={errors.shipping_address ? "error" : ""}
                placeholder="Số nhà, tên đường"
                maxLength={500}
                required
              />
              {errors.shipping_address && (
                <span className="error-text">{errors.shipping_address}</span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="shipping_city">
                  Thành phố <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="shipping_city"
                  name="shipping_city"
                  value={formData.shipping_city}
                  onChange={handleChange}
                  className={errors.shipping_city ? "error" : ""}
                  placeholder="Thành phố"
                  maxLength={100}
                  required
                />
                {errors.shipping_city && (
                  <span className="error-text">{errors.shipping_city}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="shipping_postal_code">Mã bưu điện</label>
                <input
                  type="text"
                  id="shipping_postal_code"
                  name="shipping_postal_code"
                  value={formData.shipping_postal_code}
                  onChange={handleChange}
                  placeholder="000000"
                  maxLength={20}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="shipping_notes">Ghi chú giao hàng</label>
              <textarea
                id="shipping_notes"
                name="shipping_notes"
                value={formData.shipping_notes}
                onChange={handleChange}
                placeholder="Ghi chú thêm cho người giao hàng (tùy chọn)"
                maxLength={500}
                rows={3}
              />
            </div>

            {errors.submit && (
              <div className="error-message">{errors.submit}</div>
            )}

            <button
              type="submit"
              className="checkout-button"
              disabled={loading}
            >
              {loading ? "Đang xử lý..." : `Thanh toán $${totalAmount}`}
            </button>
          </form>
        </div>

        <div className="checkout-summary-section">
          <h2>Đơn hàng của bạn</h2>
          <div className="order-summary">
            {cart.map((item) => (
              <div key={item.id} className="order-item">
                <img
                  src={item.image}
                  alt={item.name}
                  className="order-item-image"
                />
                <div className="order-item-info">
                  <p className="order-item-name">{item.name}</p>
                  <p className="order-item-details">
                    ${item.new_price} x {item.quantity}
                  </p>
                </div>
                <p className="order-item-total">
                  ${(item.new_price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
            <div className="order-total">
              <div className="total-row">
                <span>Tạm tính:</span>
                <span>${totalAmount}</span>
              </div>
              <div className="total-row">
                <span>Phí vận chuyển:</span>
                <span>Miễn phí</span>
              </div>
              <div className="total-row final">
                <span>Tổng cộng:</span>
                <span>${totalAmount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

