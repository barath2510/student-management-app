import React, { useEffect, useMemo, useState } from 'react';

const starterStudents = [
  { id: 1001, name: 'Arun Kumar', email: 'arun@example.com', phone: '9876543210', course: 'React Development', gender: 'Male' },
  { id: 1002, name: 'Priya S', email: 'priya@example.com', phone: '9876501234', course: 'UI/UX Design', gender: 'Female' },
  { id: 1003, name: 'Rahul M', email: 'rahul@example.com', phone: '9123456780', course: 'JavaScript', gender: 'Male' }
];

const emptyForm = { name: '', email: '', phone: '', course: '', gender: '' };

export default function App() {
  const [students, setStudents] = useState(() => {
    try {
      const saved = localStorage.getItem('student-management-data');
      return saved ? JSON.parse(saved) : starterStudents;
    } catch {
      return starterStudents;
    }
  });
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');

  useEffect(() => {
    localStorage.setItem('student-management-data', JSON.stringify(students));
  }, [students]);

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return students;
    return students.filter(student =>
      [student.name, student.email, student.phone, student.course, String(student.id)]
        .some(value => value.toLowerCase().includes(term))
    );
  }, [students, search]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
    setErrors(current => ({ ...current, [name]: '' }));
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = 'Please enter the student name.';
    if (!form.email.trim()) next.email = 'Please enter an email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (!/^\d{10}$/.test(form.phone)) next.phone = 'Enter a 10-digit phone number.';
    if (!form.course) next.course = 'Please select a course.';
    if (!form.gender) next.gender = 'Please select a gender.';
    const duplicate = students.some(s => s.email.toLowerCase() === form.email.trim().toLowerCase() && s.id !== editingId);
    if (duplicate) next.email = 'This email is already registered.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;
    if (editingId !== null) {
      setStudents(current => current.map(s => s.id === editingId ? { ...form, id: editingId } : s));
      setNotice('Student details updated successfully.');
    } else {
      const newStudent = { ...form, id: Date.now() };
      setStudents(current => [newStudent, ...current]);
      setNotice('Student registered successfully.');
    }
    setForm(emptyForm);
    setEditingId(null);
    setErrors({});
  }

  function editStudent(student) {
    setForm({ name: student.name, email: student.email, phone: student.phone, course: student.course, gender: student.gender });
    setEditingId(student.id);
    setErrors({});
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function deleteStudent(id) {
    const student = students.find(s => s.id === id);
    if (!student || !window.confirm(`Delete ${student.name}'s record?`)) return;
    setStudents(current => current.filter(s => s.id !== id));
    if (editingId === id) cancelEdit();
    setNotice('Student record deleted.');
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark">S</div>
        <div><strong>StudentDesk</strong><span>Registration & Management</span></div>
        <div className="topbar-tag">REACT APP</div>
      </header>

      <section className="welcome">
        <div>
          <p className="eyebrow">STUDENT ADMINISTRATION</p>
          <h1>Student Management</h1>
          <p className="subheading">Register, organize and manage student records in one place.</p>
        </div>
        <div className="welcome-icon" aria-hidden="true">🎓</div>
      </section>

      <section className="stats-grid" aria-label="Student statistics">
        <article className="stat-card"><span className="stat-icon purple">♙</span><div><p>Total students</p><strong>{students.length}</strong></div></article>
        <article className="stat-card"><span className="stat-icon blue">⌕</span><div><p>Courses offered</p><strong>4</strong></div></article>
        <article className="stat-card"><span className="stat-icon green">✓</span><div><p>Showing records</p><strong>{filteredStudents.length}</strong></div></article>
      </section>

      {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message">×</button></div>}

      <section className="content-grid">
        <article className="panel form-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">STUDENT DETAILS</p><h2>{editingId !== null ? 'Edit student' : 'Register a student'}</h2></div>
            <span className="heading-icon">＋</span>
          </div>
          <form onSubmit={handleSubmit} noValidate>
            <label>Full name<input name="name" value={form.name} onChange={updateField} placeholder="Enter full name" />{errors.name && <small className="error">{errors.name}</small>}</label>
            <label>Email address<input name="email" type="email" value={form.email} onChange={updateField} placeholder="name@example.com" />{errors.email && <small className="error">{errors.email}</small>}</label>
            <label>Phone number<input name="phone" inputMode="numeric" maxLength="10" value={form.phone} onChange={updateField} placeholder="10-digit mobile number" />{errors.phone && <small className="error">{errors.phone}</small>}</label>
            <label>Course<select name="course" value={form.course} onChange={updateField}><option value="">Select a course</option><option>React Development</option><option>JavaScript</option><option>UI/UX Design</option><option>Python Programming</option></select>{errors.course && <small className="error">{errors.course}</small>}</label>
            <label>Gender<select name="gender" value={form.gender} onChange={updateField}><option value="">Select gender</option><option>Female</option><option>Male</option><option>Prefer not to say</option></select>{errors.gender && <small className="error">{errors.gender}</small>}</label>
            <div className="form-actions">
              <button className="primary-button" type="submit">{editingId !== null ? 'Save changes' : 'Add student'}</button>
              {editingId !== null && <button className="secondary-button" type="button" onClick={cancelEdit}>Cancel</button>}
            </div>
          </form>
          <p className="form-hint">All fields are required. Student records are saved in this browser.</p>
        </article>

        <article className="panel list-panel">
          <div className="panel-heading list-heading">
            <div><p className="eyebrow">RECORD DIRECTORY</p><h2>Student records <span className="count">{students.length}</span></h2></div>
          </div>
          <div className="search-wrap"><span>⌕</span><input aria-label="Search students" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, ID or course..." /></div>
          {filteredStudents.length === 0 ? (
            <div className="empty-state"><div>📋</div><h3>No students found</h3><p>Try another search or register a new student.</p></div>
          ) : (
            <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>ID</th><th>COURSE</th><th>PHONE</th><th>ACTIONS</th></tr></thead><tbody>
              {filteredStudents.map(student => <tr key={student.id}>
                <td><div className="student-cell"><span className="avatar">{student.name.charAt(0).toUpperCase()}</span><div><strong>{student.name}</strong><small>{student.email}</small></div></div></td>
                <td>#{String(student.id).slice(-6)}</td>
                <td><span className="course-pill">{student.course}</span></td>
                <td>{student.phone}</td>
                <td><div className="row-actions"><button className="edit-button" onClick={() => editStudent(student)} aria-label={`Edit ${student.name}`}>Edit</button><button className="delete-button" onClick={() => deleteStudent(student.id)} aria-label={`Delete ${student.name}`}>Delete</button></div></td>
              </tr>)}
            </tbody></table></div>
          )}
        </article>
      </section>
      <footer>StudentDesk · Built with React · Student records stay in your browser</footer>
    </main>
  );
}