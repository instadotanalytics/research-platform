import React, { useState, useEffect } from "react";
import styles from "./Home.module.css";
import { FaChevronRight, FaChevronLeft } from "react-icons/fa6";

const slides = [
  {
    url: "https://plus.unsplash.com/premium_photo-1673697239961-c546f978cdcb?q=80&w=1171&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    text: "One Platform for All Exam",
    subText: "Full Year Test Series, Section mocks, Analytics & Progress tracking.",
    button: "Enroll Now",
  },
  {
    url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=1948&auto=format&fit=crop",
    text: "Practice Realistic Mock Test",
    subText: "Timed tests that match the real exam pattern and difficulty.",
    button: "Start Practice",
  },
  {
    url: "https://plus.unsplash.com/premium_photo-1673697239981-389164b7b87f?q=80&w=1144&auto=format&fit=crop",
    text: "Improve Faster With Analytics",
    subText: "Section-wise insights, strength tracking & personalized recommendations.",
    button: "Explore Plans",
  },
];

const Home = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-slide
  useEffect(() => {
    const interval = setInterval(() => setCurrentIndex((prev) => (prev + 1) % slides.length), 5000);
    return () => clearInterval(interval);
  }, []);

  // Navigation
  const changeSlide = (step) => setCurrentIndex((prev) => (prev + step + slides.length) % slides.length);
  const goToSlide = (index) => setCurrentIndex(index);

  return (
    <div className={styles.slider}>
      {/* Slide */}
      <div className={styles.slide} style={{ backgroundImage: `url(${slides[currentIndex].url})` }}>
        <div className={styles.overlay}>
          <h2 className={styles.title}>{slides[currentIndex].text}</h2>
          <p className={styles.subtitle}>{slides[currentIndex].subText}</p>
          <button className={styles.cta}>{slides[currentIndex].button}</button>
        </div>
      </div>

      {/* Arrows */}
      <button className={`${styles.btn} ${styles.left}`} onClick={() => changeSlide(-1)}><FaChevronLeft /></button>
      <button className={`${styles.btn} ${styles.right}`} onClick={() => changeSlide(1)}><FaChevronRight /></button>

      {/* Dots */}
      <div className={styles.dots}>
        {slides.map((_, idx) => (
          <span
            key={idx}
            className={`${styles.dot} ${idx === currentIndex ? styles.active : ""}`}
            onClick={() => goToSlide(idx)}
          />
        ))}
      </div>
    </div>
  );
};

export default Home;
