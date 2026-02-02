import React from 'react'
import styles from "./CardLayout.module.css"

const CardLayout = ({ title, description, image, buttonText }) => {
  return (
    <div className={styles.cardlayout}>
      {/* Image */}
      {image && <img src={image} alt={title} className={styles.cardImage} />}

      {/* Content */}
      <div className={styles.cardContent}>
        <h2 className={styles.cardTitle}>{title}</h2>
        <p className={styles.cardDesc}>{description}</p>
        <div className={styles.perabutton}>
         <p>10 Free test</p>
         {buttonText && <button className={styles.cardBtn}>{buttonText}</button>}
        </div>
        
      </div>
    </div>
  )
}

export default CardLayout
