const API_URL = "/api/students";

let allStudents = [];
let studentBeingDeleted = null;

const studentTableBody = document.getElementById("studentTableBody");
const loadingState = document.getElementById("loadingState");
const emptyState = document.getElementById("emptyState");
const emptyMessage = document.getElementById("emptyMessage");

const searchInput = document.getElementById("searchInput");
const courseFilter = document.getElementById("courseFilter");

const studentModal = document.getElementById("studentModal");
const studentForm = document.getElementById("studentForm");

const studentId = document.getElementById("studentId");
const studentName = document.getElementById("studentName");
const studentEmail = document.getElementById("studentEmail");
const studentCourse = document.getElementById("studentCourse");

const studentModalLabel = document.getElementById("studentModalLabel");
const studentModalTitle = document.getElementById("studentModalTitle");
const studentModalIcon = document.getElementById("studentModalIcon");

const saveStudentButton = document.getElementById("saveStudent");
const formError = document.getElementById("formError");

const deleteModal = document.getElementById("deleteModal");
const deleteTitle = document.getElementById("deleteTitle");
const deleteMessage = document.getElementById("deleteMessage");
const permanentDelete = document.getElementById("permanentDelete");
const confirmDeleteButton = document.getElementById("confirmDelete");

document.addEventListener("DOMContentLoaded", function () {
    connectEvents();
    loadStudents();
});

function connectEvents() {
    document
        .getElementById("openAddModal")
        .addEventListener("click", openCreateModal);

    document
        .getElementById("emptyAddButton")
        .addEventListener("click", openCreateModal);

    document
        .getElementById("closeStudentModal")
        .addEventListener("click", closeStudentModal);

    document
        .getElementById("cancelStudent")
        .addEventListener("click", closeStudentModal);

    document
        .getElementById("refreshButton")
        .addEventListener("click", loadStudents);

    document
        .getElementById("cancelDelete")
        .addEventListener("click", closeDeleteModal);

    studentForm.addEventListener("submit", saveStudent);

    confirmDeleteButton.addEventListener("click", deleteStudent);

    permanentDelete.addEventListener("change", updateDeleteMessage);

    searchInput.addEventListener("input", filterStudents);

    courseFilter.addEventListener("change", filterStudents);

    studentModal.addEventListener("click", function (event) {
        if (event.target === studentModal) {
            closeStudentModal();
        }
    });

    deleteModal.addEventListener("click", function (event) {
        if (event.target === deleteModal) {
            closeDeleteModal();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeStudentModal();
            closeDeleteModal();
        }
    });
}

/*
    Sends requests to the Spring Boot backend.
*/
async function sendRequest(endpoint, options = {}) {
    const response = await fetch(API_URL + endpoint, {
        ...options,

        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    /*
        Your getAll controller returns 404 when there are no students.
        We treat that as an empty student list.
    */
    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        let errorMessage = `Request failed with status ${response.status}`;

        try {
            const errorBody = await response.json();

            errorMessage =
                errorBody.message ||
                errorBody.error ||
                errorMessage;
        } catch (error) {
            // Response did not contain JSON.
        }

        throw new Error(errorMessage);
    }

    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
        return response.json();
    }

    return response.text();
}

/*
    Gets all active students from Spring Boot.
*/
async function loadStudents() {
    loadingState.classList.remove("hidden");
    emptyState.classList.add("hidden");

    studentTableBody.innerHTML = "";

    try {
        const response = await sendRequest("/getAll");

        allStudents = response || [];

        updateStatistics();
        createCourseFilter();
        filterStudents();
    } catch (error) {
        allStudents = [];

        updateStatistics();

        showEmptyState(
            "Unable to connect. Make sure your Spring Boot application is running."
        );

        showToast(
            "Connection failed",
            error.message,
            true
        );
    } finally {
        loadingState.classList.add("hidden");
    }
}

function updateStatistics() {
    const courses = new Set(
        allStudents
            .map(student => student.course)
            .filter(course => course)
    );

    const studentsWithEmail = allStudents.filter(
        student => student.email && student.email.trim() !== ""
    ).length;

    const emailPercentage =
        allStudents.length === 0
            ? 0
            : Math.round(
                (studentsWithEmail / allStudents.length) * 100
            );

    document.getElementById("totalStudents").textContent =
        allStudents.length;

    document.getElementById("totalCourses").textContent =
        courses.size;

    document.getElementById("emailCoverage").textContent =
        emailPercentage + "%";

    document.getElementById("sidebarCount").textContent =
        allStudents.length;
}

