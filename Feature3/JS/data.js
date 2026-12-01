// ============================================================
//  data.js  —  Shared localStorage Store for CinemaHub (Feature 3 local bundle)
// ============================================================

const Store = {

  // ── USERS ──────────────────────────────────────────────────
  getUsers() {
    return JSON.parse(localStorage.getItem('ch_users') || '[]');
  },
  saveUsers(users) {
    localStorage.setItem('ch_users', JSON.stringify(users));
  },
  addUser(user) {
    const users = this.getUsers();
    users.push(user);
    this.saveUsers(users);
  },
  findUser(usernameOrEmail, password) {
    const val = (usernameOrEmail || '').toLowerCase().trim();
    return this.getUsers().find(
      u => ((u.username && u.username.toLowerCase() === val) || (u.email && u.email.toLowerCase() === val)) && u.password === password
    ) || null;
  },
  usernameExists(username) {
    const val = (username || '').toLowerCase().trim();
    return this.getUsers().some(u => u.username && u.username.toLowerCase() === val);
  },
  emailExists(email) {
    const val = (email || '').toLowerCase().trim();
    return this.getUsers().some(u => u.email && u.email.toLowerCase() === val);
  },

  // ── ADMINS ─────────────────────────────────────────────────
  getAdmins() {
    return JSON.parse(localStorage.getItem('ch_admins') || '[]');
  },
  saveAdmins(admins) {
    localStorage.setItem('ch_admins', JSON.stringify(admins));
  },
  findAdmin(usernameOrEmail, password) {
    const val = (usernameOrEmail || '').toLowerCase().trim();
    return this.getAdmins().find(
      a => ((a.username && a.username.toLowerCase() === val) || (a.email && a.email.toLowerCase() === val)) && a.password === password
    ) || null;
  },
  adminUsernameExists(username) {
    const val = (username || '').toLowerCase().trim();
    return this.getAdmins().some(a => a.username && a.username.toLowerCase() === val);
  },
  adminEmailExists(email) {
    const val = (email || '').toLowerCase().trim();
    return this.getAdmins().some(a => a.email && a.email.toLowerCase() === val);
  },
  addAdmin(admin) {
    const admins = this.getAdmins();
    admins.push(admin);
    this.saveAdmins(admins);
  },

  // ── APPROVED MOVIES ────────────────────────────────────────
  getMovies() {
    return JSON.parse(localStorage.getItem('ch_movies') || '[]');
  },
  saveMovies(movies) {
    localStorage.setItem('ch_movies', JSON.stringify(movies));
  },

  // ── PENDING MOVIE SUBMISSIONS (from Vendor Portal) ─────────
  getPendingMovies() {
    return JSON.parse(localStorage.getItem('ch_pending_movies') || '[]');
  },
  savePendingMovies(list) {
    localStorage.setItem('ch_pending_movies', JSON.stringify(list));
  },
  // Move a pending movie → approved movies
  approveMovie(id) {
    const pending = this.getPendingMovies();
    const idx = pending.findIndex(m => m.id === id);
    if (idx === -1) return false;
    const movie = Object.assign({}, pending[idx], { status: 'approved', approvedAt: new Date().toISOString() });
    pending.splice(idx, 1);
    this.savePendingMovies(pending);
    const approved = this.getMovies();
    approved.push(movie);
    this.saveMovies(approved);
    return movie;
  },
  rejectPendingMovie(id) {
    const pending = this.getPendingMovies().filter(m => m.id !== id);
    this.savePendingMovies(pending);
  },

  // ── THEATERS ───────────────────────────────────────────────
  getTheaters() {
    return JSON.parse(localStorage.getItem('ch_theaters') || '[]');
  },
  saveTheaters(theaters) {
    localStorage.setItem('ch_theaters', JSON.stringify(theaters));
  },

  // ── BOOKINGS (written by Feature 2 / 4) ────────────────────
  getBookings() {
    return JSON.parse(localStorage.getItem('ch_bookings') || '[]');
  },

  // ── SESSION ────────────────────────────────────────────────
  getSession() {
    return JSON.parse(sessionStorage.getItem('ch_session') || 'null');
  },
  setSession(data) {
    sessionStorage.setItem('ch_session', JSON.stringify(data));
  },
  clearSession() {
    sessionStorage.removeItem('ch_session');
  },

  // ── SEED DEMO DATA ─────────────────────────────────────────
  seedIfEmpty() {
    if (this.getAdmins().length === 0) {
      this.saveAdmins([
        { id: 'a1', name: 'Admin', username: 'admin', email: 'admin@gmail.com', password: 'Admin@123' }
      ]);
    }

    if (this.getMovies().length === 0) {
      this.saveMovies([
        { id: 'm1', title: 'Kalki 2898-AD', genre: 'Sci-Fi',  duration: 181, language: 'Telugu', description: 'An epic sci-fi set in a dystopian future.', vendorName: 'Sun Pictures',    submittedAt: '2024-06-01', status: 'approved' },
        { id: 'm2', title: 'Animal',        genre: 'Action',  duration: 201, language: 'Hindi',  description: 'A raw saga of a son and his father.',    vendorName: 'T-Series Films',   submittedAt: '2024-05-10', status: 'approved' },
        { id: 'm3', title: 'Stree 2',       genre: 'Horror',  duration: 139, language: 'Hindi',  description: 'The legend of Stree returns.',           vendorName: 'Maddock Films',    submittedAt: '2024-04-20', status: 'approved' }
      ]);
    }

    if (this.getPendingMovies().length === 0) {
      this.savePendingMovies([
        { id: 'p1', title: 'Pushpa 2',       genre: 'Action',  duration: 185, language: 'Telugu', description: 'The rise of Pushpa Raj continues.', vendorName: 'Mythri Movie Makers', submittedAt: '2024-11-01', status: 'pending' },
        { id: 'p2', title: 'Jigra',          genre: 'Drama',   duration: 158, language: 'Hindi',  description: 'A sister fights for her brother.', vendorName: 'Dharma Productions',  submittedAt: '2024-11-10', status: 'pending' },
        { id: 'p3', title: 'Singham Again',  genre: 'Action',  duration: 174, language: 'Hindi',  description: 'Singham is back — bigger and bolder.', vendorName: 'Reliance Entertainment', submittedAt: '2024-11-15', status: 'pending' }
      ]);
    }

    if (this.getTheaters().length === 0) {
      this.saveTheaters([
        { id: 't1', name: 'PVR Phoenix',    city: 'Mumbai',    screens: 6, seats: 1800 },
        { id: 't2', name: 'INOX Connaught', city: 'Delhi',     screens: 4, seats: 1200 },
        { id: 't3', name: 'Cinepolis Forum',city: 'Bangalore', screens: 5, seats: 1500 }
      ]);
    }

    if (this.getVendors().length === 0) {
      this.saveVendors([
        {
          id: 'v1',
          name: 'Vivek Gupta',
          company: 'PVR Phoenix',
          email: 'vendor@gmail.com',
          phone: '9876543210',
          city: 'Mumbai',
          password: 'Vendor@123',
          createdAt: '2024-01-15'
        }
      ]);
    }
  },

  // ── VENDORS (Feature 3 — CineBook) ────────────────────────
  getVendors() {
    const old = JSON.parse(localStorage.getItem('cinebookVendors') || '[]');
    const nw  = JSON.parse(localStorage.getItem('ch_vendors') || '[]');
    const all = [...nw];
    old.forEach(function(v) {
      const vEmail = (v.email || '').toLowerCase().trim();
      if (!all.some(function(x){ return (x.email || '').toLowerCase().trim() === vEmail; })) {
        all.push({
          id: v.id || ('v_legacy_' + v.email),
          name: v.fullName || v.name,
          company: v.businessName || v.company,
          email: v.email,
          phone: v.mobile || v.phone || '',
          city: v.address || v.city || '',
          password: v.password,
          createdAt: v.createdAt || ''
        });
      }
    });
    return all;
  },
  saveVendors(vendors) {
    localStorage.setItem('ch_vendors', JSON.stringify(vendors));
    const legacy = vendors.map(function(v) {
      return { id: v.id, fullName: v.name, businessName: v.company, email: v.email, mobile: v.phone, address: v.city, password: v.password, createdAt: v.createdAt };
    });
    localStorage.setItem('cinebookVendors', JSON.stringify(legacy));
  },
  addVendor(vendor) {
    const vendors = this.getVendors();
    vendors.push(vendor);
    this.saveVendors(vendors);
  },
  findVendor(email, password) {
    const emailVal = (email || '').toLowerCase().trim();
    const pwdVal = (password || '').trim();
    return this.getVendors().find(function(v) {
      return (v.email || '').toLowerCase().trim() === emailVal && (v.password || '').trim() === pwdVal;
    }) || null;
  },
  vendorEmailExists(email) {
    const emailVal = (email || '').toLowerCase().trim();
    return this.getVendors().some(function(v) { return (v.email || '').toLowerCase().trim() === emailVal; });
  },

  getCurrentVendor() {
    const session = this.getSession();
    if (session && session.type === 'vendor') {
      const matched = this.getVendors().find(v => v.id === session.id || (v.email || '').toLowerCase() === (session.email || '').toLowerCase());
      if (matched) return matched;
      return { id: session.id, name: session.name, company: session.company, email: session.email };
    }
    const legacy = JSON.parse(localStorage.getItem('loggedInVendor') || 'null');
    if (legacy) {
      const matched = this.getVendors().find(v => (v.email || '').toLowerCase() === (legacy.email || '').toLowerCase());
      if (matched) return matched;
      return { id: 'v_session', name: legacy.fullName || legacy.name || 'Vendor', company: legacy.businessName || legacy.company || 'CineBook Partner', email: legacy.email };
    }
    const all = this.getVendors();
    return all[0] || { id: 'v1', name: 'Vivek Gupta', company: 'PVR Phoenix', email: 'vendor@gmail.com', phone: '9876543210', city: 'Mumbai' };
  },

  submitVendorMovie(movie) {
    const pending = this.getPendingMovies();
    const vendor = this.getCurrentVendor();
    const submission = {
      id: movie.id || ('p_' + Date.now()),
      title: movie.name || movie.title,
      genre: movie.genre || 'Action',
      duration: parseInt(movie.duration) || 120,
      language: movie.language || 'Hindi',
      description: movie.description || '',
      vendorName: movie.vendorName || (vendor ? vendor.company : 'Theater Partner'),
      vendorEmail: vendor ? vendor.email : '',
      submittedAt: new Date().toISOString().split('T')[0],
      status: 'pending'
    };
    pending.push(submission);
    this.savePendingMovies(pending);
    return submission;
  },

  getVendorMovies(vendorCompany) {
    const vendor = this.getCurrentVendor();
    const company = (vendorCompany || (vendor ? vendor.company : '')).toLowerCase();
    const pending = this.getPendingMovies().map(m => ({
      id: m.id,
      name: m.title || m.name,
      genre: m.genre,
      language: m.language,
      duration: typeof m.duration === 'number' ? `${m.duration} min` : m.duration,
      status: 'Pending Admin Approval',
      isPending: true,
      vendorName: m.vendorName
    }));
    const approved = this.getMovies().map(m => ({
      id: m.id,
      name: m.title || m.name,
      genre: m.genre,
      language: m.language,
      duration: typeof m.duration === 'number' ? `${m.duration} min` : m.duration,
      status: 'Now Showing',
      isPending: false,
      vendorName: m.vendorName
    }));

    if (!company) return [...pending, ...approved];
    const filtered = [...pending, ...approved].filter(m => !m.vendorName || m.vendorName.toLowerCase().includes(company) || company.includes(m.vendorName.toLowerCase()));
    return filtered.length > 0 ? filtered : [...pending, ...approved];
  },

  generateId(prefix) {
    return prefix + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
  }
};

window.Store = Store;
Store.seedIfEmpty();
