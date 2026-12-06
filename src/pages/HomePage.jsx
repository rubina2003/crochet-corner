import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [homeCategories, setHomeCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Crochet Corner';
    let active = true;

    Promise.all([
      apiFetch('/products.php?featured=1'),
      apiFetch('/categories.php?featured=1'),
    ])
      .then(([prodData, catData]) => {
        if (!active) return;
        setFeaturedProducts(prodData?.products ?? []);
        setHomeCategories(catData?.categories ?? []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="home" id="home">
        <div className="content">
          <h3>Handmade with Love</h3>
          <span>Stitching Quality into Every Piece</span>
          <p>
            Welcome to Crochet Corner! Our handcrafted crochet products combine
            beauty and durability, offering unique designs that bring warmth and
            charm to your life. Experience the perfect blend of craftsmanship and
            creativity in every piece!
          </p>
          <a href="#categories" className="btn">
            Explore Now
          </a>
        </div>
      </section>

      <section className="items" id="items">
        <h3 className="sub-heading">Featured Products</h3>
        <h1 className="heading">Our Best Sellers</h1>

        {loading && <p className="status-message">Loading featured products...</p>}
        {error && <p className="status-message error">{error}</p>}

        {!loading && !error && (
          <div className="products-grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="categories" id="categories">
        <h3 className="sub-heading">Product Categories</h3>
        <h1 className="heading">Explore Our Collections</h1>

        <div className="categories-grid">
          {homeCategories.map((cat) => (
            <div key={cat.id} className="box-container">
              <img src={cat.image} alt={`${cat.name} Category`} />
              <div className="overlay" />
              <Link to={`/shop/${cat.slug}`} className="category-button">
                {cat.name}
              </Link>
            </div>
          ))}
        </div>

        <div className="categories-cta">
          <Link to="/shop" className="btn">
            Explore All
          </Link>
        </div>
      </section>

      <section className="about" id="about">
        <h3 className="sub-heading">About Us</h3>
        <h1 className="heading">Why choose us?</h1>

        <div className="row">
          <div className="image">
            <img src="/images/about3.avif" alt="Handmade crochet craftsmanship" />
          </div>

          <div className="content">
            <p>
              At <b>Crochet Corner</b>, we celebrate the art of crochet by
              offering a delightful collection of handmade creations that
              reflect our love for this timeless craft. Our mission is to
              provide you with beautifully crafted items that add a personal
              touch to your home and wardrobe. Each piece is thoughtfully
              designed and made with high-quality materials, ensuring both
              beauty and durability. We believe in the joy of handmade goods and
              are excited to share our passion with you.
            </p>
            <Link to="/about" className="btn">
              Read more
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
