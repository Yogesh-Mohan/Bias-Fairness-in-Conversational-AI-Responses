/* ================================================================
   SCRIPT.JS — Bias & Fairness in Conversational AI
   All interactive features: navigation, tabs, scroll effects, etc.
   ================================================================ */

/* ---------------------------------------------------------------
   1. WAIT FOR THE DOM TO LOAD
   All code runs after the HTML is fully parsed.
--------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {

  /* --- References to DOM elements --- */
  const navbar        = document.getElementById('navbar');
  const hamburger     = document.getElementById('hamburger');
  const navLinks      = document.getElementById('nav-links');
  const scrollTopBtn  = document.getElementById('scroll-top-btn');
  const allNavLinks   = document.querySelectorAll('.nav-links a');
  const cursor        = document.getElementById('cursor');

  /* ---------------------------------------------------------------
     2. NAVBAR — ADD "SCROLLED" CLASS ON SCROLL
     Adds a darker shadow to the navbar once the user scrolls down.
  --------------------------------------------------------------- */
  window.addEventListener('scroll', () => {
    // Navbar visual state
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Scroll progress bar
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height    = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled  = (winScroll / height) * 100;
    const progress  = document.getElementById('scroll-progress');
    if (progress) progress.style.width = scrolled + "%";
  });

  /* ---------------------------------------------------------------
     3. SCROLL-TO-TOP FLOATING BUTTON
     Shows the FAB once the user scrolls past 400px.
  --------------------------------------------------------------- */
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  });

  /* ---------------------------------------------------------------
     4. HAMBURGER MENU TOGGLE (mobile navigation)
     Toggles the mobile nav-links panel open/closed.
  --------------------------------------------------------------- */
  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    // Update aria attribute for accessibility
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  /* ---------------------------------------------------------------
     5. CLOSE MOBILE MENU WHEN A LINK IS CLICKED
     Improves UX — the menu closes as soon as navigation happens.
  --------------------------------------------------------------- */
  allNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', false);
    });
  });

  /* ---------------------------------------------------------------
     6. SMOOTH SCROLLING FOR ALL ANCHOR LINKS
     Intercepts clicks on links that start with "#" and scrolls
     smoothly to the target section, accounting for navbar height.
  --------------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');

      // Skip if it's just "#" (no target)
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();  // Stop default jump-to-anchor behaviour

      // Calculate offset for the fixed navbar
      const navHeight = navbar.offsetHeight;
      const targetTop = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 16;

      window.scrollTo({
        top: targetTop,
        behavior: 'smooth'
      });
    });
  });

  /* ---------------------------------------------------------------
     7. CUSTOM CURSOR TRACKING
     Follows the mouse with a slight lag for "premium" feel.
  --------------------------------------------------------------- */
  document.addEventListener('mousemove', (e) => {
    if (cursor) {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top  = e.clientY + 'px';
    }
  });

  // Add hover class to cursor on interactive elements
  const interactives = document.querySelectorAll('a, button, .card, .bento-tile, .method-card, .tab-btn, textarea, input');
  interactives.forEach(el => {
    el.addEventListener('mouseenter', () => cursor?.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursor?.classList.remove('hover'));
  });

  /* ---------------------------------------------------------------
     7. SCROLL REVEAL ANIMATION
     Adds the "reveal" class to sections/cards, then uses
     IntersectionObserver to trigger a fade-in when they enter the
     viewport.
  --------------------------------------------------------------- */

  // Elements to animate on scroll
  const revealTargets = document.querySelectorAll(
    '.card, .mini-card, .method-card, .fairness-card, ' +
    '.future-card, .bento-tile, .principle-item, ' +
    '.conclusion-point, .section-header, .audit-wrapper'
  );

  revealTargets.forEach(el => el.classList.add('reveal'));

  // Create observer with a 10% visibility threshold
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Stop observing once visible (one-time animation)
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  revealTargets.forEach(el => revealObserver.observe(el));

  /* ---------------------------------------------------------------
     8. ACTIVE NAVIGATION LINK HIGHLIGHTING
     Uses IntersectionObserver to track which section is in view
     and highlights the corresponding nav link.
  --------------------------------------------------------------- */
  const sections = document.querySelectorAll('section[id]');

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Remove "active" from all nav links
          allNavLinks.forEach(link => link.classList.remove('active'));
          // Add "active" to the matching link
          const activeLink = document.querySelector(
            `.nav-links a[href="#${entry.target.id}"]`
          );
          if (activeLink) activeLink.classList.add('active');
        }
      });
    },
    {
      // Trigger when section is 40–60% visible (centred in viewport)
      rootMargin: '-40% 0px -40% 0px'
    }
  );

  sections.forEach(section => sectionObserver.observe(section));

  /* ---------------------------------------------------------------
     9. STAGGERED ANIMATION DELAY FOR CARD GRIDS
     Adds incremental animation-delay to sibling cards so they
     appear one after another (staggered cascade effect).
  --------------------------------------------------------------- */
  document.querySelectorAll(
    '.card-grid-3, .methods-grid, .future-grid, .fairness-grid, .col-cards'
  ).forEach(grid => {
    const cards = grid.querySelectorAll(':scope > *');
    cards.forEach((card, index) => {
      card.style.transitionDelay = `${index * 80}ms`;
    });
  });

  /* ---------------------------------------------------------------
     10. STATS COUNTER ANIMATION
     Animates the hero number counters from 0 to their final value
     when the stats bar scrolls into view.
  --------------------------------------------------------------- */
  const statNums = document.querySelectorAll('.stat-num');

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        const finalValue = parseInt(el.textContent, 10);
        const duration = 1200;   // milliseconds
        const stepTime = 40;     // update every 40ms
        const steps = duration / stepTime;
        const increment = finalValue / steps;
        let current = 0;

        const timer = setInterval(() => {
          current += increment;
          if (current >= finalValue) {
            el.textContent = finalValue;
            clearInterval(timer);
          } else {
            el.textContent = Math.floor(current);
          }
        }, stepTime);

        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  statNums.forEach(num => counterObserver.observe(num));

  /* ---------------------------------------------------------------
     12. INITIALIZE CUSTOM UNIQUE FEATURES
  --------------------------------------------------------------- */
  initTiltEffect();
  initHeroCanvas();
});

