# Queue Management System

Real-time queue management system for visualizing drivers and vehicles waiting in line.

## 📦 Project Variants

This repository contains two independent versions of the same application, each targeting a different platform and build method.

---

### 🖥️ `/EXE` — Windows Desktop Application

Built with **Python + PyInstaller**. Generates a standalone `.exe` file that runs on Windows without any installation.

- See [`/EXE/README.md`](/EXE/README.md) for setup and build instructions.

---

### 📱 `/APK` — Android Application

Built with **Capacitor + Gradle**. The web interface (HTML/CSS/JS) is wrapped into a native Android app using Capacitor, and then compiled into an `.apk` file by Gradle (Android's build system).

- See [`/APK/README.md`](/APK/README.md) for setup and build instructions.

---

Both versions share the same core web interface and connect to the same external API.