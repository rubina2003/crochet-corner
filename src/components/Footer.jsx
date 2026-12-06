import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer>
      <div className="footer-container">
        <div className="footer-section logo-section">
          <img
            src="/images/logo.jpg"
            alt="Crochet Corner Logo"
            className="footer-logo"
          />
          <h3 className="footer-title">Crochet Corner</h3>
        </div>

        <div className="footer-section">
          <h3>Categories</h3>
          <ul>
            <li>
              <Link to="/shop/keychains">Keychains</Link>
            </li>
            <li>
              <Link to="/shop/toys">Amigurumi Toys</Link>
            </li>
            <li>
              <Link to="/shop/bags">Bags &amp; Purses</Link>
            </li>
            <li>
              <Link to="/shop/decors">Home Decors</Link>
            </li>
            <li>
              <Link to="/shop/accessories">Accessories</Link>
            </li>
            <li>
              <Link to="/shop/hats">Hats &amp; Beanies</Link>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Contact</h3>
          <p>Email: info@crochetcorner.com</p>
          <p>Phone: +123 456 7890</p>
          <p>Location: Kathmandu, Nepal</p>
        </div>

        <div className="footer-section social-media">
          <h3>Follow Us</h3>
          <a href="#facebook" onClick={(e) => e.preventDefault()} aria-label="Facebook">
            <i className="fab fa-facebook" />
          </a>
          <a href="#instagram" onClick={(e) => e.preventDefault()} aria-label="Instagram">
            <i className="fab fa-instagram" />
          </a>
          <a href="#tiktok" onClick={(e) => e.preventDefault()} aria-label="TikTok">
            <i className="fab fa-tiktok" />
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2024 Crochet Corner. All rights reserved.</p>
      </div>
    </footer>
  );
}
