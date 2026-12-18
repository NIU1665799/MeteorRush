# Meteor Rush

## 1. Visió general
Joc individual al navegador. El jugador desplaça la nau per esquivar meteorits. Flask serveix la pàgina i el navegador actualitza el tauler de 800 × 500 unitats. Els temps són de joc actiu.

## 2. Històries d'usuari
- HU1. Com a jugador, vull iniciar una partida i moure la nau per esquivar meteorits.
- HU2. Com a jugador, vull veure quants meteorits he esquivat i poder repetir la partida per millorar la puntuació.
- HU3. Com a jugador, vull disposar de vides i d'una protecció breu per recuperar-me d'un impacte.
- HU4. Com a jugador, vull que cada nivell sigui més difícil i poder comparar els punts amb el rècord.
- HU5. Com a jugador, vull interrompre la partida sense perdre temps de protecció.

## 3. Models Mermaid
### Cicle de vida d'un meteorit
Cada meteorit segueix aquest diagrama de manera independent. En pausa se suspèn l'actualització de tots els meteorits.

```mermaid
stateDiagram-v2
    [*] --> Caient : generació / triar x i situar sobre el tauler
    Caient --> Caient : pas [sense contacte i dins] / avançar verticalment
    Caient --> Pausat : P / conservar posició
    Pausat --> Caient : P / reprendre moviment
    Caient --> Esquivat : pas [vora superior sota el tauler] / sumar un punt
    Caient --> Absorbit : contacte [escut actiu] / conservar vides
    Caient --> Impacte : contacte [sense escut] / restar una vida
    Impacte --> Retirat : resolució [queden vides] / activar escut
    Impacte --> Retirat : resolució [zero vides] / acabar partida
    Esquivat --> Retirat
    Absorbit --> Retirat
    Retirat --> [*]
    Caient --> [*] : fi de partida / descartar
```

### Punts i final de partida
```mermaid
flowchart TD
    A[Actualitza un meteorit] --> B{Toca la nau?}
    B -->|Sí| C{Escut actiu?}
    C -->|Sí| D[Retira sense punt ni dany]
    C -->|No| E[Resta una vida i retira el meteorit]
    E --> F{Queden vides?}
    F -->|Sí| G[Activa escut durant 2 segons]
    F -->|No| H[Atura el joc i mostra resultat]
    B -->|No| I{Ha sortit del tot?}
    I -->|No| J[Continua caient]
    I -->|Sí| K[Suma un punt i retira]
    K --> L{Supera el rècord?}
    L -->|Sí| M[Desa el nou rècord]
    L -->|No| N[Calcula el nivell segons els punts]
    M --> N
```

## 4. Requisits SOPHIST i evolució

### Increment 1 · MVP
- RF01 · HU1. En prémer Juga, el sistema ha d'iniciar una partida amb la nau centrada, zero punts i una vida.
- RF02 · HU1. Mentre el jugador mantingui premuda una fletxa horitzontal, el sistema ha de moure la nau en la direcció indicada a 400 unitats/s sense travessar les vores. Amb totes dues o cap, la nau ha de quedar quieta.
- RF03 · HU1. Cada 0,85 s, el sistema ha de generar un meteorit de radi 20 amb centre horitzontal aleatori entre 20 i 780 i fer-lo baixar verticalment a 180 unitats/s.
- RF04 · HU2. Quan un meteorit surti completament per sota, el sistema ha de retirar-lo i sumar exactament un punt.
- RF05 · HU2. Quan la distància entre centres sigui com a màxim 38 unitats (radis 18 i 20), el sistema ha de retirar el meteorit sense punt i restar una vida. Si no en queden, ha d'aturar el joc i mostrar el resultat.
- RF06 · HU2. En prémer Torna a jugar després de perdre, el sistema ha d'eliminar els meteorits i restablir l'estat inicial de joc.

### Increment 2 · Regles finals
- RF07 · HU3. En iniciar o reiniciar, el sistema ha d'assignar tres vides en lloc de la vida de RF01. Després d'un impacte no mortal, ha d'activar un escut durant 2 s. Durant aquest interval, cada contacte ha de retirar el meteorit sense restar vides ni sumar punts (excepció a RF05).
- RF08 · HU4. Per cada deu punts, el sistema ha d'augmentar el nivell inicial 1 en una unitat i la velocitat de tots els meteorits en 25 unitats/s sobre la base de RF03.
- RF09 · HU4. Quan els punts superin el rècord, el sistema ha de desar-los al navegador i mostrar el màxim en tornar a obrir el joc.
- RF10 · HU5. En prémer P durant el joc, el sistema ha de suspendre moviment, generació, temps d'escut i puntuació fins que es torni a prémer P.

## 5. Criteris d'acceptació i proves
```gherkin
Feature: Partida de Meteor Rush
  Scenario: RF01 - Començar
    Given la pantalla inicial
    When premo Juga
    Then la nau és a x=400 amb 0 punts i les vides de l'increment vigent

  Scenario: RF02 - Límit lateral
    Given la nau a x=20
    When mantinc la fletxa esquerra durant un segon
    Then el centre queda a x=18

  Scenario: RF03 - Caiguda
    Given una partida de nivell 1 sense meteorits
    When passen 0,85 segons i després 0,1 segons
    Then hi ha un meteorit que ha baixat 18 unitats des de la seva aparició

  Scenario: RF04 - Comptar una sola vegada
    Given un meteorit que surt per sota amb 4 punts
    When passen dos passos de simulació
    Then tinc 5 punts i el meteorit ja no hi és

  Scenario: RF05 - Última vida
    Given una vida i la nau sense escut
    When un meteorit toca la nau a 38 unitats del centre
    Then veig el resultat final sense cap punt extra

  Scenario: RF06 - Nova partida
    Given una partida acabada amb 8 punts
    When premo Torna a jugar
    Then tinc 0 punts i el tauler no conté meteorits

  Scenario: RF07 - Protecció temporal
    Given una partida nova amb tres vides
    When rebo un impacte i un altre un segon després
    Then em queden dues vides i cap punt

  Scenario: RF07 - Caducitat
    Given que han passat dos segons des del primer impacte
    When torno a xocar
    Then em queda una vida

  Scenario: RF08 - Canvi de nivell
    Given que tinc 9 punts
    When esquivo un meteorit
    Then veig el nivell 2 i la velocitat és de 205 unitats per segon

  Scenario: RF09 - Rècord persistent
    Given un rècord de 12 punts
    When arribo a 13 punts i recarrego la pàgina
    Then el rècord és 13

  Scenario: RF10 - Pausa
    Given un escut amb un segon restant
    When premo P i espero cinc segons
    Then les posicions i el segon d'escut es conserven
    When torno a prémer P
    Then el joc continua des del mateix estat
```
