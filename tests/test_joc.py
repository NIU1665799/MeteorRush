from pathlib import Path
import subprocess

import pytest

ARREL = Path(__file__).resolve().parents[1]


def test_pagina():
    html = (ARREL / "templates/index.html").read_text(encoding="utf-8")
    assert "<canvas" in html
    for nom in ("motor.js", "joc.js", "estil.css"):
        assert "/static/" + nom in html
        assert (ARREL / "static" / nom).is_file()


def test_flask():
    pytest.importorskip("flask")
    from app import app
    client = app.test_client()
    assert b"<canvas" in client.get("/").data
    for nom in ("motor.js", "joc.js", "estil.css"):
        assert client.get("/static/" + nom).status_code == 200


def comprova(codi):
    motor = (ARREL / "static/motor.js").read_text(encoding="utf-8")
    inici = "const assert=require('node:assert/strict'); let j=novaPartida();"
    subprocess.run(["node", "-e", motor + "\n" + inici + codi], check=True)


def test_rf01_rf02():
    comprova("""
    assert.equal(j.x,400); assert.equal(j.punts,0); assert.equal(j.vides,3);
    j.x=20; pas(j,1,-1); assert.equal(j.x,18);
    j.x=780; pas(j,0.1,1); assert.equal(j.x,782);
    """)


def test_rf03():
    comprova("""
    pas(j,0.85,0,()=>0.5); pas(j,0.1,0);
    assert.deepEqual(j.meteorits,[{x:400,y:-2}]);
    """)


def test_rf04():
    comprova("""
    j.punts=4; j.meteorits=[{x:20,y:520}];
    pas(j,0.01,0); pas(j,0.01,0);
    assert.equal(j.punts,5); assert.equal(j.meteorits.length,0);
    """)


def test_rf05_rf06():
    comprova("""
    j.vides=1; j.punts=8; j.meteorits=[{x:438,y:450}];
    pas(j,0,0); assert.equal(j.estat,'fi'); assert.equal(j.punts,8);
    j=novaPartida(); assert.equal(j.punts,0); assert.equal(j.meteorits.length,0);
    """)


def test_rf07():
    comprova("""
    function impacte() {
      j.meteorits=[{x:j.x,y:j.y}]; pas(j,0,0);
      assert.equal(j.meteorits.length,0);
    }
    impacte(); assert.equal(j.vides,2); assert.equal(j.escut,2);
    pas(j,1,0,()=>0); impacte();
    assert.equal(j.vides,2); assert.equal(j.punts,0);
    pas(j,1,0,()=>0); impacte(); assert.equal(j.vides,1);
    """)


def test_rf08():
    comprova("""
    j.punts=9; j.meteorits=[{x:20,y:520}];
    assert.equal(velocitat(j),180); pas(j,0.01,0);
    assert.equal(nivell(j),2); assert.equal(velocitat(j),205);
    """)


def test_rf09():
    comprova("""
    const mem={valor:'12',getItem(){return this.valor},setItem(k,v){this.valor=v}};
    assert.equal(millorMarca(13,mem),13);
    assert.equal(millorMarca(0,mem),13);
    assert.equal(millorMarca(7,mem),13);
    """)


def test_rf10():
    comprova("""
    j.escut=1; j.meteorits=[{x:100,y:50}]; pausa(j);
    const abans=JSON.stringify(j); pas(j,5,1);
    assert.equal(JSON.stringify(j),abans);
    pausa(j); pas(j,0.5,1);
    assert.equal(j.escut,0.5); assert.equal(j.x,600);
    assert.equal(j.meteorits[0].y,140);
    """)
