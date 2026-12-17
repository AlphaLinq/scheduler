# Scheduler - OptaPlanner Demonstration Project

##  Projekt Áttekintés

Ez a projekt az **OptaPlanner 9.43.0.Final** használatát demonstrálja három különböző optimalizációs probléma megoldására:

1. ** Timetable** - Iskolai órarend generálás
2. **️ Cloud Balancing** - Folyamatok számítógépekhez rendelése
3. ** Vehicle Routing** - Kapacitásos járműútvonal-tervezés időablakokkal

##  Technológiák

**Backend:**
- Spring Boot 3.5.7
- OptaPlanner 9.43.0.Final
- Java 17.0.16 (OpenJDK)
- Maven

**Frontend:**
- React 19.1.1
- Vite 7.1.7
- JavaScript (JSX)

## Rendszerkövetelmények

**Backend:**
- Java 17+ (JDK) - Telepítve: OpenJDK 17.0.16
- Maven 3.6+
- Ubuntu 22.04 vagy kompatibilis Linux

**Frontend:**
- Node.js 22.12+
- npm 9+

**Java Telepítés** (ha hiányzik):
```bash
sudo apt update
sudo apt install -y openjdk-17-jdk
```
## Gyors Indítás

### Backend futtatása
```bash
cd backend
./mvnw spring-boot:run
```
Backend elérhetősége: `http://localhost:8080`

### Frontend futtatása
```bash
cd frontend
npm ci
npm run dev
```
Frontend elérhetősága: `http://localhost:5173`

### Csomagolt alkalmazás

A repo gyökeréből futtasd:

```bash
npm --prefix frontend ci
npm --prefix frontend run build
./backend/mvnw clean verify
java -jar backend/target/scheduler-0.0.1-SNAPSHOT.jar
```

A csomagolt frontend és az API a `http://localhost:8080` címen érhető el. Fejlesztéskor a Vite továbbítja az `/api` kéréseket. A célcímet a `SCHEDULER_BACKEND_URL` környezeti változóval állíthatod át.

A járműves demo légvonalban közelíti a távolságot, és 60 km/h átlagsebességgel számol. A válaszban a `stopNumber` a megálló sorrendjét, az `arrivalTime` az érkezést, a `serviceStartTime` pedig a kiszolgálás kezdetét adja meg az indulástól számított percben. A `timeLimit` 1–60 másodperc. Alapértelmezésben legfeljebb négy solver futhat egyszerre, amit a `scheduler.concurrent-solves` Spring-beállítás szabályoz.

##  API Endpoints

### Cloud Balancing
```
GET http://localhost:8080/api/cloudbalance/demo
```
Generál és megold egy demo cloud balancing problémát.

### Timetable
```
GET http://localhost:8080/api/timetable/demo
```
Generál és megold egy demo órarend problémát.

##  OptaPlanner Koncepciók

### Planning Solution
A teljes problémát reprezentálja (input + output).

### Planning Entity
Objektumok, amelyek értékei változnak (pl. óra, folyamat).

### Planning Variable
Az entitáson belüli mezők, amelyeket az OptaPlanner optimalizál.

### Constraint Provider
Az üzleti szabályokat definiálja (hard és soft megszorítások).

### Score
A megoldás minőségét értékeli:
- **Hard Score**: Kötelező megszorítások (nem sérülhetnek)
- **Soft Score**: Optimalizálandó megszorítások

##  Példa: Cloud Balancing

```java
// Domain osztályok
@PlanningEntity
public class CloudProcess {
    @PlanningVariable(valueRangeProviderRefs = "computerList")
    private Computer computer;  // Ezt optimalizálja az OptaPlanner
}

@PlanningSolution
public class CloudBalance {
    @ValueRangeProvider(id = "computerList")
    private List<Computer> computerList;
    
    @PlanningEntityCollectionProperty
    private List<CloudProcess> cloudProcessList;
    
    @PlanningScore
    private HardSoftScore score;
}

// Használat
Solver<CloudBalance> solver = solverFactory.buildSolver();
CloudBalance solution = solver.solve(problem);
```

##  Konfiguráció

```java
@Bean
public SolverFactory<CloudBalance> cloudBalanceSolverFactory() {
    return SolverFactory.create(new SolverConfig()
        .withSolutionClass(CloudBalance.class)
        .withEntityClasses(CloudProcess.class)
        .withConstraintProviderClass(CloudBalancingConstraintProvider.class)
        .withTerminationSpentLimit(Duration.ofSeconds(20)));
}
```

##  Score Példák

```
0hard/-300soft     Feasible megoldás, 300 soft cost
-2hard/-200soft    Infeasible megoldás (2 hard constraint sérül)
0hard/0soft        Tökéletes megoldás
```

##  Megjegyzések a Frontendhez

**Blueprint előnézet.** Az alternatív felületet a [`?view=blueprint`](http://localhost:5173/?view=blueprint) paraméterrel próbálhatod ki. Az alapértelmezett nézethez a modellválasztó **Classic view** linkjével térhetsz vissza. A futás befejezése vagy leállítása után a **Change model** gomb nyitja meg a modellválasztót.

A modellválasztó ábrái szemléltető példák. A **Run solver** a szerver által generált mintaadatokkal indítja a számítást (1–60 másodperc). A köztes megoldások ugyanazon az API-n érkeznek, mint a klasszikus nézetben. Az útvonaltervező a távolságokat légvonalban becsüli.

A **Generate** az 1–60 másodperces időkerettel indítja a demót. A **Stop** lezárja a kapcsolatot és megtartja a beérkezett eredményeket. A szerver a bontás észlelésekor leállítja a számítást. Az **Elapsed** a kliens által mért teljes idő, a **Found at** a kijelölt megoldás megtalálásának ideje.

A csúszka vagy az **Analytics** grafikonja korábbi eredményre vált. Futás közben a **Return to live**, a befejezés után a **Final Solution** hozza vissza a legutolsó megoldást. Az **Export JSON** az éppen kiválasztott teljes megoldást menti a nézetszűrőktől függetlenül.

Egyedi API-kérésben a folyamat géphivatkozása a `computerList` egyik azonosítójára mutasson. A kapacitás és a költség mindig a géplistából származik. Előre kitöltött óránál a teremnévnek és az idősávnak (nap, kezdés, befejezés) szerepelnie kell a feladat megfelelő listájában. Az ismeretlen hivatkozás HTTP 400 választ kap.

##  További Információk

- [OptaPlanner Docs](https://docs.optaplanner.org/)
- [Spring Boot Integration Guide](https://docs.optaplanner.org/latestFinal/optaplanner-docs/html_single/index.html#springBootIntegration)

---

**Verzió**: 0.0.1-SNAPSHOT 
