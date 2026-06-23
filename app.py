from flask import Flask, render_template, request, jsonify, session, redirect, url_for, send_from_directory, abort
import os
from datetime import datetime
from werkzeug.utils import secure_filename
import mysql.connector
from flask import send_file, abort, session
from werkzeug.utils import safe_join, secure_filename
import subprocess
import threading
import shutil


# ---------------- APP SETUP ----------------
app = Flask(__name__)
app.secret_key = "secret123"

# ---------------- UPLOAD FOLDERS ----------------
BASE_DIR = os.path.abspath(os.path.dirname(__file__))

UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), "uploads")  # your actual uploads folder


ORIGINAL_FOLDER = os.path.join(BASE_DIR, "uploads", "originals")
PDF_FOLDER = os.path.join(BASE_DIR, "uploads", "pdfs")

app.config["ORIGINAL_FOLDER"] = ORIGINAL_FOLDER
app.config["PDF_FOLDER"] = PDF_FOLDER

os.makedirs(ORIGINAL_FOLDER, exist_ok=True)
os.makedirs(PDF_FOLDER, exist_ok=True)

UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


# ---------------- DATABASE HELPER ----------------
def get_db_connection():
    """Create and return a new MySQL database connection."""
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="Surambhi@2005",  # change as needed
        database="nss_db"
    )
    cursor = db.cursor(dictionary=True)  # dictionary=True lets you use column names

def convert_to_pdf(original_path, pdf_folder):
    try:
        soffice_path = r"C:\Program Files\LibreOffice\program\soffice.exe"

        subprocess.run([
            soffice_path,
            "--headless",
            "--convert-to", "pdf",
            "--outdir", os.path.abspath(pdf_folder),
            os.path.abspath(original_path)
        ], check=True)

        print("✅ PDF Converted Successfully")

    except Exception as e:
        print("❌ Conversion Error:", e)
# ---------------- HOME ----------------

@app.route("/uploads/<path:filename>")
def uploaded_file(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)
@app.route("/")
def index():
    return render_template("index.html", username=session.get("username"))

# ---------------- ADMIN LOGIN ----------------
@app.route("/admin_login")
def admin_login():
    return render_template("admin_login.html")

@app.route("/admin-login", methods=["POST"])
def admin_login_api():
    data = request.get_json()
    username = data.get("username")
    password = data.get("password")

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM admin WHERE username=%s AND password=%s", (username, password))
    admin = cursor.fetchone()
    cursor.close()
    db.close()

    if admin:
        session["admin_logged_in"] = True
        return jsonify({"success": True, "redirect": url_for("admin_dashboard")})
    return jsonify({"success": False})

# ---------------- DASHBOARD ----------------
@app.route("/admin-dashboard")
def admin_dashboard():
    if not session.get("admin_logged_in"):
        return redirect(url_for("admin_login"))
    return render_template("admin_dashboard.html")

# ---------------- ADMIN PAGES ----------------
@app.route("/admin-activity")
def admin_activity():
    return render_template("admin_activity.html")

@app.route("/manage-users")
def manage_users():
    return render_template("manage_users.html")

@app.route("/admin-special")
def admin_special():
    return render_template("admin_special.html")

@app.route("/admin-contact")
def admin_contact_page():
    return render_template("admin_contact.html")

# ---------------- LOGOUT ----------------
@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("admin_login"))

# ---------------- USER PAGES ----------------
@app.route('/home')
def home():
    return render_template('home.html')

@app.route('/aim_objective')
def aim_objective():
    return render_template('aim_objective.html')

@app.route("/regular-activity")
def regular_activity():
    reports_folder = os.path.join(app.static_folder, "reports")
    activities = []
    if os.path.exists(reports_folder):
        for file in os.listdir(reports_folder):
            if file.endswith(".pdf"):
                slug = file.replace(".pdf", "")
                activities.append({
                    "name": slug.replace("_", " ").title(),
                    "slug": slug,
                    "report": f"reports/{file}"
                })
    return render_template("regular_activity.html", activities=activities)

@app.route("/gallery/<slug>")
def gallery(slug):
    gallery_folder = os.path.join(app.static_folder, "gallery", slug)
    images = []
    if os.path.exists(gallery_folder):
        for img in os.listdir(gallery_folder):
            if img.lower().endswith((".jpg", ".jpeg", ".png")):
                images.append(f"gallery/{slug}/{img}")
    return render_template("gallery.html", images=images, slug=slug, title=slug.replace("_", " ").title())

