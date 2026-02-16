from flask import Flask, jsonify, render_template, request
import requests
import json
import os
import sys
import threading
import webview

def resource_path(relative_path):
    try:
        base_path = sys._MEIPASS
    except Exception:
        base_path = os.path.abspath(".")
    return os.path.join(base_path, relative_path)

BASE_DIR = os.path.dirname(os.path.abspath(sys.argv[0]))

app = Flask(
    __name__,
    template_folder=resource_path("templates"),
    static_folder=resource_path("static")
)

def cargar_config():
    ruta = os.path.join(BASE_DIR, "config.json")
    if not os.path.exists(ruta):
        raise FileNotFoundError("config.json no encontrado")
    with open(ruta, "r", encoding="utf-8") as f:
        return json.load(f)

def guardar_config(data):
    ruta = os.path.join(BASE_DIR, "config.json")
    with open(ruta, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/cola")
def obtener_cola():
    try:
        config = cargar_config()

        headers = {
            "Authorization": f"Bearer {config['API_TOKEN']}",
            "Content-Type": "application/json",
            "Accept": "application/json"
        }

        r = requests.post(
            config["API_URL"],
            headers=headers,
            json={},
            timeout=10
        )
        r.raise_for_status()
        return jsonify(r.json())

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
@app.route("/api/config", methods=["GET"])
def obtener_config_frontend():
    try:
        config = cargar_config()
        return jsonify({
            "API_URL": config.get("API_URL", ""),
            "API_TOKEN": config.get("API_TOKEN", ""),
            "FONT_SCALE": config.get("FONT_SCALE", 1.0),
            "REFRESH_INTERVAL": config.get("REFRESH_INTERVAL", 30)
        })
    except Exception as e:
        return jsonify({
            "API_URL": "",
            "API_TOKEN": "",
            "FONT_SCALE": 1.0,
            "REFRESH_INTERVAL": 30
        })

@app.route("/api/config", methods=["POST"])
def guardar_config_frontend():
    try:
        data = request.get_json()
        
        # Validar datos
        if not data.get("API_URL") or not data.get("API_TOKEN"):
            return jsonify({"error": "URL y Token son requeridos"}), 400
        
        # Cargar config existente
        try:
            config = cargar_config()
        except:
            config = {}
        
        # Actualizar valores
        config["API_URL"] = data["API_URL"]
        config["API_TOKEN"] = data["API_TOKEN"]
        config["FONT_SCALE"] = float(data.get("FONT_SCALE", 1.0))
        config["REFRESH_INTERVAL"] = int(data.get("REFRESH_INTERVAL", 30))
        
        # Guardar
        guardar_config(config)
        
        return jsonify({"success": True, "message": "Configuración guardada"})
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
def run_flask():
    app.run(host="127.0.0.1", port=5000, debug=False, use_reloader=False)

class Api:
    def __init__(self):
        self.fullscreen = False

    def toggle_fullscreen(self):
        self.fullscreen = not self.fullscreen
        webview.windows[0].toggle_fullscreen()
        return self.fullscreen
    
if __name__ == "__main__":
    threading.Thread(target=run_flask, daemon=True).start()

    api = Api()

    webview.create_window(
        "Queue Management System",
        "http://127.0.0.1:5000",
        width=1200,
        height=800,
        min_size=(800, 600),
        resizable=True,
        fullscreen=False,
        confirm_close=False,
        js_api=api
    )
    webview.start(gui='edgechromium', debug=False)