import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isWishlisted, openZoom } = useStore();
  const wishlisted = isWishlisted(product.id);

  const formattedPrice = product.price_unit
    ? `NPR ${product.price} ${product.price_unit}`
    : `NPR ${product.price}`;

  async function handleBuyNow() {
    await addToCart(product, 1);
    navigate('/cart');
  }

  return (
    <div className="box-container">
      <button
        type="button"
        className={`card-icon-btn heart-btn${wishlisted ? ' wishlisted' : ''}`}
        aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        onClick={() => toggleWishlist(product)}
      >
        <i className="fas fa-heart" />
      </button>

      <button
        type="button"
        className="card-icon-btn eye-btn"
        aria-label={`Zoom ${product.name}`}
        onClick={() => openZoom(product.image, product.name)}
      >
        <i className="fas fa-eye" />
      </button>

      <img src={product.image} alt={product.name} loading="lazy" />
      <h3>{product.name}</h3>
      <span>{formattedPrice}</span>

      <div className="card-actions">
        <button
          type="button"
          className="btn"
          onClick={() => addToCart(product, 1)}
        >
          Add To Cart
        </button>
        <button type="button" className="btn" onClick={handleBuyNow}>
          Buy Now
        </button>
      </div>
    </div>
  );
}