@app.route('/activities')
def activities():
    return render_template('activities.html')

@app.route('/awards')
def awards():
    return render_template('awards.html')



@app.route('/registration')
def registration():
    return render_template('registration.html')


@app.route('/about')
def about():
    return render_template('about.html')

@app.route('/contact')
def contact():
    return render_template('contact.html')

@app.route('/login')
def login():
    return render_template('login.html')

@app.route('/register')
def register():
    return render_template('register.html')

# ---------------- USER REGISTRATION ----------------
@app.route("/register-user", methods=["POST"])
def register_user():
    data = request.get_json()
    username = data.get("username")
    email = data.get("email")
    password = data.get("password")

    db = get_db_connection()
    cursor = db.cursor()
    cursor.execute("INSERT INTO users (username, email, password) VALUES (%s, %s, %s)", (username, email, password))
    db.commit()
    cursor.close()
    db.close()

    return jsonify({"success": True})

# ---------------- USER LOGIN ----------------
@app.route("/login-user", methods=["POST"])
def login_user():
    data = request.get_json()
    username = data.get("username")
    password = data.get("password")

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM users WHERE username=%s AND password=%s", (username, password))
    user = cursor.fetchone()
    if user:
        session["username"] = username
        now = datetime.now()
        cursor.execute(
            "INSERT INTO login_history (username, login_date, login_time) VALUES (%s, %s, %s)",
            (username, now.date(), now.time())
        )
        db.commit()
        cursor.close()
        db.close()
        return jsonify({"success": True})
    cursor.close()
    db.close()
    return jsonify({"success": False})

@app.route("/user-logout")
def user_logout():
    session.pop("username", None)
    return redirect(url_for("index"))

# ---------------- LOGIN HISTORY ----------------
@app.route("/get-login-history")
def get_login_history():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM login_history ORDER BY id DESC")
    data = cursor.fetchall()
    cursor.close()
    db.close()
    for row in data:
        if row["login_date"]: row["login_date"] = str(row["login_date"])
        if row["login_time"]: row["login_time"] = str(row["login_time"])
    return jsonify(data)

@app.route("/delete-history/<int:id>", methods=["DELETE"])
def delete_history(id):
    db = get_db_connection()
    cursor = db.cursor()
    cursor.execute("DELETE FROM login_history WHERE id=%s", (id,))
    db.commit()
    cursor.close()
    db.close()
    return jsonify({"success": True})

@app.route("/edit-history/<int:id>", methods=["PUT"])
def edit_history(id):
    data = request.get_json()
    username = data.get("username")
    db = get_db_connection()
    cursor = db.cursor()
    cursor.execute("UPDATE login_history SET username=%s WHERE id=%s", (username, id))
    db.commit()
    cursor.close()
    db.close()
    return jsonify({"success": True})

# ---------------- ACTIVITIES ----------------
@app.route("/add-activity", methods=["POST"])
def add_activity():

    if not session.get("admin_logged_in"):
        return jsonify({"success": False})

    name = request.form.get("name")
    year = request.form.get("year")
    report_file = request.files.get("report")
    images = request.files.getlist("images")

    report_filename = ""
    image_filenames = []

    # ---------- SAVE REPORT (FAST) ----------
    if report_file and report_file.filename:

        filename = datetime.now().strftime("%Y%m%d%H%M%S_") + secure_filename(report_file.filename)
        original_path = os.path.join(app.config["ORIGINAL_FOLDER"], filename)
        report_file.save(original_path)

        # 🔥 Background conversion
        threading.Thread(
            target=convert_background,
            args=(original_path, app.config["PDF_FOLDER"], filename)
        ).start()

        report_filename = filename

    # ---------- SAVE IMAGES ----------
    for img in images:
        if img and img.filename:
            filename = datetime.now().strftime("%Y%m%d%H%M%S_") + secure_filename(img.filename)
            img.save(os.path.join(app.config["UPLOAD_FOLDER"], filename))
            image_filenames.append(filename)

    images_string = ",".join(image_filenames)

    db = get_db_connection()
    cursor = db.cursor()
    cursor.execute(
        "INSERT INTO activities (name, year, report, images) VALUES (%s, %s, %s, %s)",
        (name, year, report_filename, images_string)
    )
    db.commit()
    cursor.close()
    db.close()

    return jsonify({"success": True})

