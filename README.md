# 🎓 Student Management System

A full-stack Student Management System built using **Spring Boot**, **Spring Data JPA**, **MySQL**, HTML, CSS and JavaScript.

The application provides a clean dashboard for creating, viewing, updating and deleting student records.

---

## ✨ Features

- Add new students
- View all active students
- View a student by ID
- Update student details
- Soft delete student records
- Permanently delete student records
- Responsive dashboard
  

---

## 🛠️ Technologies Used

### Backend

- Java
- Spring Boot
- Spring Web
- Spring Data JPA
- Hibernate
- Maven

### Database

- MySQL

### Frontend

- HTML5
- CSS3
- JavaScript
- Fetch API

### Development Tools

- IntelliJ IDEA
- MySQL Workbench
- Postman
- Git and GitHub

---

## 📁 Project Structure

```text
src
└── main
    ├── java
    │   └── Teerex.StudentManagementSystem
    │       ├── Controller
    │       │   └── StudentController.java
    │       ├── Entity
    │       │   └── Student.java
    │       ├── Repository
    │       │   └── StudentRepository.java
    │       ├── Service
    │       │   └── StudentService.java
    │       └── StudentManagementSystemApplication.java
    │
    └── resources
        ├── static
        │   ├── index.html
        │   ├── style.css
        │   └── app.js
        └── application.properties
