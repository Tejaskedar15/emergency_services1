import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="page" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div style={{
          width: '64px',
          height: '64px',
          background: 'var(--accent)',
          borderRadius: '16px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '2rem',
          marginBottom: '1rem',
          boxShadow: 'var(--shadow-lg)'
        }}>
          +
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: '800', letterSpacing: '-0.025em', marginBottom: '0.5rem' }}>
          Rescue<span style={{ color: 'var(--accent)' }}>Net</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
          Secure Emergency Response System
        </p>
      </div>

      <div className="portal-links">
        <Link to="/user" className="portal-link user">
          <div style={{ fontWeight: '700', fontSize: '1.1rem', marginBottom: '0.25rem' }}>User Portal</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '400' }}>Request an ambulance immediately</div>
        </Link>

        <Link to="/ambulance" className="portal-link ambulance">
          <div style={{ fontWeight: '700', fontSize: '1.1rem', marginBottom: '0.25rem' }}>Ambulance Portal</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '400' }}>Accept and manage rescue requests</div>
        </Link>

        <Link to="/admin" className="portal-link admin">
          <div style={{ fontWeight: '700', fontSize: '1.1rem', marginBottom: '0.25rem' }}>Admin Control</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '400' }}>Monitor system and assign units</div>
        </Link>
      </div>

      <p style={{ textAlign: 'center', marginTop: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)', opacity: 0.7 }}>
        &copy; 2026 RescueNet. Every second counts.
      </p>
    </div>
  );
}