@app.route("/admin/uploads/<path:filename>")
def admin_uploads(filename):
    if not session.get("admin_logged_in"):
        return redirect(url_for("admin_login"))
    original_path = os.path.join(app.config["ORIGINAL_FOLDER"], filename)
    if os.path.exists(original_path):
        return send_file(original_path, as_attachment=True)
    abort(404)

@app.route("/uploads/<path:filename>")
def user_uploads(filename):
    pdf_path = os.path.join(app.config["PDF_FOLDER"], filename.rsplit(".",1)[0] + ".pdf")
    if os.path.exists(pdf_path):
        return send_file(pdf_path, as_attachment=False, mimetype="application/pdf", conditional=True)
    abort(404)

@app.route('/view_activity_file/<path:filename>')
def view_activity_file(filename):
    is_admin = session.get("admin_logged_in", False)

    if is_admin:
        original_path = os.path.join(app.config["ORIGINAL_FOLDER"], filename)
        if not os.path.isfile(original_path):
            abort(404)
        return send_file(original_path, as_attachment=True)

    # USER → PDF only
    pdf_filename = filename.rsplit(".", 1)[0] + ".pdf"
    pdf_path = os.path.join(app.config["PDF_FOLDER"], pdf_filename)
    if not os.path.isfile(pdf_path):
        abort(404)
    response = send_file(pdf_path, as_attachment=False)
    response.headers["Content-Disposition"] = "inline"
    return response

@app.route("/get-activities")
def get_activities():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM activities ORDER BY id DESC")
    data = cursor.fetchall()
    cursor.close()
    db.close()
    return jsonify(data)

@app.route("/delete-activity/<int:id>", methods=["DELETE"])
def delete_activity(id):
    db = get_db_connection()
    cursor = db.cursor()
    cursor.execute("DELETE FROM activities WHERE id=%s", (id,))
    db.commit()
    cursor.close()
    db.close()
    return jsonify({"success": True})

@app.route("/edit-activity/<int:id>", methods=["POST"])
def edit_activity(id):
    name = request.form.get("name")
    year = request.form.get("year")
    report_file = request.files.get("report")
    images = request.files.getlist("images")

    report_filename = None
    image_filenames = []

    if report_file and report_file.filename:
        report_filename = secure_filename(report_file.filename)
        report_file.save(os.path.join(app.config["UPLOAD_FOLDER"], report_filename))

    for img in images:
        if img and img.filename:
            filename = datetime.now().strftime("%Y%m%d%H%M%S_") + secure_filename(img.filename)
            img.save(os.path.join(app.config["UPLOAD_FOLDER"], filename))
            image_filenames.append(filename)

    query = "UPDATE activities SET name=%s, year=%s"
    values = [name, year]

    if report_filename:
        query += ", report=%s"
        values.append(report_filename)

    if image_filenames:
        query += ", images=%s"
        values.append(",".join(image_filenames))

    query += " WHERE id=%s"
    values.append(id)

    db = get_db_connection()
    cursor = db.cursor()
    cursor.execute(query, tuple(values))
    db.commit()
    cursor.close()
    db.close()

    return jsonify({"success": True})

# ---------------- SPECIAL CAMPS ----------------
@app.route("/add-camp", methods=["POST"])
def add_camp():

    if not session.get("admin_logged_in"):
        return jsonify({"success": False})

    year = request.form.get("year")

    details_file = request.files.get("campDetails")
    form_file = request.files.get("campForm")
    attendance_file = request.files.get("campAttendance")
    ppt_file = request.files.get("ppt")

    def save_file(f):
        if f and f.filename:

            filename = datetime.now().strftime("%Y%m%d%H%M%S_") + secure_filename(f.filename)
            original_path = os.path.join(app.config["ORIGINAL_FOLDER"], filename)
            f.save(original_path)

            # 🔥 Background conversion
            threading.Thread(
                target=convert_background,
                args=(original_path, app.config["PDF_FOLDER"], filename)
            ).start()

            return filename
        return None

    details_filename = save_file(details_file)
    form_filename = save_file(form_file)
    attendance_filename = save_file(attendance_file)
    ppt_filename = save_file(ppt_file)

    db = get_db_connection()
    cursor = db.cursor()
    cursor.execute("""
        INSERT INTO special_camps (year, details, form, attendance, ppt)
        VALUES (%s, %s, %s, %s, %s)
    """, (year, details_filename, form_filename, attendance_filename, ppt_filename))
    db.commit()
    cursor.close()
    db.close()

    return jsonify({"success": True})

