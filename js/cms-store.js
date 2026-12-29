/**
 * Prabhat Maharjan Portfolio - Central CMS Data Store
 * Powers Admin Panel and syncs dynamically with frontend pages.
 */

const CMS_STORAGE_KEYS = {
  BOOKINGS: 'prabhat_cms_bookings',
  SHOWS: 'prabhat_cms_shows',
  TRACKS: 'prabhat_cms_tracks',
  GALLERY: 'prabhat_cms_gallery',
  SERVICES: 'prabhat_cms_services',
  PACKAGES: 'prabhat_cms_packages',
  SETTINGS: 'prabhat_cms_settings',
  AUTH: 'prabhat_cms_auth_session'
};

const DEFAULT_SERVICES = [
  {
    id: 'srv-1',
    icon: '🎼',
    name: 'Song Composing & Production',
    price: 'NPR 20,000',
    rateValue: 'NPR 20,000 / $150',
    description: 'Full arrangement, acoustic instruments, beats, chord composition & tracking.'
  },
  {
    id: 'srv-2',
    icon: '🎛️',
    name: 'Mixing & Mastering Suite',
    price: 'NPR 12,000',
    rateValue: 'NPR 12,000 / $90',
    description: 'Stem mixing, analog warmth, vocal tuning, commercial streaming master.'
  },
  {
    id: 'srv-3',
    icon: '🎸',
    name: 'Instrument Session Playing',
    price: 'NPR 8,000',
    rateValue: 'NPR 8,000 / $60',
    description: 'Studio tracking for acoustic guitar fingerstyle, piano chords, or violin solos.'
  },
  {
    id: 'srv-4',
    icon: '🎤',
    name: 'Vocal Feature & Studio Recording',
    price: 'NPR 10,000',
    rateValue: 'NPR 10,000 / $75',
    description: 'Lead vocals, harmony stacks, backing arrangements for your original songs.'
  },
  {
    id: 'srv-5',
    icon: '🎪',
    name: 'Live Performance / Gig Booking',
    price: 'Custom',
    rateValue: 'Custom Quote',
    description: 'Acoustic unplugged sets, concert festivals, corporate galas & wedding shows.'
  },
  {
    id: 'srv-6',
    icon: '🎹',
    name: '1-on-1 Music & Audio Mentorship',
    price: 'NPR 5,000',
    rateValue: 'NPR 5,000 / $40',
    description: 'Guitar/Piano/Violin technique or Logic Pro/Pro Tools audio engineering clinic.'
  }
];

const DEFAULT_PACKAGES = [
  {
    id: 'pkg-1',
    title: 'Stereo Mastering',
    description: 'Ideal for polished stereo mixes needing analog warmth, final EQ balance, and streaming loudness.',
    price: 'Rs. 3,500',
    unit: '/ Track ($35)',
    featured: false,
    badgeText: 'Most Popular',
    buttonText: 'Choose Stereo Master',
    features: [
      'Analog outboard summing & tape saturation',
      '-14 LUFS Spotify / Apple Music compliance',
      '24-bit 48kHz WAV + 320kbps MP3 delivery',
      'Up to 2 revision passes included',
      'Turnaround: 48–72 hours'
    ]
  },
  {
    id: 'pkg-2',
    title: 'Stem Mastering',
    description: 'Maximum control over individual sub-groups (Drums, Bass, Guitars, Vocals, Instruments).',
    price: 'Rs. 8,000',
    unit: '/ Track ($75)',
    featured: true,
    badgeText: 'Most Popular',
    buttonText: 'Choose Stem Master',
    features: [
      'Up to 8 stereo group stems processed',
      'Individual vocal/instrument de-essing & glue',
      'Multiband stereo imaging & low-end mono check',
      'Instrumental & Acapella master versions included',
      'Up to 3 revision passes included'
    ]
  },
  {
    id: 'pkg-3',
    title: 'Full Mix & Master',
    description: 'Complete end-to-end production mixdown from raw recorded stems to polished commercial release.',
    price: 'Rs. 18,000',
    unit: '/ Track ($160)',
    featured: false,
    badgeText: 'Most Popular',
    buttonText: 'Choose Full Mix & Master',
    features: [
      'Unlimited audio stems / multi-tracks',
      'Vocal pitch correction (Melodyne) & timing alignment',
      'Drum replacement/layering & acoustic sweetening',
      'Final analog master + Performance tracks',
      'Dedicated studio listening session in Patan'
    ]
  }
];

