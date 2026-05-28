import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import '../../styles/landing.css';

const LOGOS = [
  'NORTHWIND',
  'MERIDIAN',
  'CASTLEROCK',
  'ARGOSY',
  'BLACKWOOD',
  'HARBORLINE',
  'KESTREL',
  'PINNACLE',
];

const TESTIMONIALS = [
  {
    initials: 'PM',
    quote:
      'We cut broker onboarding from 19 days to under 6 hours. Compliance loves it as much as our brokers do.',
    name: 'Priya Mehta',
    role: 'Head of Operations · Castlerock Securities',
  },
  {
    initials: 'DO',
    quote:
      'The auditor walked in expecting weeks of paperwork. We exported the trail in 11 minutes. They left impressed.',
    name: 'David Okoye',
    role: 'Chief Compliance Officer · Argosy Insurance',
  },
  {
    initials: 'LA',
    quote:
      "Onboarding used to be the bottleneck on every new market launch. BrokerOnBoard removed it entirely.",
    name: 'Lina Aaltonen',
    role: 'COO · Meridian Brokerage',
  },
];

const PRICING = {
  starter: { monthly: '499', yearly: '4,790' },
  growth: { monthly: '1,499', yearly: '14,390' },
};

const FAQS = [
  {
    q: 'How long does implementation take?',
    a: 'Most teams are live in 7 business days. Our white-glove team handles SSO, integrations, and template migration. Enterprise rollouts with custom workflows typically take 3-4 weeks.',
  },
  {
    q: 'Can we migrate broker data from our current system?',
    a: 'Yes. We support CSV, Salesforce, HubSpot, and direct database imports. Our team handles the migration as part of onboarding — no consultant needed.',
  },
  {
    q: 'Which platforms do you integrate with?',
    a: 'Salesforce, HubSpot, DocuSign, Dropbox Sign, Slack, Microsoft Teams, Okta, Azure AD, Workday, NetSuite, and eight more out of the box. REST API and webhooks cover everything else.',
  },
  {
    q: 'How is sensitive broker data protected?',
    a: 'AES-256 at rest, TLS 1.3 in transit, regional data residency available, SOC 2 Type II audited annually. Field-level encryption for PII; full audit log for every read and write.',
  },
  {
    q: 'How does pricing work for seasonal volume?',
    a: 'Starter and Growth bill by completed onboarding, not seat count. If you onboard nothing in a month, you pay the base only. Enterprise plans include volume true-up at quarter end.',
  },
  {
    q: "What's your support SLA?",
    a: 'Starter: 24h email response. Growth: 4h priority response, 99.95% uptime. Enterprise: 15-minute pager, dedicated CSM, 99.99% uptime with financial credits if missed.',
  },
];

const HEADLINE_WORDS = ['Onboard', 'brokers', 'in', 'minutes,', 'not', 'weeks.'];

function BrandMark({ size = 28 }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" width={size} height={size} aria-hidden="true">
      <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="1.6" />
      <ellipse cx="16" cy="16" rx="14" ry="6" stroke="currentColor" strokeWidth="1.6" transform="rotate(45 16 16)" />
      <ellipse cx="16" cy="16" rx="14" ry="6" stroke="currentColor" strokeWidth="1.6" transform="rotate(-45 16 16)" />
      <circle cx="16" cy="16" r="2.4" fill="currentColor" />
    </svg>
  );
}