@app.route("/delete_camp_ajax/<int:id>", methods=["DELETE"])
def delete_camp_ajax(id):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM special_camps WHERE id=%s", (id,))
    camp = cursor.fetchone()

    if camp:
        for col in ["details", "form", "attendance", "ppt"]:
            if camp[col]:
                original_path = os.path.join(app.config["ORIGINAL_FOLDER"], camp[col])
                pdf_path = os.path.join(
                    app.config["PDF_FOLDER"],
                    camp[col].rsplit(".", 1)[0] + ".pdf"
                )

                if os.path.exists(original_path):
                    os.remove(original_path)

                if os.path.exists(pdf_path):
                    os.remove(pdf_path)

    cursor.execute("DELETE FROM special_camps WHERE id=%s", (id,))
    db.commit()
    cursor.close()
    db.close()

    return jsonify({"success": True})

@app.route("/edit_camp/<int:id>", methods=["POST"])
def edit_camp(id):

    year = request.form.get("year")
    details_file = request.files.get("campDetails")
    form_file = request.files.get("campForm")
    ppt_file = request.files.get("ppt")
    attendance_file = request.files.get("campAttendance")

    def save_file(f):
        if f and f.filename:
            filename = datetime.now().strftime("%Y%m%d%H%M%S_") + secure_filename(f.filename)

            # Save original
            original_path = os.path.join(app.config["ORIGINAL_FOLDER"], filename)
            f.save(original_path)

            # Create PDF filename
            pdf_filename = filename.rsplit(".", 1)[0] + ".pdf"
            pdf_path = os.path.join(app.config["PDF_FOLDER"], pdf_filename)

            # If already PDF → copy
            if filename.lower().endswith(".pdf"):
                import shutil
                shutil.copy(original_path, pdf_path)
            else:
                subprocess.run([
                    r"C:\Program Files\LibreOffice\program\soffice.exe",
                    "--headless",
                    "--convert-to", "pdf",
                    original_path,
                    "--outdir", app.config["PDF_FOLDER"]
                ], check=True)

            return filename

        return None

    details_filename = save_file(details_file)
    form_filename = save_file(form_file)
    attendance_filename = save_file(attendance_file)
    ppt_filename = save_file(ppt_file)

    db = get_db_connection()
    cursor = db.cursor()

    query = "UPDATE special_camps SET year=%s"
    values = [year]

    if details_filename:
        query += ", details=%s"
        values.append(details_filename)

    if form_filename:
        query += ", form=%s"
        values.append(form_filename)

    if attendance_filename:
        query += ", attendance=%s"
        values.append(attendance_filename)

    if ppt_filename:
        query += ", ppt=%s"
        values.append(ppt_filename)

    query += " WHERE id=%s"
    values.append(id)

    cursor.execute(query, tuple(values))
    db.commit()
    cursor.close()
    db.close()

    return jsonify({"success": True})
# ---------------- VIEW SPECIAL CAMP ----------------
@app.route('/special_camp')
def special_camp():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    # Get all camps
    cursor.execute("SELECT * FROM special_camps ORDER BY id DESC")
    camps = cursor.fetchall()

    # Get distinct years
    cursor.execute("SELECT DISTINCT year FROM special_camps ORDER BY year DESC")
    years = [row['year'] for row in cursor.fetchall()]

    cursor.close()
    db.close()

    is_admin = session.get("admin_logged_in", False)

    return render_template(
        'special_camp.html',
        camps=camps,   # ✅ correct
        years=years,
        is_admin=is_admin
    )

@app.route('/view_camp_file/<path:filename>')
def view_camp_file(filename):

    is_admin = session.get("admin_logged_in", False)

    # 🔐 ADMIN → download original
    if is_admin:
        original_path = os.path.join(app.config["ORIGINAL_FOLDER"], filename)

        if not os.path.isfile(original_path):
            abort(404)

        return send_file(original_path, as_attachment=True)

    # 👨‍🎓 USER → view PDF only
    pdf_filename = filename.rsplit(".", 1)[0] + ".pdf"
    pdf_path = os.path.join(app.config["PDF_FOLDER"], pdf_filename)

    if not os.path.isfile(pdf_path):
        abort(404)

    response = send_file(pdf_path, as_attachment=False)
    response.headers["Content-Disposition"] = "inline"
    response.headers["X-Content-Type-Options"] = "nosniff"

    return response