const DEFAULT_SETTINGS = {
  whatsappNumber: '9779840515079',
  studioEmail: 'prabhatmaharjan97@gmail.com',
  studioPhone: '+977 9840515079',
  studioAddress: 'Prabhat Maharjan Sound Studio, Patan, Kathmandu, Nepal',
  instagramUrl: 'https://www.instagram.com/maharjan.prabhat/',
  youtubeUrl: 'https://www.youtube.com/channel/UC5GVgl4vYWJJbNpOG7TTtnA',
  websiteTheme: 'bright-coral',
  visualizerStyle: 'bars-pro',
  adminPin: 'studio@2026'
};

const DEFAULT_SHOWS = [
  {
    id: 'show-1',
    title: 'Kathmandu Acoustic Echoes Gala',
    date: '2026-11-28',
    month: 'NOV',
    day: '28',
    year: '2026',
    time: '6:30 PM - 9:30 PM',
    venue: 'Rastriya Nachghar (National Theatre), Jamal, Kathmandu',
    category: 'concert',
    categoryLabel: 'Orchestral Concert',
    status: 'Limited Seats',
    statusClass: 'status-selling',
    description: 'An intimate evening featuring grand piano accompaniments, solo violin arrangements, and unplugged acoustic storytelling with full chamber orchestra.',
    ticketText: 'Reserve Seats',
    mapUrl: 'https://maps.google.com/?q=Rastriya+Nachghar+Kathmandu'
  },
  {
    id: 'show-2',
    title: 'Patan Courtyard Strings Unplugged',
    date: '2026-12-05',
    month: 'DEC',
    day: '05',
    year: '2026',
    time: '5:00 PM - 8:00 PM',
    venue: 'Patan Museum Courtyard, Keshav Narayan Chowk, Lalitpur',
    category: 'festival',
    categoryLabel: 'Acoustic Festival',
    status: 'Selling Fast',
    statusClass: 'status-open',
    description: 'A heritage open-air performance featuring traditional Nepali violin interludes, acoustic fingerstyle guitar, and original ballads.',
    ticketText: 'RSVP Pass',
    mapUrl: 'https://maps.google.com/?q=Patan+Museum+Lalitpur'
  },
  {
    id: 'show-3',
    title: 'Pokhara Lakeside Acoustic Sunset',
    date: '2026-12-22',
    month: 'DEC',
    day: '22',
    year: '2026',
    time: '4:30 PM - 7:30 PM',
    venue: 'Basundhara Park Waterfront Amphitheatre, Pokhara',
    category: 'festival',
    categoryLabel: 'Acoustic Festival',
    status: 'RSVP Open',
    statusClass: 'status-open',
    description: 'Sunset acoustic session featuring heartfelt vocals, acoustic guitar riffs, and ambient violin solos overlooking Phewa Lake.',
    ticketText: 'Free Entry / RSVP',
    mapUrl: 'https://maps.google.com/?q=Basundhara+Park+Pokhara'
  },
  {
    id: 'show-4',
    title: 'Winter Chamber Gala & Studio Showcase',
    date: '2027-01-15',
    month: 'JAN',
    day: '15',
    year: '2027',
    time: '7:00 PM - 10:30 PM',
    venue: 'The Grand Ballroom, The Everest Hotel, Kathmandu',
    category: 'gala',
    categoryLabel: 'Cultural Gala',
    status: 'VIP Tables Only',
    statusClass: 'status-sold',
    description: 'Annual prestigious winter music gala spotlighting album arrangements, live violin quartets, and audio engineering demonstrations.',
    ticketText: 'Inquire VIP',
    mapUrl: 'https://maps.google.com/?q=The+Everest+Hotel+Kathmandu'
  }
];

