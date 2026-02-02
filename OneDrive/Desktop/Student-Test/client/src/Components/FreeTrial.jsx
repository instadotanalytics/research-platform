import React from "react";
import styles from "./FreeTrial.module.css";

const FreeTrial = () => {
  return (
    <div className={styles.trialContainer}>
      {/* Left Content */}
      <div className={styles.leftContent}>
        <h2>Start Your Free Trial</h2>
        <p>
          Get unlimited access to premium courses, mock tests and study
          materials. Try it for free and boost your preparation.
        </p>
        <button className={styles.trialBtn}>Start Your Free Trial</button>
      </div>

      {/* Right Image */}
      <div className={styles.rightImage}>
        <img
          src="https://plus.unsplash.com/premium_photo-1680807869086-e08309acfb24?q=80&w=1171&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
          alt="Free Trial"
        />
      </div>
    </div>
  );
};

export default FreeTrial;
