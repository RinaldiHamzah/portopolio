import { portfolioKnowledge, roleProfiles, responseLibrary } from '../data/portfolioData.js';

/**
 * Initialize the interactive Portfolio Assistant widget.
 */
export function initAssistant() {
  const aiAssistant = document.getElementById('aiAssistant');
  const aiToggle = document.getElementById('aiToggle');
  const aiClose = document.getElementById('aiClose');
  const aiMessages = document.getElementById('aiMessages');
  const aiForm = document.getElementById('aiForm');
  const aiInput = document.getElementById('aiInput');

  if (!aiAssistant || !aiToggle || !aiClose || !aiMessages || !aiForm || !aiInput) return;

  let assistantMode = 'visitor';
  let lastRoleName = 'data engineer';

  function addMessage(text, sender = 'bot') {
    const message = document.createElement('div');
    message.className = `ai-message ${sender}`;
    message.textContent = text;
    aiMessages.appendChild(message);
    aiMessages.scrollTop = aiMessages.scrollHeight;
  }

  function addRichMessage(response) {
    const message = document.createElement('div');
    message.className = 'ai-message bot';

    const meta = `
      <div class="ai-meta">
        <span class="ai-confidence">Confidence: ${response.confidence || 'Medium'}</span>
        <span class="ai-source">Source: Portfolio content</span>
      </div>
    `;
    const actions = `
      <div class="ai-followups">
        ${(response.followups || [])
          .map(
            (item) =>
              `<button class="ai-followup" type="button" data-question="${item}">${item}</button>`
          )
          .join('')}
        ${
          response.section
            ? `<button class="ai-mini-action" type="button" data-section="${response.section}">Lihat section</button>`
            : ''
        }
      </div>
    `;

    message.innerHTML = `${response.html}${meta}${actions}`;
    aiMessages.appendChild(message);
    aiMessages.scrollTop = aiMessages.scrollHeight;
  }

  function showTyping() {
    const typing = document.createElement('div');
    typing.className = 'ai-message bot typing';
    typing.id = 'aiTyping';
    typing.innerHTML = '<span></span><span></span><span></span>';
    aiMessages.appendChild(typing);
    aiMessages.scrollTop = aiMessages.scrollHeight;
  }

  function hideTyping() {
    const typing = document.getElementById('aiTyping');
    if (typing) typing.remove();
  }

  function scoreRoleFit(question) {
    const normalized = question.toLowerCase();
    const roleName =
      Object.keys(roleProfiles).find((role) => normalized.includes(role)) ||
      (normalized.includes('role ini') ? lastRoleName : null);
    if (!roleName) return null;
    lastRoleName = roleName;

    const roleKeys = roleProfiles[roleName];
    const allSkills = Object.values(portfolioKnowledge.skills).flat().join(' ').toLowerCase();
    const projectText = portfolioKnowledge.projects
      .map((project) => `${project.name} ${project.stack.join(' ')} ${project.impact}`)
      .join(' ')
      .toLowerCase();
    const score = roleKeys.reduce(
      (total, key) => total + (allSkills.includes(key) || projectText.includes(key) ? 1 : 0),
      0
    );
    const percentage = Math.min(95, Math.round((score / roleKeys.length) * 100) + 15);

    return {
      html: `<strong>Role fit: ${roleName}</strong><ul><li>Estimasi kecocokan: <strong>${percentage}%</strong> berdasarkan skill dan project di portfolio.</li><li>Kekuatan utama: Python, Flask, MySQL, NLP/ML, data preprocessing, API integration, dan automation.</li><li>Area yang bisa ditambah: project demo live, dokumentasi teknis, dan tools spesifik sesuai role.</li></ul>`,
      section: roleName.includes('data') ? '#projects' : '#skills',
      confidence: 'Advisory',
      followups: ['Buat roadmap untuk role ini', 'Buat pitch recruiter', 'Skill gap apa?'],
    };
  }

  function modePrefix() {
    if (assistantMode === 'recruiter') return '<strong>Mode Recruiter:</strong> ';
    if (assistantMode === 'career') return '<strong>Mode Career:</strong> ';
    return '';
  }

  function findAssistantResponse(question) {
    const normalized = question.toLowerCase();
    const roleFit = scoreRoleFit(normalized);
    if (roleFit) {
      return {
        ...roleFit,
        html: modePrefix() + roleFit.html,
      };
    }

    if (
      normalized.includes('cocok role') ||
      normalized.includes('role apa') ||
      normalized.includes('posisi apa')
    ) {
      return {
        html: `${modePrefix()}<strong>Role ranking paling cocok:</strong><ul><li><strong>1. Junior Data Engineer</strong> - kuat karena ada scraping/API, preprocessing, MySQL, Flask backend, dan automation.</li><li><strong>2. Backend Automation Developer</strong> - cocok karena Flask, MySQL, API integration, SerpAPI, Telegram Bot.</li><li><strong>3. Junior Machine Learning Developer</strong> - kuat karena ada NLP, Naive Bayes, SVM, LSTM, TF-IDF.</li><li><strong>4. Data Analyst</strong> - tetap relevan karena ada preprocessing, evaluasi metrik, MySQL, dan dashboard insight.</li></ul>`,
        section: '#skills',
        confidence: 'Advisory',
        followups: [
          'Cocok untuk Data Engineer?',
          'Cocok untuk Backend Developer?',
          'Buat pitch recruiter',
        ],
      };
    }

    if (
      normalized.includes('pesan recruiter') ||
      normalized.includes('email recruiter') ||
      normalized.includes('message recruiter')
    ) {
      return {
        html: `${modePrefix()}<strong>Contoh pesan ke recruiter:</strong><br>Halo, saya Rinaldi Hamzah, mahasiswa Informatika yang sedang mengarah ke Junior Data Engineer. Saya memiliki pengalaman membangun sistem sentiment monitoring end-to-end menggunakan Python, Flask, MySQL, SerpAPI, preprocessing data, dan Telegram Bot. Saya tertarik membantu tim membangun pipeline data, otomasi ingestion dari API/scraping, serta data backend yang siap dipakai untuk analisis maupun aplikasi. Terima kasih.`,
        section: '#contact',
        confidence: 'High',
        followups: ['Buat versi lebih singkat', 'Lihat kontak', 'Buat pitch 30 detik'],
      };
    }

    if (normalized.includes('30 hari') || normalized.includes('prioritas')) {
      return {
        html: `${modePrefix()}<strong>Prioritas 30 hari:</strong><ul><li>Minggu 1: rapikan README project utama, tambahkan arsitektur pipeline dan screenshot dashboard.</li><li>Minggu 2: perdalam SQL analytics: join, CTE, aggregate, window function.</li><li>Minggu 3: buat mini ETL pipeline dari API publik ke MySQL dengan logging sederhana.</li><li>Minggu 4: deploy demo Flask dan tambahkan link demo di portfolio.</li></ul>`,
        section: '#projects',
        confidence: 'Advisory',
        followups: ['Skill gap apa?', 'Buat roadmap Data Engineer', 'Project apa yang perlu ditambah?'],
      };
    }

    if (normalized.includes('project apa yang perlu') || normalized.includes('project ditambah')) {
      return {
        html: `${modePrefix()}<strong>Project tambahan yang paling menaikkan nilai portfolio:</strong><ul><li><strong>Mini Data Pipeline:</strong> ambil data dari API publik, transformasi terjadwal, simpan ke MySQL, dan tampilkan status pipeline.</li><li><strong>ML Deployment Demo:</strong> endpoint Flask untuk prediksi sentimen dengan form input.</li><li><strong>Automation Case Study:</strong> scraping, cleaning, penyimpanan database, notifikasi Telegram, log error.</li></ul>`,
        section: '#projects',
        confidence: 'Advisory',
        followups: ['Buat prioritas 30 hari', 'Cocok role apa?', 'Jelaskan arsitektur project'],
      };
    }

    if (normalized.includes('pitch') || normalized.includes('30 detik')) {
      return {
        html: `${modePrefix()}<strong>Pitch 30 detik:</strong> Saya Rinaldi Hamzah, mahasiswa Informatika yang sedang mengarah ke Junior Data Engineer. Saya pernah membangun sistem analisis sentimen hotel end-to-end menggunakan Python, Flask, MySQL, SerpAPI, preprocessing data, dan Telegram Bot. Saya tertarik membantu tim membangun pipeline data dari ingestion sampai data siap dipakai untuk analisis, model, dan aplikasi.`,
        section: '#hero',
        confidence: 'High',
        followups: ['Buat versi recruiter', 'Cocok role apa?', 'Tampilkan project'],
      };
    }

    if (normalized.includes('gap') || normalized.includes('kekurangan')) {
      return {
        html: `${modePrefix()}<strong>Skill gap yang paling bernilai ditambah:</strong><ul><li>SQL analytics lebih dalam: join, window function, CTE, query optimization.</li><li>Data pipeline: ETL terjadwal, logging, validasi data, dan error handling.</li><li>Deployment: Docker, cloud deploy, environment variable, testing.</li><li>Portfolio proof: diagram pipeline, screenshot dashboard, live demo, README teknis, dan dataset sample.</li></ul>`,
        section: '#skills',
        confidence: 'Advisory',
        followups: [
          'Buat roadmap 30 hari',
          'Cocok untuk Data Engineer?',
          'Project apa yang perlu ditambah?',
        ],
      };
    }

    let bestMatch = null;
    let bestScore = 0;

    responseLibrary.forEach((intent) => {
      const score = intent.keys.reduce(
        (total, key) => total + (normalized.includes(key) ? 1 : 0),
        0
      );
      if (score > bestScore) {
        bestScore = score;
        bestMatch = intent;
      }
    });

    if (bestMatch) {
      return {
        ...bestMatch,
        html: modePrefix() + bestMatch.html,
      };
    }

    return {
      html: `${modePrefix()}Saya belum menemukan jawaban spesifik, tapi saya bisa membantu menganalisis profil Rinaldi dari beberapa sudut: skill, project, Data Engineering, role fit, recruiter summary, roadmap belajar, pengalaman, dan kontak.`,
      section: '#skills',
      confidence: 'Low-Medium',
      followups: ['Apa skill utama Rinaldi?', 'Buat ringkasan recruiter', 'Cocok untuk Data Engineer?'],
    };
  }

  function answerQuestion(question) {
    addMessage(question, 'user');
    showTyping();

    setTimeout(() => {
      const response = findAssistantResponse(question);
      hideTyping();
      addRichMessage(response);

      const target = document.querySelector(response.section);
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250);
      }
    }, 650);
  }

  function openAssistant() {
    aiAssistant.classList.add('open');
    aiToggle.setAttribute('aria-expanded', 'true');
    setTimeout(() => aiInput.focus(), 100);

    if (!aiMessages.dataset.started) {
      addRichMessage({
        html: '<strong>Halo, saya Portfolio Assistant Rinaldi.</strong> Saya bisa bantu seperti mini recruiter analyst: menjelaskan skill, menilai kecocokan role, merangkum project, membuat pitch, dan memberi roadmap pengembangan.',
        section: '#skills',
        confidence: 'High',
        followups: ['Buat ringkasan recruiter', 'Cocok untuk Data Engineer?', 'Project terbaik apa?'],
      });
      aiMessages.dataset.started = 'true';
    }
  }

  function closeAssistant() {
    aiAssistant.classList.remove('open');
    aiToggle.setAttribute('aria-expanded', 'false');
  }

  aiToggle.addEventListener('click', () => {
    if (aiAssistant.classList.contains('open')) closeAssistant();
    else openAssistant();
  });

  aiClose.addEventListener('click', closeAssistant);

  aiForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const question = aiInput.value.trim();
    if (!question) return;
    aiInput.value = '';
    answerQuestion(question);
  });

  document.querySelectorAll('.ai-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      answerQuestion(chip.dataset.question);
    });
  });

  document.querySelectorAll('.ai-mode').forEach((modeButton) => {
    modeButton.addEventListener('click', () => {
      document.querySelectorAll('.ai-mode').forEach((button) => button.classList.remove('active'));
      modeButton.classList.add('active');
      assistantMode = modeButton.dataset.mode;
      addRichMessage({
        html: `<strong>Mode ${modeButton.textContent} aktif.</strong> Jawaban berikutnya akan disesuaikan dengan sudut pandang ini.`,
        section: '#skills',
        confidence: 'High',
        followups: ['Buat ringkasan recruiter', 'Cocok role apa?', 'Roadmap pengembangan'],
      });
    });
  });

  aiMessages.addEventListener('click', (event) => {
    const followup = event.target.closest('.ai-followup');
    const action = event.target.closest('.ai-mini-action');

    if (followup) answerQuestion(followup.dataset.question);
    if (action) {
      const target = document.querySelector(action.dataset.section);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}
