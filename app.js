/*
  Student Names: Zhasmina Askarova, Ayaulym Altynbek, Assylzat Tauyekel
  Student IDs: 240116069, 240116049, 240116007
  Course: PED 379 — Web Programming
  Section: 02-P
  Assignment: Midterm 2 Project
*/

'use strict';

const navToggle = document.querySelector('.nav-toggle');
const navToggleLabel = navToggle.querySelector('.visually-hidden');
const primaryNav = document.querySelector('#primary-nav');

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

function init() {
}

init();
