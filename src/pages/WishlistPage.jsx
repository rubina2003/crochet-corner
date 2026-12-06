import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export default function WishlistPage() {
  const { wishlist, addToCart, toggleWishlist, openZoom } = useStore();

  useEffect(() => {
    document.title = 'Wishlist | Crochet Corner';
  }, []);

  async function handleMoveToCart(item) {
    await addToCart(item, 1);
    await toggleWishlist(item);
  }

  return (
    <section className="wishlist-page">
      <h3 className="sub-heading">Saved Items</h3>
      <h1 className="heading">Your Wishlist</h1>

      {wishlist.length === 0 ? (
        <div className="empty-state">
          <i className="far fa-heart" />
          <h2>Your wishlist is empty</h2>
          <p>Tap the heart icon on any crochet piece to save it for later.</p>
          <Link to="/shop" className="btn">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="items wishlist-items">
          <div className="products-grid">
            {wishlist.map((item) => (
              <div key={item.product_id} className="box-container">
                <button
                  type="button"
                  className="card-icon-btn heart-btn wishlisted"
                  aria-label={`Remove ${item.name} from wishlist`}
                  onClick={() => toggleWishlist(item)}
                >
                  <i className="fas fa-heart" />
                </button>

                <button
                  type="button"
                  className="card-icon-btn eye-btn"
                  aria-label={`Zoom ${item.name}`}
                  onClick={() => openZoom(item.image, item.name)}
                >
                  <i className="fas fa-eye" />
                </button>

                <img src={item.image} alt={item.name} />
                <h3>{item.name}</h3>
                <span>
                  NPR {item.price}
                  {item.price_unit ? ` ${item.price_unit}` : ''}
                </span>

                <div className="card-actions">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => handleMoveToCart(item)}
                  >
                    Move to Cart
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => toggleWishlist(item)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
