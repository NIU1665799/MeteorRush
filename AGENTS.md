# AGENTS.md — Directives per a OpenCode

## Entorn i stack tècnic
Treballa amb OpenCode (BigPickle) dins de l'entorn Python 3.11 de la plantilla. Flask serveix una única pàgina. El navegador executa el joc amb Canvas 2D i JavaScript sense frameworks. El rècord es desa localment.

## Comandes de desenvolupament
- Instal·la les dependències amb `python -m pip install -r requirements.txt`.
- Engega el servidor amb `python -m flask --app app run`.
- Executa les proves amb `python -m pytest -q`. Comprova també el teclat i la representació del joc al navegador.

## Convencions de codi
Utilitza noms descriptius en català. Separa el dibuix, els controls i les regles. Fes que el temps i la posició inicial dels meteorits siguin controlables a les proves.

## Regles de gestió de tasques (TASKS.md)
Llegeix SPECIFICATIONS.md abans de començar. Executa una tasca pendent amb les dependències resoltes. Comprova els escenaris associats, marca la tasca només si funciona i registra el canvi a Git amb l'identificador de tasca. Mantén l'historial dels dos increments.

## Restriccions de desenvolupament
Espera el vistiplau docent abans d'implementar. Respecta les regles de cada increment. No afegeixis comptes, serveis externs ni altres modes de joc.