export default function LandingPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [billing, setBilling] = useState('monthly');
  const [openFaq, setOpenFaq] = useState(-1);

  const navRef = useRef(null);
  const laptopRef = useRef(null);
  const carouselRef = useRef(null);
  const pricingToggleRef = useRef(null);
  const pricingSliderRef = useRef(null);

  // body class for the dark backdrop
  useEffect(() => {
    document.body.classList.add('bo-landing-active');
    return () => document.body.classList.remove('bo-landing-active');
  }, []);

  // navbar scroll state + laptop parallax
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const nav = navRef.current;
        if (nav) {
          if (y > 80) nav.classList.add('scrolled');
          else nav.classList.remove('scrolled');
        }
        if (laptopRef.current && y < 1000 && !reduceMotion) {
          laptopRef.current.style.transform = `translateY(${y * -0.06}px)`;
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // animated stat counters
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const els = document.querySelectorAll('.bo-landing [data-bo-counter]');
    if (!els.length || !('IntersectionObserver' in window)) return undefined;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseFloat(el.dataset.boCounter);
          const suffix = el.dataset.suffix || '';
          const duration = reduceMotion ? 0 : 1500;
          const start = performance.now();
          const step = (now) => {
            const t = duration === 0 ? 1 : Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            const value = target * eased;
            const display = Number.isInteger(target)
              ? Math.round(value).toLocaleString()
              : value.toFixed(1);
            el.textContent = display + suffix;
            if (t < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          obs.unobserve(el);
        });
      },
      { threshold: 0.4 },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  // testimonial auto-rotate
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return undefined;
    const wrap = carouselRef.current;
    let timer = setInterval(
      () => setActiveTestimonial((i) => (i + 1) % TESTIMONIALS.length),
      7000,
    );
    const stop = () => {
      clearInterval(timer);
      timer = null;
    };
    const start = () => {
      if (timer) return;
      timer = setInterval(
        () => setActiveTestimonial((i) => (i + 1) % TESTIMONIALS.length),
        7000,
      );
    };
    if (wrap) {
      wrap.addEventListener('mouseenter', stop);
      wrap.addEventListener('mouseleave', start);
    }
    return () => {
      if (timer) clearInterval(timer);
      if (wrap) {
        wrap.removeEventListener('mouseenter', stop);
        wrap.removeEventListener('mouseleave', start);
      }
    };
  }, []);

  // AOS init (CDN script attached in index.html)
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (window.AOS && !reduceMotion) {
      window.AOS.init({
        duration: 800,
        once: true,
        offset: 80,
        easing: 'cubic-bezier(0.16,1,0.3,1)',
      });
    }
  }, []);

  // pricing toggle slider position
  const positionSlider = useCallback(() => {
    const wrap = pricingToggleRef.current;
    const slider = pricingSliderRef.current;
    if (!wrap || !slider) return;
    const active = wrap.querySelector('button.active');
    if (!active) return;
    const rect = active.getBoundingClientRect();
    const parentRect = wrap.getBoundingClientRect();
    slider.style.width = `${rect.width}px`;
    slider.style.transform = `translateX(${rect.left - parentRect.left - 4}px)`;
  }, []);

  useEffect(() => {
    positionSlider();
    window.addEventListener('resize', positionSlider);
    return () => window.removeEventListener('resize', positionSlider);
  }, [positionSlider, billing]);

  // close mobile menu on Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const period = billing === 'yearly' ? '/yr' : '/mo';

  return (
    <div className="bo-landing">
      {/* NAV */}
      <header className="bo-navbar" ref={navRef}>
        <div className="container">
          <div className="bo-navbar-inner">
            <a href="#top" className="bo-logo" aria-label="BrokerOnBoard home">
              <BrandMark size={26} />
              <span>BrokerOnBoard</span>
            </a>

            <nav aria-label="Primary">
              <ul className="bo-nav-links">
                <li><a href="#features">Overview</a></li>
                <li><a href="#workflow">Features</a></li>
                <li><a href="#pricing">Pricing</a></li>
                <li><a href="#faq">About</a></li>
              </ul>
            </nav>

            <Link to="/login" className="btn-pill btn-pill-ghost bo-signin">Sign in</Link>

            <button
              type="button"
              className="bo-mobile-toggle"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <i className="bi bi-list" />
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE OVERLAY */}
      <div
        className={`bo-mobile-overlay${mobileOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        aria-hidden={!mobileOpen}
      >
        <button
          type="button"
          className="bo-mobile-close"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        >
          <i className="bi bi-x-lg" />
        </button>
        <a href="#features" onClick={() => setMobileOpen(false)}>Overview</a>
        <a href="#workflow" onClick={() => setMobileOpen(false)}>Features</a>
        <a href="#pricing" onClick={() => setMobileOpen(false)}>Pricing</a>
        <a href="#faq" onClick={() => setMobileOpen(false)}>About</a>
        <Link
          to="/login"
          className="btn-pill btn-pill-light"
          style={{ marginTop: 12 }}
          onClick={() => setMobileOpen(false)}
        >
          Sign in
        </Link>
      </div>

      {/* HERO */}
      <section className="bo-hero" id="top">
        <div className="bo-hero-aurora" aria-hidden="true" />
        <div className="bo-hero-noise" aria-hidden="true" />

        <div className="bo-hero-content">
          <span className="bo-hero-eyebrow">
            <span className="bo-pulse" aria-hidden="true" />
            SOC 2 Type II · Live in 14 countries
          </span>

          <h1 className="bo-hero-headline">
            {HEADLINE_WORDS.map((w, i) => (
              <span
                key={`${w}-${i}`}
                className="word"
                style={{ animationDelay: `${0.2 + i * 0.06}s` }}
              >
                {w}
                {i < HEADLINE_WORDS.length - 1 ? ' ' : ''}
              </span>
            ))}
          </h1>

          <p className="bo-hero-subhead">
            Replace 47-page onboarding packets with a guided digital flow. Brokers verify,
            sign, and start trading in under a day — without a single phone call from your
            ops team.
          </p>

          <div className="bo-hero-ctas">
            <a href="#pricing" className="btn-pill btn-pill-light">
              Schedule a Demo <i className="bi bi-arrow-right" />
            </a>
            <a href="#faq" className="btn-pill btn-pill-ghost">Contact Sales</a>
          </div>
        </div>

        <div className="bo-hero-laptop" ref={laptopRef}>
          <div className="bo-laptop-frame">
            <div className="bo-laptop-screen">
              <aside className="mock-sidebar">
                <div className="mock-sidebar-brand">
                  <i className="bi bi-hexagon-fill" style={{ color: 'var(--accent-cyan)', marginRight: 6 }} />
                  BrokerOnBoard
                </div>
                <div className="mock-nav-item active"><i className="bi bi-grid-1x2-fill" /> Dashboard</div>
                <div className="mock-nav-item"><i className="bi bi-people" /> Brokers</div>
                <div className="mock-nav-item"><i className="bi bi-file-earmark-text" /> Applications</div>
                <div className="mock-nav-item"><i className="bi bi-shield-check" /> KYC</div>
                <div className="mock-nav-item"><i className="bi bi-pen" /> Agreements</div>
                <div className="mock-nav-item"><i className="bi bi-bank2" /> Compliance</div>
                <div className="mock-nav-item"><i className="bi bi-bar-chart" /> Reports</div>
              </aside>
              <main className="mock-main">
                <div className="mock-header">
                  <div className="mock-title">Active Onboardings</div>
                  <div className="mock-pill">
                    <span
                      className="bo-pulse"
                      style={{ display: 'inline-block', marginRight: 6, verticalAlign: 'middle' }}
                    />
                    12 LIVE
                  </div>
                </div>
                <div className="mock-cards">
                  <div className="mock-card">
                    <div className="mock-card-label">PENDING KYC</div>
                    <div className="mock-card-value">47</div>
                  </div>
                  <div className="mock-card">
                    <div className="mock-card-label">AWAITING SIGN</div>
                    <div className="mock-card-value">18</div>
                  </div>
                  <div className="mock-card">
                    <div className="mock-card-label">READY TO ACTIVATE</div>
                    <div className="mock-card-value">9</div>
                  </div>
                </div>
                <div className="mock-chart">
                  <div className="mock-chart-label">Completion rate — last 30 days</div>
                  <svg viewBox="0 0 400 140" preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                      <linearGradient id="bolChartFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4ad8ff" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#4ad8ff" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="bolChartStroke" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#8b5cf6" />
                        <stop offset="50%" stopColor="#d946ef" />
                        <stop offset="100%" stopColor="#4ad8ff" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,100 L40,92 L80,96 L120,78 L160,82 L200,60 L240,66 L280,42 L320,48 L360,28 L400,20 L400,140 L0,140 Z"
                      fill="url(#bolChartFill)"
                    />
                    <path
                      d="M0,100 L40,92 L80,96 L120,78 L160,82 L200,60 L240,66 L280,42 L320,48 L360,28 L400,20"
                      fill="none"
                      stroke="url(#bolChartStroke)"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </main>
            </div>
            <div className="bo-laptop-base" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* LOGO MARQUEE */}
      <section className="bo-marquee" aria-label="Trusted by">
        <div className="container">
          <div className="bo-marquee-label">Trusted by leading brokerages</div>
        </div>
        <div className="bo-marquee-track">
          <div className="bo-marquee-row">
            {LOGOS.map((l) => (
              <div key={l} className="bo-marquee-item">{l}</div>
            ))}
            {LOGOS.map((l) => (
              <div key={`${l}-dup`} className="bo-marquee-item" aria-hidden="true">{l}</div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="bo-section" id="features">
        <div className="container">
          <div data-aos="fade-up">
            <span className="bo-eyebrow">What we do</span>
            <h2>Everything brokers need.<br />Nothing they don&apos;t.</h2>
            <p className="bo-section-sub">
              A complete onboarding stack, built for the most regulated industry on earth.
            </p>
          </div>

          <div className="row g-4">
            <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="0">
              <div className="glass bo-feature-card">
                <div className="bo-feature-icon"><i className="bi bi-shield-check" /></div>
                <h3>KYC Automation</h3>
                <p>Pull identity documents, run OCR, and verify against 200+ government and sanctions lists in under 60 seconds.</p>
              </div>
            </div>
            <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="100">
              <div className="glass bo-feature-card">
                <div className="bo-feature-icon"><i className="bi bi-pen" /></div>
                <h3>E-Signature Workflows</h3>
                <p>Generate, route, and countersign broker agreements without leaving the dashboard. Audit-ready every step of the way.</p>
              </div>
            </div>
            <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="200">
              <div className="glass bo-feature-card">
                <div className="bo-feature-icon"><i className="bi bi-bank2" /></div>
                <h3>Compliance Engine</h3>
                <p>Real-time regulatory checks across FINRA, IRDAI, SEBI, and 14 other jurisdictions — built by ex-bank compliance teams.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WORKFLOW */}
      <section className="bo-section" id="workflow">
        <div className="container">
          <div data-aos="fade-up">
            <span className="bo-eyebrow">How it works</span>
            <h2>From invite to active in 4 steps.</h2>
            <p className="bo-section-sub">Most brokers complete onboarding before lunch.</p>
          </div>

          <div className="bo-workflow-grid">
            {[
              { n: '01', t: 'Invite & Apply', d: 'Send a single link. Brokers complete a guided application from any device — no PDFs, no email chains.' },
              { n: '02', t: 'Verify Identity', d: 'Documents are captured, parsed, and cross-checked against KYC and AML registries automatically.' },
              { n: '03', t: 'Sign Agreements', d: "Counsel-approved templates pre-fill with the broker's data. One click, e-sign, done." },
              { n: '04', t: 'Go Live', d: 'Dashboard provisioning, depository linking, and segment activation happen automatically on approval.' },
            ].map((s, i) => (
              <div key={s.n} className="glass bo-step" data-aos="fade-up" data-aos-delay={i * 100}>
                <div className="bo-step-num">{s.n}</div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="bo-stats">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-3 col-6">
              <div className="bo-stat">
                <div className="bo-stat-value" data-bo-counter="12" data-suffix="x">0</div>
                <div className="bo-stat-label">faster onboarding</div>
              </div>
            </div>
            <div className="col-md-3 col-6">
              <div className="bo-stat">
                <div className="bo-stat-value" data-bo-counter="94" data-suffix="%">0</div>
                <div className="bo-stat-label">completion rate</div>
              </div>
            </div>
            <div className="col-md-3 col-6">
              <div className="bo-stat">
                <div className="bo-stat-value" data-bo-counter="2400" data-suffix="+">0</div>
                <div className="bo-stat-label">brokers onboarded</div>
              </div>
            </div>
            <div className="col-md-3 col-6">
              <div className="bo-stat">
                <div className="bo-stat-value" data-bo-counter="18">0</div>
                <div className="bo-stat-label">integrations</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bo-section">
        <div className="container">
          <div className="text-center" data-aos="fade-up">
            <span className="bo-eyebrow">Customer stories</span>
            <h2 className="mx-auto" style={{ maxWidth: 720 }}>What ops &amp; compliance leaders say.</h2>
          </div>

          <div
            className="bo-testimonial-wrap"
            ref={carouselRef}
            data-aos="fade-up"
            data-aos-delay="100"
            style={{ marginTop: 50 }}
          >
            {TESTIMONIALS.map((t, i) => (
              <div
                key={t.name}
                className={`glass bo-testimonial-card bo-testimonial-slide${i === activeTestimonial ? ' active' : ''}`}
              >
                <div className="bo-testimonial-quote">&ldquo;{t.quote}&rdquo;</div>
                <div className="bo-testimonial-meta">
                  <div className="bo-testimonial-avatar">{t.initials}</div>
                  <div className="text-start">
                    <div className="bo-testimonial-name">{t.name}</div>
                    <div className="bo-testimonial-role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}

            <div className="bo-carousel-dots" role="tablist" aria-label="Testimonials">
              {TESTIMONIALS.map((t, i) => (
                <button
                  key={t.name}
                  type="button"
                  className={i === activeTestimonial ? 'active' : ''}
                  aria-label={`Show testimonial ${i + 1}`}
                  onClick={() => setActiveTestimonial(i)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="bo-section" id="pricing">
        <div className="container text-center">
          <div data-aos="fade-up">
            <span className="bo-eyebrow">Pricing</span>
            <h2 className="mx-auto" style={{ maxWidth: 720 }}>Pricing that scales with your pipeline.</h2>
            <p className="bo-section-sub mx-auto" style={{ marginBottom: 32 }}>
              Pay per completed onboarding. No seat counts. No surprises.
            </p>

            <div className="bo-pricing-toggle" role="tablist" aria-label="Billing period" ref={pricingToggleRef}>
              <div className="bo-pricing-toggle-slider" ref={pricingSliderRef} />
              <button
                type="button"
                className={billing === 'monthly' ? 'active' : ''}
                role="tab"
                aria-selected={billing === 'monthly'}
                onClick={() => setBilling('monthly')}
              >
                Monthly
              </button>
              <button
                type="button"
                className={billing === 'yearly' ? 'active' : ''}
                role="tab"
                aria-selected={billing === 'yearly'}
                onClick={() => setBilling('yearly')}
              >
                Yearly <span style={{ fontSize: '.7rem', opacity: 0.7 }}>−20%</span>
              </button>
            </div>
          </div>

          <div className="row g-4 text-start" style={{ marginTop: 12 }}>
            <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="0">
              <div className="glass bo-pricing-card position-relative">
                <div className="bo-pricing-tier">Starter</div>
                <div className="d-flex align-items-end" style={{ gap: 6 }}>
                  <span className="bo-pricing-price">${PRICING.starter[billing]}</span>
                  <span className="bo-pricing-price-period">{period}</span>
                </div>
                <p className="bo-pricing-desc">For brokerages onboarding fewer than 25 brokers a month.</p>
                <ul className="bo-pricing-features">
                  <li><i className="bi bi-check-lg" /> 25 onboardings per month</li>
                  <li><i className="bi bi-check-lg" /> Core KYC + e-signature</li>
                  <li><i className="bi bi-check-lg" /> 3 admin seats</li>
                  <li><i className="bi bi-check-lg" /> Email support, 24h response</li>
                  <li><i className="bi bi-check-lg" /> Standard 99.9% SLA</li>
                </ul>
                <Link to="/register" className="btn-pill btn-pill-ghost" style={{ justifyContent: 'center' }}>
                  Start free trial
                </Link>
              </div>
            </div>

            <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="100">
              <div className="glass bo-pricing-card featured position-relative">
                <span className="bo-pricing-badge">Most popular</span>
                <div className="bo-pricing-tier">Growth</div>
                <div className="d-flex align-items-end" style={{ gap: 6 }}>
                  <span className="bo-pricing-price">${PRICING.growth[billing]}</span>
                  <span className="bo-pricing-price-period">{period}</span>
                </div>
                <p className="bo-pricing-desc">For growing teams that need every integration.</p>
                <ul className="bo-pricing-features">
                  <li><i className="bi bi-check-lg" /> 250 onboardings per month</li>
                  <li><i className="bi bi-check-lg" /> Full compliance engine</li>
                  <li><i className="bi bi-check-lg" /> Salesforce + DocuSign integrations</li>
                  <li><i className="bi bi-check-lg" /> 15 admin seats</li>
                  <li><i className="bi bi-check-lg" /> Priority support, 4h response</li>
                  <li><i className="bi bi-check-lg" /> 99.95% SLA</li>
                </ul>
                <Link to="/register" className="btn-pill btn-pill-light" style={{ justifyContent: 'center' }}>
                  Start free trial
                </Link>
              </div>
            </div>

            <div className="col-lg-4 col-md-6 mx-auto" data-aos="fade-up" data-aos-delay="200">
              <div className="glass bo-pricing-card position-relative">
                <div className="bo-pricing-tier">Enterprise</div>
                <div className="d-flex align-items-end" style={{ gap: 6 }}>
                  <span className="bo-pricing-price">Custom</span>
                </div>
                <p className="bo-pricing-desc">
                  Unlimited volume, dedicated regional infrastructure, white-glove implementation.
                </p>
                <ul className="bo-pricing-features">
                  <li><i className="bi bi-check-lg" /> Unlimited onboardings</li>
                  <li><i className="bi bi-check-lg" /> Dedicated CSM + solutions engineer</li>
                  <li><i className="bi bi-check-lg" /> SOC 2 + ISO custom controls</li>
                  <li><i className="bi bi-check-lg" /> Unlimited admin seats</li>
                  <li><i className="bi bi-check-lg" /> 24/7 pager, 15-min response</li>
                  <li><i className="bi bi-check-lg" /> 99.99% SLA with financial credits</li>
                  <li><i className="bi bi-check-lg" /> Regional data residency</li>
                </ul>
                <a href="#faq" className="btn-pill btn-pill-ghost" style={{ justifyContent: 'center' }}>
                  Contact Sales
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bo-section" id="faq">
        <div className="container">
          <div data-aos="fade-up" className="text-center">
            <span className="bo-eyebrow">FAQ</span>
            <h2 className="mx-auto" style={{ maxWidth: 720 }}>Questions, answered.</h2>
          </div>
          <div className="row justify-content-center" style={{ marginTop: 50 }}>
            <div className="col-lg-9" data-aos="fade-up" data-aos-delay="100">
              <div className="bo-faq">
                {FAQS.map((f, i) => (
                  <div key={f.q} className={`bo-faq-item${openFaq === i ? ' open' : ''}`}>
                    <button
                      type="button"
                      className="bo-faq-q"
                      aria-expanded={openFaq === i}
                      onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                    >
                      <span>{f.q}</span>
                      <span className="bo-faq-icon" aria-hidden="true"><i className="bi bi-plus-lg" /></span>
                    </button>
                    <div className="bo-faq-a">{f.a}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bo-final">
        <div className="bo-final-aurora" aria-hidden="true" />
        <div className="bo-hero-noise" aria-hidden="true" />
        <div className="container">
          <div className="glass bo-final-card" data-aos="fade-up">
            <h2>Stop losing brokers to paperwork.</h2>
            <p className="bo-final-sub">
              See BrokerOnBoard in action. Live demo in 30 minutes — tailored to your jurisdiction.
            </p>
            <form className="bo-final-form" onSubmit={(e) => e.preventDefault()}>
              <label htmlFor="cta-email" className="visually-hidden">Work email</label>
              <input
                id="cta-email"
                className="bo-final-input"
                type="email"
                placeholder="you@brokerage.com"
                required
              />
              <button type="submit" className="btn-pill btn-pill-light">
                Request Demo <i className="bi bi-arrow-right" />
              </button>
            </form>
            <div className="bo-final-micro">No credit card · 14-day trial · White-glove onboarding</div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bo-footer">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-4 col-md-6">
              <div className="bo-footer-brand">
                <BrandMark size={28} />
                <span>BrokerOnBoard</span>
              </div>
              <p className="bo-footer-tag">
                The operations layer for modern brokerages. Built for the most regulated
                industry on earth.
              </p>
            </div>
            <div className="col-lg-2 col-md-6 col-6">
              <h4>Product</h4>
              <ul>
                <li><a href="#features">Platform</a></li>
                <li><a href="#features">KYC</a></li>
                <li><a href="#features">Compliance</a></li>
                <li><a href="#features">E-Signature</a></li>
                <li><a href="#features">Integrations</a></li>
              </ul>
            </div>
            <div className="col-lg-2 col-md-6 col-6">
              <h4>Company</h4>
              <ul>
                <li><a href="#faq">About</a></li>
                <li><a href="#faq">Customers</a></li>
                <li><a href="#faq">Careers</a></li>
                <li><a href="#faq">Press</a></li>
                <li><a href="#faq">Contact</a></li>
              </ul>
            </div>
            <div className="col-lg-2 col-md-6 col-6">
              <h4>Resources</h4>
              <ul>
                <li><a href="#faq">Documentation</a></li>
                <li><a href="#faq">API Reference</a></li>
                <li><a href="#faq">Changelog</a></li>
                <li><a href="#faq">Security</a></li>
                <li><a href="#faq">Status</a></li>
              </ul>
            </div>
            <div className="col-lg-2 col-md-6 col-6">
              <h4>Legal</h4>
              <ul>
                <li><a href="#faq">Privacy</a></li>
                <li><a href="#faq">Terms</a></li>
                <li><a href="#faq">DPA</a></li>
                <li><a href="#faq">Cookies</a></li>
              </ul>
            </div>
          </div>

          <div className="bo-footer-bottom">
            <div className="bo-footer-copy">© 2026 BrokerOnBoard, Inc. · Made for brokers, by brokers.</div>
            <div className="bo-footer-social">
              <a href="#faq" aria-label="LinkedIn"><i className="bi bi-linkedin" /></a>
              <a href="#faq" aria-label="X"><i className="bi bi-twitter-x" /></a>
              <a href="#faq" aria-label="GitHub"><i className="bi bi-github" /></a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
