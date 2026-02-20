import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import * as userApi from '../../api/userApi';
import { MapPicker, TrackingMap } from '../../components/LeafletMap';

export default function UserDashboard() {
  const { logout } = useAuth();
  const [request, setRequest] = useState(null);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showMapPicker, setShowMapPicker] = useState(false);

  const fetchRequest = async () => {
    try {
      const { data } = await userApi.getMyRequest();
      setRequest(data.request);
    } catch {
      setRequest(null);
    }
  };

  useEffect(() => {
    fetchRequest();
    const id = setInterval(fetchRequest, 3000);
    return () => clearInterval(id);
  }, []);

  const tryGeolocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setShowMapPicker(true);
      return;
    }
    setLoading(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        await updateLocationWithCoords(latitude, longitude);
        setLoading(false);
      },
      () => {
        setError('Location access denied. Please select your location on the map below.');
        setShowMapPicker(true);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const updateLocationWithCoords = async (lat, lng) => {
    setLoading(true);
    setError('');
    try {
      await userApi.updateLocation(lat, lng);
      setLocation({ lat, lng });
      setShowMapPicker(false);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to update location');
    } finally {
      setLoading(false);
    }
  };

  const handleMapPickerSelect = (lat, lng) => {
    updateLocationWithCoords(lat, lng);
  };

  const handleRequestEmergency = async () => {
    if (!location) {
      setError('Please set your location first');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await userApi.requestEmergency(location.lat, location.lng);
      setRequest(data.request);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: '800' }}>RescueNet</h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Help is just a tap away.</p>
        </div>
        <button className="btn btn-ghost" onClick={logout} style={{ fontSize: '0.9rem' }}>Logout</button>
      </header>

      {error && (
        <div className={`alert ${error.includes('blacklisted') ? 'alert-error' : 'alert-error'}`} style={{ borderLeft: '4px solid var(--danger)' }}>
          <div style={{ fontWeight: '700', marginBottom: '0.25rem' }}>Action Required</div>
          {error}
        </div>
      )}

      <section className="card" style={{ background: 'linear-gradient(to bottom right, #ffffff, #fffafa)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 className="card-title" style={{ margin: 0 }}>Safety Score</h2>
          <span className="badge badge-active" style={{ background: 'rgba(5, 150, 105, 0.1)', color: 'var(--success)' }}>Trustworthy</span>
        </div>
        <div style={{ display: 'flex', gap: '4px', marginBottom: '0.5rem' }}>
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} style={{ height: '6px', flex: 1, background: i <= 5 ? 'var(--success)' : 'var(--border)', borderRadius: '10px' }}></div>
          ))}
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>You have 0 demerit points. Keep it up!</p>
      </section>

      <section className="card">
        <h2 className="card-title">Current Location</h2>
        <p className="card-desc">We need your real-time position to send the nearest ambulance.</p>
        <button className="btn btn-secondary" onClick={tryGeolocation} disabled={loading} style={{ borderRadius: 'var(--radius-sm)' }}>
          {loading ? 'Detecting...' : 'Update My Location'}
        </button>
        {location && (
          <p className="success-msg" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ color: 'var(--success)' }}>●</span> Live: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
          </p>
        )}
        {showMapPicker && (
          <div className="map-picker-wrapper">
            <MapPicker initialCenter={location} onSelect={handleMapPickerSelect} height={260} />
          </div>
        )}
      </section>

      {request ? (
        <section className="card card--highlight" style={{ borderColor: 'var(--accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 className="card-title" style={{ margin: 0 }}>Active Emergency</h2>
            <span className={`badge badge-${request.status}`} style={{ textTransform: 'capitalize' }}>
              {request.status.replace('_', ' ')}
            </span>
          </div>
          {request.assigned_ambulance && (
            <div className="info-grid" style={{ background: 'var(--bg-elevated)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
              <div><strong>Paramedic</strong><br />{request.assigned_ambulance.name}</div>
              <div><strong>Ambulance</strong><br />{request.assigned_ambulance.vehicle_number}</div>
              <div style={{ gridColumn: 'span 2' }}>
                <a href={`tel:${request.assigned_ambulance.phone}`} className="btn btn-primary" style={{ marginTop: '0.5rem', width: '100%', borderRadius: '8px' }}>
                  Call Paramedic
                </a>
              </div>
            </div>
          )}
          <div className="map-section" style={{ marginTop: '1rem' }}>
            <TrackingMap request={request} height={300} expandable />
          </div>
        </section>
      ) : (
        <section className="card" style={{ border: '2px dashed var(--border)', background: 'transparent' }}>
          <h2 className="card-title">Emergency SOS</h2>
          <p className="card-desc">Tap below only in case of a real life-threatening emergency.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <button className="btn btn-primary" onClick={handleRequestEmergency} disabled={loading || !location} style={{
              height: '64px',
              fontSize: '1.2rem',
              background: 'var(--accent)',
              boxShadow: '0 8px 16px rgba(198, 40, 40, 0.2)'
            }}>
              {loading ? 'SOS...' : 'SOS'}
            </button>
            <button className="btn btn-secondary" style={{ height: '64px', background: 'var(--text)', color: 'white', border: 'none' }} onClick={() => alert('Voice SOS: Speak your emergency. Our AI is listening...')}>
              Voice SOS
            </button>
          </div>
        </section>
      )}
      <footer className="page-footer">
        <Link to="/user/profile" style={{ fontWeight: '600' }}>Edit Medical Profile</Link>
      </footer>
    </div>
  );
}
