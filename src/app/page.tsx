import React from 'react';
import type { Metadata } from 'next';
import {
  getProjects,
  getSkills,
  getEducation,
  getCertifications,
  getAbout,
  getSettings,
} from '@/lib/keystatic';
import { XIcon } from '@/components/ui/BrandIcons';
import { Navbar } from '@/components/ui/Navbar';
import { HeroBlindsBackground } from '@/components/ui/HeroBlindsBackground';

export const metadata: Metadata = {
  title: 'Sai Srikar | AI & Data Science Web Portfolio',
  description:
    'Portfolio of Sai Srikar, AI & Data Science student at Rajalakshmi Engineering College specializing in Cybersecurity.',
};

export const revalidate = 0; // Ensures immediate updates when Keystatic saves content

function getProjectIcon(slug: string): string {
  const s = slug.toLowerCase();
  if (s.includes('ultron')) return 'bot';
  if (s.includes('gamelap')) return 'gauge';
  if (s.includes('devs-website')) return 'globe';
  if (s.includes('devs') || s.includes('p2p')) return 'graduation-cap';
  if (s.includes('hackmentor') || s.includes('guardrail')) return 'shield-alert';
  if (s.includes('docmind') || s.includes('rag') || s.includes('doc')) return 'file-text';
  if (s.includes('shield') || s.includes('security') || s.includes('forensic')) return 'shield-check';
  if (s.includes('risonanza') || s.includes('voice') || s.includes('emotion') || s.includes('audio')) return 'mic';
  if (s.includes('ml') || s.includes('pipeline')) return 'brain';
  return 'code-2';
}

const ALL_BADGES = [
  {
    title: 'Snowflake Hands-On Essentials: Data Warehousing',
    issuer: 'Snowflake · Dec 2026',
    image: '/badges/snowflake-data-warehouse.png',
    url: '',
    featured: true,
  },
  {
    title: 'Explore Generative AI with the Vertex AI Gemini API',
    issuer: 'Google Cloud · Nov 2026',
    image: '/badges/explore-generative-ai-with-the-vertex-ai-gemini-api-skill-badge.png',
    url: 'https://www.credly.com/badges/6de753fc-b888-4064-ae4c-26bfacdd44f5',
    featured: true,
  },
  {
    title: 'Create Your First Gemini Enterprise Application',
    issuer: 'Google Cloud · Nov 2026',
    image: '/badges/create-your-first-gemini-enterprise-application.png',
    url: 'https://www.credly.com/badges/054b39e6-1fce-49f3-9113-2df975ee3321',
    featured: true,
  },
  {
    title: 'Configure Service Accounts and IAM Roles for Google Cloud',
    issuer: 'Google Cloud · Nov 2026',
    image: '/badges/configure-service-accounts-and-iam-roles-for-google-cloud-skill-badge.png',
    url: 'https://www.credly.com/badges/2017f3b8-3913-4a3d-af0b-b1a07244d778',
    featured: true,
  },
  {
    title: 'Build a Website on Google Cloud',
    issuer: 'Google Cloud · Nov 2026',
    image: '/badges/build-a-website-on-google-cloud-skill-badge.png',
    url: 'https://www.credly.com/badges/1e2a98d0-5f99-4cc7-aecb-96b265e87da2',
    featured: true,
  },
  {
    title: 'Develop AI-Powered Prototypes in Google AI Studio',
    issuer: 'Google Cloud · Nov 2026',
    image: '/badges/develop-ai-powered-prototypes-in-google-ai-studio.png',
    url: 'https://www.credly.com/badges/5c5f0575-24f2-4901-89fa-4927f9accd5a',
    featured: false,
  },
  {
    title: 'Analyze Images with the Cloud Vision API',
    issuer: 'Google Cloud · Nov 2026',
    image: '/badges/analyze-images-with-the-cloud-vision-api-skill-badge.png',
    url: 'https://www.credly.com/badges/bb57c311-df4c-463b-959a-5fbd548b1c4e',
    featured: false,
  },
  {
    title: 'Implement Speech and Language Solutions with Pre-trained APIs',
    issuer: 'Google Cloud · Nov 2026',
    image: '/badges/implement-speech-and-language-solutions-with-pre-trained-apis.png',
    url: 'https://www.credly.com/badges/a92d6c8c-81f8-4b7f-a854-379a19aefd7a',
    featured: false,
  },
  {
    title: 'Using the Google Cloud Speech API',
    issuer: 'Google Cloud · Nov 2026',
    image: '/badges/using-the-google-cloud-speech-api.png',
    url: 'https://www.credly.com/badges/4641d8c7-a8bd-473f-b644-992240251b2a',
    featured: false,
  },
  {
    title: 'Store, Process, and Manage Data on Google Cloud',
    issuer: 'Google Cloud · Nov 2026',
    image: '/badges/store-process-and-manage-data-on-google-cloud-console-skill-badge.png',
    url: 'https://www.credly.com/badges/d3c60067-f5ee-495a-be28-7820c497bd7b',
    featured: false,
  },
  {
    title: 'The Basics of Google Cloud Compute',
    issuer: 'Google Cloud · Nov 2026',
    image: '/badges/the-basics-of-google-cloud-compute-skill-badge.png',
    url: 'https://www.credly.com/badges/3da2ee04-c5ad-4f17-885d-32d8644aec5f',
    featured: false,
  },
];

