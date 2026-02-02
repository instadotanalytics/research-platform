import React from "react";
import styles from "./Card.module.css";

const Card = ({ image, name, desc }) => {
  return (
    <div className={styles.maincontainercard}>
      <img src={image} alt={name} className={styles.cardImage} />
      <div className={styles.cardContent}>
        <h2 className={styles.cardName}>{name}</h2>
        <p className={styles.cardDesc}>{desc}</p>
      </div>
    </div>
  );
};

export default Card;
