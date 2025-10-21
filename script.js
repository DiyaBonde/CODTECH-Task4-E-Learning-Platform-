/* Simple frontend-only "data" and interactive logic.
   - initCourseList() -> populates index.html with course cards
   - initCoursePage() -> reads ?id=... and populates course.html
   - Tracks lesson completion in localStorage as "progress_<courseId>"
*/

const COURSES = [
  {
    id: 'chatapp',
    title: 'Real-Time Chat App',
    category: 'web',
    desc: 'Build a real-time chat using React, Node.js and Socket.IO. Learn sockets, backend integration and deployment.',
    image: 'images/course1.jpg',
    videoEmbed: 'https://www.youtube.com/embed/DPnqb74Smug', // sample video
    lessons: [
      'Introduction & Setup',
      'Backend with Socket.IO',
      'React Chat UI',
      'Storing Messages',
      'Deployment & Wrap up'
    ]
  },
  {
    id: 'ml101',
    title: 'Intro to Machine Learning',
    category: 'ml',
    desc: 'Basics of ML: supervised learning, regression, classification and practical exercises.',
    image: 'images/course2.jpg',
    videoEmbed: 'https://www.youtube.com/embed/gv4vS3uK2ZE',
    lessons: ['What is ML?', 'Regression', 'Classification', 'Model Evaluation']
  },
  {
    id: 'uxbasics',
    title: 'Design & UX Basics',
    category: 'design',
    desc: 'Design principles and tools to create beautiful product interfaces.',
    image: 'images/course3.jpg',
    videoEmbed: 'https://www.youtube.com/embed/6Zf0X5v0U3M',
    lessons: ['Design Principles', 'Typography', 'Color Theory', 'Prototyping']
  }
];

/* ---------- Index (Course Listing) ---------- */
function createCourseCard(course) {
  const card = document.createElement('article');
  card.className = 'course-card';
  card.innerHTML = `
    <img src="${course.image}" alt="${escapeHtml(course.title)}">
    <h3>${escapeHtml(course.title)}</h3>
    <p style="font-size:0.95rem; color:#345">${escapeHtml(course.desc)}</p>
    <div class="course-meta">
      <span class="badge">${course.category.toUpperCase()}</span>
      <div style="display:flex;gap:8px;align-items:center;">
        <a class="btn" href="course.html?id=${course.id}">Open Course</a>
      </div>
    </div>
  `;
  return card;
}

function initCourseList() {
  const grid = document.getElementById('coursesGrid');
  if (!grid) return;

  // Render all courses
  grid.innerHTML = '';
  COURSES.forEach(c => grid.appendChild(createCourseCard(c)));

  // Filters
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');

  function applyFilters() {
    const q = searchInput.value.toLowerCase().trim();
    const cat = categoryFilter.value;
    grid.innerHTML = '';
    COURSES.filter(c => {
      const matchQ = c.title.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q);
      const matchC = !cat || c.category === cat;
      return matchQ && matchC;
    }).forEach(c => grid.appendChild(createCourseCard(c)));
  }

  searchInput.addEventListener('input', applyFilters);
  categoryFilter.addEventListener('change', applyFilters);
}

/* ---------- Course Page ---------- */
function initCoursePage() {
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const course = COURSES.find(c => c.id === id) || COURSES[0];

  // Set content
  document.getElementById('courseTitle').textContent = course.title;
  document.getElementById('courseDesc').textContent = course.desc;
  document.getElementById('courseVideo').src = course.videoEmbed;

  const lessonsList = document.getElementById('lessonsList');
  lessonsList.innerHTML = '';

  // Load stored progress
  const key = `progress_${course.id}`;
  let stored = JSON.parse(localStorage.getItem(key) || '[]');

  // render lessons
  course.lessons.forEach((lesson, idx) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <input type="checkbox" id="lesson_${idx}" ${stored.includes(idx) ? 'checked' : ''} />
      <label for="lesson_${idx}">${escapeHtml(lesson)}</label>
    `;
    lessonsList.appendChild(li);

    const checkbox = li.querySelector('input[type="checkbox"]');
    checkbox.addEventListener('change', () => {
      stored = updateStoredProgress(stored, idx, checkbox.checked);
      localStorage.setItem(key, JSON.stringify(stored));
      updateProgressUI(course.id, course.lessons.length);
    });
  });

  // initial UI progress
  updateProgressUI(course.id, course.lessons.length);
}

/* support functions */
function updateStoredProgress(arr, idx, checked) {
  const copy = new Set(arr);
  if (checked) copy.add(idx);
  else copy.delete(idx);
  return Array.from(copy).sort((a,b)=>a-b);
}

function updateProgressUI(courseId, totalLessons) {
  const key = `progress_${courseId}`;
  const stored = JSON.parse(localStorage.getItem(key) || '[]');
  const done = stored.length;
  const percent = Math.round((done / totalLessons) * 100);
  const fill = document.getElementById('progressFill');
  const text = document.getElementById('progressText');
  if (fill) fill.style.width = percent + '%';
  if (text) text.textContent = percent + '% completed';
}

/* small helper to avoid XSS if content came from dynamic sources */
function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"'`]/g, function (s) {
    return ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;' })[s];
  });
}
