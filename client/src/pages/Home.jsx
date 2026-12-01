import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Home.css";

function Home() {
  const [destination, setDestination] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();

    if (!destination.trim()) {
      alert("Please enter a destination!");
      return;
    }

    navigate(`/destination?city=${encodeURIComponent(destination.trim())}`);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    navigate("/login");
  };

  return (
    <div className="home-page">
      {/* Navbar */}
      <nav className="home-navbar">
        <Link to="/" className="home-logo">
          <span>✦</span> TravelSafe
        </Link>

        <div className="home-nav-links">
          <a href="#features">Features</a>
          <a href="#safety">Safety</a>
          <a href="#about">About</a>

          {isLoggedIn && (
            <>
              <Link to="/my-travel-plans" className="nav-menu-link">
                My Travel Plans
              </Link>

              <Link to="/my-notifications" className="nav-menu-link">
                Notifications 🔔
              </Link>

              <Link to="/risk-history" className="nav-menu-link">
                Risk History
              </Link>

              <Link to="/alert-settings" className="nav-menu-link">
                Alert Settings ⚙️
              </Link>
            </>
          )}
        </div>

        <div className="home-nav-buttons">
          {isLoggedIn ? (
            <button onClick={handleLogout} className="nav-login">
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className="nav-login">
                Login
              </Link>

              <Link to="/register" className="nav-register">
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            ✦ SMART TRAVEL SAFETY PLATFORM
          </div>

          <h1>
            Explore The World.
            <span> Travel With Confidence.</span>
          </h1>

          <p>
            Make smarter travel decisions with destination safety
            information, weather updates, health alerts and important
            travel advisories — all in one place.
          </p>

          <div className="hero-buttons">
            <Link
              to={isLoggedIn ? "/my-travel-plans" : "/register"}
              className="hero-primary-btn"
            >
              {isLoggedIn ? "My Travel Plans →" : "Start Your Journey →"}
            </Link>

            <a href="#features" className="hero-secondary-btn">
              Explore Features
            </a>
          </div>

          {/* Destination Search */}
          <form className="destination-search" onSubmit={handleSearch}>
            <div className="search-input">
              <span>📍</span>

              <input
                type="text"
                placeholder="Where do you want to travel?"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>

            <button type="submit">
              Search Destination →
            </button>
          </form>

          <div className="hero-trust">
            <span>✓ Destination Risk Information</span>
            <span>✓ Travel Safety Updates</span>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="hero-visual">
          <div className="hero-circle"></div>

          <div className="travel-card">
            <div className="travel-card-icon">🌍</div>
            <h3>Travel Smarter</h3>

            <p>Your journey deserves better preparation.</p>

            <div className="travel-card-line"></div>

            <div className="travel-card-bottom">
              <span>Stay Informed</span>
              <span>✦</span>
            </div>
          </div>

          <div className="floating-card floating-one">
            <span>🌤️</span>
            <div>
              <strong>Weather Updates</strong>
              <small>Stay prepared</small>
            </div>
          </div>

          <div className="floating-card floating-two">
            <span>🛡️</span>
            <div>
              <strong>Safety First</strong>
              <small>Travel confidently</small>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section" id="features">
        <div className="section-heading">
          <span>OUR FEATURES</span>
          <h2>Everything You Need For A Safer Journey</h2>

          <p>
            Get important travel safety information before and during
            your journey.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🌦️</div>
            <h3>Weather Monitoring</h3>
            <p>
              Stay updated about weather conditions and potential
              weather-related travel disruptions.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🏥</div>
            <h3>Health & Disease Alerts</h3>
            <p>
              Access relevant health information and disease-related
              travel alerts for your destination.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🌐</div>
            <h3>Government Advisories</h3>
            <p>
              Stay informed about official travel advisories and
              important destination updates.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🌪️</div>
            <h3>Natural Disaster Alerts</h3>
            <p>
              Learn about natural disaster warnings and environmental
              risks affecting your travel plans.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔔</div>
            <h3>Smart Notifications</h3>
            <p>
              Receive relevant notifications about important changes
              and safety updates.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🧳</div>
            <h3>Travel Planning</h3>
            <p>
              Save your destinations and organize travel plans with
              useful safety information.
            </p>
          </div>
        </div>
      </section>

      {/* Safety Section */}
      <section className="safety-section" id="safety">
        <div className="safety-content">
          <span className="safety-label">
            TRAVEL WITH AWARENESS
          </span>

          <h2>
            A Safer Journey
            <span> Starts With Better Information.</span>
          </h2>

          <p>
            Understanding possible risks before travelling helps you
            prepare better. TravelSafe brings multiple categories of
            safety information together to support informed decisions.
          </p>

          <Link to="/register" className="safety-btn">
            Create Your Account →
          </Link>
        </div>

        <div className="safety-points">
          <div className="safety-point">
            <span>01</span>
            <div>
              <h3>Check Your Destination</h3>
              <p>Explore available safety information.</p>
            </div>
          </div>

          <div className="safety-point">
            <span>02</span>
            <div>
              <h3>Understand Potential Risks</h3>
              <p>Review weather, health and advisory updates.</p>
            </div>
          </div>

          <div className="safety-point">
            <span>03</span>
            <div>
              <h3>Prepare Your Journey</h3>
              <p>Plan ahead and stay informed.</p>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="about-section" id="about">
        <div className="about-icon">✈</div>
        <h2>Travel More. Worry Less.</h2>

        <p>
          TravelSafe aims to make travel preparation easier by bringing
          useful destination safety information into one convenient
          platform.
        </p>

        <Link to="/register" className="about-btn">
          Join TravelSafe
        </Link>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div className="footer-logo">
          ✦ TravelSafe
        </div>

        <p>
          Your safety matters. Stay informed before every journey.
        </p>

        <div className="footer-bottom">
          <span>© 2026 TravelSafe. All Rights Reserved.</span>
          <span>Design by Palak Sharma.</span>
        </div>
      </footer>
    </div>
  );
}

export default Home;