from flask import Flask, render_template

app = Flask(__name__)


@app.get("/")
def inici():
    return render_template("index.html")
