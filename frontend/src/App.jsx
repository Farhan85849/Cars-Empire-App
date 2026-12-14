import { useEffect, useState } from 'react';
import {
  Car,
  Fuel,
  Gauge,
  MapPin,
  Plus,
  Search,
  Star,
  X,
  ExternalLink,
  MessageSquare,
  Instagram,
  Facebook,
  Video,
  CheckCircle2,
  Trash2,
  ShieldCheck,
  Award,
  Clock,
} from 'lucide-react';

const SOCIAL_LINKS = [
  {
    name: 'Instagram',
    handle: '@carsempire.pk',
    description: 'Daily arrivals, walkarounds & showroom reels',
    url: 'https://www.instagram.com/carsempire.pk?lqvp=MW12N2g3dGF3ZG02aw==',
    icon: Instagram,
  },
  {
    name: 'Facebook',
    handle: 'Cars Empire',
    description: 'Latest stock updates & community posts',
    url: 'https://www.facebook.com/share/1HUQwYD6Ds/',
    icon: Facebook,
  },
  {
    name: 'TikTok',
    handle: '@carsempire.pk',
    description: 'Short car reviews, exhaust notes & delivery clips',
    url: 'https://www.tiktok.com/@carsempire.pk?_r=1&_t=ZS-9Br2nqQK0ka',
    icon: Video,
  },
  {
    name: 'Google Reviews',
    handle: 'Rate Us on Google',
    description: 'Read verified buyer reviews or leave your feedback',
    url: 'https://g.page/r/CThZWjXZ8ERdEAE/review',
    icon: Star,
  },
];

const formatPKR = (amount) =>
  new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
  }).format(amount || 0);