const FEATURED_BADGES = ALL_BADGES.filter((b) => b.featured);

function getSkillIcon(category: string): string {
  const c = category.toLowerCase();
  if (c.includes('language')) return 'terminal';
  if (c.includes('framework')) return 'layers';
  if (c.includes('security')) return 'shield-check';
  if (c.includes('tool') || c.includes('database')) return 'wrench';
  return 'cpu';
}

export default async function HomePage() {
  const [projects, skills, education, certs, about, settings] = await Promise.all([
    getProjects(),
    getSkills(),
    getEducation(),
    getCertifications(),
    getAbout(),
    getSettings(),
  ]);

  const featuredProjects = projects.filter((p) => p.entry.featured !== false).slice(0, 6);
  const moreProjects = projects.filter((p) => !featuredProjects.some((fp) => fp.slug === p.slug));
  const topCerts = certs.slice(0, 3);
  const moreCerts = certs.slice(3);

  const heroEyebrow = settings?.heroEyebrow || 'AI/ML Associate @ DEVS REC · AI & Data Science';
  const heroHeading = settings?.heroHeading || "Hi, I'm Sai Srikar";
  const heroSubtitle =
    settings?.heroSubtitle ||
    'AI & Data Science undergraduate with a specialization in Cybersecurity, focused on building intelligent and secure systems.';

  const aboutHeadline = about?.headline || 'About Me';
  const aboutP1 =
    about?.paragraph1 ||
    "I'm a B.Tech student specializing in AI & Data Science (Honours in Cybersecurity), curious about how intelligent systems learn, adapt, and scale. I build precise, efficient solutions grounded in strong technical fundamentals.";
  const aboutP2 =
    about?.paragraph2 ||
    'Curious about the intersection of machine learning, cybersecurity, and intelligent software architecture — focused on building reliable, secure systems that perform dependably under real-world conditions.';
  const basedIn = about?.basedIn || 'Chennai, IN';
  const studying = about?.studying || 'AI & Data Science, Cybersecurity Honours';
  const focus = about?.focus || 'AI & Secure Systems';

  const email = settings?.email || 'saisrikarB@outlook.com';
  const githubUrl = settings?.githubUrl || 'https://github.com/Saisrikar20';
  const linkedinUrl = settings?.linkedinUrl || 'https://www.linkedin.com/in/sai-srikar-b-54b1b8359/';
  const xUrl = settings?.xUrl || 'https://x.com/saisrikar07';
  const instagramUrl = settings?.instagramUrl || 'https://www.instagram.com/__saisrikar__/';
  const credlyUrl = settings?.credlyUrl || 'https://www.credly.com/users/sai-srikar-b.8692032b';

  return (
    <>
      {/* Navbar */}
      <Navbar />

      {/* Main Content */}
      <main>
        {/* Hero Section */}
        <section id="home" className="hero">
          <HeroBlindsBackground />
          <div className="container hero-content">
            <span className="hero-eyebrow">{heroEyebrow}</span>
            <h1>
              {heroHeading.startsWith("Hi, I'm ") ? (
                <>
                  Hi, I&apos;m <span>{heroHeading.replace("Hi, I'm ", '')}</span>
                </>
              ) : (
                heroHeading
              )}
            </h1>
            <p>{heroSubtitle}</p>
            <div className="hero-actions">
              <a href="#projects" className="btn btn-primary hover-target">
                View My Work
              </a>
              <a href="#about" className="btn btn-outline hover-target">
                About Me
              </a>
            </div>
          </div>
          <a href="#about" className="scroll-indicator hover-target" aria-label="Scroll down">
            <i data-lucide="arrow-down"></i>
          </a>
        </section>

        {/* About Section */}
        <section id="about">
          <div className="container">
            <h2 className="section-title">{aboutHeadline}</h2>
            <div className="about-grid">
              <div className="about-text">
                <p>{aboutP1}</p>
                <p>{aboutP2}</p>
              </div>
              <div className="about-cards">
                <div className="info-card">
                  <div className="info-icon">
                    <i data-lucide="map-pin"></i>
                  </div>
                  <div className="info-content">
                    <h4>Based In</h4>
                    <p>{basedIn}</p>
                  </div>
                </div>
                <div className="info-card">
                  <div className="info-icon">
                    <i data-lucide="book-open"></i>
                  </div>
                  <div className="info-content">
                    <h4>Studying</h4>
                    <p>{studying}</p>
                  </div>
                </div>
                <div className="info-card">
                  <div className="info-icon">
                    <i data-lucide="code"></i>
                  </div>
                  <div className="info-content">
                    <h4>Focus</h4>
                    <p>{focus}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Projects Section */}
        <section id="projects">
          <div className="container">
            <h2 className="section-title">Selected Work</h2>
            <div className="projects-grid">
              {featuredProjects.map((project) => (
                <div key={project.slug} className="project-card hover-target">
                  <div className="project-title">
                    <h3>{project.entry.title}</h3>
                    <i data-lucide={getProjectIcon(project.slug)}></i>
                  </div>
                  <p className="project-desc">{project.entry.description}</p>

                  {/* Subprojects dropdown if ML Portfolio */}
                  {project.slug.includes('ml-projects') && (
                    <details className="subproject-dropdown">
                      <summary className="hover-target">
                        <span>Explore Projects (3)</span>
                        <i data-lucide="chevron-down" className="dropdown-icon"></i>
                      </summary>
                      <div className="subproject-content">
                        <div className="subproject-item">
                          <h5>
                            <i data-lucide="radar" style={{ width: 14, height: 14, color: 'var(--accent)' }}></i>{' '}
                            Sonar Rock-vs-Mine Classifier
                          </h5>
                          <p>
                            UCI Sonar dataset — iterated through 8 model versions from a broken baseline to a tuned SVM
                            (~83% CV / ~90.5% test accuracy).
                          </p>
                        </div>
                        <div className="subproject-item">
                          <h5>
                            <i data-lucide="activity" style={{ width: 14, height: 14, color: 'var(--accent)' }}></i>{' '}
                            Diabetes Prediction
                          </h5>
                          <p>
                            Pima Indians dataset — sklearn pipeline work, fixed data leakage, correct StandardScaler
                            placement inside pipelines, StratifiedKFold CV, GridSearchCV over SVM hyperparameters (~77%
                            CV accuracy).
                          </p>
                        </div>
                        <div className="subproject-item">
                          <h5>
                            <i data-lucide="sigma" style={{ width: 14, height: 14, color: 'var(--accent)' }}></i>{' '}
                            TensorTonic ML from Scratch
                          </h5>
                          <p>
                            Verified pure NumPy implementations of core ML/DL primitives (matrix operations, vectorized
                            activations, numerical stability).
                          </p>
                        </div>
                      </div>
                    </details>
                  )}

                  <div className="project-tech">
                    {project.entry.techStack.map((tech) => (
                      <span key={tech} className="tech-pill">
                        {tech}
                      </span>
                    ))}
                  </div>

                  {(project.entry.liveUrl || project.entry.sourceUrl) && (
                    <div className="project-links">
                      {project.entry.liveUrl && (
                        <a
                          href={project.entry.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover-target"
                        >
                          <i data-lucide="external-link" style={{ width: 16, height: 16 }}></i> Live Site
                        </a>
                      )}
                      {project.entry.sourceUrl && (
                        <a
                          href={project.entry.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover-target"
                        >
                          <i className="bx bxl-github" style={{ fontSize: 16 }}></i> Source
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {moreProjects.length > 0 && (
              <details className="more-list-box">
                <summary className="hover-target">
                  <span>More Projects &amp; GitHub Repositories ({moreProjects.length})</span>
                  <i data-lucide="chevron-down" className="dropdown-icon"></i>
                </summary>
                <ul className="compact-item-list">
                  {moreProjects.map((p) => (
                    <li key={p.slug} className="compact-list-row">
                      <div className="compact-row-main">
                        <strong>{p.entry.title}</strong>
                        <span className="compact-row-meta">{p.entry.tagline || p.entry.techStack.slice(0, 3).join(' · ')}</span>
                        <p className="compact-row-desc">{p.entry.description}</p>
                      </div>
                      <div className="compact-row-links">
                        {p.entry.liveUrl && (
                          <a href={p.entry.liveUrl} target="_blank" rel="noopener noreferrer" className="hover-target">
                            Live <i data-lucide="external-link" style={{ width: 14, height: 14 }}></i>
                          </a>
                        )}
                        {p.entry.sourceUrl && (
                          <a href={p.entry.sourceUrl} target="_blank" rel="noopener noreferrer" className="hover-target">
                            GitHub <i className="bx bxl-github" style={{ fontSize: 15 }}></i>
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        </section>

        {/* Skills Section */}
        <section id="skills">
          <div className="container">
            <h2 className="section-title">What I Work With</h2>
            <div className="skills-grid">
              {skills.map((skillGroup) => (
                <div key={skillGroup.slug} className="skill-quadrant">
                  <div className="skill-header">
                    <i data-lucide={getSkillIcon(skillGroup.entry.category)}></i>
                    <h3>{skillGroup.entry.category}</h3>
                  </div>
                  <div className="skill-tags">
                    {skillGroup.entry.skills.map((s) => (
                      <span key={s} className="skill-tag">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* What I'm Learning Now */}
            <h2 className="section-title learning-section-title">
              What I&apos;m Learning Now
            </h2>
            <div className="learning-grid">
              <div className="learning-card hover-target">
                <div className="learning-icon pulse">
                  <i data-lucide="brain"></i>
                </div>
                <div className="learning-info">
                  <h4>ML Theory &amp; From-Scratch NumPy</h4>
                  <p>
                    Implementing core ML math in pure NumPy on TensorTonic alongside NeetCode 150 DSA — mastering the
                    foundations beneath PyTorch and Scikit-learn.
                  </p>
                </div>
              </div>
              <div className="learning-card hover-target">
                <div className="learning-icon pulse">
                  <i data-lucide="bot"></i>
                </div>
                <div className="learning-info">
                  <h4>Autonomous AI Agents</h4>
                  <p>
                    LangGraph orchestration, multi-step tool execution loops, local RAG memory, and prompt-injection
                    sandboxing for agentic workflows.
                  </p>
                </div>
              </div>
              <div className="learning-card hover-target">
                <div className="learning-icon pulse">
                  <i data-lucide="cloud"></i>
                </div>
                <div className="learning-info">
                  <h4>Cloud AI &amp; Data Warehousing</h4>
                  <p>
                    Vertex AI Gemini API multimodal workflows, Google Cloud IAM/Compute architecture, and Snowflake cloud
                    data warehousing pipelines.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Credentials Section */}
        <section id="certificates">
          <div className="container">
            <div className="timeline-header" style={{ marginBottom: '2.5rem' }}>
              <h2 className="section-title" style={{ marginBottom: 0 }}>
                Credentials &amp; Badges
              </h2>
              <a
                href={credlyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline hover-target"
              >
                Credly Profile (10 Badges){' '}
                <i data-lucide="external-link" className="btn-icon" style={{ width: 16, height: 16 }}></i>
              </a>
            </div>
            <div className="certs-top">
              {topCerts.map((c) => {
                const url = c.entry.credentialUrl;
                return url ? (
                  <a
                    key={c.slug}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cert-card cert-card-link hover-target"
                  >
                    <div className="cert-icon">
                      <i data-lucide="shield-check"></i>
                    </div>
                    <div className="cert-info">
                      <h4>{c.entry.title}</h4>
                      <p>
                        {c.entry.issuer}, {c.entry.date}
                      </p>
                    </div>
                    <i data-lucide="arrow-up-right" className="cert-ext-icon"></i>
                  </a>
                ) : (
                  <div key={c.slug} className="cert-card">
                    <div className="cert-icon">
                      <i data-lucide="shield-check"></i>
                    </div>
                    <div className="cert-info">
                      <h4>{c.entry.title}</h4>
                      <p>
                        {c.entry.issuer}, {c.entry.date}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="marquee-container">
            <div className="marquee badge-marquee hover-target">
              {[...FEATURED_BADGES, ...FEATURED_BADGES].map((badge, idx) =>
                badge.url ? (
                  <a
                    key={`${badge.title}-${idx}`}
                    href={badge.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="badge-tile hover-target"
                    title={`${badge.title} — ${badge.issuer}`}
                  >
                    <img src={badge.image} alt={badge.title} className="badge-img" loading="eager" />
                  </a>
                ) : (
                  <div
                    key={`${badge.title}-${idx}`}
                    className="badge-tile"
                    title={`${badge.title} — ${badge.issuer}`}
                  >
                    <img src={badge.image} alt={badge.title} className="badge-img" loading="eager" />
                  </div>
                )
              )}
            </div>
          </div>

          <div className="container">
            <details className="more-list-box">
              <summary className="hover-target">
                <span>All Credentials &amp; Individual Credly Badges ({moreCerts.length + ALL_BADGES.length - 1})</span>
                <i data-lucide="chevron-down" className="dropdown-icon"></i>
              </summary>
              <ul className="compact-item-list">
                {moreCerts.map((c) => (
                  <li key={c.slug} className="compact-list-row">
                    <div className="compact-row-main">
                      <strong>{c.entry.title}</strong>
                      <span className="compact-row-meta">
                        {c.entry.issuer} · {c.entry.date}
                      </span>
                    </div>
                    {c.entry.credentialUrl && (
                      <div className="compact-row-links">
                        <a href={c.entry.credentialUrl} target="_blank" rel="noopener noreferrer" className="hover-target">
                          Verify <i data-lucide="arrow-up-right" style={{ width: 14, height: 14 }}></i>
                        </a>
                      </div>
                    )}
                  </li>
                ))}
                {ALL_BADGES.slice(1).map((b) => (
                  <li key={b.title} className="compact-list-row">
                    <div className="compact-row-main">
                      <strong>{b.title}</strong>
                      <span className="compact-row-meta">{b.issuer}</span>
                    </div>
                    {b.url && (
                      <div className="compact-row-links">
                        <a href={b.url} target="_blank" rel="noopener noreferrer" className="hover-target">
                          Credly <i data-lucide="arrow-up-right" style={{ width: 14, height: 14 }}></i>
                        </a>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </section>

        {/* Experience & Education Timeline */}
        <section id="experience">
          <div className="container">
            <div className="timeline-header">
              <h2 className="section-title" style={{ marginBottom: 0 }}>
                Experience &amp; Education
              </h2>
              <a href="/resume.pdf" className="btn btn-primary hover-target" target="_blank">
                Download Resume{' '}
                <i data-lucide="download" className="btn-icon" style={{ width: 18, height: 18 }}></i>
              </a>
            </div>

            <div className="timeline">
              <div className="timeline-item left">
                <div className="timeline-content hover-target">
                  <span className="timeline-badge badge-exp">EXPERIENCE</span>
                  <div className="timeline-date">Aug 2026 – Present</div>
                  <h3 className="timeline-title">AI / ML Associate</h3>
                  <h4 className="timeline-subtitle">DEVS REC — Chennai, India</h4>
                  <p>
                    Building and shipping production campus platforms including HackMentor AI and the DEVs P2P
                    learning platform while engineering prompt-injection guardrails and managing Git PR workflows.
                  </p>
                </div>
              </div>
              {education.map((item, idx) => (
                <div key={item.slug} className={`timeline-item ${(idx + 1) % 2 === 0 ? 'left' : 'right'}`}>
                  <div className="timeline-content hover-target">
                    <span className="timeline-badge badge-edu">EDUCATION</span>
                    <div className="timeline-date">{item.entry.period}</div>
                    <h3 className="timeline-title">{item.entry.degree}</h3>
                    {item.entry.institution && <h4 className="timeline-subtitle">{item.entry.institution}</h4>}
                    <p>{item.entry.description}</p>
                    {item.entry.score && (
                      <p>
                        <strong>{item.entry.score}</strong>
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {moreProjects.length > 0 && (
              <details className="more-list-box">
                <summary className="hover-target">
                  <span>More Projects &amp; GitHub Repositories ({moreProjects.length})</span>
                  <i data-lucide="chevron-down" className="dropdown-icon"></i>
                </summary>
                <ul className="compact-item-list">
                  {moreProjects.map((p) => (
                    <li key={p.slug} className="compact-list-row">
                      <div className="compact-row-main">
                        <strong>{p.entry.title}</strong>
                        <span className="compact-row-meta">{p.entry.tagline || p.entry.techStack.slice(0, 3).join(' · ')}</span>
                        <p className="compact-row-desc">{p.entry.description}</p>
                      </div>
                      <div className="compact-row-links">
                        {p.entry.liveUrl && (
                          <a href={p.entry.liveUrl} target="_blank" rel="noopener noreferrer" className="hover-target">
                            Live <i data-lucide="external-link" style={{ width: 14, height: 14 }}></i>
                          </a>
                        )}
                        {p.entry.sourceUrl && (
                          <a href={p.entry.sourceUrl} target="_blank" rel="noopener noreferrer" className="hover-target">
                            GitHub <i className="bx bxl-github" style={{ fontSize: 15 }}></i>
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact">
          <div className="container">
            <div className="contact-section">
              <h2 className="section-title">Let&apos;s Build Something Together</h2>
              <p style={{ marginBottom: '2rem' }}>
                I&apos;m always open to discussing new projects, creative ideas, or opportunities. Feel free to connect
                with me directly on any of these platforms:
              </p>

              <div className="quick-links-grid">
                {email && (
                  <a href={`mailto:${email}`} className="quick-link-card hover-target">
                    <div className="ql-icon">
                      <i data-lucide="mail"></i>
                    </div>
                    <div className="ql-text">
                      <h4>Email</h4>
                      <span>{email}</span>
                    </div>
                  </a>
                )}
                {linkedinUrl && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="quick-link-card hover-target"
                  >
                    <div className="ql-icon">
                      <i className="bx bxl-linkedin"></i>
                    </div>
                    <div className="ql-text">
                      <h4>LinkedIn</h4>
                      <span>Let&apos;s connect</span>
                    </div>
                  </a>
                )}
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="quick-link-card hover-target"
                  >
                    <div className="ql-icon">
                      <i className="bx bxl-github"></i>
                    </div>
                    <div className="ql-text">
                      <h4>GitHub</h4>
                      <span>Explore my code</span>
                    </div>
                  </a>
                )}
                {credlyUrl && (
                  <a
                    href={credlyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="quick-link-card hover-target"
                  >
                    <div className="ql-icon">
                      <i data-lucide="award"></i>
                    </div>
                    <div className="ql-text">
                      <h4>Credly</h4>
                      <span>10 Cloud Badges</span>
                    </div>
                  </a>
                )}
                {xUrl && (
                  <a href={xUrl} target="_blank" rel="noopener noreferrer" className="quick-link-card hover-target">
                    <div className="ql-icon">
                      <XIcon size={20} />
                    </div>
                    <div className="ql-text">
                      <h4>X</h4>
                      <span>@saisrikar07</span>
                    </div>
                  </a>
                )}
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="quick-link-card hover-target"
                  >
                    <div className="ql-icon">
                      <i className="bx bxl-instagram"></i>
                    </div>
                    <div className="ql-text">
                      <h4>Instagram</h4>
                      <span>@__saisrikar__</span>
                    </div>
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer>
        <div className="container footer-content" style={{ justifyContent: 'center' }}>
          <div className="footer-text">&copy; {new Date().getFullYear()} Sai Srikar. Built with care.</div>
        </div>
      </footer>
    </>
  );
}