const DEFAULT_TRACKS = [
  {
    id: 'track-1',
    title: 'Timi Kaha (तिमी कहाँ)',
    category: 'Official Single • Vocals & Composition',
    duration: '03:42',
    durationSec: 222,
    key: 'G Major / D',
    bpm: 78,
    description: 'Official single written, composed, and sung by Prabhat Maharjan. Mastered at Untitled Studio.',
    cover: 'assets/images/single-timi-kaha.jpg',
    audioUrl: 'https://firebasestorage.googleapis.com/v0/b/prabhat-maharjan.firebasestorage.app/o/tracks%2Ftrack-1_1795150636370.mp3?alt=media&token=fb4b2c4f-8c6d-4925-843c-ff6dd6b61950',
    style: 'guitar-vocal'
  },
  {
    id: 'track-2',
    title: 'Kathmandu Morning Mist',
    category: 'Piano & Vocal Session',
    duration: '04:15',
    durationSec: 255,
    key: 'D Minor',
    bpm: 70,
    description: 'Soulful live piano and acoustic vocal session recorded on Shure microphone in warm evening ambience.',
    cover: 'assets/images/piano-performance.jpg',
    style: 'piano-violin'
  },
  {
    id: 'track-3',
    title: 'Symphony Gala (Live with Orchestra)',
    category: 'Live Concert & Strings',
    duration: '03:28',
    durationSec: 208,
    key: 'A Major',
    bpm: 92,
    description: 'Live performance with grand symphony orchestra, acoustic violins, and audience applause.',
    cover: 'assets/images/live-concert.jpg',
    style: 'full-band'
  },
  {
    id: 'track-4',
    title: 'Acoustic Violin Solo (Studio Recording)',
    category: 'Acoustic Violin Instrumental',
    duration: '03:56',
    durationSec: 236,
    key: 'E Minor',
    bpm: 65,
    description: 'Pure acoustic violin tracking session recorded with precision condenser microphone.',
    cover: 'assets/images/violin-solo.jpg',
    style: 'violin-solo'
  },
  {
    id: 'track-5',
    title: 'Acoustic Fusion (Guitar, Flute & Tabla)',
    category: 'Acoustic Ensemble',
    duration: '02:50',
    durationSec: 170,
    key: 'C Major',
    bpm: 100,
    description: 'Authentic acoustic guitar collaboration with bansuri flutes and traditional tabla.',
    cover: 'assets/images/guitar-fingerstyle.jpg',
    style: 'stem-showcase'
  }
];

const DEFAULT_GALLERY = [
  {
    id: 'gal-1',
    src: 'assets/images/insta-1.jpg',
    caption: "Official release poster for 'तिमी कहाँ' — Written, Composed & Sung by Prabhat Maharjan. Music Mastering: Untitled Studio.",
    category: 'studio',
    likes: 584,
    comments: 62
  },
  {
    id: 'gal-2',
    src: 'assets/images/insta-2.jpg',
    caption: 'Soulful live acoustic piano and vocal session. Singing heartfelt original melodies through the Shure microphone.',
    category: 'instruments',
    likes: 720,
    comments: 85
  },
  {
    id: 'gal-3',
    src: 'assets/images/insta-3.jpg',
    caption: 'Tweed suit aesthetic studio portrait — Composer, Multi-Instrumentalist and Audio Engineering engineer in Kathmandu.',
    category: 'portraits',
    likes: 890,
    comments: 94
  },
  {
    id: 'gal-4',
    src: 'assets/images/insta-4.jpg',
    caption: 'Live performance on the grand concert stage with full symphonic orchestra and string violins.',
    category: 'stage',
    likes: 1045,
    comments: 112
  },
  {
    id: 'gal-5',
    src: 'assets/images/insta-5.jpg',
    caption: 'Solo acoustic violin recording session. Tracking high-frequency harmonics and emotive bow strokes into condenser mic.',
    category: 'instruments',
    likes: 642,
    comments: 48
  },
  {
    id: 'gal-6',
    src: 'assets/images/insta-6.jpg',
    caption: 'Backstage moment with senior music director. Discussing cinematic folk arrangements and orchestrations.',
    category: 'portraits',
    likes: 475,
    comments: 39
  },
  {
    id: 'gal-7',
    src: 'assets/images/insta-7.jpg',
    caption: 'Acoustic fingerstyle guitar tracking alongside traditional bansuri and tabla instruments.',
    category: 'instruments',
    likes: 712,
    comments: 53
  },
  {
    id: 'gal-8',
    src: 'assets/images/insta-8.jpg',
    caption: 'Vocal recording booth session — capturing raw, emotive vocal takes under warm studio lighting.',
    category: 'studio',
    likes: 830,
    comments: 76
  }
];