export default function App() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [makeFilter, setMakeFilter] = useState('All');
  const [fuelFilter, setFuelFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals
  const [selectedCar, setSelectedCar] = useState(null);
  const [inquiryCar, setInquiryCar] = useState(null);
  const [purchaseCar, setPurchaseCar] = useState(null);
  const [pillarModal, setPillarModal] = useState(null);
  const [showSellModal, setShowSellModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toast, setToast] = useState('');

  // Sell Your Car form
  const [sellForm, setSellForm] = useState({
    name: '',
    phone: '',
    make: '',
    model: '',
    year: 2022,
    mileage: '',
    expectedPrice: '',
    city: 'Lahore',
    notes: '',
  });

  // Inquiry form
  const [inqForm, setInqForm] = useState({
    name: '',
    phone: '',
    email: '',
    message: '',
  });

  // Add car form
  const [carForm, setCarForm] = useState({
    title: '',
    make: '',
    model: '',
    year: 2024,
    price: '',
    mileage: '',
    fuelType: 'Petrol',
    transmission: 'Automatic',
    color: 'Black',
    city: 'Lahore',
    image: '',
    description: '',
    featured: false,
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const readImageFile = (file, onLoad) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onLoad(reader.result);
    reader.readAsDataURL(file);
  };

  const handleUpdateCarPhoto = async (carId, file) => {
    readImageFile(file, async (dataUrl) => {
      try {
        const res = await fetch(`/api/cars/${carId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: dataUrl }),
        });
        if (!res.ok) throw new Error('Failed to update car photo');
        setSelectedCar((prev) => (prev && prev._id === carId ? { ...prev, image: dataUrl } : prev));
        showToast('Vehicle photo updated in MongoDB!');
        fetchCars();
      } catch (err) {
        showToast(err.message);
      }
    });
  };

  const fetchCars = async () => {
    setLoading(true);
    setDbError('');
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (makeFilter !== 'All') params.set('make', makeFilter);
      if (fuelFilter !== 'All') params.set('fuelType', fuelFilter);
      if (statusFilter !== 'All') params.set('status', statusFilter);

      const res = await fetch(`/api/cars?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load inventory from server');
      const data = await res.json();
      setCars(data);
    } catch (err) {
      setDbError(err.message || 'Could not connect to backend/MongoDB');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, [search, makeFilter, fuelFilter, statusFilter]);

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...inqForm,
          carId: inquiryCar?._id || null,
          carTitle: inquiryCar?.title || 'General Inquiry',
        }),
      });
      if (!res.ok) throw new Error('Failed to submit inquiry');
      setInquiryCar(null);
      setInqForm({ name: '', phone: '', email: '', message: '' });
      showToast('Inquiry submitted! Our team will contact you shortly.');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleAddCar = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...carForm,
        year: Number(carForm.year),
        price: Number(carForm.price),
        mileage: Number(carForm.mileage || 0),
        image:
          carForm.image.trim() ||
          'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
      };
      const res = await fetch('/api/cars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to add vehicle');
      setShowAddModal(false);
      setCarForm({
        title: '',
        make: '',
        model: '',
        year: 2024,
        price: '',
        mileage: '',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        color: 'Black',
        city: 'Lahore',
        image: '',
        description: '',
        featured: false,
      });
      showToast('Vehicle added to MongoDB inventory!');
      fetchCars();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteCar = async (id) => {
    try {
      const res = await fetch(`/api/cars/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete vehicle');
      showToast('Vehicle removed from inventory.');
      fetchCars();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handlePurchaseSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...inqForm,
          carId: purchaseCar._id,
          carTitle: `PURCHASE / RESERVE: ${purchaseCar.title}`,
          message: inqForm.message || `Requesting to purchase/reserve ${purchaseCar.title}.`,
        }),
      });
      await fetch(`/api/cars/${purchaseCar._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Reserved' }),
      });
      setPurchaseCar(null);
      setInqForm({ name: '', phone: '', email: '', message: '' });
      showToast('Vehicle reserved! Our sales team will finalize the purchase with you.');
      fetchCars();
    } catch (err) {
      showToast(err.message || 'Failed to reserve vehicle');
    }
  };

  const handleSellSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/sell-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...sellForm,
          year: Number(sellForm.year),
          mileage: Number(sellForm.mileage || 0),
          expectedPrice: Number(sellForm.expectedPrice),
        }),
      });
      if (!res.ok) throw new Error('Failed to submit sell request');
      setShowSellModal(false);
      setSellForm({
        name: '',
        phone: '',
        make: '',
        model: '',
        year: 2022,
        mileage: '',
        expectedPrice: '',
        city: 'Lahore',
        notes: '',
      });
      showToast('Sell request submitted! Our valuation team will contact you.');
    } catch (err) {
      showToast(err.message);
    }
  };

  const uniqueMakes = ['All', ...new Set(cars.map((c) => c.make).filter(Boolean))];

  return (
    <div>
      {/* Top Bar */}
      <div className="topbar">
        <div className="container topbar-inner">
          <span>Cars Empire — Certified Luxury &amp; Pre-Owned Dealership</span>
          <div className="topbar-socials">
            {SOCIAL_LINKS.map((s) => (
              <a key={s.name} href={s.url} target="_blank" rel="noreferrer">
                {s.name}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Navbar */}
      <header className="navbar">
        <div className="container navbar-inner">
          <a href="#top" className="brand">
            <img
              src="/logo.jpg"
              alt="Cars Empire"
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '1.5px solid #00e5ff',
              }}
            />
            <span>Cars Empire</span>
          </a>

          <nav className="nav-links">
            <a href="#inventory">Inventory</a>
            <a href="#why-us">Why Us</a>
            <a href="#social">Social &amp; Reviews</a>
          </nav>

          <div className="nav-actions">
            <button
              className="btn btn-outline"
              onClick={() => setShowSellModal(true)}
            >
              Sell Your Car
            </button>
            <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
              <Plus size={16} />
              Add Vehicle
            </button>
          </div>
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 80,
            background: '#171c28',
            border: '1px solid var(--accent)',
            color: 'var(--text)',
            padding: '14px 20px',
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
          }}
        >
          <CheckCircle2 size={18} color="#d4af37" />
          <span>{toast}</span>
        </div>
      )}

      {/* Hero */}
      <section id="top" className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-pill">
              <Star size={14} fill="currentColor" />
              Premier Automotive Showroom
            </div>
            <h1>Curated Luxury &amp; Certified Vehicles</h1>
            <p>
              Discover hand-picked, bumper-to-bumper verified cars with complete documentation,
              transparent pricing, and dedicated concierge support.
            </p>
            <div className="hero-cta">
              <a href="#inventory" className="btn btn-primary">
                Buy a Car
              </a>
              <button
                className="btn btn-outline"
                onClick={() => setShowSellModal(true)}
              >
                Sell Your Car
              </button>
              <a
                href="https://g.page/r/CThZWjXZ8ERdEAE/review"
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
              >
                <Star size={16} />
                Google Reviews
                <ExternalLink size={14} />
              </a>
            </div>

            <div className="hero-metrics">
              <div className="metric">
                <strong>{cars.length}+</strong>
                <span>Verified Vehicles</span>
              </div>
              <div className="metric">
                <strong>100%</strong>
                <span>Inspected &amp; Genuine</span>
              </div>
              <div className="metric">
                <strong>4.9 ★</strong>
                <span>Google Rating</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Inventory Section */}
      <section id="inventory" className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>Available Inventory</h2>
              <p>Live showroom stock connected to MongoDB</p>
            </div>
            <button className="btn btn-outline" onClick={fetchCars}>
              Refresh Stock
            </button>
          </div>

          {/* Filter Bar */}
          <div className="filter-bar">
            <div style={{ position: 'relative' }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--muted)',
                }}
              />
              <input
                className="input"
                style={{ paddingLeft: 36 }}
                placeholder="Search by make, model, title, or city..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="select"
              value={makeFilter}
              onChange={(e) => setMakeFilter(e.target.value)}
            >
              {uniqueMakes.map((m) => (
                <option key={m} value={m}>
                  Make: {m}
                </option>
              ))}
            </select>

            <select
              className="select"
              value={fuelFilter}
              onChange={(e) => setFuelFilter(e.target.value)}
            >
              <option value="All">Fuel: All</option>
              <option value="Petrol">Petrol</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Electric">Electric</option>
              <option value="Diesel">Diesel</option>
            </select>

            <select
              className="select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">Status: All</option>
              <option value="Available">Available</option>
              <option value="Reserved">Reserved</option>
              <option value="Sold">Sold</option>
            </select>
          </div>

          {dbError && (
            <div
              style={{
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                color: '#fca5a5',
                padding: 16,
                borderRadius: 12,
                marginBottom: 20,
              }}
            >
              <strong>Database Notice:</strong> {dbError}
            </div>
          )}

          {loading ? (
            <p style={{ color: 'var(--muted)' }}>Loading vehicles...</p>
          ) : cars.length === 0 ? (
            <div
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                padding: 40,
                textAlign: 'center',
                color: 'var(--muted)',
              }}
            >
              No vehicles match your filters. Try clearing filters or add a new vehicle.
            </div>
          ) : (
            <div className="car-grid">
              {cars.map((car) => (
                <article key={car._id} className="car-card">
                  <div className="car-img-wrap" onClick={() => setSelectedCar(car)}>
                    <img
                      src={car.image}
                      alt={car.title}
                      onError={(e) => {
                        e.currentTarget.src =
                          'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80';
                      }}
                    />
                    {car.featured && <span className="car-badge">Featured</span>}
                    <span className={`car-status ${car.status === 'Sold' ? 'sold' : ''}`}>
                      {car.status}
                    </span>
                  </div>

                  <div className="car-body">
                    <div>
                      <h3 className="car-title" onClick={() => setSelectedCar(car)}>
                        {car.title}
                      </h3>
                      <div className="car-price">{formatPKR(car.price)}</div>
                    </div>

                    <div className="car-specs">
                      <span>{car.year}</span>
                      <span>
                        <Gauge size={13} /> {Number(car.mileage).toLocaleString()} km
                      </span>
                      <span>
                        <Fuel size={13} /> {car.fuelType}
                      </span>
                      <span>
                        <MapPin size={13} /> {car.city}
                      </span>
                    </div>

                    <div className="car-actions">
                      <button
                        className="btn btn-outline"
                        onClick={() => setSelectedCar(car)}
                      >
                        Details
                      </button>
                      <button
                        className="btn btn-primary"
                        style={{ flex: 1 }}
                        disabled={car.status === 'Sold'}
                        onClick={() => setPurchaseCar(car)}
                      >
                        {car.status === 'Sold' ? 'Sold' : 'Buy / Reserve'}
                      </button>
                      <button
                        className="btn btn-danger"
                        title="Remove listing"
                        onClick={() => handleDeleteCar(car._id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us */}
      <section id="why-us" className="section" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2>Why Choose Cars Empire</h2>
              <p>Built on trust, transparency, and automotive excellence</p>
            </div>
          </div>

          <div className="pillars-grid">
            <div
              className="pillar-card"
              style={{ cursor: 'pointer' }}
              onClick={() => setPillarModal('inspection')}
            >
              <div className="pillar-icon">
                <ShieldCheck size={24} />
              </div>
              <h3>Verified Inspection</h3>
              <p>
                Every vehicle undergoes a comprehensive mechanical, body, and documentation check
                before entering our showroom.
              </p>
              <span style={{ display: 'inline-block', marginTop: 12, fontSize: '0.84rem', color: 'var(--accent)', fontWeight: 600 }}>
                View Inspection Checklist →
              </span>
            </div>
            <div
              className="pillar-card"
              style={{ cursor: 'pointer' }}
              onClick={() => setPillarModal('pricing')}
            >
              <div className="pillar-icon">
                <Award size={24} />
              </div>
              <h3>Transparent Pricing</h3>
              <p>
                Fair market valuations with zero hidden fees, clear history, and straightforward
                negotiation.
              </p>
              <span style={{ display: 'inline-block', marginTop: 12, fontSize: '0.84rem', color: 'var(--accent)', fontWeight: 600 }}>
                See Pricing &amp; Valuation →
              </span>
            </div>
            <div
              className="pillar-card"
              style={{ cursor: 'pointer' }}
              onClick={() => setPillarModal('transfer')}
            >
              <div className="pillar-icon">
                <Clock size={24} />
              </div>
              <h3>Fast Transfer &amp; Support</h3>
              <p>
                Hassle-free ownership transfer, biometric assistance, and responsive customer care.
              </p>
              <span style={{ display: 'inline-block', marginTop: 12, fontSize: '0.84rem', color: 'var(--accent)', fontWeight: 600 }}>
                View Transfer Process →
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Social Media & Google Reviews */}
      <section id="social" className="section" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2>Connect With Cars Empire</h2>
              <p>Follow our official channels and share your experience on Google Reviews</p>
            </div>
          </div>

          <div className="social-grid">
            {SOCIAL_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.name}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="social-card"
                >
                  <div className="social-icon">
                    <Icon size={22} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3>{item.name}</h3>
                    <p style={{ color: 'var(--accent)', fontWeight: 600 }}>{item.handle}</p>
                    <p>{item.description}</p>
                  </div>
                  <ExternalLink size={16} color="var(--muted)" />
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-inner">
          <div>© {new Date().getFullYear()} Cars Empire. All rights reserved.</div>
          <div className="topbar-socials">
            {SOCIAL_LINKS.map((s) => (
              <a key={s.name} href={s.url} target="_blank" rel="noreferrer">
                {s.name}
              </a>
            ))}
          </div>
        </div>
      </footer>

      {/* Mobile App Bottom Navigation */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
        <a href="#top" className="mobile-nav-item active">
          <Car size={20} />
          <span>Home</span>
        </a>
        <a href="#inventory" className="mobile-nav-item">
          <Search size={20} />
          <span>Buy</span>
        </a>
        <button className="mobile-nav-item" onClick={() => setShowSellModal(true)}>
          <Award size={20} />
          <span>Sell</span>
        </button>
        <button className="mobile-nav-item" onClick={() => setShowAddModal(true)}>
          <Plus size={20} />
          <span>Add</span>
        </button>
        <a href="#social" className="mobile-nav-item">
          <Star size={20} />
          <span>Reviews</span>
        </a>
      </nav>

      {/* Vehicle Details Modal */}
      {selectedCar && (
        <div className="modal-backdrop" onClick={() => setSelectedCar(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedCar.title}</h3>
              <button className="btn btn-outline" onClick={() => setSelectedCar(null)}>
                <X size={16} />
              </button>
            </div>
            <img
              src={selectedCar.image}
              alt={selectedCar.title}
              style={{
                width: '100%',
                height: 240,
                objectFit: 'cover',
                borderRadius: 12,
                marginBottom: 16,
              }}
            />
            <div className="car-price" style={{ marginBottom: 12 }}>
              {formatPKR(selectedCar.price)}
            </div>
            <div className="car-specs" style={{ marginBottom: 16 }}>
              <span>Make: {selectedCar.make}</span>
              <span>Model: {selectedCar.model}</span>
              <span>Year: {selectedCar.year}</span>
              <span>Mileage: {Number(selectedCar.mileage).toLocaleString()} km</span>
              <span>Fuel: {selectedCar.fuelType}</span>
              <span>Transmission: {selectedCar.transmission}</span>
              <span>Color: {selectedCar.color}</span>
              <span>City: {selectedCar.city}</span>
            </div>
            {selectedCar.description && (
              <p style={{ color: 'var(--muted)', marginBottom: 16 }}>{selectedCar.description}</p>
            )}
            <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
              <label className="btn btn-outline" style={{ flex: 1, cursor: 'pointer' }}>
                Upload / Change Photo
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => handleUpdateCarPhoto(selectedCar._id, e.target.files?.[0])}
                />
              </label>
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  const car = selectedCar;
                  setSelectedCar(null);
                  setInquiryCar(car);
                }}
              >
                Book Viewing / Inquire
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inquiry Modal */}
      {inquiryCar && (
        <div className="modal-backdrop" onClick={() => setInquiryCar(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Inquire About Vehicle</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--accent)' }}>
                  {inquiryCar.title}
                </p>
              </div>
              <button className="btn btn-outline" onClick={() => setInquiryCar(null)}>
                <X size={16} />
              </button>
            </div>

            <form className="form-grid" onSubmit={handleInquirySubmit}>
              <div>
                <label className="label">Full Name *</label>
                <input
                  className="input"
                  required
                  value={inqForm.name}
                  onChange={(e) => setInqForm({ ...inqForm, name: e.target.value })}
                  placeholder="e.g. Ali Raza"
                />
              </div>

              <div className="form-row-2">
                <div>
                  <label className="label">Phone / WhatsApp *</label>
                  <input
                    className="input"
                    required
                    value={inqForm.phone}
                    onChange={(e) => setInqForm({ ...inqForm, phone: e.target.value })}
                    placeholder="0300-1234567"
                  />
                </div>
                <div>
                  <label className="label">Email (Optional)</label>
                  <input
                    className="input"
                    type="email"
                    value={inqForm.email}
                    onChange={(e) => setInqForm({ ...inqForm, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="label">Message *</label>
                <textarea
                  className="textarea"
                  rows={3}
                  required
                  value={inqForm.message}
                  onChange={(e) => setInqForm({ ...inqForm, message: e.target.value })}
                  placeholder="I would like to schedule a viewing or know the final price..."
                />
              </div>

              <button type="submit" className="btn btn-primary">
                Send Inquiry
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Car Modal */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Vehicle</h3>
              <button className="btn btn-outline" onClick={() => setShowAddModal(false)}>
                <X size={16} />
              </button>
            </div>

            <form className="form-grid" onSubmit={handleAddCar}>
              <div>
                <label className="label">Listing Title *</label>
                <input
                  className="input"
                  required
                  value={carForm.title}
                  onChange={(e) => setCarForm({ ...carForm, title: e.target.value })}
                  placeholder="e.g. Toyota Corolla Altis Grande"
                />
              </div>

              <div className="form-row-2">
                <div>
                  <label className="label">Make *</label>
                  <input
                    className="input"
                    required
                    value={carForm.make}
                    onChange={(e) => setCarForm({ ...carForm, make: e.target.value })}
                    placeholder="Toyota"
                  />
                </div>
                <div>
                  <label className="label">Model *</label>
                  <input
                    className="input"
                    required
                    value={carForm.model}
                    onChange={(e) => setCarForm({ ...carForm, model: e.target.value })}
                    placeholder="Corolla"
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div>
                  <label className="label">Year *</label>
                  <input
                    className="input"
                    type="number"
                    required
                    value={carForm.year}
                    onChange={(e) => setCarForm({ ...carForm, year: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Price (PKR) *</label>
                  <input
                    className="input"
                    type="number"
                    required
                    value={carForm.price}
                    onChange={(e) => setCarForm({ ...carForm, price: e.target.value })}
                    placeholder="7500000"
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div>
                  <label className="label">Mileage (km)</label>
                  <input
                    className="input"
                    type="number"
                    value={carForm.mileage}
                    onChange={(e) => setCarForm({ ...carForm, mileage: e.target.value })}
                    placeholder="15000"
                  />
                </div>
                <div>
                  <label className="label">City</label>
                  <input
                    className="input"
                    value={carForm.city}
                    onChange={(e) => setCarForm({ ...carForm, city: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div>
                  <label className="label">Fuel Type</label>
                  <select
                    className="select"
                    value={carForm.fuelType}
                    onChange={(e) => setCarForm({ ...carForm, fuelType: e.target.value })}
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Electric">Electric</option>
                    <option value="Diesel">Diesel</option>
                  </select>
                </div>
                <div>
                  <label className="label">Transmission</label>
                  <select
                    className="select"
                    value={carForm.transmission}
                    onChange={(e) => setCarForm({ ...carForm, transmission: e.target.value })}
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Car Photo (Upload from Device or Paste URL)</label>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <label className="btn btn-outline" style={{ whiteSpace: 'nowrap', cursor: 'pointer' }}>
                    Choose Photo
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) =>
                        readImageFile(e.target.files?.[0], (dataUrl) =>
                          setCarForm({ ...carForm, image: dataUrl })
                        )
                      }
                    />
                  </label>
                  <input
                    className="input"
                    value={carForm.image.startsWith('data:') ? 'Photo selected from device' : carForm.image}
                    onChange={(e) => setCarForm({ ...carForm, image: e.target.value })}
                    placeholder="Or paste https://... image URL"
                  />
                </div>
                {carForm.image && (
                  <img
                    src={carForm.image}
                    alt="Preview"
                    style={{
                      marginTop: 10,
                      width: '100%',
                      height: 140,
                      objectFit: 'cover',
                      borderRadius: 10,
                      border: '1px solid var(--border)',
                    }}
                  />
                )}
              </div>

              <div>
                <label className="label">Description</label>
                <textarea
                  className="textarea"
                  rows={2}
                  value={carForm.description}
                  onChange={(e) => setCarForm({ ...carForm, description: e.target.value })}
                  placeholder="Condition, features, inspection notes..."
                />
              </div>

              <button type="submit" className="btn btn-primary">
                Save Vehicle to MongoDB
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Purchase / Reserve Modal */}
      {purchaseCar && (
        <div className="modal-backdrop" onClick={() => setPurchaseCar(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Buy / Reserve Vehicle</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--accent)' }}>
                  {purchaseCar.title} — {formatPKR(purchaseCar.price)}
                </p>
              </div>
              <button className="btn btn-outline" onClick={() => setPurchaseCar(null)}>
                <X size={16} />
              </button>
            </div>

            <form className="form-grid" onSubmit={handlePurchaseSubmit}>
              <div>
                <label className="label">Full Name *</label>
                <input
                  className="input"
                  required
                  value={inqForm.name}
                  onChange={(e) => setInqForm({ ...inqForm, name: e.target.value })}
                  placeholder="e.g. Usman Tariq"
                />
              </div>

              <div className="form-row-2">
                <div>
                  <label className="label">Phone / WhatsApp *</label>
                  <input
                    className="input"
                    required
                    value={inqForm.phone}
                    onChange={(e) => setInqForm({ ...inqForm, phone: e.target.value })}
                    placeholder="0300-1234567"
                  />
                </div>
                <div>
                  <label className="label">Email (Optional)</label>
                  <input
                    className="input"
                    type="email"
                    value={inqForm.email}
                    onChange={(e) => setInqForm({ ...inqForm, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="label">Purchase Notes</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={inqForm.message}
                  onChange={(e) => setInqForm({ ...inqForm, message: e.target.value })}
                  placeholder="Preferred payment method, inspection date, or delivery city..."
                />
              </div>

              <button type="submit" className="btn btn-primary">
                Confirm Purchase / Reserve Now
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Sell Your Car Modal */}
      {showSellModal && (
        <div className="modal-backdrop" onClick={() => setShowSellModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Sell Your Car to Cars Empire</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                  Get a fair, fast offer from our showroom team
                </p>
              </div>
              <button className="btn btn-outline" onClick={() => setShowSellModal(false)}>
                <X size={16} />
              </button>
            </div>

            <form className="form-grid" onSubmit={handleSellSubmit}>
              <div className="form-row-2">
                <div>
                  <label className="label">Your Name *</label>
                  <input
                    className="input"
                    required
                    value={sellForm.name}
                    onChange={(e) => setSellForm({ ...sellForm, name: e.target.value })}
                    placeholder="e.g. Hamza Khan"
                  />
                </div>
                <div>
                  <label className="label">Phone / WhatsApp *</label>
                  <input
                    className="input"
                    required
                    value={sellForm.phone}
                    onChange={(e) => setSellForm({ ...sellForm, phone: e.target.value })}
                    placeholder="0300-1234567"
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div>
                  <label className="label">Car Make *</label>
                  <input
                    className="input"
                    required
                    value={sellForm.make}
                    onChange={(e) => setSellForm({ ...sellForm, make: e.target.value })}
                    placeholder="e.g. Toyota"
                  />
                </div>
                <div>
                  <label className="label">Car Model *</label>
                  <input
                    className="input"
                    required
                    value={sellForm.model}
                    onChange={(e) => setSellForm({ ...sellForm, model: e.target.value })}
                    placeholder="e.g. Fortuner"
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div>
                  <label className="label">Year *</label>
                  <input
                    className="input"
                    type="number"
                    required
                    value={sellForm.year}
                    onChange={(e) => setSellForm({ ...sellForm, year: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Expected Price (PKR) *</label>
                  <input
                    className="input"
                    type="number"
                    required
                    value={sellForm.expectedPrice}
                    onChange={(e) => setSellForm({ ...sellForm, expectedPrice: e.target.value })}
                    placeholder="14500000"
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div>
                  <label className="label">Mileage (km)</label>
                  <input
                    className="input"
                    type="number"
                    value={sellForm.mileage}
                    onChange={(e) => setSellForm({ ...sellForm, mileage: e.target.value })}
                    placeholder="25000"
                  />
                </div>
                <div>
                  <label className="label">City</label>
                  <input
                    className="input"
                    value={sellForm.city}
                    onChange={(e) => setSellForm({ ...sellForm, city: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="label">Condition / Notes</label>
                <textarea
                  className="textarea"
                  rows={2}
                  value={sellForm.notes}
                  onChange={(e) => setSellForm({ ...sellForm, notes: e.target.value })}
                  placeholder="Paint condition, registration city, token status..."
                />
              </div>

              <button type="submit" className="btn btn-primary">
                Submit Car for Valuation
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Pillar Info Modal */}
      {pillarModal && (
        <div className="modal-backdrop" onClick={() => setPillarModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {pillarModal === 'inspection' && '150-Point Verified Inspection'}
                {pillarModal === 'pricing' && 'Transparent Pricing & Valuation'}
                {pillarModal === 'transfer' && 'Fast Transfer & Biometric Support'}
              </h3>
              <button className="btn btn-outline" onClick={() => setPillarModal(null)}>
                <X size={16} />
              </button>
            </div>

            {pillarModal === 'inspection' && (
              <div className="form-grid">
                <p style={{ color: 'var(--muted)' }}>
                  Every car at Cars Empire is thoroughly inspected before listing:
                </p>
                <div className="car-specs">
                  <span>✓ Engine &amp; Compression Check</span>
                  <span>✓ Paint &amp; Body Seal Verification</span>
                  <span>✓ Suspension &amp; Brakes Test</span>
                  <span>✓ Computerized OBD-II Scan</span>
                  <span>✓ Original File &amp; Smart Card</span>
                  <span>✓ Token Tax &amp; Excise Clearance</span>
                </div>
                <a
                  href="#inventory"
                  className="btn btn-primary"
                  onClick={() => setPillarModal(null)}
                >
                  Browse Inspected Inventory
                </a>
              </div>
            )}

            {pillarModal === 'pricing' && (
              <div className="form-grid">
                <p style={{ color: 'var(--muted)' }}>
                  We price every vehicle based on real-time Pakistani market trends, mileage, and
                  condition — with zero hidden showroom charges.
                </p>
                <div style={{ display: 'flex', gap: 10 }}>
                  <a
                    href="#inventory"
                    className="btn btn-outline"
                    style={{ flex: 1 }}
                    onClick={() => setPillarModal(null)}
                  >
                    View Car Prices
                  </a>
                  <button
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => {
                      setPillarModal(null);
                      setShowSellModal(true);
                    }}
                  >
                    Get Free Valuation
                  </button>
                </div>
              </div>
            )}

            {pillarModal === 'transfer' && (
              <div className="form-grid">
                <p style={{ color: 'var(--muted)' }}>
                  Our team handles end-to-end ownership transfer, biometric verification, and
                  delivery coordination across Lahore, Islamabad, Karachi, and Rawalpindi.
                </p>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setPillarModal(null);
                    setInquiryCar({ title: 'Ownership Transfer & Support' });
                  }}
                >
                  Contact Support Team
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