@app.route("/get-camp-years")
def get_camp_years():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT DISTINCT year FROM special_camps ORDER BY year DESC")
    rows = cursor.fetchall()
    cursor.close()
    db.close()
    return jsonify(rows)

@app.route("/get-camps")
def get_camps():
    year = request.args.get("year")
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)
    if year:
        cursor.execute("SELECT * FROM special_camps WHERE year=%s ORDER BY id DESC", (year,))
    else:
        cursor.execute("SELECT * FROM special_camps ORDER BY id DESC")
    camps = cursor.fetchall()
    cursor.close()
    db.close()
    return jsonify(camps)


@app.route("/send_message", methods=["POST"])
def send_message():
    name = request.form.get("name")
    email = request.form.get("email")
    message = request.form.get("message")

    if not (name and email and message):
        return jsonify({"success": False, "error": "All fields are required"}), 400

    db = get_db_connection()
    cursor = db.cursor()
    cursor.execute(
        "INSERT INTO contact_messages (name, email, message) VALUES (%s, %s, %s)",
        (name, email, message)
    )
    db.commit()
    cursor.close()
    db.close()

    return jsonify({"success": True, "message": "Your message has been sent!"})

@app.route("/admin-contact")
def admin_contact():
    if not session.get("admin_logged_in"):
        return redirect(url_for("admin_login"))

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM contact_messages ORDER BY created_at DESC")
    messages = cursor.fetchall()
    cursor.close()
    db.close()

    return render_template("admin_contact.html", messages=messages)

@app.route("/submit-contact", methods=["POST"])
def submit_contact():
    if not session.get("username"):  # restrict to logged-in users
        return jsonify({"success": False, "error": "Not logged in"})

    data = request.get_json()
    name = data.get("name")
    email = data.get("email")
    message = data.get("message")

    db = get_db_connection()
    cursor = db.cursor()
    cursor.execute(
        "INSERT INTO contact_messages (name, email, message) VALUES (%s, %s, %s)",
        (name, email, message)
    )
    db.commit()
    cursor.close()
    db.close()

    return jsonify({"success": True})



@app.route("/get-contact-messages")
def get_contact_messages():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM contact_messages ORDER BY created_at DESC")
    messages = cursor.fetchall()
    cursor.close()
    db.close()
    return jsonify(messages)

@app.route("/update-contact-message/<int:id>", methods=["PUT"])
def update_contact_message(id):
    data = request.get_json()
    name = data.get("name")
    email = data.get("email")
    message_text = data.get("message")

    db = get_db_connection()
    cursor = db.cursor()

    cursor.execute(
        "UPDATE contact_messages SET name=%s, email=%s, message=%s WHERE id=%s",
        (name, email, message_text, id)
    )

    db.commit()
    cursor.close()
    db.close()

    return jsonify({"success": True})

@app.route("/delete-contact-message/<int:id>", methods=["DELETE"])
def delete_contact_message(id):
    db = get_db_connection()
    cursor = db.cursor()

    cursor.execute("DELETE FROM contact_messages WHERE id=%s", (id,))
    db.commit()

    cursor.close()
    db.close()

    return jsonify({"success": True})

# ---------------- GET YEARS FOR ACTIVITY PAGE ----------------
@app.route("/get-years")
def get_years():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute("""
        SELECT year FROM special_camps
        UNION
        SELECT year FROM activities
        ORDER BY year DESC
    """)

    years = cursor.fetchall()

    cursor.close()
    db.close()

    return jsonify(years)

@app.route("/get-nss-enrollments")
def get_nss_enrollments():

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT * FROM nss_enrollments ORDER BY id DESC")
    records = cursor.fetchall()

    cursor.close()
    db.close()

    return jsonify(records)

@app.route("/delete-nss-enrollment/<int:id>", methods=["DELETE"])
def delete_nss_enrollment(id):

    db = get_db_connection()
    cursor = db.cursor()

    cursor.execute("DELETE FROM nss_enrollments WHERE id = %s", (id,))
    db.commit()

    cursor.close()
    db.close()

    return jsonify({"status": "success"})

