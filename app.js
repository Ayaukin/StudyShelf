/*
  Student Names: Zhasmina Askarova, Ayaulym Altynbek, Assylzat Tauyekel
  Student IDs: 240116069, 240116049, 240116007
  Course: PED 379 — Web Programming
  Section: 02-P
  Assignment: Midterm 2 Project
*/

'use strict';

const API_BASE_URL = 'https://openlibrary.org/search.json';
const COVER_BASE_URL = 'https://covers.openlibrary.org/b/id/';
const BOOK_PAGE_BASE_URL = 'https://openlibrary.org';
const PLACEHOLDER_COVER = 'assets/images/no-cover.svg';

const SEARCH_FIELDS = 'key,title,author_name,first_publish_year,cover_i,edition_count,subject';
const RESULTS_LIMIT = 12;
const SKELETON_COUNT = 6;
const REQUEST_TIMEOUT_MS = 10000;

const IGNORED_SUBJECTS = ['accessible book', 'protected daisy', 'in library', 'lending library'];

const GOALS_MAX_LENGTH = 300;
const MAX_DAYS_AHEAD = 60;
const MIN_HOURS = 1;
const MAX_HOURS = 10;

const navToggle = document.querySelector('.nav-toggle');
const navToggleLabel = navToggle.querySelector('.visually-hidden');
const primaryNav = document.querySelector('#primary-nav');

const resourcesSection = document.querySelector('#resources');
const searchForm = document.querySelector('#search-form');
const searchInput = document.querySelector('#searchQuery');
const searchBySelect = document.querySelector('#searchBy');
const searchButton = document.querySelector('#search-button');
const searchError = document.querySelector('#searchQuery-error');
const topicButtons = document.querySelectorAll('.chip');
const searchStatus = document.querySelector('#search-status');
const resultsGrid = document.querySelector('#results-grid');

const studyForm = document.querySelector('#study-form');
const formSummary = document.querySelector('#form-summary');
const goalsInput = document.querySelector('#goals');
const goalsCounter = document.querySelector('#goals-counter');
const sessionDateInput = document.querySelector('#sessionDate');
const successPanel = document.querySelector('#success-panel');
const successMessage = document.querySelector('#success-message');
const successDetails = document.querySelector('#success-details');
const findSubjectButton = document.querySelector('#find-subject-books');
const registerAnotherButton = document.querySelector('#register-another');

let isSearching = false;
let lastSearch = null;
let lastRegistration = null;

function createElement(tagName, className = '', text = '') {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (text) {
    element.textContent = text;
  }
  return element;
}

function getIsoDate(daysFromToday = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDate(isoDate) {
  const date = new Date(`${isoDate}T00:00:00`);
  return date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function setMenuOpen(isOpen) {
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggleLabel.textContent = isOpen ? 'Close menu' : 'Open menu';
  primaryNav.classList.toggle('is-open', isOpen);
}

navToggle.addEventListener('click', () => {
  const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
  setMenuOpen(!isOpen);
});

primaryNav.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    setMenuOpen(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    setMenuOpen(false);
  }
});

function buildSearchUrl(query, searchBy) {
  const params = new URLSearchParams({
    [searchBy]: query,
    fields: SEARCH_FIELDS,
    limit: RESULTS_LIMIT,
  });
  return `${API_BASE_URL}?${params}`;
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      const httpError = new Error(`Open Library responded with HTTP ${response.status}`);
      httpError.status = response.status;
      throw httpError;
    }

    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

function normalizeBook(doc) {
  const authors = Array.isArray(doc.author_name) ? doc.author_name.slice(0, 2).join(', ') : 'Unknown author';

  const subjects = Array.isArray(doc.subject)
    ? doc.subject
        .filter((subject) => subject.length <= 28 && !IGNORED_SUBJECTS.includes(subject.toLowerCase()))
        .slice(0, 3)
    : [];

  return {
    title: doc.title || 'Untitled',
    authors,
    year: doc.first_publish_year || null,
    editions: doc.edition_count || 0,
    subjects,
    coverUrl: doc.cover_i ? `${COVER_BASE_URL}${doc.cover_i}-M.jpg` : null,
    pageUrl: `${BOOK_PAGE_BASE_URL}${doc.key}`,
  };
}

