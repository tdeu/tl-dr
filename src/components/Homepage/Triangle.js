import React from 'react';
import styles from './Triangle.module.css';

const Triangle = () => {
  return (
    <div className={styles.homepage}>
      <div className={styles.heroContent}>
        <h1 className={styles.mainTitle}>TL;DR</h1>
        <p className={styles.tagline}>Scaling Crypto Operations Across Africa</p>
        <p className={styles.subtitle}>
          Strategic Tech Leadership at Africa's Largest Stablecoin Company
        </p>
      </div>
    </div>
  );
};

export default Triangle;