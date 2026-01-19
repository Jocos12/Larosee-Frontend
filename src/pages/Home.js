// Home.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css'; // Nous allons créer ce fichier CSS

const Home = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('hero');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState({ type: 'image', src: '' });

  // Simuler le chargement de la page
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  // Observer pour détecter la section active
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['hero', 'about', 'products', 'gallery', 'process', 'contact'];
      let current = 'hero';

      sections.forEach(section => {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 100 && rect.bottom >= 100) {
            current = section;
          }
        }
      });

      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Navigation functions
  const scrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (section) {
      window.scrollTo({
        top: section.offsetTop - 80,
        behavior: 'smooth'
      });
      setIsMobileMenuOpen(false);
    }
  };

  const handleLoginClick = () => {
    navigate('/login');
  };

  // Gallery modal functions
  const openModal = (src, type = 'image') => {
    setModalContent({ type, src });
    setIsModalOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setIsModalOpen(false);
    document.body.style.overflow = 'auto';
  };

  // Contact form submission
  const handleContactSubmit = (e) => {
    e.preventDefault();
    alert('Thank you for your message! We will contact you soon.');
    e.target.reset();
  };

  // Sections data
  const products = [
    {
      id: 1,
      name: "Classic 500ml",
      description: "The perfect individual serving. Our signature bottle design combines elegance with practicality.",
      price: "$2.99",
      image: "images/wat15.jpg",
      specs: [
        { icon: "fas fa-weight", text: "500ml" },
        { icon: "fas fa-tint", text: "Low Mineralization" },
        { icon: "fas fa-recycle", text: "100% Recyclable" }
      ],
      badge: "Best Seller"
    },
    {
      id: 2,
      name: "Family 1L",
      description: "Perfect for sharing. The larger format maintains our commitment to quality and sustainability.",
      price: "$4.99",
      image: "images/wat11.jpg",
      specs: [
        { icon: "fas fa-weight", text: "1 Liter" },
        { icon: "fas fa-tint", text: "Balanced Minerals" },
        { icon: "fas fa-recycle", text: "Eco-Friendly" }
      ],
      badge: "New"
    },
    {
      id: 3,
      name: "Premium Glass",
      description: "Our premium glass bottle edition. Perfect for special occasions and gourmet experiences.",
      price: "$7.99",
      image: "images/wat7.jpg",
      specs: [
        { icon: "fas fa-weight", text: "750ml" },
        { icon: "fas fa-tint", text: "Rich Minerals" },
        { icon: "fas fa-wine-glass-alt", text: "Reusable Glass" }
      ],
      badge: "Eco Choice"
    }
  ];

  const galleryItems = [
    {
      id: 1,
      type: 'image',
      src: 'images/wat18.jpg',
      title: 'Alpine Spring Source',
      description: 'Protected natural spring in the French Alps'
    },
    {
      id: 2,
      type: 'image',
      src: 'images/wat26.jpg',
      title: 'Bottling Facility',
      description: 'State-of-the-art production line'
    },
    {
      id: 3,
      type: 'image',
      src: 'images/wat22.jpg',
      title: 'Quality Laboratory',
      description: 'Daily testing for purity'
    },
    {
      id: 4,
      type: 'video',
      src: 'videos/videooo.mp4',
      title: 'Mountain Stream',
      description: 'Pure water flowing from the Alps'
    },
    {
      id: 5,
      type: 'image',
      src: 'images/wat9.jpg',
      title: 'Eco Packaging',
      description: '100% recyclable materials'
    },
    {
      id: 6,
      type: 'image',
      src: 'images/wat12.jpg',
      title: 'Product Range',
      description: 'Our complete collection'
    }
  ];

  const processSteps = [
    {
      number: 1,
      title: "Natural Filtration",
      description: "Water naturally filters through layers of alpine rock, acquiring its unique mineral composition over 15 years. This slow filtration process ensures purity and balanced mineral content."
    },
    {
      number: 2,
      title: "Protected Collection",
      description: "Water is collected directly at the source using stainless steel equipment to prevent contamination. The collection area is a protected natural reserve, ensuring water remains untouched by pollution."
    },
    {
      number: 3,
      title: "Quality Testing",
      description: "Every batch undergoes rigorous laboratory testing for mineral content, pH balance, and purity. We perform over 50 quality checks daily to maintain our high standards."
    },
    {
      number: 4,
      title: "Sustainable Bottling",
      description: "Water is bottled in eco-friendly, 100% recyclable containers using solar-powered machinery. Our bottling process maintains the water's natural properties without chemical treatment."
    }
  ];

  const features = [
    {
      icon: "fas fa-mountain",
      title: "Protected Source",
      description: "Located in a natural reserve, far from pollution and human activity."
    },
    {
      icon: "fas fa-flask",
      title: "Quality Control",
      description: "Daily testing ensures consistent mineral balance and purity."
    },
    {
      icon: "fas fa-leaf",
      title: "Sustainable Practices",
      description: "Eco-friendly packaging and responsible water management."
    },
    {
      icon: "fas fa-award",
      title: "Certified Excellence",
      description: "Multiple awards for taste, quality, and sustainability."
    }
  ];

  const contactInfo = [
    {
      icon: "fas fa-map-marker-alt",
      title: "Address",
      content: "La Rosée Minérale\n1234 Alpine Spring Road\nFrench Alps, 73000\nFrance"
    },
    {
      icon: "fas fa-phone",
      title: "Phone",
      content: "+33 (0)4 12 34 56 78"
    },
    {
      icon: "fas fa-envelope",
      title: "Email",
      content: "contact@laroseeminérale.com"
    },
    {
      icon: "fas fa-clock",
      title: "Business Hours",
      content: "Monday - Friday: 8:00 AM - 6:00 PM\nSaturday: 9:00 AM - 1:00 PM"
    }
  ];

  const footerLinks = {
    quick: ["Home", "About Us", "Products", "Our Process", "Contact"],
    products: ["Classic 500ml", "Family 1L", "Premium Glass", "Sparkling Water", "Limited Editions"],
    legal: ["Privacy Policy", "Terms of Service", "Cookie Policy", "Sustainability Report", "Quality Certifications"]
  };

  // Sections for page indicator
  const sections = [
    { id: 'hero', name: 'Home' },
    { id: 'about', name: 'About' },
    { id: 'products', name: 'Products' },
    { id: 'gallery', name: 'Gallery' },
    { id: 'process', name: 'Process' },
    { id: 'contact', name: 'Contact' }
  ];

  return (
    <>
      {/* Loader */}
      {isLoading && (
        <div id="page-loader">
          <div className="loader-content">
            <div className="water-loader">
              <div className="water-drop"></div>
              <div className="water-ripple"></div>
              <div className="water-ripple"></div>
              <div className="water-ripple"></div>
            </div>
            <p>Loading Purity...</p>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav id="main-nav">
        <div className="nav-container">
          <div className="footer-logo">
            <img src="images/logo.png" alt="La Rosée Minérale" className="logo-image" />
          </div>

          <button 
            className="mobile-menu-btn" 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <i className={`fas ${isMobileMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </button>

          <ul className={`nav-links ${isMobileMenuOpen ? 'active' : ''}`}>
            {sections.map(section => (
              <li key={section.id}>
                <a 
                  href={`#${section.id}`} 
                  className={`nav-link ${activeSection === section.id ? 'active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(section.id);
                  }}
                >
                  {section.name}
                </a>
              </li>
            ))}
            <li>
              <a 
                href="#login" 
                className="nav-link"
                onClick={(e) => {
                  e.preventDefault();
                  handleLoginClick();
                }}
              >
                Login
              </a>
            </li>
          </ul>
        </div>
      </nav>

      {/* Page Indicator */}
      <div className="page-indicator">
        {sections.map(section => (
          <div 
            key={section.id}
            className={`page-dot ${activeSection === section.id ? 'active' : ''}`}
            data-page={section.name}
            onClick={() => scrollToSection(section.id)}
          ></div>
        ))}
      </div>

      {/* Hero Section */}
      <section id="hero">
        <div className="hero-background">
          <video className="hero-video" autoPlay muted loop playsInline>
            <source src="videos/max.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <div className="video-overlay"></div>
        </div>

        <div className="container">
          <div className="hero-content floating-element">
            <h1 className="hero-title">La Rosée Minérale</h1>
            <p className="hero-subtitle">Pure Mineral Water from the Heart of the French Alps</p>
            <p>Experience the perfect balance of nature's purity and mineral richness. Our water is sourced from protected alpine springs, untouched by human contamination.</p>
            <div className="hero-buttons">
              <button 
                className="btn btn-primary"
                onClick={() => scrollToSection('products')}
              >
                Discover Our Products
              </button>
              <button 
                className="btn btn-secondary"
                onClick={() => scrollToSection('gallery')}
              >
                View Gallery
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about">
        <div className="container">
          <div className="section-title">
            <h2>Our Story</h2>
            <p>Discover the journey of La Rosée Minérale, from alpine springs to your table</p>
          </div>

          <div className="about-content">
            <div className="about-image">
              <img src="images/source.jpg" alt="Alpine Spring Source" />
            </div>
            <div className="about-text">
              <h2>Pure Alpine Excellence Since 1985</h2>
              <p>Founded by the Moreau family, La Rosée Minérale originates from a protected spring discovered deep within the French Alps. For generations, we've preserved this natural treasure, sharing its purity with those who appreciate exceptional quality.</p>
              <p>Our commitment extends beyond bottling water - we protect the ecosystem surrounding our spring, ensuring its purity for future generations.</p>
              
              <div className="about-features">
                {features.map((feature, index) => (
                  <div key={index} className="feature-item">
                    <div className="feature-icon">
                      <i className={feature.icon}></i>
                    </div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products">
        <div className="container">
          <div className="section-title">
            <h2>Our Products</h2>
            <p>Discover our range of premium mineral water products</p>
          </div>

          <div className="products-grid">
            {products.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-badge">{product.badge}</div>
                <div className="product-image">
                  <img src={product.image} alt={product.name} />
                </div>
                <div className="product-content">
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div className="product-price">{product.price}</div>
                  <div className="product-specs">
                    {product.specs.map((spec, index) => (
                      <div key={index} className="spec-item">
                        <i className={spec.icon}></i>
                        <span>{spec.text}</span>
                      </div>
                    ))}
                  </div>
                  <button className="btn btn-primary" style={{ width: '100%', marginTop: '20px' }}>
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery">
        <div className="container">
          <div className="section-title">
            <h2>Gallery</h2>
            <p>Explore the beauty of La Rosée Minérale through photos and videos</p>
          </div>

          <div className="gallery-container">
            {galleryItems.map(item => (
              <div 
                key={item.id} 
                className="gallery-item"
                onClick={() => openModal(item.src, item.type)}
              >
                {item.type === 'video' ? (
                  <video muted loop>
                    <source src={item.src} type="video/mp4" />
                  </video>
                ) : (
                  <img src={item.src} alt={item.title} />
                )}
                <div className="gallery-overlay">
                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Gallery Modal */}
          <div className={`gallery-modal ${isModalOpen ? 'active' : ''}`} id="galleryModal">
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="close-modal" onClick={closeModal}>&times;</button>
              {modalContent.type === 'video' ? (
                <video id="modalVideo" controls autoPlay>
                  <source src={modalContent.src} type="video/mp4" />
                </video>
              ) : (
                <img id="modalImage" src={modalContent.src} alt="" />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section id="process">
        <div className="container">
          <div className="section-title">
            <h2>Our Process</h2>
            <p>From alpine spring to your table - our commitment to excellence</p>
          </div>

          <div className="process-timeline">
            {processSteps.map(step => (
              <div key={step.number} className="process-step">
                <div className="step-number">{step.number}</div>
                <div className="step-content">
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact">
        <div className="container">
          <div className="section-title">
            <h2>Contact Us</h2>
            <p>Get in touch with La Rosée Minérale</p>
          </div>

          <div className="contact-content">
            <div className="contact-info">
              <h3>Contact Information</h3>
              {contactInfo.map((info, index) => (
                <div key={index} className="info-item">
                  <div className="info-icon">
                    <i className={info.icon}></i>
                  </div>
                  <div>
                    <h4>{info.title}</h4>
                    <p style={{ whiteSpace: 'pre-line' }}>{info.content}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="contact-form">
              <h3>Send Us a Message</h3>
              <form onSubmit={handleContactSubmit}>
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input type="text" id="name" name="name" required />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input type="email" id="email" name="email" required />
                </div>
                <div className="form-group">
                  <label htmlFor="subject">Subject</label>
                  <select id="subject" name="subject" required>
                    <option value="">Select a subject</option>
                    <option value="general">General Inquiry</option>
                    <option value="distribution">Distribution</option>
                    <option value="partnership">Partnership</option>
                    <option value="wholesale">Wholesale</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="message">Message</label>
                  <textarea id="message" name="message" required></textarea>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="main-footer">
        <div className="container">
          <div className="footer-content">
            <div>
              <div className="footer-logo">
                <img src="images/logo.png" alt="La Rosée Minérale" className="logo-image" />
              </div>
              <p>Pure mineral water from the heart of the French Alps. Experience nature's perfection in every drop.</p>
              <div className="social-links">
                <a href="#"><i className="fab fa-facebook-f"></i></a>
                <a href="#"><i className="fab fa-instagram"></i></a>
                <a href="#"><i className="fab fa-twitter"></i></a>
                <a href="#"><i className="fab fa-linkedin-in"></i></a>
                <a href="#"><i className="fab fa-youtube"></i></a>
              </div>
            </div>

            <div className="footer-links">
              <h4>Quick Links</h4>
              <ul>
                {footerLinks.quick.map((link, index) => (
                  <li key={index}>
                    <a 
                      href={`#${link.toLowerCase().replace(' ', '-')}`}
                      onClick={(e) => {
                        e.preventDefault();
                        if (link === 'Home') scrollToSection('hero');
                        else if (link === 'About Us') scrollToSection('about');
                        else if (link === 'Products') scrollToSection('products');
                        else if (link === 'Our Process') scrollToSection('process');
                        else if (link === 'Contact') scrollToSection('contact');
                      }}
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-links">
              <h4>Products</h4>
              <ul>
                {footerLinks.products.map((product, index) => (
                  <li key={index}>
                    <a 
                      href="#products"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection('products');
                      }}
                    >
                      {product}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-links">
              <h4>Legal</h4>
              <ul>
                {footerLinks.legal.map((item, index) => (
                  <li key={index}>
                    <a href="#">{item}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; 2024 La Rosée Minérale. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Home;