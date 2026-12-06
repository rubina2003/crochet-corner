import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import ImageModal from './ImageModal';
import Toast from './Toast';

export default function Layout() {
  return (
    <div className="app-shell">
      <Header />
      <main className="app-main">
        <Outlet />
      </main>
      <Footer />
      <ImageModal />
      <Toast />
    </div>
  );
}