const DEMO_BOOKINGS = [
  {
    id: 'PRABHAT-89412',
    clientName: 'Suman Shrestha',
    email: 'suman.music@gmail.com',
    phone: '+977 9851 234567',
    service: 'Mixing & Mastering',
    date: '2026-11-20',
    timeSlot: '02:00 PM - 05:00 PM (Afternoon)',
    location: 'In-Studio (Sound Studio, Patan)',
    notes: 'Mixing and mastering for our 4-track acoustic indie EP. Ready with separate stems at 24bit/48kHz.',
    status: 'Pending',
    createdAt: '2026-11-14T10:30:00Z'
  },
  {
    id: 'PRABHAT-89410',
    clientName: 'Aayush Adhikari',
    email: 'aayush.band@outlook.com',
    phone: '+977 9801 987654',
    service: 'Instrument Session (Violin / Guitar)',
    date: '2026-11-24',
    timeSlot: '10:00 AM - 01:00 PM (Morning)',
    location: 'In-Studio (Sound Studio, Patan)',
    notes: 'Need solo acoustic violin tracks and acoustic guitar fingerstyle accompaniment for wedding single.',
    status: 'Confirmed',
    createdAt: '2026-11-13T16:20:00Z'
  },
  {
    id: 'PRABHAT-89408',
    clientName: 'Pratima Thapa',
    email: 'pratima.production@gmail.com',
    phone: '+977 9841 556677',
    service: 'Song Composing & Arrangement',
    date: '2026-11-28',
    timeSlot: '06:00 PM - 09:00 PM (Evening)',
    location: 'Online / Remote Consultation',
    notes: 'Composing Nepali modern folk track with piano and cinematic strings arrangement for upcoming short film.',
    status: 'Confirmed',
    createdAt: '2026-11-11T09:15:00Z'
  }
];

class CMSStore {
  constructor() {
    this.initDefaults();
    this.initCloudSync();
  }

