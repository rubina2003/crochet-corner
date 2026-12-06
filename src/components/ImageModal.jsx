import { useEffect } from 'react';
import { useStore } from '../context/StoreContext';

export default function ImageModal() {
  const { zoomedImage, closeZoom } = useStore();

  useEffect(() => {
    if (!zoomedImage) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        closeZoom();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomedImage, closeZoom]);

  if (!zoomedImage) {
    return null;
  }

  return (
    <div
      id="zoom-modal"
      className="modal open"
      role="dialog"
      aria-modal="true"
      aria-label={zoomedImage.alt}
      onClick={closeZoom}
    >
      <button
        type="button"
        className="close"
        aria-label="Close preview"
        onClick={closeZoom}
      >
        &times;
      </button>
      <img
        id="zoomed-image"
        className="modal-content"
        src={zoomedImage.src}
        alt={zoomedImage.alt}
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}
