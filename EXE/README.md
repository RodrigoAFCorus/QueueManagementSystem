# Queue Management System

Real-time queue management system for visualizing drivers and vehicles waiting in line.

## 📋 Description

Desktop application that displays a visual interface to manage and visualize queues of drivers and trucks. The system connects to an external API to fetch queue data and presents it in a clean, auto-refreshable interface.

## ✨ Features

- **Real-time visualization**: Shows current queue status with configurable auto-refresh
- **Next in line highlight**: Special section for the first item in queue
- **Position table**: Displays the next 5 positions in the queue
- **Responsive interface**: Adjustable font scaling for different screen sizes
- **Persistent configuration**: Saves API configuration and user preferences
- **Desktop application**: Uses pywebview to create a native application

## 🛠️ Technologies

### Backend
- **Flask**: Web framework for the server
- **pywebview**: Wrapper to create desktop application
- **requests**: HTTP client to consume external API

### Frontend
- **HTML/CSS/JavaScript**: User interface
- **Font Awesome**: Icons
- **Fetch API**: Communication with backend

## 📁 Project Structure
```
queue-management-system/
│
├── app.py                 # Main Flask + pywebview application
├── config.json           # API configuration (generated at runtime)
│
├── templates/
│   └── index.html        # Main interface template
│
└── static/
    ├── styles.css        # Application styles
    └── app.js            # Frontend logic
```

## ⚙️ Configuration

The application requires a `config.json` file with the following structure:
```json
{
  "API_URL": "https://your-api.com/endpoint",
  "API_TOKEN": "your-secret-token",
  "FONT_SCALE": 1.0,
  "REFRESH_INTERVAL": 30
}
```

### Configuration parameters:

- **API_URL**: API endpoint that returns queue data
- **API_TOKEN**: Bearer authentication token for the API
- **FONT_SCALE**: Font size scale (1.0 = normal, 1.5 = 50% larger, etc.)
- **REFRESH_INTERVAL**: Auto-refresh interval in seconds (5-300)

## 🚀 Installation and Usage

### Requirements
```bash
pip install flask requests pywebview
```

### Run the application
```bash
python app.py
```

The application will open a desktop window with the queue management interface.

## 📡 Expected API

The application expects the API endpoint to return a JSON with the following format:
```json
{
  "data": [
    {
      "position_dlp": "1",
      "name": "John Doe",
      "truck_plate": "ABC-123"
    },
    {
      "position_dlp": "2",
      "name": "Jane Smith",
      "truck_plate": "XYZ-789"
    }
  ]
}
```

## 🎨 Interface Features

### "Next in Line" Section
Prominently displays information for the first item in queue:
- Position
- Driver name
- Truck plate

### Position Table
Visualizes the next 5 positions with:
- Special highlighting for the second position
- Automatic updates every 30 s by default

### Configuration Panel
Modal accessible from the footer that allows:
- Configure API credentials
- Adjust refresh interval
- Modify font scale
- Save persistent configuration

## 🔒 Security

- Credentials are stored locally in `config.json`
- API token is sent as Bearer token in requests

## 📦 Packaging

The code is prepared to be packaged with PyInstaller.

```bash

 pyinstaller --onefile --windowed --icon icon.ico --add-data "templates;templates" --add-data "static;static" app.py

```