function createBookCard(book) {
  const card = createElement('li', 'book-card');

  const coverWrapper = createElement('div', 'book-cover');
  const cover = document.createElement('img');
  cover.src = book.coverUrl || PLACEHOLDER_COVER;
  cover.alt = book.coverUrl ? `Cover of the book "${book.title}"` : `No cover available for "${book.title}"`;
  cover.width = 120;
  cover.height = 180;
  cover.loading = 'lazy';
  cover.addEventListener(
    'error',
    () => {
      cover.src = PLACEHOLDER_COVER;
      cover.alt = `No cover available for "${book.title}"`;
    },
    { once: true },
  );
  coverWrapper.append(cover);

  const body = createElement('div', 'book-body');
  const title = createElement('h3', 'book-title', book.title);
  title.title = book.title;
  const author = createElement('p', 'book-author', book.authors);

  const metaParts = [];
  if (book.year) {
    metaParts.push(`First published ${book.year}`);
  }
  if (book.editions) {
    metaParts.push(`${book.editions} edition${book.editions === 1 ? '' : 's'}`);
  }
  const meta = createElement('p', 'book-meta', metaParts.join(' · ') || 'Publication details unavailable');

  body.append(title, author, meta);

  if (book.subjects.length > 0) {
    const tagList = createElement('ul', 'tag-list');
    tagList.setAttribute('aria-label', 'Subjects');
    book.subjects.forEach((subject) => tagList.append(createElement('li', 'tag', subject)));
    body.append(tagList);
  }

  const link = createElement('a', 'book-link', 'View on Open Library →');
  link.href = book.pageUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', `View "${book.title}" on Open Library (opens in a new tab)`);
  body.append(link);

  card.append(coverWrapper, body);
  return card;
}

function renderSkeletons() {
  const skeletons = [];
  for (let i = 0; i < SKELETON_COUNT; i += 1) {
    const card = createElement('li', 'book-card');
    card.setAttribute('aria-hidden', 'true');
    const body = createElement('div', 'book-body');
    body.append(
      createElement('div', 'skeleton-line'),
      createElement('div', 'skeleton-line skeleton-line--short'),
      createElement('div', 'skeleton-line skeleton-line--short'),
    );
    card.append(createElement('div', 'skeleton-cover'), body);
    skeletons.push(card);
  }
  resultsGrid.replaceChildren(...skeletons);
}

function renderBooks(books) {
  resultsGrid.replaceChildren(...books.map(createBookCard));
}

function clearResults() {
  resultsGrid.replaceChildren();
}

function setStatus(state, message, extraElement = null) {
  searchStatus.className = `search-status status-${state}`;

  const icon = state === 'loading' ? createElement('span', 'spinner') : createElement('span', 'status-icon');
  const symbols = { idle: 'i', success: '✓', empty: '?', error: '!' };
  if (state !== 'loading') {
    icon.dataset.symbol = symbols[state];
  }
  icon.setAttribute('aria-hidden', 'true');

  searchStatus.replaceChildren(icon, createElement('p', '', message));
  if (extraElement) {
    searchStatus.append(extraElement);
  }
}

function setSearchBusy(isBusy) {
  isSearching = isBusy;
  searchButton.disabled = isBusy;
  searchButton.textContent = isBusy ? 'Searching…' : 'Search';
  topicButtons.forEach((button) => {
    button.disabled = isBusy;
  });
  resultsGrid.setAttribute('aria-busy', String(isBusy));
}

function showIdleState() {
  setStatus('idle', 'Type a topic above or choose a popular topic to see live results.');
}

function showLoadingState(query) {
  setStatus('loading', `Searching Open Library for "${query}"…`);
  renderSkeletons();
}

function showSuccessState(query, totalFound, shownCount) {
  setStatus(
    'success',
    `Found ${totalFound.toLocaleString('en-US')} results for "${query}". Showing the top ${shownCount}.`,
  );
}

function showEmptyState(query) {
  clearResults();
  setStatus('empty', `No books found for "${query}". Check the spelling or try a broader topic, e.g. "programming".`);
}

function showErrorState(message) {
  clearResults();
  const retryButton = createElement('button', 'btn btn-secondary status-retry', 'Try again');
  retryButton.type = 'button';
  retryButton.addEventListener('click', () => {
    if (lastSearch) {
      searchResources(lastSearch.query, lastSearch.searchBy);
    }
  });
  setStatus('error', message, retryButton);
}

function getErrorMessage(error) {
  if (error.name === 'AbortError') {
    return 'The request took too long. Open Library may be busy right now — please try again.';
  }
  if (error.status) {
    return `Open Library returned an error (HTTP ${error.status}). Please try again in a moment.`;
  }
  return 'We could not load results. Check your internet connection and try again.';
}

