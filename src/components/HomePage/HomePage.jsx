// import React from 'react';
// import { useNavigate } from 'react-router-dom';
// import { FaDiceD20 } from "react-icons/fa";
// import { SiTicktick } from "react-icons/si";
// import { AiFillThunderbolt } from "react-icons/ai";
// import { GrUserExpert } from "react-icons/gr";
// import { MdOutlineMail } from "react-icons/md";
// import { FaLinkedin,FaGithub,FaDownload   } from "react-icons/fa";
// import { FaXTwitter } from "react-icons/fa6";
// import Header from '../Header/Header'
// import './HomePage.css';

// const Home = () => {
//   const date=new Date()
//   const currentYear=date.getFullYear()

//   const navigate=useNavigate()
//   const handleAnalyzeCheck=()=>{
//     navigate('/Analyze')
//   }

//   return (
//     <>
//     <Header />
//     <div className="home-container">
//       {/* Hero Section */}
//       <section id='home' className="hero-section">
//         <div className="hero-content">
//           <h1 className="hero-title">
//             Elevate Your Career with 
//             <span className="gradient-text"> AI-Powered Resume Analysis</span>
//           </h1>
//           <p className="hero-description">
//             Get instant feedback, optimization suggestions, and ATS compatibility scores 
//             to make your resume stand out from the crowd.
//           </p>
//           <button onClick={handleAnalyzeCheck} className="analyze-btn">
//             <FaDiceD20 />
//             Analyze Your Resume
//           </button>
//         </div>
//         <div className="hero-visual">
//           <div className="floating-card">
//             <div className="card-header">Resume.pdf</div>
//             <div className="card-content">
//               <div className="progress-bar">
//                 <div className="progress-fill"></div>
//               </div>
//               <p>ATS Score: 94%</p>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* About Me Section */}
//       <section id="about" className="about-section">
//         <div className="about-container">
//           <h2 className="section-title">About</h2>
//           <div className="about-content">
//             <div className="about-text">
//               <p className="about-description">
//               <strong>SmartHire</strong> is your intelligent resume enhancement assistant designed to help job seekers stand out in a competitive job market. Built with AI-powered technologies like <strong>GROQ</strong>, SmartHire analyzes your existing resume, compares it with a target job description, and gives you personalized feedback including ATS scores, matched and missing keywords, and expert improvement tips.
//               </p>
//               <h2 className="section-title">What you get</h2>
//               <div className="features-grid">
//                 <div className="feature-item">
//                   <div className="feature-icon">
//                     <SiTicktick />
//                   </div>
//                   <span>ATS Optimization</span>
//                 </div>
//                 <div className="feature-item">
//                   <div className="feature-icon">
//                   <AiFillThunderbolt />
//                   </div>
//                   <span>Instant Analysis</span>
//                 </div>
//                 <div className="feature-item">
//                   <div className="feature-icon">
//                   <GrUserExpert />
//                   </div>
//                   <span>Expert Recommendations</span>
//                 </div>
//                 <div className="feature-item">
//                   <div className="feature-icon">
//                   <FaDownload />
//                   </div>
//                   <span>Download Sample Resume</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Footer */}
//       <footer id="contact" className="footer">
//         <div className="footer-container">
          
          
//             <p className="footer-bottom">&copy; {currentYear} SmartHire. All rights reserved.</p>
          
//         </div>
//       </footer>
//     </div>
//     </>
//   );
// };

// export default Home;
//!ui change 
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaDiceD20 } from "react-icons/fa";
import { SiTicktick } from "react-icons/si";
import { AiFillThunderbolt } from "react-icons/ai";
import { GrUserExpert } from "react-icons/gr";
import { FaDownload } from "react-icons/fa";
import Header from '../Header/Header';