function createCourseFilter() {
    const previousSelection = courseFilter.value;

    const courses = [
        ...new Set(
            allStudents
                .map(student => student.course)
                .filter(course => course)
        )
    ].sort();

    courseFilter.innerHTML =
        '<option value="">All Courses</option>';

    courses.forEach(function (course) {
        const option = document.createElement("option");

        option.value = course;
        option.textContent = course;

        courseFilter.appendChild(option);
    });

    if (courses.includes(previousSelection)) {
        courseFilter.value = previousSelection;
    }
}

function filterStudents() {
    const searchValue =
        searchInput.value.trim().toLowerCase();

    const selectedCourse =
        courseFilter.value;

    const filteredStudents = allStudents.filter(function (student) {
        const matchesSearch =
            searchValue === "" ||
            String(student.name || "")
                .toLowerCase()
                .includes(searchValue) ||
            String(student.email || "")
                .toLowerCase()
                .includes(searchValue) ||
            String(student.course || "")
                .toLowerCase()
                .includes(searchValue) ||
            String(student.id || "")
                .toLowerCase()
                .includes(searchValue);

        const matchesCourse =
            selectedCourse === "" ||
            student.course === selectedCourse;

        return matchesSearch && matchesCourse;
    });

    displayStudents(filteredStudents);
}