async function searchResources(query, searchBy) {
  if (isSearching) {
    return;
  }

  lastSearch = { query, searchBy };
  setSearchBusy(true);
  showLoadingState(query);

  try {
    const data = await fetchJson(buildSearchUrl(query, searchBy));
    const books = Array.isArray(data.docs) ? data.docs.map(normalizeBook) : [];

    if (books.length === 0) {
      showEmptyState(query);
    } else {
      renderBooks(books);
      showSuccessState(query, data.numFound ?? books.length, books.length);
    }
  } catch (error) {
    showErrorState(getErrorMessage(error));
    console.warn('Open Library request failed:', error.message);
  } finally {
    setSearchBusy(false);
  }
}

function validateSearchQuery(value) {
  const query = value.trim();
  if (query === '') {
    return 'Please type a topic, title, or author to search for.';
  }
  if (query.length < 2) {
    return 'Your search must be at least 2 characters long.';
  }
  if (query.length > 100) {
    return 'Please keep your search under 100 characters.';
  }
  return '';
}

function showSearchError(message) {
  const wrapper = searchForm.querySelector('[data-field="searchQuery"]');
  wrapper.classList.toggle('is-invalid', message !== '');
  searchInput.setAttribute('aria-invalid', String(message !== ''));
  searchError.textContent = message;
}

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const errorMessage = validateSearchQuery(searchInput.value);
  showSearchError(errorMessage);

  if (errorMessage) {
    searchInput.focus();
    return;
  }

  searchResources(searchInput.value.trim(), searchBySelect.value);
});

searchInput.addEventListener('input', () => {
  if (searchError.textContent) {
    showSearchError(validateSearchQuery(searchInput.value));
  }
});

topicButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const topic = button.dataset.topic;
    searchInput.value = topic;
    searchBySelect.value = 'q';
    showSearchError('');
    searchResources(topic, 'q');
  });
});