const Home = () => {
  const date = new Date();
  const currentYear = date.getFullYear();
  const navigate = useNavigate();

  const styles = {
    page: {
      minHeight: '100vh',
      background: '#f8fafc',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      color: '#111827',
    },

    /* ── HERO ── */
    hero: {
      background: '#fff',
      borderBottom: '1px solid #e5e7eb',
      padding: '5rem 2rem 4rem',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
      gap: 24,
    },
    badge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      fontSize: 11,
      fontWeight: 600,
      letterSpacing: '0.07em',
      textTransform: 'uppercase',
      background: '#eef2ff',
      color: '#4338ca',
      border: '1px solid #c7d2fe',
      borderRadius: 99,
      padding: '4px 14px',
    },
    heroTitle: {
      fontSize: 'clamp(2rem, 5vw, 3rem)',
      fontWeight: 800,
      lineHeight: 1.15,
      color: '#111827',
      margin: 0,
      maxWidth: 680,
    },
    gradientText: {
      background: 'linear-gradient(135deg, #6366f1 0%, #818cf8 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
    },
    heroSub: {
      fontSize: 16,
      color: '#6b7280',
      lineHeight: 1.7,
      maxWidth: 520,
      margin: 0,
    },
    heroCta: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '12px 28px',
      fontSize: 14,
      fontWeight: 700,
      borderRadius: 10,
      border: 'none',
      background: '#6366f1',
      color: '#fff',
      cursor: 'pointer',
      transition: 'background 0.15s, transform 0.1s',
      letterSpacing: '0.01em',
    },

    /* ── PREVIEW CARD ── */
    previewWrap: {
      background: '#fff',
      border: '1px solid #e5e7eb',
      borderRadius: 16,
      padding: '1.25rem 1.5rem',
      maxWidth: 380,
      width: '100%',
      boxShadow: '0 4px 24px 0 rgba(99,102,241,0.07)',
    },
    previewHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 14,
    },
    previewTitle: {
      fontSize: 12,
      fontWeight: 700,
      color: '#374151',
      textTransform: 'uppercase',
      letterSpacing: '0.06em',
    },
    previewBadge: {
      fontSize: 11,
      fontWeight: 600,
      background: '#f0fdf4',
      color: '#15803d',
      border: '1px solid #bbf7d0',
      borderRadius: 99,
      padding: '2px 10px',
    },
    scoreRow: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 10,
      marginBottom: 14,
    },
    scoreCard: (color, bg) => ({
      background: bg,
      border: `1px solid ${color}22`,
      borderRadius: 10,
      padding: '10px 14px',
    }),
    scoreNum: (color) => ({
      fontSize: 28,
      fontWeight: 800,
      color,
      lineHeight: 1,
    }),
    scoreLbl: {
      fontSize: 10,
      fontWeight: 600,
      color: '#9ca3af',
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      marginBottom: 4,
    },
    scoreSub: {
      fontSize: 11,
      color: '#6b7280',
      marginTop: 3,
    },
    trackWrap: {
      marginBottom: 12,
    },
    trackRow: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginBottom: 6,
    },
    trackLabel: {
      minWidth: 72,
      fontSize: 11,
      color: '#6b7280',
      textTransform: 'capitalize',
    },
    track: {
      flex: 1,
      height: 6,
      background: '#f3f4f6',
      borderRadius: 99,
      overflow: 'hidden',
    },
    tagRow: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 5,
    },
    tagGreen: {
      fontSize: 11,
      padding: '2px 8px',
      borderRadius: 99,
      fontWeight: 500,
      background: '#f0fdf4',
      color: '#15803d',
      border: '1px solid #bbf7d0',
    },
    tagRed: {
      fontSize: 11,
      padding: '2px 8px',
      borderRadius: 99,
      fontWeight: 500,
      background: '#fef2f2',
      color: '#b91c1c',
      border: '1px solid #fecaca',
    },

    /* ── ABOUT ── */
    aboutSection: {
      padding: '4rem 2rem',
      maxWidth: 900,
      margin: '0 auto',
    },
    sectionLabel: {
      fontSize: 11,
      fontWeight: 700,
      color: '#6366f1',
      textTransform: 'uppercase',
      letterSpacing: '0.1em',
      marginBottom: 8,
    },
    sectionTitle: {
      fontSize: 'clamp(1.4rem, 3vw, 1.9rem)',
      fontWeight: 800,
      color: '#111827',
      margin: '0 0 12px',
    },
    aboutDesc: {
      fontSize: 15,
      color: '#6b7280',
      lineHeight: 1.75,
      maxWidth: 640,
      margin: '0 0 2rem',
    },
    featuresGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: 14,
    },
    featureCard: {
      background: '#fff',
      border: '1px solid #e5e7eb',
      borderRadius: 12,
      padding: '1.25rem',
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
    },
    featureIcon: {
      width: 38,
      height: 38,
      background: '#eef2ff',
      color: '#6366f1',
      borderRadius: 10,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 16,
    },
    featureName: {
      fontSize: 13,
      fontWeight: 600,
      color: '#111827',
    },

    /* ── FOOTER ── */
    footer: {
      background: '#fff',
      borderTop: '1px solid #e5e7eb',
      padding: '1.5rem 2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    footerLogo: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      fontSize: 14,
      fontWeight: 700,
      color: '#111827',
    },
    footerRight: {
      fontSize: 12,
      color: '#9ca3af',
    },
  };

  const sections = [
    { score: 94, color: '#16a34a', bg: '#f0fdf4', label: 'ATS Score', sub: 'Formatting & keywords' },
    { score: 87, color: '#6366f1', bg: '#eef2ff', label: 'Job Match', sub: 'Role suitability' },
  ];
  const sectionScores = [
    { key: 'contact', pct: 95, color: '#16a34a' },
    { key: 'skills', pct: 88, color: '#16a34a' },
    { key: 'experience', pct: 76, color: '#d97706' },
    { key: 'summary', pct: 60, color: '#d97706' },
    { key: 'education', pct: 82, color: '#16a34a' },
  ];
  const matched = ['React', 'TypeScript', 'Node.js', 'REST API'];
  const missing = ['GraphQL', 'Docker'];

  const features = [
    { icon: <SiTicktick />, name: 'ATS Optimization', desc: 'Beat applicant tracking systems' },
    { icon: <AiFillThunderbolt />, name: 'Instant Analysis', desc: 'Results in seconds with Groq' },
    { icon: <GrUserExpert />, name: 'Expert Recommendations', desc: 'Tailored actionable tips' },
    { icon: <FaDownload />, name: 'Sample Resume', desc: 'Download a ready-to-use template' },
  ];

  return (
    <>
      <Header />
      <div style={styles.page}>

        {/* ── HERO ── */}
        <section id="home" style={styles.hero}>
          <span style={styles.badge}>
            <span style={{ fontSize: 10 }}>⚡</span>
            Powered by Groq · llama-3.3-70b
          </span>

          <h1 style={styles.heroTitle}>
            Elevate Your Career with{' '}
            <span style={styles.gradientText}>AI-Powered Resume Analysis</span>
          </h1>

          <p style={styles.heroSub}>
            Get instant feedback, optimization suggestions, and ATS compatibility scores
            to make your resume stand out from the crowd.
          </p>

          <button
            onClick={() => navigate('/Analyze')}
            style={styles.heroCta}
            onMouseEnter={e => e.currentTarget.style.background = '#4f46e5'}
            onMouseLeave={e => e.currentTarget.style.background = '#6366f1'}
          >
            <FaDiceD20 />
            Analyze Your Resume
          </button>

          {/* Preview card */}
          <div style={styles.previewWrap}>
            <div style={styles.previewHeader}>
              <span style={styles.previewTitle}>Resume.pdf</span>
              <span style={styles.previewBadge}>✓ Excellent</span>
            </div>

            <div style={styles.scoreRow}>
              {sections.map(s => (
                <div key={s.label} style={styles.scoreCard(s.color, s.bg)}>
                  <div style={styles.scoreLbl}>{s.label}</div>
                  <div style={styles.scoreNum(s.color)}>{s.score}<span style={{ fontSize: 14, fontWeight: 400 }}>%</span></div>
                  <div style={styles.scoreSub}>{s.sub}</div>
                </div>
              ))}
            </div>

            <div style={styles.trackWrap}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#374151', marginBottom: 8 }}>Section Scores</div>
              {sectionScores.map(s => (
                <div key={s.key} style={styles.trackRow}>
                  <span style={styles.trackLabel}>{s.key}</span>
                  <div style={styles.track}>
                    <div style={{ height: '100%', width: `${s.pct}%`, background: s.color, borderRadius: 99 }} />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 600, color: s.color, minWidth: 30, textAlign: 'right' }}>{s.pct}%</span>
                </div>
              ))}
            </div>

            <div style={{ fontSize: 11, fontWeight: 700, color: '#374151', marginBottom: 6 }}>Keywords</div>
            <div style={styles.tagRow}>
              {matched.map(k => <span key={k} style={styles.tagGreen}>{k}</span>)}
              {missing.map(k => <span key={k} style={styles.tagRed}>{k}</span>)}
            </div>
          </div>
        </section>

        {/* ── ABOUT ── */}
        <section id="about" style={styles.aboutSection}>
          <div style={styles.sectionLabel}>About SmartHire</div>
          <h2 style={styles.sectionTitle}>What you get</h2>
          <p style={styles.aboutDesc}>
            <strong>SmartHire</strong> is your intelligent resume enhancement assistant designed to help
            job seekers stand out in a competitive market. Built with <strong>GROQ</strong>, SmartHire
            analyzes your resume, compares it with a target job description, and delivers personalized
            feedback — ATS scores, matched & missing keywords, and expert improvement tips.
          </p>

          <div style={styles.featuresGrid}>
            {features.map(f => (
              <div key={f.name} style={styles.featureCard}>
                <div style={styles.featureIcon}>{f.icon}</div>
                <div>
                  <div style={styles.featureName}>{f.name}</div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginTop: 3 }}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer id="contact" style={styles.footer}>
          <div style={styles.footerLogo}>
            <span style={{ fontSize: 18 }}>📋</span>
            SmartHire
          </div>
          <span style={styles.footerRight}>&copy; {currentYear} SmartHire. All rights reserved.</span>
        </footer>

      </div>
    </>
  );
};

export default Home;