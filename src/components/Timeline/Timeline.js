import React, { useState, useEffect } from 'react';
import styles from './Timeline.module.css';

const Timeline = ({ isMobile }) => {
  const [lifetimeStats, setLifetimeStats] = useState({ tech: 0, crypto: 0 });

  useEffect(() => {
    const calculateLifetimePercentages = () => {
      const birthDate = new Date('1989-02-15');
      const techStartDate = new Date('2012-05-01');
      const cryptoStartDate = new Date('2017-09-01');
      const now = new Date();

      // Calculate total lifetime in milliseconds
      const totalLifetime = now - birthDate;

      // Calculate time in tech and crypto in milliseconds
      const timeInTech = now - techStartDate;
      const timeInCrypto = now - cryptoStartDate;

      // Calculate percentages with high precision
      const techPercentage = (timeInTech / totalLifetime) * 100;
      const cryptoPercentage = (timeInCrypto / totalLifetime) * 100;

      setLifetimeStats({
        tech: techPercentage,
        crypto: cryptoPercentage
      });
    };

    // Calculate immediately
    calculateLifetimePercentages();

    // Update every 100ms for smooth decimal changes
    const interval = setInterval(calculateLifetimePercentages, 100);

    return () => clearInterval(interval);
  }, []);

  const experiences = [
    {
      title: 'Country Manager',
      company: 'Yellow Card Financials',
      location: 'Abidjan, CI',
      period: '2024 - Present',
      description: 'Managing operations for Africa\'s #1 stablecoin platform',
      highlights: [
        'Navigate complex regulatory landscape across markets',
        'Onboard high-volume institutional traders',
        'Maintain critical banking infrastructure partnerships',
        'Advanced Solidity Bootcamp Certification (ENCODE Club, Q1 2025)'
      ],
      type: 'crypto'
    },
    {
      title: 'Managing Director',
      company: 'KODIT.AI',
      location: 'Abidjan, CI',
      period: '2023 - Present',
      description: 'Leading my own web development agency',
      highlights: [
        'Build solutions for clients and ship projects I like (for hackathons sometimes)',
        'Solidity Bootcamp Certification (ENCODE Club, Q2 2024)'
      ],
      type: 'tech'
    },
    {
      title: 'General Manager',
      company: 'GoMyCode',
      location: 'Abidjan, CI',
      period: '2023 - 2024',
      description: 'Launched coding school centers across region',
      highlights: [
        'Led 50+ person team',
        '50% student enrollment growth in 6 months',
        'Secured major partnerships (B2B, B2G)'
      ],
      type: 'education'
    },
    {
      title: 'Customer Success Manager',
      company: 'gateway.fm',
      location: 'Remote',
      period: '2022',
      description: 'Web3 infrastructure platform',
      highlights: [
        'Institutional client relationships',
        'Technical onboarding',
        'Full-Stack JS Bootcamp Certification (GOMYCODE, 2022)'
      ],
      type: 'crypto'
    },
    {
      title: 'Operations Manager',
      company: 'Opera Software',
      location: 'Beijing/Nairobi/Abidjan',
      period: '2017 - 2022',
      description: 'Led Opera News app launch across African markets',
      highlights: [
        'Managed 30+ person cross-regional team',
        'Strategic partnerships & user acquisition',
        'Managed team building AI-driven content recommendations'
      ],
      type: 'tech'
    },
    {
      title: 'Marketing Strategist',
      company: 'SmartMesh.io',
      location: 'Beijing',
      period: '2017 - 2019',
      description: '',
      highlights: [],
      type: 'tech'
    },
    {
      title: 'Sports Content Marketer',
      company: 'Betway Sports',
      location: 'Cape Town',
      period: '2016 - 2017',
      description: '',
      highlights: [],
      type: 'tech'
    },
    {
      title: 'Marketing Assistant',
      company: 'SkatePro Aps',
      location: 'Århus, Denmark',
      period: '2016',
      description: '',
      highlights: [],
      type: 'tech'
    },
    {
      title: 'Complaint Resolution Advocate',
      company: 'Lenovo',
      location: 'Slovakia',
      period: '2013 - 2015',
      description: '',
      highlights: [],
      type: 'tech'
    },
    {
      title: 'Disbursement Account Analyst',
      company: 'IBM',
      location: 'Slovakia',
      period: '2012 - 2013',
      description: '',
      highlights: [],
      type: 'tech'
    }
  ];

  return (
    <section
      id="experience"
      className={`${styles.timelineSection} ${isMobile ? styles.mobileView : ''}`}
    >
      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>Professional Journey</h2>
        <p className={styles.sectionSubtitle}>
          {lifetimeStats.tech.toFixed(2)}% of my lifetime scaling tech • {lifetimeStats.crypto.toFixed(2)}% in crypto/Web3
        </p>

        <div className={styles.timeline}>
          {experiences.map((exp, index) => (
            <div key={index} className={`${styles.timelineItem} ${styles[exp.type]}`}>
              <div className={styles.timelineMarker}></div>
              <div className={`${styles.timelineContent} ${exp.highlights.length === 0 ? styles.minimal : ''}`}>
                {exp.highlights.length === 0 ? (
                  <div className={styles.timelineHeader}>
                    <h3 className={styles.jobTitle}>{exp.title}</h3>
                    <div className={styles.companyInfo}>
                      <span className={styles.company}>{exp.company}</span>
                      <span className={styles.location}>{exp.location}</span>
                    </div>
                    <span className={styles.period}>{exp.period}</span>
                  </div>
                ) : (
                  <>
                    <div className={styles.timelineHeader}>
                      <h3 className={styles.jobTitle}>{exp.title}</h3>
                      <span className={styles.period}>{exp.period}</span>
                    </div>
                    <div className={styles.companyInfo}>
                      <span className={styles.company}>{exp.company}</span>
                      <span className={styles.location}>{exp.location}</span>
                    </div>
                    <p className={styles.description}>{exp.description}</p>
                    {exp.highlights && (
                      <ul className={styles.highlights}>
                        {exp.highlights.map((highlight, idx) => (
                          <li key={idx}>{highlight}</li>
                        ))}
                      </ul>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Timeline;