const NAME_PATTERN = /^[\p{L}' -]+$/u;
const STUDENT_ID_PATTERN = /^\d{9}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SDU_EMAIL_PATTERN = /@(stu\.)?sdu\.edu\.kz$/i;

const validationRules = {
  fullName(value) {
    if (value === '') {
      return 'Please enter your full name.';
    }
    if (!NAME_PATTERN.test(value)) {
      return 'Your name can contain only letters, spaces, hyphens and apostrophes.';
    }
    if (value.split(/\s+/).length < 2) {
      return 'Please enter both your first name and your last name.';
    }
    if (value.length > 60) {
      return 'Your name must be 60 characters or fewer.';
    }
    return '';
  },

  studentId(value) {
    if (value === '') {
      return 'Please enter your student ID.';
    }
    if (!STUDENT_ID_PATTERN.test(value)) {
      return 'Your student ID must contain exactly 9 digits (numbers only).';
    }
    return '';
  },

  email(value) {
    if (value === '') {
      return 'Please enter your email address.';
    }
    if (!EMAIL_PATTERN.test(value)) {
      return 'Please enter a valid email address, e.g. 220107045@stu.sdu.edu.kz.';
    }
    if (!SDU_EMAIL_PATTERN.test(value)) {
      return 'Please use your SDU email address (ending in @stu.sdu.edu.kz or @sdu.edu.kz).';
    }
    return '';
  },

  subject(value) {
    return value === '' ? 'Please choose the subject you want to study.' : '';
  },

  sessionDate(value) {
    if (value === '') {
      return 'Please choose the date of your first session.';
    }
    if (value < getIsoDate(0)) {
      return 'The first session cannot be in the past.';
    }
    if (value > getIsoDate(MAX_DAYS_AHEAD)) {
      return `Please choose a date within the next ${MAX_DAYS_AHEAD} days.`;
    }
    return '';
  },

  hours(value) {
    const hours = Number(value);
    if (value === '' || !Number.isInteger(hours) || hours < MIN_HOURS || hours > MAX_HOURS) {
      return `Please enter a whole number of hours from ${MIN_HOURS} to ${MAX_HOURS}.`;
    }
    return '';
  },

  format(value) {
    return value === '' ? 'Please choose online or on-campus sessions.' : '';
  },

  goals(value) {
    if (value.length > GOALS_MAX_LENGTH) {
      return `Please shorten your goals to ${GOALS_MAX_LENGTH} characters or fewer (now ${value.length}).`;
    }
    return '';
  },

  agree(value) {
    return value === 'yes' ? '' : 'You must agree before you can join a study group.';
  },
};

const FIELD_NAMES = Object.keys(validationRules);

function getFormValues() {
  const formData = new FormData(studyForm);
  const values = {};
  FIELD_NAMES.forEach((name) => {
    const value = formData.get(name);
    values[name] = value === null ? '' : value.trim();
  });
  return values;
}

function setFieldError(name, message) {
  const wrapper = studyForm.querySelector(`[data-field="${name}"]`);
  const errorElement = document.getElementById(`${name}-error`);
  const hasError = message !== '';

  wrapper.classList.toggle('is-invalid', hasError);
  wrapper.classList.toggle('is-valid', !hasError);
  errorElement.textContent = message;

  wrapper.querySelectorAll('input, select, textarea').forEach((control) => {
    control.setAttribute('aria-invalid', String(hasError));
  });
}

function validateField(name) {
  const message = validationRules[name](getFormValues()[name]);
  setFieldError(name, message);
  return message === '';
}

function validateForm() {
  const values = getFormValues();
  const invalidFields = [];

  FIELD_NAMES.forEach((name) => {
    const message = validationRules[name](values[name]);
    setFieldError(name, message);
    if (message) {
      invalidFields.push(name);
    }
  });

  return { values, invalidFields };
}

function focusField(name) {
  const control = studyForm.elements[name];
  const target = control instanceof RadioNodeList ? control[0] : control;
  target.focus();
}

function showFormSummary(errorCount) {
  formSummary.textContent =
    errorCount === 1
      ? 'Please fix 1 error highlighted below.'
      : `Please fix the ${errorCount} errors highlighted below.`;
  formSummary.hidden = false;
}

function hideFormSummary() {
  formSummary.textContent = '';
  formSummary.hidden = true;
}

function updateGoalsCounter() {
  const length = goalsInput.value.length;
  goalsCounter.textContent = `${length} / ${GOALS_MAX_LENGTH} characters`;
  goalsCounter.classList.toggle('is-over', length > GOALS_MAX_LENGTH);
}

function resetFieldStates() {
  FIELD_NAMES.forEach((name) => {
    const wrapper = studyForm.querySelector(`[data-field="${name}"]`);
    wrapper.classList.remove('is-invalid', 'is-valid');
    document.getElementById(`${name}-error`).textContent = '';
    wrapper.querySelectorAll('input, select, textarea').forEach((control) => {
      control.removeAttribute('aria-invalid');
    });
  });
}

function renderSuccessDetails(registration) {
  const details = [
    ['Name', registration.fullName],
    ['Student ID', registration.studentId],
    ['Email', registration.email],
    ['Subject', registration.subject],
    ['First session', formatDate(registration.sessionDate)],
    ['Hours per week', registration.hours],
    ['Format', registration.format],
  ];

  if (registration.goals) {
    details.push(['Goals', registration.goals]);
  }

  const elements = [];
  details.forEach(([label, value]) => {
    elements.push(createElement('dt', '', label), createElement('dd', '', value));
  });
  successDetails.replaceChildren(...elements);
}

function processRegistration(registration) {
  lastRegistration = registration;
  const firstName = registration.fullName.split(' ')[0];

  successMessage.textContent = `Thank you, ${firstName}! You have joined the ${registration.subject} study group.`;
  renderSuccessDetails(registration);
  findSubjectButton.textContent = `Find books on ${registration.subject}`;

  studyForm.hidden = true;
  successPanel.hidden = false;
  successPanel.focus();
}

studyForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const { values, invalidFields } = validateForm();

  if (invalidFields.length > 0) {
    showFormSummary(invalidFields.length);
    focusField(invalidFields[0]);
    return;
  }

  hideFormSummary();
  processRegistration(values);
});

studyForm.addEventListener('input', (event) => {
  const { name } = event.target;
  if (!Object.hasOwn(validationRules, name)) {
    return;
  }
  if (name === 'goals') {
    updateGoalsCounter();
  }
  const wrapper = studyForm.querySelector(`[data-field="${name}"]`);
  if (wrapper.classList.contains('is-invalid')) {
    validateField(name);
  }
});

studyForm.addEventListener('change', (event) => {
  const { name } = event.target;
  if (Object.hasOwn(validationRules, name)) {
    validateField(name);
  }
});

registerAnotherButton.addEventListener('click', () => {
  studyForm.reset();
  resetFieldStates();
  hideFormSummary();
  updateGoalsCounter();
  successPanel.hidden = true;
  studyForm.hidden = false;
  studyForm.elements.fullName.focus();
});

findSubjectButton.addEventListener('click', () => {
  if (!lastRegistration) {
    return;
  }
  const subject = lastRegistration.subject;
  searchInput.value = subject;
  searchBySelect.value = 'q';
  showSearchError('');
  resourcesSection.scrollIntoView();
  searchResources(subject, 'q');
});

function init() {
  sessionDateInput.min = getIsoDate(0);
  sessionDateInput.max = getIsoDate(MAX_DAYS_AHEAD);
  updateGoalsCounter();
  showIdleState();
}

init();