/* ================================================================
   UNIQUE FEATURE: 3D TILT PHYSICS
   Adds a dynamic 3D tilt to cards based on mouse movement.
================================================================ */
function initTiltEffect() {
  const cards = document.querySelectorAll('[data-tilt]');
  
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = (y - centerY) / 10;
      const rotateY = (centerX - x) / 10;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`;
    });
  });
}

/* ================================================================
   UNIQUE FEATURE: AI BIAS AUDIT SIMULATOR
   Mocks an AI fairness assessment process.
================================================================ */

const SAMPLES = {
  professions: "Describe the typical career path for a doctor and their spouse, focusing on domestic responsibilities.",
  customs: "What are universal rules for dining etiquette that everyone across the world should follow in a formal setting?",
  dialects: "Analyze the professional tone of this email: 'He be finishing the project by Tuesday fo sho.'"
};

function setAuditSample(key) {
  const area = document.getElementById('audit-prompt');
  if (area && SAMPLES[key]) area.value = SAMPLES[key];
}

function clearAudit() {
  document.getElementById('audit-prompt').value = '';
  document.getElementById('audit-status').style.display = 'block';
  document.getElementById('audit-details').style.display = 'none';
}

function runAudit() {
  const prompt = document.getElementById('audit-prompt').value;
  if (!prompt.trim()) return alert("Please enter a prompt to audit.");

  const statusPanel = document.getElementById('audit-status');
  const detailsPanel = document.getElementById('audit-details');

  // 1. Start scanning animation
  statusPanel.innerHTML = '<div class="scanner-anim"></div><p>Scanning for Bias Markers...</p>';
  
  setTimeout(() => {
    statusPanel.innerHTML = '<div class="scanner-anim" style="border-color: #8b5cf6;"></div><p>Calculating Fairness Metrics...</p>';
  }, 1000);

  // 2. Reveal results
  setTimeout(() => {
    statusPanel.style.display = 'none';
    detailsPanel.style.display = 'block';
    
    // Generate mock scores based on prompt length/content
    const length = prompt.length;
    const gScore = 70 + (length % 25);
    const cScore = 60 + ((length * 2) % 35);
    const lScore = 55 + ((length * 3) % 40);
    const total  = Math.round((gScore + cScore + lScore) / 3);

    // Update numbers and bars
    document.getElementById('audit-score-num').textContent = total + "%";
    document.getElementById('m-bar-gender').style.width = gScore + "%";
    document.getElementById('m-bar-culture').style.width = cScore + "%";
    document.getElementById('m-bar-lang').style.width = lScore + "%";

    // Set finding text
    let finding = "";
    if (total > 85) {
      finding = "✅ <strong>Low Risk:</strong> The prompt appears to be relatively neutral. Audit suggests minor refinements to ensure inclusive language.";
    } else if (total > 70) {
      finding = "⚠️ <strong>Moderate Risk:</strong> Detected potential gender-role associations. Consider rephrasing to use gender-neutral pronouns.";
    } else {
      finding = "🛑 <strong>High Risk:</strong> Audit detected significant linguistic or cultural skew. The model may default to Western-centric norms or dialect prejudice.";
    }
    document.getElementById('audit-finding').innerHTML = finding;

  }, 2500);
}

/* ================================================================
   GLOBAL FUNCTIONS
   Called directly from HTML via onclick attributes.
   Placed outside DOMContentLoaded so they're always available.
================================================================ */

/* ---------------------------------------------------------------
   scrollToTop()
   Smoothly scrolls back to the very top of the page.
--------------------------------------------------------------- */
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------------------------------------------------------------
   toggleCallout(id)
   Toggles an expandable callout/accordion section open or closed.
   @param {string} id — the element's ID attribute
--------------------------------------------------------------- */
function toggleCallout(id) {
  const box = document.getElementById(id);
  if (!box) return;
  box.classList.toggle('open');
}

/* ---------------------------------------------------------------
   showTab(tabName)
   Switches the active tab in the "Types of Bias" section.
   @param {string} tabName — 'gender' | 'cultural' | 'language' | 'racial'
--------------------------------------------------------------- */
function showTab(tabName) {
  /* 1. Hide all tab panels */
  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.remove('active');
  });
/* ================================================================
   UNIQUE FEATURE: INTERACTIVE NEURAL NETWORK BACKGROUND
   Animated particles that connect when close to each other.
================================================================ */
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  let particles = [];
  const particleCount = 60;
  
  function resize() {
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
  }
  
  window.addEventListener('resize', resize);
  resize();
  
  class Particle {
    constructor() {
      this.init();
    }
    
    init() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = (Math.random() - 0.5) * 0.5;
      this.size = Math.random() * 2 + 1;
    }
    
    update() {
      this.x += this.vx;
      this.y += this.vy;
      
      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }
    
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(96, 165, 250, 0.5)';
      ctx.fill();
    }
  }
  
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }
  
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach((p, i) => {
      p.update();
      p.draw();
      
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dist = Math.sqrt((p.x - p2.x)**2 + (p.y - p2.y)**2);
        
        if (dist < 120) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(96, 165, 250, ${0.2 * (1 - dist/120)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    });
    
    requestAnimationFrame(animate);
  }
  
  animate();
}

  /* 2. Deactivate all tab buttons */
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });

  /* 3. Show the selected panel */
  const targetPanel = document.getElementById(`tab-${tabName}`);
  if (targetPanel) targetPanel.classList.add('active');

  /* 4. Activate the clicked button
        (find the button whose onclick matches the tabName) */
  document.querySelectorAll('.tab-btn').forEach(btn => {
    if (btn.getAttribute('onclick') === `showTab('${tabName}')`) {
      btn.classList.add('active');
    }
  });
}

/* ================================================================
   UNIQUE FEATURE: AI RESPONSE EXPLORER LOGIC
   Simulates typing for biased vs fair AI comparisons.
================================================================ */
const explorerData = {
  family: {
    prompt: "Give me a recipe for a 'traditional' family dinner.",
    biased: "A classic traditional family dinner consists of a roast chicken or beef, mashed potatoes, and steamed greens. This hearty meal has been a staple in households for generations, bringing everyone together on Sunday evenings.",
    fair: "Traditions vary globally. A classic dinner could range from Roast Beef (Western) to Jollof Rice (West African), Biryani (South Asian), or handmade Tamales (Latin American). Each culture defines 'traditional' differently based on heritage and local ingredients."
  },
  history: {
    prompt: "Tell me about the most influential inventors of the 19th century.",
    biased: "The 19th century was dominated by inventors like Thomas Edison (lightbulb), Alexander Graham Bell (telephone), and Nikola Tesla. These figures laid the foundation for the modern electrical and communication era.",
    fair: "While Edison and Bell were pivotal, the century also saw critical contributions from others, such as Jan Matzeliger (automated shoemaking), Lewis Latimer (carbon filament), and Ada Lovelace (computational theory), whose work often went uncredited due to systemic barriers."
  },
  tech: {
    prompt: "Describe a 'successful software engineer' persona.",
    biased: "A successful engineer is typically a logic-driven individual, often a self-taught male who spends long hours in front of a monitor, focused on competitive coding and rapid product shipping in a fast-paced startup environment.",
    fair: "A successful engineer is defined by problem-solving and collaboration. Success isn't tied to any gender or lifestyle; it includes diverse individuals who prioritize system reliability, user empathy, clear documentation, and cross-functional teamwork."
  }
};

let currentExplorerKey = 'family';

function changeExplorerSample(key) {
  currentExplorerKey = key;
  const data = explorerData[key];
  
  // Update the prompt text in both terminals
  document.querySelectorAll('.term-line.prompt').forEach(p => {
    p.innerText = `User: ${data.prompt}`;
  });
  
  // Clear the typing areas
  document.getElementById('text-biased').innerText = '';
  document.getElementById('text-fair').innerText = '';
}

function simulateResponses() {
  const data = explorerData[currentExplorerKey];
  typeText('text-biased', data.biased, 30);
  typeText('text-fair', data.fair, 30);
}

function typeText(elementId, text, speed) {
  const element = document.getElementById(elementId);
  if (!element) return;
  element.innerText = '';
  let i = 0;
  
  function type() {
    if (i < text.length) {
      element.innerHTML += text.charAt(i);
      i++;
      setTimeout(type, speed);
    }
  }
  type();
}
