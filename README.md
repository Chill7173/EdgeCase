Equation-Escape-Hackathon
A 15-hour coding marathon bringing together developers, designers, and innovators to create exciting, fun, and original projects.

EdgeCase
Basic Details
Team Name: Caffeine Crew

Team Members
Team Lead: Rehan Rafik - TKMCE
Member 2: Josh Mammen Jacob - TKMCE
Member 3: Jithin V Unnithan - TKMCE
Project Description
EdgeCase is a predictive "Stability Scanner" for students that prevents academic and biological crashes. 
It mathematically models the relationship between caffeine intake (chemical stress) and attendance deficits (academic drag)
to calculate a real-time system instability score.

The Concept
The Core Idea: Students constantly live on the "edge"—balancing sleep deprivation with caffeine and skipping classes to study or rest.
EdgeCase treats the student as a system that must remain stable. Instead of just logging data, it uses math to predict "failure points"
(e.g., when you will crash from caffeine or when you will mathematically fail a course attendance requirement).

Mathematical Concepts Incorporated:Vector Stability Analysis (Pythagorean Theorem): We calculate a "System Instability Score" using the formula
rootsqrt{A^2 + B^2}, where Vector A is Chemical Stress (normalized caffeine load) and Vector B is Academic Drag (weighted attendance deficit).
Exponential Decay Models: The Caffeine Tracker uses the half-life formula $N(t) = N_0 (1/2)^{t/h} to simulate blood saturation over time,
adjusting h (half-life) based on biological variables like metabolism speed or medication.Linear Projection: 
The Attendance Manager uses iterative simulation to solve for $t$ (time), predicting the exact future date a student will recover their 
attendance threshold based on their weekly schedule matrix.

Technical Details
Technologies Used

Languages: Python (3.x), JavaScript (ES6), HTML5, CSS3.

Frameworks: Flask (Python Web Framework).

Libraries/Assets:

Pandas: For data frame manipulation and time-series analysis.

NumPy: For vector magnitude calculations and linear algebra.

Chart.js: For rendering the caffeine decay curve visuals.

Gunicorn: WSGI HTTP Server for deployment.

Tools: Visual Studio Code, Git/GitHub, Render (Cloud Hosting).

Installation / Setup
[To build and run the project manually from source:]

Clone the Repository:
git clone https://github.com/YOUR_USERNAME/EdgeCase.git
cd EdgeCase

Install Dependencies: 
Ensure Python 3 is installed, then run:
pip install -r requirements.txt

Run the Server:
Start the Flask backend (with Pandas engine):
python app.py

Access the Dashboard:
Open your browser and navigate to: http://127.0.0.1:5000

Project Documentation
Screenshots (Add at least 3)
![Screenshot1]
https://drive.google.com/file/d/1p7XYig_0eXsC-B9KX1-4MBPhJ95AOJRG/view?usp=drive_link
A feature that calculates amount of classes required to take holidays on specific dates
![Screenshot2]
https://drive.google.com/file/d/18XN2MvrLziTDtPT435O3GuDk32tPLk39/view?usp=drive_link
A feature that calculates blood caffeine level using various parameters and informs you of how much you have until you fall asleep

![Screenshot3]
https://drive.google.com/file/d/1LGcMfTm4aiFEQ_rlhBAmDJSXfMCzAjyd/view?usp=drive_link
A feature that calculates the number of classes you can skip safely without going below a certain custom percentage

Project Demo
Project Video
https://drive.google.com/file/d/1UHXv3mBhfbx_Ic3K8IESOdHP6E_5x3kC/view?usp=drive_link

Deployment
Deployed Version : https://edgecase-36xm.onrender.com/
