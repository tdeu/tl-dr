import React from 'react';
import styles from './ImpactSection.module.css';

const ImpactSection = ({ isMobile }) => {
  const impactMetrics = [
    {
      label: 'Market Reach',
      value: 'Pan-African',
      description: 'Operations across multiple African markets'
    },
    {
      label: 'Company Scale',
      value: 'Largest Stablecoin',
      description: 'Leading crypto operations in Africa'
    },
    {
      label: 'Innovation',
      value: 'DApps & Products',
      description: 'Building next-gen financial infrastructure'
    }
  ];

  return (
    <section
      id="impact"
      className={`${styles.impactSection} ${isMobile ? styles.mobileView : ''}`}
    >
      <div className={styles.container}>
        <div className={styles.statement}>
          <h1 className={styles.heroTitle}>TL;DR</h1>

          <p className={styles.mainStatement}>
            I am TL;DR—these are both my initials and my philosophy. I cultivate clarity in
            the digital chaos, currently running operations at Africa's largest stablecoin company
            and shipping products that solve real problems. I'm here to build things that last
            and matter beyond me.
          </p>
        </div>
      </div>
    </section>
  );
};

export default ImpactSection;