  initCloudSync() {
    if (typeof window === 'undefined') return;
    setTimeout(async () => {
      if (!window.firebaseSync) return;

      // 1. Real-time Tracks listener
      window.firebaseSync.listenCollection('tracks', (cloudTracks) => {
        if (Array.isArray(cloudTracks) && cloudTracks.length > 0) {
          localStorage.setItem(CMS_STORAGE_KEYS.TRACKS, JSON.stringify(cloudTracks));
          window.dispatchEvent(new CustomEvent('cms:tracks-updated', { detail: cloudTracks }));
        }
      });

      // 2. Real-time Shows listener
      window.firebaseSync.listenCollection('shows', (cloudShows) => {
        if (Array.isArray(cloudShows) && cloudShows.length > 0) {
          localStorage.setItem(CMS_STORAGE_KEYS.SHOWS, JSON.stringify(cloudShows));
          window.dispatchEvent(new CustomEvent('cms:shows-updated', { detail: cloudShows }));
        }
      });

      // 3. Real-time Gallery listener
      window.firebaseSync.listenCollection('gallery', (cloudGallery) => {
        if (Array.isArray(cloudGallery) && cloudGallery.length > 0) {
          localStorage.setItem(CMS_STORAGE_KEYS.GALLERY, JSON.stringify(cloudGallery));
          window.dispatchEvent(new CustomEvent('cms:gallery-updated', { detail: cloudGallery }));
        }
      });

      // 4. Real-time Bookings listener
      window.firebaseSync.listenCollection('bookings', (cloudBookings) => {
        if (Array.isArray(cloudBookings) && cloudBookings.length > 0) {
          localStorage.setItem(CMS_STORAGE_KEYS.BOOKINGS, JSON.stringify(cloudBookings));
          window.dispatchEvent(new CustomEvent('cms:bookings-updated', { detail: cloudBookings }));
        }
      });

      // 5. Real-time Services listener
      window.firebaseSync.listenCollection('services', (cloudServices) => {
        if (Array.isArray(cloudServices) && cloudServices.length > 0) {
          localStorage.setItem(CMS_STORAGE_KEYS.SERVICES, JSON.stringify(cloudServices));
          window.dispatchEvent(new CustomEvent('cms:services-updated', { detail: cloudServices }));
        }
      });

      // 6. Real-time Settings (including Website Theme) listener
      window.firebaseSync.listenCollection('settings', (cloudSettings) => {
        if (Array.isArray(cloudSettings) && cloudSettings.length > 0 && cloudSettings[0]) {
          const merged = { ...DEFAULT_SETTINGS, ...cloudSettings[0] };
          localStorage.setItem(CMS_STORAGE_KEYS.SETTINGS, JSON.stringify(merged));
          window.dispatchEvent(new CustomEvent('cms:settings-updated', { detail: merged }));
        }
      });

      // 7. Real-time Mixing & Mastering Packages listener
      window.firebaseSync.listenCollection('packages', (cloudPackages) => {
        if (Array.isArray(cloudPackages) && cloudPackages.length > 0) {
          localStorage.setItem(CMS_STORAGE_KEYS.PACKAGES, JSON.stringify(cloudPackages));
          window.dispatchEvent(new CustomEvent('cms:packages-updated', { detail: cloudPackages }));
        }
      });

      // Seed cloud data if first time
      const cloudTracks = await window.firebaseSync.loadCollection('tracks');
      if (!cloudTracks || cloudTracks.length === 0) {
        window.firebaseSync.saveCollection('tracks', this.getTracks());
      }
      const cloudShows = await window.firebaseSync.loadCollection('shows');
      if (!cloudShows || cloudShows.length === 0) {
        window.firebaseSync.saveCollection('shows', this.getShows());
      }
      const cloudServices = await window.firebaseSync.loadCollection('services');
      if (!cloudServices || cloudServices.length === 0) {
        window.firebaseSync.saveCollection('services', this.getServices());
      }
      const cloudPackages = await window.firebaseSync.loadCollection('packages');
      if (!cloudPackages || cloudPackages.length === 0) {
        window.firebaseSync.saveCollection('packages', this.getPackages());
      }
    }, 400);
  }

