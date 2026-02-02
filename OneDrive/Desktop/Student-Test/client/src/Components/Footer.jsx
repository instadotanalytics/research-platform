import React from "react";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaTwitter } from "react-icons/fa";
import styles from "./Footer.module.css";

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        {/* Logo / Brand Name */}
        <div className={styles.brand}>
          <h2>TestSeriePro</h2>
          <p>Empowering your learning journey with the best online courses.</p>
           {/* Social Icons */}
          <div className={styles.socials}>
            <a href="https://facebook.com" target="_blank" rel="noreferrer"><FaFacebookF /></a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer"><FaInstagram /></a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer"><FaLinkedinIn /></a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer"><FaTwitter /></a>
          </div>
        </div>

        {/* Links Section */}
        <div className={styles.links}>
          <h3>Quick Links</h3>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/test-series">Test Series</a></li>
            <li><a href="/quizzes">Quizzes</a></li>
            
          </ul>
        </div>

        {/* Contact Section */}
        <div className={styles.contact}>
          <h3>Support</h3>
          <p>Help Center</p>
          <p>Contact</p>
          <p>Private Policy</p>
          

         
        </div>
      </div>

      <div className={styles.bottom}>
        <p>© 2025 EdTech. All Rights Reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
