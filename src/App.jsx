
import { useState, useEffect } from "react";
import "./App.css";
import API from "./api";
import Login from "./Login";
import Register from "./Register";

function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  const [authPage, setAuthPage] = useState("login");
  const [activeTab, setActiveTab] = useState("Dashboard");

  const isProfessor = user?.role === "professor";
  const isAdmin = user?.role === "admin";
  const isStudent = user?.role === "student";

  const menuItems = isProfessor || isAdmin
    ? [
        "Dashboard",
        "Courses",
        "Manage Grades",
        "Enrollment Requests",
        "Messages",
        "Notifications",
      ]
    : [
        "Dashboard",
        "Courses",
        "Course Registration",
        "My Enrollments",
        "Grades",
        "Messages",
        "Notifications",
      ];

  const [messageText, setMessageText] = useState("");

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "Prof. Kumar",
      message: "Please complete your Web Development assignment.",
    },
    {
      id: 2,
      sender: "Prof. Sharma",
      message: "Your Java programming test is scheduled soon.",
    },
  ]);

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "New Course Available",
      message: "A new Web Development course has been added.",
      read: false,
    },
    {
      id: 2,
      title: "Grade Updated",
      message: "Your Java Programming grade has been updated.",
      read: false,
    },
    {
      id: 3,
      title: "Assignment Reminder",
      message: "Please submit your assignment before the deadline.",
      read: true,
    },
  ]);

  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState("");

  const [grades, setGrades] = useState([]);
  const [gradesLoading, setGradesLoading] = useState(true);
  const [gradesError, setGradesError] = useState("");

  // Professor grade management
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState("");

  const [gradeForm, setGradeForm] = useState({
    studentId: "",
    courseId: "",
    marks: "",
    grade: "",
    remarks: "",
  });

  const [gradeMessage, setGradeMessage] = useState("");
  const [savingGrade, setSavingGrade] = useState(false);

  // Student course enrollment
  const [enrollments, setEnrollments] = useState([]);
  const [enrollmentsLoading, setEnrollmentsLoading] = useState(false);
  const [enrollmentMessage, setEnrollmentMessage] = useState("");

  const [enrollmentForm, setEnrollmentForm] = useState({
    courseId: "",
    semester: "Semester 5",
  });

  const [savingEnrollment, setSavingEnrollment] = useState(false);

  // Professor enrollment requests
  const [enrollmentRequests, setEnrollmentRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(false);

  // Fetch courses
  useEffect(() => {
    if (!user) return;

    const fetchCourses = async () => {
      try {
        setCoursesLoading(true);

        const response = await API.get("/courses");

        setCourses(response.data.courses || []);
        setCoursesError("");
      } catch (error) {
        setCoursesError(
          error.response?.data?.message || "Failed to load courses."
        );
      } finally {
        setCoursesLoading(false);
      }
    };

    fetchCourses();
  }, [user]);

  // Fetch registered students for professors and admins
  useEffect(() => {
    if (!user || (!isProfessor && !isAdmin)) return;

    const fetchStudents = async () => {
      try {
        setStudentsLoading(true);
        setStudentsError("");

        const response = await API.get("/students");

        setStudents(response.data.students || []);
      } catch (error) {
        setStudentsError(
          error.response?.data?.message || "Failed to load students."
        );
      } finally {
        setStudentsLoading(false);
      }
    };

    fetchStudents();
  }, [user, isProfessor, isAdmin]);

  // Fetch grades only for students
  useEffect(() => {
    if (!user || !isStudent) return;

    const fetchGrades = async () => {
      try {
        setGradesLoading(true);

        const response = await API.get("/grades/my");

        setGrades(response.data.grades || []);
        setGradesError("");
      } catch (error) {
        setGradesError(
          error.response?.data?.message || "Failed to load grades."
        );
      } finally {
        setGradesLoading(false);
      }
    };

    fetchGrades();
  }, [user, isStudent]);

  // Fetch enrollment information
  useEffect(() => {
    if (!user) return;

    const loadEnrollments = async () => {
      if (isStudent) {
        try {
          setEnrollmentsLoading(true);

          const response = await API.get("/enrollments/my");

          setEnrollments(response.data.enrollments || []);
          setEnrollmentMessage("");
        } catch (error) {
          setEnrollmentMessage(
            error.response?.data?.message ||
              "Failed to load enrollments."
          );
        } finally {
          setEnrollmentsLoading(false);
        }
      }

      if (isProfessor || isAdmin) {
        try {
          setRequestsLoading(true);

          const response = await API.get("/enrollments/all");

          setEnrollmentRequests(response.data.enrollments || []);
        } catch (error) {
          setEnrollmentMessage(
            error.response?.data?.message ||
              "Failed to load enrollment requests."
          );
        } finally {
          setRequestsLoading(false);
        }
      }
    };

    loadEnrollments();
  }, [user, isStudent, isProfessor, isAdmin]);

  // Handle grade form changes
  const handleGradeChange = (e) => {
    const { name, value } = e.target;

    setGradeForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setGradeMessage("");
  };

  // Submit grade
  const handleGradeSubmit = async (e) => {
    e.preventDefault();

    setGradeMessage("");
    setSavingGrade(true);

    try {
      const response = await API.post("/grades", {
        ...gradeForm,
        marks: Number(gradeForm.marks),
      });

      setGradeMessage(
        response.data.message || "Grade added successfully!"
      );

      setGradeForm({
        studentId: "",
        courseId: "",
        marks: "",
        grade: "",
        remarks: "",
      });
    } catch (error) {
      setGradeMessage(
        error.response?.data?.message || "Failed to save grade."
      );
    } finally {
      setSavingGrade(false);
    }
  };

  // Fetch student's enrollments
  const fetchMyEnrollments = async () => {
    try {
      setEnrollmentsLoading(true);

      const response = await API.get("/enrollments/my");

      setEnrollments(response.data.enrollments || []);
    } catch (error) {
      setEnrollmentMessage(
        error.response?.data?.message || "Failed to load enrollments."
      );
    } finally {
      setEnrollmentsLoading(false);
    }
  };

  // Fetch professor's enrollment requests
  const fetchEnrollmentRequests = async () => {
    try {
      setRequestsLoading(true);

      const response = await API.get("/enrollments/all");

      setEnrollmentRequests(response.data.enrollments || []);
    } catch (error) {
      setEnrollmentMessage(
        error.response?.data?.message ||
          "Failed to load enrollment requests."
      );
    } finally {
      setRequestsLoading(false);
    }
  };

  // Submit course enrollment request
  const handleEnrollmentSubmit = async (e) => {
    e.preventDefault();

    try {
      setSavingEnrollment(true);
      setEnrollmentMessage("");

      const response = await API.post("/enrollments", enrollmentForm);

      setEnrollmentForm({
        courseId: "",
        semester: "Semester 5",
      });

      await fetchMyEnrollments();

      setEnrollmentMessage(
        response.data.message ||
          "Enrollment request submitted successfully."
      );
    } catch (error) {
      setEnrollmentMessage(
        error.response?.data?.message || "Failed to submit enrollment."
      );
    } finally {
      setSavingEnrollment(false);
    }
  };

  // Approve or reject enrollment request
  const handleEnrollmentStatus = async (enrollmentId, status) => {
    try {
      setEnrollmentMessage("");

      const response = await API.patch(
        `/enrollments/${enrollmentId}/status`,
        { status }
      );

      await fetchEnrollmentRequests();

      setEnrollmentMessage(response.data.message || "Status updated.");
    } catch (error) {
      setEnrollmentMessage(
        error.response?.data?.message || "Failed to update enrollment."
      );
    }
  };

  // Login success
  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    setActiveTab("Dashboard");
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setAuthPage("login");
    setActiveTab("Dashboard");
  };

  // Send message
  const sendMessage = (e) => {
    e.preventDefault();

    if (!messageText.trim()) return;

    setMessages((previousMessages) => [
      ...previousMessages,
      {
        id: Date.now(),
        sender: user?.name || "You",
        message: messageText.trim(),
      },
    ]);

    setMessageText("");
  };

  // Mark notification as read
  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  };

  // Mark all notifications as read
  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({
        ...item,
        read: true,
      }))
    );
  };

  const averageGrade =
    grades.length > 0
      ? (
          grades.reduce(
            (total, item) => total + Number(item.marks || 0),
            0
          ) / grades.length
        ).toFixed(1)
      : "--";

  // Login and registration pages
  if (!user) {
    return authPage === "login" ? (
      <Login
        onLoginSuccess={handleAuthSuccess}
        onGoToRegister={() => setAuthPage("register")}
      />
    ) : (
      <Register
        onRegisterSuccess={handleAuthSuccess}
        onGoToLogin={() => setAuthPage("login")}
      />
    );
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>
          {isProfessor
            ? "Professor Portal"
            : isAdmin
              ? "Admin Portal"
              : "Student Portal"}
        </h2>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item}
              className={activeTab === item ? "active" : ""}
              onClick={() => setActiveTab(item)}
            >
              {item}
            </button>
          ))}

          <button onClick={handleLogout}>Logout</button>
        </nav>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <h2>{activeTab}</h2>
          <span>
            Welcome, {user.name} ({user.role})
          </span>
        </header>

        {/* Student Dashboard */}
        {activeTab === "Dashboard" && isStudent && (
          <>
            <h1>Student Dashboard</h1>
            <p>Welcome to your Student Portal.</p>

            <div className="cards">
              <div className="card">
                <h3>Available Courses</h3>
                <p>{courses.length}</p>
              </div>

              <div className="card">
                <h3>Average Grade</h3>
                <p>
                  {gradesLoading
                    ? "..."
                    : averageGrade === "--"
                      ? "--"
                      : `${averageGrade}%`}
                </p>
              </div>

              <div className="card">
                <h3>Messages</h3>
                <p>{messages.length}</p>
              </div>
            </div>
          </>
        )}

        {/* Professor Dashboard */}
        {activeTab === "Dashboard" && isProfessor && (
          <>
            <h1>Professor Dashboard</h1>
            <p>Welcome to your Professor Portal.</p>

            <div className="cards">
              <div className="card">
                <h3>Available Courses</h3>
                <p>{coursesLoading ? "..." : courses.length}</p>
              </div>

              <div className="card">
                <h3>Messages</h3>
                <p>{messages.length}</p>
              </div>

              <div className="card">
                <h3>Notifications</h3>
                <p>{notifications.length}</p>
              </div>
            </div>

            <h2>Professor Activities</h2>
            <p>
              View courses, communicate and manage your academic activities.
            </p>
          </>
        )}

        {/* Admin Dashboard */}
        {activeTab === "Dashboard" && isAdmin && (
          <>
            <h1>Admin Dashboard</h1>
            <p>Welcome to your Admin Portal.</p>

            <div className="cards">
              <div className="card">
                <h3>Available Courses</h3>
                <p>{coursesLoading ? "..." : courses.length}</p>
              </div>

              <div className="card">
                <h3>Messages</h3>
                <p>{messages.length}</p>
              </div>

              <div className="card">
                <h3>Notifications</h3>
                <p>{notifications.length}</p>
              </div>
            </div>
          </>
        )}

        {/* Courses */}
        {activeTab === "Courses" && (
          <section>
            <h1>
              {isProfessor ? "Available Courses" : "My Courses"}
            </h1>
            <p>View courses available in the database.</p>

            {coursesLoading && <p>Loading courses...</p>}
            {coursesError && <p>{coursesError}</p>}

            {!coursesLoading && !coursesError && courses.length === 0 && (
              <p>No courses available yet.</p>
            )}

            <div className="course-list">
              {courses.map((course) => (
                <div className="course-card" key={course._id}>
                  <h2>{course.title}</h2>
                  <p>Course Code: {course.code}</p>
                  <p>
                    Instructor: {course.professor?.name || "Not assigned"}
                  </p>
                  <p>Credits: {course.credits}</p>
                  <p>
                    Description:{" "}
                    {course.description || "No description available"}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Professor Grade Management */}
        {activeTab === "Manage Grades" && (isProfessor || isAdmin) && (
          <section>
            <h1>Manage Student Grades</h1>
            <p>
              Select a student and course, then enter the student's marks.
            </p>

            <form className="message-form" onSubmit={handleGradeSubmit}>
              <h3>Assign Grade</h3>

              <label>Select Student</label>
              <select
                name="studentId"
                value={gradeForm.studentId}
                onChange={handleGradeChange}
                required
              >
                <option value="">Choose a student</option>

                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.name} ({student.email})
                  </option>
                ))}
              </select>

              {studentsLoading && <p>Loading students...</p>}
              {studentsError && <p>{studentsError}</p>}

              <label>Select Course</label>
              <select
                name="courseId"
                value={gradeForm.courseId}
                onChange={handleGradeChange}
                required
              >
                <option value="">Choose a course</option>

                {courses
                  .filter(
                    (course) =>
                      isAdmin ||
                      String(course.professor?._id) === String(user.id)
                  )
                  .map((course) => (
                    <option key={course._id} value={course._id}>
                      {course.title} ({course.code})
                    </option>
                  ))}
              </select>

              <label>Marks (0–100)</label>
              <input
                type="number"
                name="marks"
                min="0"
                max="100"
                value={gradeForm.marks}
                onChange={handleGradeChange}
                placeholder="Enter marks"
                required
              />

              <label>Grade</label>
              <select
                name="grade"
                value={gradeForm.grade}
                onChange={handleGradeChange}
                required
              >
                <option value="">Select grade</option>
                <option value="O">O</option>
                <option value="A+">A+</option>
                <option value="A">A</option>
                <option value="B+">B+</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="F">F</option>
              </select>

              <label>Remarks (Optional)</label>
              <textarea
                name="remarks"
                value={gradeForm.remarks}
                onChange={handleGradeChange}
                placeholder="Enter remarks"
                rows={3}
              />

              <button type="submit" disabled={savingGrade}>
                {savingGrade ? "Saving..." : "Save Grade"}
              </button>

              {gradeMessage && <p>{gradeMessage}</p>}
            </form>

            {!studentsLoading && students.length === 0 && (
              <p>No registered students found.</p>
            )}
          </section>
        )}

        {/* Student Course Registration */}
        {activeTab === "Course Registration" && isStudent && (
          <section>
            <h1>Course Registration</h1>
            <p>
              Select a course and semester to submit your enrollment request.
            </p>

            <form
              className="message-form"
              onSubmit={handleEnrollmentSubmit}
            >
              <label>Select Course</label>

              <select
                value={enrollmentForm.courseId}
                onChange={(e) =>
                  setEnrollmentForm({
                    ...enrollmentForm,
                    courseId: e.target.value,
                  })
                }
                required
              >
                <option value="">Choose a course</option>

                {courses.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.title} ({course.code})
                  </option>
                ))}
              </select>

              <label>Select Semester</label>

              <select
                value={enrollmentForm.semester}
                onChange={(e) =>
                  setEnrollmentForm({
                    ...enrollmentForm,
                    semester: e.target.value,
                  })
                }
                required
              >
                <option value="Semester 1">Semester 1</option>
                <option value="Semester 2">Semester 2</option>
                <option value="Semester 3">Semester 3</option>
                <option value="Semester 4">Semester 4</option>
                <option value="Semester 5">Semester 5</option>
                <option value="Semester 6">Semester 6</option>
                <option value="Semester 7">Semester 7</option>
                <option value="Semester 8">Semester 8</option>
              </select>

              <button type="submit" disabled={savingEnrollment}>
                {savingEnrollment ? "Submitting..." : "Submit Enrollment"}
              </button>

              {enrollmentMessage && <p>{enrollmentMessage}</p>}
            </form>
          </section>
        )}

        {/* Student Grades */}
        {activeTab === "Grades" && isStudent && (
          <section>
            <h1>My Grades</h1>
            <p>
              View your academic performance and subject results.
            </p>

            {gradesLoading && <p>Loading grades...</p>}
            {gradesError && <p>{gradesError}</p>}

            {!gradesLoading && !gradesError && grades.length === 0 && (
              <p>No grades available yet.</p>
            )}

            {!gradesLoading && !gradesError && grades.length > 0 && (
              <div className="grade-table-container">
                <table className="grade-table">
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Course Code</th>
                      <th>Marks</th>
                      <th>Grade</th>
                      <th>Result</th>
                    </tr>
                  </thead>

                  <tbody>
                    {grades.map((item) => (
                      <tr key={item._id}>
                        <td>{item.course?.title || "Course unavailable"}</td>
                        <td>{item.course?.code || "-"}</td>
                        <td>{item.marks}%</td>
                        <td>{item.grade}</td>
                        <td>
                          <span className="pass-label">Recorded</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Student My Enrollments */}
        {activeTab === "My Enrollments" && isStudent && (
          <section>
            <h1>My Enrollments</h1>
            <p>Track your course registration requests.</p>

            {enrollmentsLoading && <p>Loading enrollments...</p>}

            {enrollmentMessage && <p>{enrollmentMessage}</p>}

            {!enrollmentsLoading && enrollments.length === 0 && (
              <p>You have not registered for any courses yet.</p>
            )}

            {!enrollmentsLoading && enrollments.length > 0 && (
              <div className="grade-table-container">
                <table className="grade-table">
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Course Code</th>
                      <th>Semester</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {enrollments.map((item) => (
                      <tr key={item._id}>
                        <td>
                          {item.course?.title || "Course unavailable"}
                        </td>
                        <td>{item.course?.code || "-"}</td>
                        <td>{item.semester}</td>
                        <td>
                          <strong>
                            {item.status?.toUpperCase()}
                          </strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Professor Enrollment Requests */}
        {activeTab === "Enrollment Requests" &&
          (isProfessor || isAdmin) && (
            <section>
              <h1>Student Enrollment Requests</h1>
              <p>Review student course registration requests.</p>

              {requestsLoading && <p>Loading requests...</p>}

              {enrollmentMessage && <p>{enrollmentMessage}</p>}

              {!requestsLoading && enrollmentRequests.length === 0 && (
                <p>No enrollment requests available.</p>
              )}

              {!requestsLoading && enrollmentRequests.length > 0 && (
                <div className="grade-table-container">
                  <table className="grade-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Email</th>
                        <th>Course</th>
                        <th>Semester</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {enrollmentRequests.map((item) => (
                        <tr key={item._id}>
                          <td>{item.student?.name || "Unknown"}</td>
                          <td>{item.student?.email || "-"}</td>
                          <td>
                            {item.course?.title || "Course unavailable"}
                          </td>
                          <td>{item.semester}</td>
                          <td>
                            <strong>
                              {item.status?.toUpperCase()}
                            </strong>
                          </td>
                          <td>
                            {item.status === "pending" ? (
                              <>
                                <button
                                  onClick={() =>
                                    handleEnrollmentStatus(
                                      item._id,
                                      "approved"
                                    )
                                  }
                                >
                                  Approve
                                </button>

                                <button
                                  onClick={() =>
                                    handleEnrollmentStatus(
                                      item._id,
                                      "rejected"
                                    )
                                  }
                                >
                                  Reject
                                </button>
                              </>
                            ) : (
                              "Processed"
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

        {/* Messages */}
        {activeTab === "Messages" && (
          <section>
            <h1>Messages</h1>
            <p>Communicate with other portal users.</p>

            <div className="messages-container">
              <div className="message-list">
                {messages.map((item) => (
                  <div className="message-card" key={item.id}>
                    <h3>{item.sender}</h3>
                    <p>{item.message}</p>
                  </div>
                ))}
              </div>

              <form className="message-form" onSubmit={sendMessage}>
                <h3>Send a Message</h3>

                <textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Write your message..."
                  rows={4}
                />

                <button type="submit">Send Message</button>
              </form>
            </div>
          </section>
        )}

        {/* Notifications */}
        {activeTab === "Notifications" && (
          <section>
            <h1>Notifications</h1>
            <p>Stay updated with your academic activities.</p>

            <div className="notification-header">
              <span>
                Unread: {notifications.filter((item) => !item.read).length}
              </span>

              <button onClick={markAllAsRead}>
                Mark All as Read
              </button>
            </div>

            <div className="notification-list">
              {notifications.map((item) => (
                <div
                  className={`notification-card ${
                    item.read ? "read" : "unread"
                  }`}
                  key={item.id}
                >
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.message}</p>
                    <span>{item.read ? "Read" : "Unread"}</span>
                  </div>

                  {!item.read && (
                    <button onClick={() => markAsRead(item.id)}>
                      Mark as Read
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
