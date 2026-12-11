'use strict';
const form = document.querySelector('#registration');
const message = document.querySelector('#message');
const key = 'student-registration-demo-v1';
const today = new Date();
form.elements.dob.max = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
function readRecords() {
  const records = JSON.parse(localStorage.getItem(key) || '[]');
  if (!Array.isArray(records)) throw new Error('Invalid stored records');
  return records;
}
function notify(text, error = false) {
  message.textContent = text;
  message.className = error ? 'error' : 'success';
}
function render() {
  const list = document.querySelector('#records');
  list.replaceChildren();
  try {
    const records = readRecords();
    document.querySelector('#count').textContent = records.length;
    if (!records.length) list.textContent = 'No students registered yet.';
    records.forEach(student => {
      const row = document.createElement('div'); row.className = 'record';
      const name = document.createElement('strong'); name.textContent = student.name;
      const details = document.createElement('p'); details.textContent = `${student.roll} · ${student.degree} ${student.department} · ${student.year}`;
      row.append(name, details); list.append(row);
    });
  } catch { list.textContent = 'Browser storage is unavailable or invalid.'; }
}
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const student = Object.fromEntries(new FormData(form));
  for (const field of Object.keys(student)) student[field] = student[field].trim();
  if (student.name.length < 2 || !student.college) return notify('Please enter a valid name and college.', true);
  student.email = student.email.toLowerCase();
  try {
    const records = readRecords();
    if (records.some(s => s.email === student.email || s.roll.toLowerCase() === student.roll.toLowerCase())) return notify('Email or register number already registered.', true);
    records.push(student);
    localStorage.setItem(key, JSON.stringify(records));
    form.reset(); render(); notify('Registration successful!');
  } catch { notify('Unable to save. Check browser storage settings.', true); }
});
form.addEventListener('reset', () => { message.textContent = ''; });
document.querySelector('#clear').addEventListener('click', () => {
  if (!confirm('Delete all demo student records from this browser?')) return;
  try { localStorage.removeItem(key); render(); notify('Demo records cleared.'); }
  catch { notify('Unable to clear records.', true); }
});
render();