@app.route("/update-nss-enrollment/<int:id>", methods=["PUT"])
def update_nss_enrollment(id):

    data = request.get_json()
    year = data.get("year")

    db = get_db_connection()
    cursor = db.cursor()

    cursor.execute("UPDATE nss_enrollments SET year=%s WHERE id=%s", (year, id))
    db.commit()

    cursor.close()
    db.close()

    return jsonify({"status": "success"})

# ---------------- PDF BACKGROUND CONVERSION ----------------
def convert_background(original_path, pdf_folder, filename):
    try:
        pdf_filename = filename.rsplit(".", 1)[0] + ".pdf"
        pdf_path = os.path.join(pdf_folder, pdf_filename)

        if filename.lower().endswith(".pdf"):
            shutil.copy(original_path, pdf_path)
        else:
            convert_to_pdf(original_path, pdf_folder)

        print("✅ PDF Converted Successfully")

    except Exception as e:
        print("❌ PDF conversion failed:", e)

@app.route('/admin/admin_nss_enrollment', methods=['GET', 'POST'])
def admin_nss_enrollment():

    if not session.get("admin_logged_in"):
        return redirect(url_for("admin_login"))

    if request.method == 'POST':

        year = request.form.get('year')
        enrollment = request.files.get('enrollment')
        registration = request.files.get('registration')

        if not year or not enrollment or not registration:
            return jsonify({"status": "error", "msg": "All fields required"})

        def save_file(file):

            filename = datetime.now().strftime("%Y%m%d%H%M%S_") + secure_filename(file.filename)

            # Save original
            original_path = os.path.join(app.config["ORIGINAL_FOLDER"], filename)
            file.save(original_path)

            # Create PDF filename
            pdf_filename = filename.rsplit(".", 1)[0] + ".pdf"
            pdf_path = os.path.join(app.config["PDF_FOLDER"], pdf_filename)

            threading.Thread(
                target=convert_background,
                args=(original_path, app.config["PDF_FOLDER"], filename)
            ).start()

            return filename

        enrollment_filename = save_file(enrollment)
        registration_filename = save_file(registration)

        db = get_db_connection()
        cursor = db.cursor()

        cursor.execute("""
            INSERT INTO nss_enrollments (year, enrollment_file, registration_file)
            VALUES (%s, %s, %s)
        """, (year, enrollment_filename, registration_filename))

        db.commit()
        cursor.close()
        db.close()

        return jsonify({
            "status": "success",
            "msg": "Record added successfully!",
            "record": {
                "year": year,
                "enrollment_file": enrollment_filename,
                "registration_file": registration_filename
            }
        })

    return render_template('admin_nss_enrollment.html')
@app.route('/nss-enrollment')
def nss_enrollment():

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT * FROM nss_enrollments ORDER BY year DESC")
    enrollments = cursor.fetchall()

    cursor.execute("SELECT DISTINCT year FROM nss_enrollments ORDER BY year DESC")
    years_data = cursor.fetchall()

    cursor.close()
    db.close()

    years = [row["year"] for row in years_data]

    return render_template(
        'nss_enrollment.html',
        enrollments=enrollments,
        years=years,
        is_admin=False
    )

@app.route("/view-nss-file/<path:filename>")
def view_nss_file(filename):

    is_admin = session.get("admin_logged_in", False)

    # ---------- ADMIN ----------
    if is_admin:

        # First check ORIGINAL folder
        original_path = os.path.join(app.config["ORIGINAL_FOLDER"], filename)

        # If not found, check UPLOAD_FOLDER (old records)
        if not os.path.isfile(original_path):
            original_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)

        if not os.path.isfile(original_path):
            abort(404)

        return send_file(original_path, as_attachment=True)

    # ---------- USER ----------
    pdf_filename = filename.rsplit(".", 1)[0] + ".pdf"
    pdf_path = os.path.join(app.config["PDF_FOLDER"], pdf_filename)

    if not os.path.isfile(pdf_path):
        abort(404)

    response = send_file(pdf_path, as_attachment=False)
    response.headers["Content-Disposition"] = "inline"
    response.headers["X-Content-Type-Options"] = "nosniff"

    return response
# ---------------- RUN APP ----------------
if __name__ == '__main__':
    app.run(debug=True)
