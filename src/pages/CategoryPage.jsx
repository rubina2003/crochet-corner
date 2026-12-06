import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function CategoryPage() {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      apiFetch(`/categories.php?slug=${encodeURIComponent(slug)}`),
      apiFetch(`/products.php?category=${encodeURIComponent(slug)}`),
    ])
      .then(([catData, prodData]) => {
        if (!active) return;
        const cat = catData?.category ?? null;
        setCategory(cat);
        setProducts(prodData?.products ?? []);
        document.title = cat
          ? `${cat.name} | Crochet Corner`
          : 'Shop | Crochet Corner';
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
  }, [slug]);

  if (loading) {
    return (
      <section className="items" id="items">
        <p className="status-message">Loading collection...</p>
      </section>
    );
  }

  if (error || !category) {
    return (
      <section className="items" id="items">
        <div className="quick-links">
          <Link to="/">Home </Link>
          <span>/</span>
          <Link to="/shop"> Shop </Link>
          <span>/ Not Found</span>
        </div>
        <h2>Collection Not Found</h2>
        <p className="category-description">
          {error || 'The requested category could not be found.'}
        </p>
        <div className="empty-state-actions">
          <Link to="/shop" className="btn">
            Back to Shop
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="items" id="items">
      <div className="quick-links">
        <Link to="/">Home</Link>
        <span> / </span>
        <Link to="/shop">Shop</Link>
        <span> / </span>
        <span>{category.name}</span>
      </div>

      <h2>{category.name}</h2>
      <p className="category-description">{category.description}</p>

      <div className="box">
        <div className="products-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
