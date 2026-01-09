from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import pandas as pd
import numpy as np
import datetime

# ==========================================
# 1. INITIALIZATION (MUST BE AT THE TOP)
# ==========================================
app = Flask(__name__)
CORS(app)  # Allows your HTML to talk to this Python script

# ==========================================
# 2. ROUTES (THE LOGIC)
# ==========================================

@app.route('/')
def home():
    # Looks for your HTML file in the 'templates' folder
    return render_template('index.html')

@app.route('/calculate_stability', methods=['POST'])
def calculate_stability():
    data = request.json
    
    # --- Attendance Logic (Pandas) ---
    if data.get('subjects'):
        df = pd.DataFrame(data['subjects'])
        # Calculate 'gap' (Target - Actual)
        df['current_pct'] = (df['attended'] / df['total']) * 100
        df['gap'] = df['target'] - df['current_pct']
        
        # Filter for subjects where you are failing the target
        df_danger = df[df['gap'] > 0]
        
        if not df_danger.empty:
            avg_deficit = df_danger['gap'].mean()
            # Pandas Math: Laxer multiplier (x3) for attendance gap
            side_b = min(100, avg_deficit * 3.0) 
        else:
            side_b = 0
    else:
        side_b = 0

    # --- Caffeine Logic ---
    current_caf = data.get('caffeine_level', 0)
    # Pandas Math: 500mg limit is 100% stress
    side_a = min(100, (current_caf / 500) * 100)

    # --- Vector Math (Pythagoras) ---
    vector_magnitude = np.sqrt(side_a**2 + side_b**2)
    final_score = int(min(100, round(vector_magnitude)))

    # --- Determine Status ---
    status = "STABLE"
    if final_score > 75: status = "CRITICAL"
    elif final_score > 40: status = "UNSTABLE"

    return jsonify({
        "score": final_score,
        "vector_a": int(side_a),
        "vector_b": int(side_b),
        "status": status
    })

@app.route('/calculate_caffeine', methods=['POST'])
def calculate_caffeine():
    data = request.json
    drinks = data.get('drinks', [])
    profile = data.get('profile', {})
    
    # 1. Determine Half-Life
    half_life = 5.7
    if profile.get('smoker'): half_life *= 0.5
    if profile.get('meds'): half_life *= 2.0
    if profile.get('sick'): half_life *= 1.3
    if profile.get('sensitivity') == 'high': half_life *= 1.5
    elif profile.get('sensitivity') == 'low': half_life *= 0.75

    # 2. Setup Time Series
    now = datetime.datetime.now()
    current_total_mg = 0
    
    graph_labels = []
    graph_data = []
    
    # Create a range of hours: 0 to 12
    hours_range = range(13)
    
    # 3. Calculate Decay for every hour
    for h in hours_range:
        future_time = now + datetime.timedelta(hours=h)
        total_mg_at_h = 0
        
        for d in drinks:
            # Clean up the ISO string from JS
            drink_time_str = d['time'].replace('Z', '')
            try:
                drink_time = datetime.datetime.fromisoformat(drink_time_str)
            except ValueError:
                # Fallback if format is weird
                continue
            
            elapsed_hours = (future_time - drink_time).total_seconds() / 3600
            
            if elapsed_hours > 0:
                remaining = d['amount'] * (0.5 ** (elapsed_hours / half_life))
                total_mg_at_h += remaining
        
        graph_labels.append(future_time.strftime("%H:00"))
        graph_data.append(round(total_mg_at_h))
        
        if h == 0:
            current_total_mg = round(total_mg_at_h)

    # 4. Sleep Calculation
    sleep_msg = "Safe to sleep now"
    for i, level in enumerate(graph_data):
        if level > 50:
            sleep_msg = "Sleep safe later tonight"
        else:
            if i > 0:
                safe_time = now + datetime.timedelta(hours=i)
                sleep_msg = f"Sleep safe by {safe_time.strftime('%I:%M %p')}"
            break

    return jsonify({
        "current_level": current_total_mg,
        "graph_labels": graph_labels,
        "graph_data": graph_data,
        "sleep_msg": sleep_msg,
        "half_life_used": round(half_life, 1)
    })

# ==========================================
# 3. RUN SERVER
# ==========================================
if __name__ == '__main__':
    app.run(debug=True)