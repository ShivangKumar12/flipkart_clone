import React from 'react';
import './Footer.css';
import { Briefcase, HelpCircle, Gift, Star } from 'lucide-react';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-container">
          <div className="footer-links-grid">
            <div className="footer-col">
              <div className="footer-heading">ABOUT</div>
              <ul className="footer-list">
                <li><a href="#">Contact Us</a></li>
                <li><a href="#">About Us</a></li>
                <li><a href="#">Careers</a></li>
                <li><a href="#">Flipkart Stories</a></li>
                <li><a href="#">Press</a></li>
                <li><a href="#">Corporate Information</a></li>
              </ul>
            </div>
            
            <div className="footer-col">
              <div className="footer-heading">GROUP COMPANIES</div>
              <ul className="footer-list">
                <li><a href="#">Myntra</a></li>
                <li><a href="#">Cleartrip</a></li>
                <li><a href="#">Shopsy</a></li>
              </ul>
            </div>
            
            <div className="footer-col">
              <div className="footer-heading">HELP</div>
              <ul className="footer-list">
                <li><a href="#">Payments</a></li>
                <li><a href="#">Shipping</a></li>
                <li><a href="#">Cancellation & Returns</a></li>
                <li><a href="#">FAQ</a></li>
              </ul>
            </div>
            
            <div className="footer-col">
              <div className="footer-heading">CONSUMER POLICY</div>
              <ul className="footer-list">
                <li><a href="#">Cancellation & Returns</a></li>
                <li><a href="#">Terms Of Use</a></li>
                <li><a href="#">Security</a></li>
                <li><a href="#">Privacy</a></li>
                <li><a href="#">Sitemap</a></li>
                <li><a href="#">Grievance Redressal</a></li>
                <li><a href="#">EPR Compliance</a></li>
              </ul>
            </div>
          </div>
          
          <div className="footer-address-grid">
            <div className="footer-address-col border-left">
              <div className="footer-heading">Mail Us:</div>
              <p className="address-text">
                Flipkart Internet Private Limited,<br/>
                Buildings Alyssa, Begonia &<br/>
                Clove Embassy Tech Village,<br/>
                Outer Ring Road, Devarabeesanahalli Village,<br/>
                Bengaluru, 560103,<br/>
                Karnataka, India<br/>
                Social:
              </p>
            </div>
            
            <div className="footer-address-col">
              <div className="footer-heading">Registered Office Address:</div>
              <p className="address-text">
                Flipkart Internet Private Limited,<br/>
                Buildings Alyssa, Begonia &<br/>
                Clove Embassy Tech Village,<br/>
                Outer Ring Road, Devarabeesanahalli Village,<br/>
                Bengaluru, 560103,<br/>
                Karnataka, India<br/>
                CIN : U51109KA2012PTC066107<br/>
                Telephone: <a href="tel:044-45614700" className="phone-link">044-45614700</a> / <a href="tel:044-67415800" className="phone-link">044-67415800</a>
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom">
        <div className="footer-container bottom-container">
          <div className="bottom-links">
            <a href="#" className="bottom-link">
              <Briefcase size={14} className="bottom-icon text-yellow" />
              <span>Become a Seller</span>
            </a>
            <a href="#" className="bottom-link">
              <Star size={14} className="bottom-icon text-yellow" />
              <span>Advertise</span>
            </a>
            <a href="#" className="bottom-link">
              <Gift size={14} className="bottom-icon text-yellow" />
              <span>Gift Cards</span>
            </a>
            <a href="#" className="bottom-link">
              <HelpCircle size={14} className="bottom-icon text-yellow" />
              <span>Help Center</span>
            </a>
          </div>
          <div className="copyright">© 2007-2024 Flipkart.com</div>
          <div className="payment-methods">
            <img src="https://static-assets-web.flixcart.com/batman-returns/batman-returns/p/images/payment-method-c454fb.svg" alt="Payment methods" />
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
