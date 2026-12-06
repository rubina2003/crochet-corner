import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';

export default function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    document.title = 'Contact | Crochet Corner';
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setSubmitting(true);

    try {
      const data = await apiFetch('/contact.php', {
        method: 'POST',
        body: {
          full_name: fullName,
          email,
          message,
        },
      });
      setFeedback({
        type: 'success',
        text: data?.message || 'Thank you for reaching out!',
      });
      setFullName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="contact-section">
      <h1>Contact Us</h1>
      <p>
        If you have any questions or need further information, feel free to
        reach out to us!
      </p>

      {feedback.text && (
        <div className={`form-alert ${feedback.type}`}>{feedback.text}</div>
      )}

      <form onSubmit={handleSubmit} className="contact-form">
        <label htmlFor="name">Full Name:</label>
        <input
          type="text"
          id="name"
          name="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />

        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="message">Message:</label>
        <textarea
          id="message"
          name="message"
          rows="5"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />

        <button type="submit" disabled={submitting}>
          {submitting ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </section>
  );
}