  initDefaults() {
    if (!localStorage.getItem(CMS_STORAGE_KEYS.SETTINGS)) {
      localStorage.setItem(CMS_STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    }
    if (!localStorage.getItem(CMS_STORAGE_KEYS.SHOWS)) {
      localStorage.setItem(CMS_STORAGE_KEYS.SHOWS, JSON.stringify(DEFAULT_SHOWS));
    }
    if (!localStorage.getItem(CMS_STORAGE_KEYS.SERVICES)) {
      localStorage.setItem(CMS_STORAGE_KEYS.SERVICES, JSON.stringify(DEFAULT_SERVICES));
    }
    if (!localStorage.getItem(CMS_STORAGE_KEYS.PACKAGES)) {
      localStorage.setItem(CMS_STORAGE_KEYS.PACKAGES, JSON.stringify(DEFAULT_PACKAGES));
    }
    try {
      const storedTracks = JSON.parse(localStorage.getItem(CMS_STORAGE_KEYS.TRACKS) || '[]');
      if (storedTracks.length > 0) {
        let changed = false;
        storedTracks.forEach(t => {
          if (t.id === 'track-1' && !t.audioUrl) {
            t.audioUrl = DEFAULT_TRACKS[0].audioUrl;
            changed = true;
          }
        });
        if (changed) {
          localStorage.setItem(CMS_STORAGE_KEYS.TRACKS, JSON.stringify(storedTracks));
        }
      } else {
        localStorage.setItem(CMS_STORAGE_KEYS.TRACKS, JSON.stringify(DEFAULT_TRACKS));
      }
    } catch (e) {
      localStorage.setItem(CMS_STORAGE_KEYS.TRACKS, JSON.stringify(DEFAULT_TRACKS));
    }
    if (!localStorage.getItem(CMS_STORAGE_KEYS.GALLERY)) {
      localStorage.setItem(CMS_STORAGE_KEYS.GALLERY, JSON.stringify(DEFAULT_GALLERY));
    }
    if (!localStorage.getItem(CMS_STORAGE_KEYS.BOOKINGS)) {
      // Also merge any existing bookings made via booking.html
      let clientBookings = [];
      try {
        clientBookings = JSON.parse(localStorage.getItem('prabhat_maharjan_client_bookings') || '[]');
      } catch (e) { clientBookings = []; }
      const merged = [...clientBookings, ...DEMO_BOOKINGS];
      localStorage.setItem(CMS_STORAGE_KEYS.BOOKINGS, JSON.stringify(merged));
    }
  }

  // Auth Methods
  isLoggedIn() {
    return sessionStorage.getItem(CMS_STORAGE_KEYS.AUTH) === 'true';
  }

  login(pin) {
    const settings = this.getSettings();
    if (pin === settings.adminPin || pin === 'studio@2026') {
      sessionStorage.setItem(CMS_STORAGE_KEYS.AUTH, 'true');
      return true;
    }
    return false;
  }

  logout() {
    sessionStorage.removeItem(CMS_STORAGE_KEYS.AUTH);
  }

  // Settings
  getSettings() {
    try {
      const stored = JSON.parse(localStorage.getItem(CMS_STORAGE_KEYS.SETTINGS));
      if (!stored) return DEFAULT_SETTINGS;
      // Migrate: always apply latest defaults for critical contact fields
      const migrated = { ...DEFAULT_SETTINGS, ...stored };
      // Force correct phone/email if stored values are outdated placeholders
      if (stored.whatsappNumber === '9779841000000' || stored.whatsappNumber === '977984100000') {
        migrated.whatsappNumber = DEFAULT_SETTINGS.whatsappNumber;
      }
      if (stored.studioPhone === '+977 9841 000000') {
        migrated.studioPhone = DEFAULT_SETTINGS.studioPhone;
      }
      if (stored.studioEmail === 'prabhat.maharjan.music@gmail.com') {
        migrated.studioEmail = DEFAULT_SETTINGS.studioEmail;
      }
      if (stored.youtubeUrl === 'https://www.youtube.com' || !stored.youtubeUrl) {
        migrated.youtubeUrl = DEFAULT_SETTINGS.youtubeUrl;
      }
      return migrated;
    } catch (e) {
      return DEFAULT_SETTINGS;
    }
  }

  updateSettings(newSettings) {
    const current = this.getSettings();
    const updated = { ...current, ...newSettings };
    localStorage.setItem(CMS_STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    if (window.firebaseSync) window.firebaseSync.saveCollection('settings', [updated]);
    window.dispatchEvent(new CustomEvent('cms:settings-updated', { detail: updated }));
    return updated;
  }

  // Bookings
  getBookings() {
    try {
      return JSON.parse(localStorage.getItem(CMS_STORAGE_KEYS.BOOKINGS)) || [];
    } catch (e) {
      return [];
    }
  }

  addBooking(booking) {
    const bookings = this.getBookings();
    bookings.unshift(booking);
    localStorage.setItem(CMS_STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    try {
      localStorage.setItem('prabhat_maharjan_client_bookings', JSON.stringify(bookings));
    } catch (e) {}
    if (window.firebaseSync) window.firebaseSync.saveCollection('bookings', bookings);
    return bookings;
  }

  updateBookingStatus(id, newStatus) {
    const bookings = this.getBookings().map(b => {
      if (b.id === id) {
        return { ...b, status: newStatus };
      }
      return b;
    });
    localStorage.setItem(CMS_STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    if (window.firebaseSync) window.firebaseSync.saveCollection('bookings', bookings);
    return bookings;
  }

  deleteBooking(id) {
    const bookings = this.getBookings().filter(b => b.id !== id);
    localStorage.setItem(CMS_STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    try {
      localStorage.setItem('prabhat_maharjan_client_bookings', JSON.stringify(bookings));
    } catch (e) {}
    if (window.firebaseSync) window.firebaseSync.saveCollection('bookings', bookings);
    return bookings;
  }

  exportBookingsCsv() {
    const bookings = this.getBookings();
    if (bookings.length === 0) return null;

    const headers = ['Booking ID', 'Client Name', 'Email', 'Phone', 'Service', 'Date', 'Time Slot', 'Location', 'Status', 'Notes'];
    const rows = bookings.map(b => [
      `"${b.id || ''}"`,
      `"${(b.clientName || '').replace(/"/g, '""')}"`,
      `"${b.email || ''}"`,
      `"${b.phone || ''}"`,
      `"${b.service || ''}"`,
      `"${b.date || ''}"`,
      `"${b.timeSlot || ''}"`,
      `"${(b.location || '').replace(/"/g, '""')}"`,
      `"${b.status || 'Pending'}"`,
      `"${(b.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Prabhat_Maharjan_Bookings_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  }

  // Shows
  getShows() {
    try {
      let shows = JSON.parse(localStorage.getItem(CMS_STORAGE_KEYS.SHOWS)) || DEFAULT_SHOWS;
      // Auto-migrate any stale expired Nov 18 date to upcoming Nov 28
      let updated = false;
      shows = shows.map(s => {
        if (s.date === '2026-11-18') {
          s.date = '2026-11-28';
          s.day = '28';
          updated = true;
        }
        return s;
      });
      if (updated) {
        localStorage.setItem(CMS_STORAGE_KEYS.SHOWS, JSON.stringify(shows));
      }
      return shows;
    } catch (e) {
      return DEFAULT_SHOWS;
    }
  }

  addShow(show) {
    const shows = this.getShows();
    shows.unshift(show);
    localStorage.setItem(CMS_STORAGE_KEYS.SHOWS, JSON.stringify(shows));
    if (window.firebaseSync) window.firebaseSync.saveCollection('shows', shows);
    return shows;
  }

  updateShow(id, updatedFields) {
    const shows = this.getShows().map(s => s.id === id ? { ...s, ...updatedFields } : s);
    localStorage.setItem(CMS_STORAGE_KEYS.SHOWS, JSON.stringify(shows));
    if (window.firebaseSync) window.firebaseSync.saveCollection('shows', shows);
    return shows;
  }

  deleteShow(id) {
    const shows = this.getShows().filter(s => s.id !== id);
    localStorage.setItem(CMS_STORAGE_KEYS.SHOWS, JSON.stringify(shows));
    if (window.firebaseSync) window.firebaseSync.saveCollection('shows', shows);
    return shows;
  }

  // Tracks
  getTracks() {
    try {
      const stored = JSON.parse(localStorage.getItem(CMS_STORAGE_KEYS.TRACKS));
      if (stored && Array.isArray(stored) && stored.length > 0) {
        let updated = false;
        const list = stored.map(t => {
          if (t.id === 'track-1' && !t.audioUrl) {
            t.audioUrl = DEFAULT_TRACKS[0].audioUrl;
            updated = true;
          }
          return t;
        });
        if (updated) {
          localStorage.setItem(CMS_STORAGE_KEYS.TRACKS, JSON.stringify(list));
        }
        return list;
      }
      return DEFAULT_TRACKS;
    } catch (e) {
      return DEFAULT_TRACKS;
    }
  }

  addTrack(track) {
    const tracks = this.getTracks();
    tracks.unshift(track);
    localStorage.setItem(CMS_STORAGE_KEYS.TRACKS, JSON.stringify(tracks));
    if (window.firebaseSync) window.firebaseSync.saveCollection('tracks', tracks);
    return tracks;
  }

  deleteTrack(id) {
    const tracks = this.getTracks().filter(t => t.id !== id);
    localStorage.setItem(CMS_STORAGE_KEYS.TRACKS, JSON.stringify(tracks));
    if (window.firebaseSync) window.firebaseSync.saveCollection('tracks', tracks);
    return tracks;
  }

  updateTrack(id, updatedFields) {
    const tracks = this.getTracks().map(t => t.id === id ? { ...t, ...updatedFields } : t);
    localStorage.setItem(CMS_STORAGE_KEYS.TRACKS, JSON.stringify(tracks));
    if (window.firebaseSync) window.firebaseSync.saveCollection('tracks', tracks);
    return tracks;
  }

  // Gallery
  getGallery() {
    try {
      return JSON.parse(localStorage.getItem(CMS_STORAGE_KEYS.GALLERY)) || DEFAULT_GALLERY;
    } catch (e) {
      return DEFAULT_GALLERY;
    }
  }

  addPhoto(photo) {
    const gallery = this.getGallery();
    gallery.unshift(photo);
    localStorage.setItem(CMS_STORAGE_KEYS.GALLERY, JSON.stringify(gallery));
    if (window.firebaseSync) window.firebaseSync.saveCollection('gallery', gallery);
    return gallery;
  }

  deletePhoto(id) {
    const gallery = this.getGallery().filter(g => g.id !== id);
    localStorage.setItem(CMS_STORAGE_KEYS.GALLERY, JSON.stringify(gallery));
    if (window.firebaseSync) window.firebaseSync.saveCollection('gallery', gallery);
    return gallery;
  }

  // Services & Pricing Cards
  getServices() {
    try {
      const stored = localStorage.getItem(CMS_STORAGE_KEYS.SERVICES);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return DEFAULT_SERVICES;
    } catch (e) {
      return DEFAULT_SERVICES;
    }
  }

  addService(service) {
    const services = this.getServices();
    services.push(service);
    localStorage.setItem(CMS_STORAGE_KEYS.SERVICES, JSON.stringify(services));
    if (window.firebaseSync) window.firebaseSync.saveCollection('services', services);
    return services;
  }

  updateService(id, updatedFields) {
    const services = this.getServices().map(s => s.id === id ? { ...s, ...updatedFields } : s);
    localStorage.setItem(CMS_STORAGE_KEYS.SERVICES, JSON.stringify(services));
    if (window.firebaseSync) window.firebaseSync.saveCollection('services', services);
    return services;
  }

  deleteService(id) {
    const services = this.getServices().filter(s => s.id !== id);
    localStorage.setItem(CMS_STORAGE_KEYS.SERVICES, JSON.stringify(services));
    if (window.firebaseSync) window.firebaseSync.saveCollection('services', services);
    return services;
  }

  // Mixing & Mastering Packages
  getPackages() {
    try {
      const stored = localStorage.getItem(CMS_STORAGE_KEYS.PACKAGES);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return DEFAULT_PACKAGES;
    } catch (e) {
      return DEFAULT_PACKAGES;
    }
  }

  addPackage(pkg) {
    const packages = this.getPackages();
    packages.push(pkg);
    localStorage.setItem(CMS_STORAGE_KEYS.PACKAGES, JSON.stringify(packages));
    if (window.firebaseSync) window.firebaseSync.saveCollection('packages', packages);
    return packages;
  }

  updatePackage(id, updatedFields) {
    const packages = this.getPackages().map(p => p.id === id ? { ...p, ...updatedFields } : p);
    localStorage.setItem(CMS_STORAGE_KEYS.PACKAGES, JSON.stringify(packages));
    if (window.firebaseSync) window.firebaseSync.saveCollection('packages', packages);
    return packages;
  }

  deletePackage(id) {
    const packages = this.getPackages().filter(p => p.id !== id);
    localStorage.setItem(CMS_STORAGE_KEYS.PACKAGES, JSON.stringify(packages));
    if (window.firebaseSync) window.firebaseSync.saveCollection('packages', packages);
    return packages;
  }

  resetAllData() {
    localStorage.setItem(CMS_STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    localStorage.setItem(CMS_STORAGE_KEYS.SHOWS, JSON.stringify(DEFAULT_SHOWS));
    localStorage.setItem(CMS_STORAGE_KEYS.TRACKS, JSON.stringify(DEFAULT_TRACKS));
    localStorage.setItem(CMS_STORAGE_KEYS.GALLERY, JSON.stringify(DEFAULT_GALLERY));
    localStorage.setItem(CMS_STORAGE_KEYS.SERVICES, JSON.stringify(DEFAULT_SERVICES));
    localStorage.setItem(CMS_STORAGE_KEYS.BOOKINGS, JSON.stringify(DEMO_BOOKINGS));
  }
}

// Global instance
window.cmsStore = new CMSStore();

