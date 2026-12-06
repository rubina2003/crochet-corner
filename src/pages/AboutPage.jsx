import { useEffect } from 'react';

export default function AboutPage() {
  useEffect(() => {
    document.title = 'About | Crochet Corner';
  }, []);

  return (
    <section className="aboutpage" id="about">
      <h1>About Crochet Corner</h1>

      <div className="content">
        <p className="heading">Our Story</p>
        <p>
          At Crochet Corner, our journey began with a simple passion for crochet
          and a dream of sharing it with the world. What started as a small idea
          has blossomed into a dedicated business that brings handmade crochet
          creations into homes, wardrobes, and hearts. We believe in the beauty
          of handcrafted work, where each stitch reflects the time, effort, and
          love poured into every piece.
        </p>

        <div className="image">
          <img src="/images/about2.jpg" alt="Our Crochet Story" />
        </div>

        <p className="heading">Our Mission</p>
        <p>
          Our mission is simple: to create high-quality, timeless crochet
          products that add warmth and character to your life. We aim to bring
          people closer to the art of crochet by offering items that are both
          beautiful and functional. Every product in our collection is designed
          to showcase the elegance of crochet and is crafted with durability in
          mind.
        </p>

        <p className="heading">Quality Craftsmanship</p>
        <p>
          At Crochet Corner, quality is at the core of everything we do. Our
          artisans use only the finest materials, ensuring that each product is
          not only beautiful but built to last. From cozy blankets to stylish
          accessories, our collection reflects a harmonious blend of tradition
          and modern design. Each piece is carefully crafted to meet the highest
          standards, making every purchase a meaningful investment.
        </p>

        <div className="image">
          <img src="/images/about1.jpg" alt="Quality Crochet Craftsmanship" />
        </div>

        <p className="heading">Unique and Personal Touch</p>
        <p>
          We understand that crochet is not just a craft; it’s a way of adding
          a personal touch to one’s style and home. That’s why our pieces are
          thoughtfully designed, combining intricate patterns with vibrant
          colors. We strive to make each item unique, and every piece is created
          with care to give you something special that truly stands out.
        </p>

        <p className="heading">Thank You</p>
        <p className="last">
          We are grateful to each of our customers who support our craft and
          allow us to keep creating. Thank you for being a part of our journey
          and for choosing Crochet Corner as your source of handmade crochet
          goods. We hope our products bring warmth, charm, and joy into your
          life, just as they do into ours.
        </p>
      </div>
    </section>
  );
}
