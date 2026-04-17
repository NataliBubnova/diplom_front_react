import React, { useState } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import axios from 'axios';
import RegisterForm from './components/RegisterForm';
import LoginForm from './components/LoginForm';
import TeacherProfile from './components/TeacherProfile';
import StudentProfile from './components/StudentProfile';
import InteractiveBoardDetail from './components/InteractiveBoardDetail';
import StudentInteractiveBoardDetail from './components/StudentInteractiveBoardDetail';
axios.defaults.baseURL = 'http://127.0.0.1:8000';

function App() {
  const [user, setUser] = useState(null); 

  return (
    <Router>
      <Routes>
          <Route path="/" element={<RegisterForm setUser={setUser} />} />
          <Route path="/register/" element={<RegisterForm setUser={setUser} />} />
          <Route path="/login/" element={<LoginForm setUser={setUser} />} />

          <Route path="/student-profile" element={<StudentProfile />} />
          <Route path="/teacher-profile" element={<TeacherProfile />} />

          <Route path="/teacher-profile/board/:id" element={<InteractiveBoardDetail />} />
          <Route path="/student-profile/board/:id" element={<StudentInteractiveBoardDetail />} />
      </Routes>
    </Router>
  );
}

export default App;