import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function CartPage() {
  const { user } = useAuth();
  const {
    cart,
    cartTotal,
    updateCartQty,
    removeFromCart,
    clearCart,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const [pastOrders, setPastOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    document.title = 'Shopping Cart | Crochet Corner';
  }, []);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.full_name);
      setCustomerEmail((prev) => prev || user.email);
    }
  }, [user]);

  const loadPastOrders = useCallback(async () => {
    if (!user) {
      setPastOrders([]);
      return;
    }
    setLoadingOrders(true);
    try {
      const data = await apiFetch('/orders.php');
      setPastOrders(data?.orders ?? []);
    } catch {
      // ignore
    } finally {
      setLoadingOrders(false);
    }
  }, [user]);

  useEffect(() => {
    loadPastOrders();
  }, [loadPastOrders]);

  async function handleCheckout(e) {
    e.preventDefault();
    setOrderError('');
    setPlacingOrder(true);

    try {
      const data = await apiFetch('/orders.php', {
        method: 'POST',
        body: {
          customer_name: customerName,
          customer_email: customerEmail,
          phone,
          shipping_address: shippingAddress,
          items: cart.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
          })),
        },
      });

      setConfirmedOrder(data.order);
      await clearCart(false);
      setPhone('');
      setShippingAddress('');
      showToast(`Order #${data.order.id} placed successfully!`);
      if (user) {
        loadPastOrders();
      }
    } catch (err) {
      setOrderError(err.message);
    } finally {
      setPlacingOrder(false);
    }
  }

  return (
    <section className="cart-page">
      <h3 className="sub-heading">Your Basket</h3>
      <h1 className="heading">Shopping Cart</h1>

      {confirmedOrder && (
        <div className="order-confirmation">
          <h2>
            <i className="fas fa-check-circle" /> Order #{confirmedOrder.id}{' '}
            Confirmed!
          </h2>
          <p>
            Thank you, <strong>{confirmedOrder.customer_name}</strong>! We have
            received your order totaling{' '}
            <strong>NPR {confirmedOrder.total_amount}</strong> and will reach out
            at <strong>{confirmedOrder.customer_email}</strong>.
          </p>
        </div>
      )}

      {cart.length === 0 ? (
        <div className="empty-state">
          <i className="fas fa-shopping-bag" />
          <h2>Your shopping cart is empty</h2>
          <p>Browse our handcrafted collections to find something special.</p>
          <Link to="/shop" className="btn">
            Explore Shop
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-panel">
            <div className="cart-items-list">
              {cart.map((item) => (
                <div key={item.product_id} className="cart-item-row">
                  <img src={item.image} alt={item.name} />
                  <div className="cart-item-info">
                    <h3>{item.name}</h3>
                    <p className="cart-item-price">
                      NPR {item.price}
                      {item.price_unit ? ` ${item.price_unit}` : ''}
                    </p>
                  </div>

                  <div className="cart-qty-controls">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() =>
                        updateCartQty(item.product_id, item.quantity - 1)
                      }
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() =>
                        updateCartQty(item.product_id, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>

                  <div className="cart-item-subtotal">
                    NPR {item.price * item.quantity}
                  </div>

                  <button
                    type="button"
                    className="cart-remove-btn"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeFromCart(item.product_id)}
                  >
                    <i className="fas fa-trash" />
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-actions-bar">
              <Link to="/shop" className="btn btn-secondary">
                Continue Shopping
              </Link>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => clearCart(true)}
              >
                Clear Cart
              </button>
            </div>
          </div>

          <aside className="checkout-panel">
            <h2>Checkout Summary</h2>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>NPR {cartTotal}</span>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <span>Free (Kathmandu Valley)</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>NPR {cartTotal}</span>
            </div>

            {orderError && <div className="form-alert error">{orderError}</div>}

            <form onSubmit={handleCheckout} className="checkout-form">
              <label htmlFor="checkout-name">Full Name</label>
              <input
                id="checkout-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />

              <label htmlFor="checkout-email">Email</label>
              <input
                id="checkout-email"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                required
              />

              <label htmlFor="checkout-phone">Phone Number</label>
              <input
                id="checkout-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+977 98XXXXXXXX"
                required
              />

              <label htmlFor="checkout-address">Shipping Address</label>
              <textarea
                id="checkout-address"
                rows="3"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Street, City, Landmark"
                required
              />

              <button
                type="submit"
                className="btn checkout-submit"
                disabled={placingOrder}
              >
                {placingOrder ? 'Placing Order...' : 'Place Order'}
              </button>
            </form>
          </aside>
        </div>
      )}

      {user && (
        <div className="past-orders-section">
          <h2>Your Past Orders</h2>
          {loadingOrders ? (
            <p className="status-message">Loading order history...</p>
          ) : pastOrders.length === 0 ? (
            <p className="status-message">You have not placed any orders yet.</p>
          ) : (
            <div className="past-orders-list">
              {pastOrders.map((order) => (
                <div key={order.id} className="past-order-card">
                  <div className="past-order-header">
                    <span>
                      <strong>Order #{order.id}</strong> &middot;{' '}
                      {new Date(order.created_at).toLocaleDateString()}
                    </span>
                    <span className="order-status-pill">{order.status}</span>
                  </div>
                  <ul className="past-order-items">
                    {order.items.map((oi, idx) => (
                      <li key={idx}>
                        {oi.product_name} &times; {oi.quantity} — NPR{' '}
                        {oi.unit_price * oi.quantity}
                      </li>
                    ))}
                  </ul>
                  <div className="past-order-footer">
                    <span>Ship to: {order.shipping_address}</span>
                    <strong>Total: NPR {order.total_amount}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
