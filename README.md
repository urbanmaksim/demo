# Darbuotojų atostogų, tėvadienių ir nedarbingumo kalendoriaus šablonas (Google Sheets)

Šis dokumentas aprašo, kaip perstruktūruoti esamą Google Sheets lentelę taip, kad:

- būtų kalendoriaus vaizdas mažiausiai 3 mėnesiams į priekį;
- tilptų 20+ darbuotojų;
- aiškiai matytųsi atostogos, tėvadieniai ir nedarbingumas;
- būtų automatinė statistika (pvz., kiek kas sirgo, kiek atostogų panaudojo).

## 1) Siūloma struktūra (sheet'ai)

Sukurkite 3 atskirus lapus:

1. **People** – darbuotojų sąrašas ir bazinė informacija.
2. **Requests** – visų atostogų / tėvadienių / nedarbingumo įrašų registras.
3. **Calendar** – kalendoriaus vaizdas (3 mėn. į priekį) su suvestine.

## 2) People lapas

Stulpeliai:

- **A: Employee ID** (unikalus ID, pvz., E001)
- **B: Vardas Pavardė**
- **C: Komanda / Skyrius** (nebūtina)
- **D: Statusas** (aktyvus / neaktyvus)

## 3) Requests lapas

Stulpeliai:

- **A: Employee ID** (iš People!A:A)
- **B: Tipas** (Atostogos / Tėvadienis / Nedarbingumas)
- **C: Nuo data**
- **D: Iki data**
- **E: Dienų skaičius** (skaičiuojamas)
- **F: Pastabos** (nebūtina)

Formulė E stulpeliui (E2):

```
=NETWORKDAYS(C2;D2)
```

## 4) Calendar lapas

### 4.1 Antraštė (datų eilutė)

Pirmoje eilutėje (pvz., 1 eil.) sugeneruokite 3 mėnesių datas į priekį:

- **A1**: "Darbuotojas"
- **B1**: pradžios data (pvz., šiandiena)

Formulė B1:

```
=TODAY()
```

Tada C1, D1 ir t. t.:

```
=B1+1
```

Nusitempkite per 90–100 dienų (apie 3 mėn.).

### 4.2 Darbuotojų sąrašas (pirmas stulpelis)

**A2**:

```
=FILTER(People!B:B;People!D:D="aktyvus")
```

### 4.3 Kalendoriaus užpildymas (atostogos / tėvadieniai / nedarbingumas)

Į B2 įrašykite formulę ir nusitempkite per visą kalendorių:

```
=IF(
  COUNTIFS(
    Requests!$A:$A; INDEX(People!$A:$A; MATCH($A2; People!$B:$B; 0));
    Requests!$C:$C; "<="&B$1;
    Requests!$D:$D; ">="&B$1
  )=0;
  "";
  TEXTJOIN(
    ", ";
    TRUE;
    UNIQUE(
      FILTER(
        Requests!$B:$B;
        Requests!$A:$A=INDEX(People!$A:$A; MATCH($A2; People!$B:$B; 0));
        Requests!$C:$C<=B$1;
        Requests!$D:$D>=B$1
      )
    )
  )
)
```

### 4.4 Vizualus žymėjimas (sąlyginis formatavimas)

Sukurkite 3 taisykles Calendar lapui:

- **Atostogos** (kai ląstelėje yra "Atostogos") – pvz., žalia spalva.
- **Tėvadienis** (kai ląstelėje yra "Tėvadienis") – mėlyna spalva.
- **Nedarbingumas** (kai ląstelėje yra "Nedarbingumas") – raudona spalva.

## 5) Statistika (suvestinė)

Tame pačiame **Calendar** lape (arba naujame **Summary** lape) pridėkite:

### 5.1 Kiek atostogų panaudojo darbuotojas

```
=SUMIFS(Requests!$E:$E; Requests!$A:$A; <Employee ID>; Requests!$B:$B; "Atostogos")
```

### 5.2 Kiek tėvadienių

```
=SUMIFS(Requests!$E:$E; Requests!$A:$A; <Employee ID>; Requests!$B:$B; "Tėvadienis")
```

### 5.3 Kiek sirgo

```
=SUMIFS(Requests!$E:$E; Requests!$A:$A; <Employee ID>; Requests!$B:$B; "Nedarbingumas")
```

## 6) Papildomi patarimai

- Jei norite, pridėkite **duomenų validaciją** Requests lapo **B** stulpeliui (iš sąrašo).
- Jei dirbate su 20+ darbuotojų, patogiau naudoti **filtrus** arba **slicer** pagal skyrių.
- Periodiškai archyvuokite senesnius metus atskirame lape, kad kalendorius išliktų greitas.
