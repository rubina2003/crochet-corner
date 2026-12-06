import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';

export default function ShopPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Shop | Crochet Corner';
    let active = true;

    apiFetch('/categories.php')
      .then((data) => {
        if (active) setCategories(data?.categories ?? []);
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
    <section className="categories" id="categories">
      <h3 className="sub-heading">Shop By Categories</h3>
      <h1 className="heading">Browse Our Unique Crochet Products</h1>

      {loading && <p className="status-message">Loading categories...</p>}
      {error && <p className="status-message error">{error}</p>}

      {!loading && !error && (
        <div className="categories-grid">
          {categories.map((cat) => (
            <div key={cat.id} className="box-container">
              <img src={cat.image} alt={`${cat.name} Category`} />
              <div className="overlay" />
              <Link to={`/shop/${cat.slug}`} className="category-button">
                {cat.name}
              </Link>
            </div>
          ))}
        </div>
      )}

      <div className="icons-container">
        <div className="icons">
          <i className="fas fa-hand-holding-heart" />
          <span>Handmade with Love</span>
        </div>
      </div>
    </section>
  );
}