function displayStudents(students) {
    studentTableBody.innerHTML = "";

    if (students.length === 0) {
        if (allStudents.length === 0) {
            showEmptyState("Add your first student to begin.");
        } else {
            showEmptyState(
                "Try using a different name, email or course."
            );
        }

        document.getElementById("resultSummary").textContent =
            "No matching student records";

        return;
    }

    emptyState.classList.add("hidden");

    students.forEach(function (student) {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <div class="student-information">
                    <div class="student-avatar">
                        ${getInitials(student.name)}
                    </div>

                    <div>
                        <strong>
                            ${escapeHtml(student.name || "Unnamed Student")}
                        </strong>

                        <small>Active student</small>
                    </div>
                </div>
            </td>

            <td>
                ${escapeHtml(student.email || "—")}
            </td>

            <td>
                <span class="course-badge">
                    ${escapeHtml(student.course || "Unassigned")}
                </span>
            </td>

            <td>
                #${escapeHtml(String(student.id))}
            </td>

            <td>
                <div class="row-actions">
                    <button
                        class="action-button"
                        title="Edit student"
                        onclick="openEditModal(${Number(student.id)})"
                    >
                        ✎
                    </button>

                    <button
                        class="action-button remove"
                        title="Delete student"
                        onclick="openDeleteModal(${Number(student.id)})"
                    >
                        ⌫
                    </button>
                </div>
            </td>
        `;

        studentTableBody.appendChild(row);
    });

    document.getElementById("resultSummary").textContent =
        `Showing ${students.length} of ${allStudents.length} students`;
}

function showEmptyState(message) {
    emptyMessage.textContent = message;
    emptyState.classList.remove("hidden");
}

/*
    Opens the form for creating a new student.
*/
function openCreateModal() {
    studentForm.reset();

    studentId.value = "";

    studentModalLabel.textContent = "NEW RECORD";
    studentModalTitle.textContent = "Add Student";
    studentModalIcon.textContent = "+";

    saveStudentButton.textContent = "Save Student";

    formError.classList.add("hidden");
    studentModal.classList.remove("hidden");

    setTimeout(function () {
        studentName.focus();
    }, 50);
}

/*
    Opens the same form, but fills it with the selected student's data.
*/
function openEditModal(id) {
    const student = allStudents.find(function (currentStudent) {
        return Number(currentStudent.id) === Number(id);
    });

    if (!student) {
        return;
    }

    studentId.value = student.id;
    studentName.value = student.name || "";
    studentEmail.value = student.email || "";
    studentCourse.value = student.course || "";

    studentModalLabel.textContent = `STUDENT #${student.id}`;
    studentModalTitle.textContent = "Edit Student";
    studentModalIcon.textContent = "✎";

    saveStudentButton.textContent = "Update Student";

    formError.classList.add("hidden");
    studentModal.classList.remove("hidden");

    setTimeout(function () {
        studentName.focus();
    }, 50);
}

function closeStudentModal() {
    studentModal.classList.add("hidden");
}

/*
    Creates or updates a student depending on whether studentId exists.
*/
async function saveStudent(event) {
    event.preventDefault();

    const id = studentId.value;

    const student = {
        name: studentName.value.trim(),
        email: studentEmail.value.trim(),
        course: studentCourse.value.trim()
    };

    if (
        student.name === "" ||
        student.email === "" ||
        student.course === ""
    ) {
        showFormError("Please complete all required fields.");
        return;
    }

    saveStudentButton.disabled = true;
    saveStudentButton.textContent =
        id ? "Updating..." : "Saving...";

    formError.classList.add("hidden");

    try {
        if (id) {
            await sendRequest(`/update/${id}`, {
                method: "PUT",
                body: JSON.stringify(student)
            });
        } else {
            await sendRequest("/create", {
                method: "POST",
                body: JSON.stringify(student)
            });
        }

        closeStudentModal();

        showToast(
            id ? "Student updated" : "Student created",
            `${student.name} was saved successfully.`
        );

        await loadStudents();
    } catch (error) {
        showFormError(error.message);
    } finally {
        saveStudentButton.disabled = false;

        saveStudentButton.textContent =
            id ? "Update Student" : "Save Student";
    }
}

function showFormError(message) {
    formError.textContent = message;
    formError.classList.remove("hidden");
}

/*
    Opens the deletion confirmation.
*/
function openDeleteModal(id) {
    const student = allStudents.find(function (currentStudent) {
        return Number(currentStudent.id) === Number(id);
    });

    studentBeingDeleted = id;
    permanentDelete.checked = false;

    deleteTitle.textContent =
        `Remove ${student ? student.name : "this student"}?`;

    updateDeleteMessage();

    deleteModal.classList.remove("hidden");
}

function updateDeleteMessage() {
    if (permanentDelete.checked) {
        deleteMessage.textContent =
            "This record will be permanently removed from the database.";

        confirmDeleteButton.textContent =
            "Delete Permanently";
    } else {
        deleteMessage.textContent =
            "The student will be softly deleted and hidden from active records.";

        confirmDeleteButton.textContent =
            "Soft Delete";
    }
}

function closeDeleteModal() {
    deleteModal.classList.add("hidden");
    studentBeingDeleted = null;
}

/*
    Uses PATCH for soft delete and DELETE for permanent deletion.
*/
async function deleteStudent() {
    if (studentBeingDeleted === null) {
        return;
    }

    const shouldDeletePermanently =
        permanentDelete.checked;

    confirmDeleteButton.disabled = true;
    confirmDeleteButton.textContent = "Removing...";

    try {
        if (shouldDeletePermanently) {
            await sendRequest(
                `/delete/${studentBeingDeleted}`,
                {
                    method: "DELETE"
                }
            );
        } else {
            await sendRequest(
                `/delete-soft/${studentBeingDeleted}`,
                {
                    method: "PATCH"
                }
            );
        }

        closeDeleteModal();

        showToast(
            "Student removed",
            shouldDeletePermanently
                ? "The student was permanently deleted."
                : "The student was removed from active records."
        );

        await loadStudents();
    } catch (error) {
        showToast(
            "Delete failed",
            error.message,
            true
        );
    } finally {
        confirmDeleteButton.disabled = false;
        updateDeleteMessage();
    }
}

function getInitials(name) {
    if (!name) {
        return "?";
    }

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(function (word) {
            return word.charAt(0);
        })
        .join("")
        .toUpperCase();
}

/*
    Prevents text returned from the backend from being treated as HTML.
*/
function escapeHtml(value) {
    const temporaryElement =
        document.createElement("div");

    temporaryElement.textContent =
        value === null || value === undefined
            ? ""
            : value;

    return temporaryElement.innerHTML;
}

function showToast(title, message, isError = false) {
    const toastContainer =
        document.getElementById("toastContainer");

    const toast =
        document.createElement("div");

    toast.className =
        isError ? "toast error" : "toast";

    toast.innerHTML = `
        <span class="toast-icon">
            ${isError ? "!" : "✓"}
        </span>

        <div>
            <strong>${escapeHtml(title)}</strong>
            <small>${escapeHtml(message)}</small>
        </div>
    `;

    toastContainer.appendChild(toast);

    setTimeout(function () {
        toast.remove();
    }, 3500);
}