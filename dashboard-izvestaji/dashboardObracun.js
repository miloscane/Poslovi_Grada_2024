"use strict";

// Šifre su preuzete bez izmena iz dostavljene rute za Excel izveštaj.
const sifre = require("./dashboardSifre.json");

const REGION_KEYS = ["BEOGRAD", "ISTOK", "ZAPAD"];
const WORK_KEYS = [
    "overall", "zamene", "zamene0_10", "zamene10_30", "zamene30_60",
    "zamene60_100", "zamene100_150", "zamene150_250", "zamene250",
    "odgusenja", "crpljenje", "woma", "bager", "rucnoKopanje",
    "finalizacija", "konstatacija"
];
const CODE_GROUPS = {
    konstatacija: new Set(sifre.sifraKonstatacija),
    woma: new Set(sifre.sifraWoma),
    crpljenje: new Set(sifre.sifraCrpljenje),
    rucnoKopanje: new Set(sifre.sifraKopanje),
    bager: new Set(sifre.sifraBager),
    odgusenja: new Set(sifre.sifraOdgusenja),
    finalizacija: new Set(sifre.sifraFinalizacija),
    zamene: new Set(sifre.sifraZamene)
};
const CODE_KEYS = Object.keys(CODE_GROUPS);

function list(value) {
    return Array.isArray(value) ? value : [];
}

function key(value) {
    return value === undefined || value === null ? "" : String(value);
}

function number(value) {
    const result = typeof value === "number" ? value : parseFloat(value);
    return Number.isFinite(result) ? result : 0;
}

function makeMetrics(includeExtras) {
    const result = {};
    for (let i = 0; i < WORK_KEYS.length; i++) {
        result[WORK_KEYS[i]] = { amount: 0, count: 0 };
    }
    if (includeExtras) {
        result.ekipe = { amount: null, count: 0 };
        result.reversi = { amount: 0, count: 0 };
        result.trecaLica = { amount: 0, count: 0 };
    }
    return result;
}

function roundMetrics(metrics) {
    const keys = Object.keys(metrics);
    for (let i = 0; i < keys.length; i++) {
        const metric = metrics[keys[i]];
        if (metric.amount !== null) {
            metric.amount = Number(metric.amount.toFixed(2));
            if (Object.is(metric.amount, -0)) metric.amount = 0;
        }
    }
}

function addMetrics(target, source) {
    for (let i = 0; i < WORK_KEYS.length; i++) {
        const name = WORK_KEYS[i];
        target[name].amount += source[name].amount;
        target[name].count += source[name].count;
    }
}

function replacementBand(amount) {
    // Iste granice kao u Excel ruti: 30.000 i 60.000 ostaju u nižem rangu.
    if (amount < 10000) return "zamene0_10";
    if (amount <= 30000) return "zamene10_30";
    if (amount <= 60000) return "zamene30_60";
    if (amount < 100000) return "zamene60_100";
    if (amount < 150000) return "zamene100_150";
    if (amount < 250000) return "zamene150_250";
    return "zamene250";
}

function calculateOrder(order, prices) {
    const result = makeMetrics(false);
    const amount = number(order.ukupanIznos);
    result.overall = { amount: amount, count: 1 };
    const lines = list(order.obracun);
    const has = {};
    let calculatedAmount = 0;
    let onlyKonstatacija = lines.length > 0;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i] || {};
        const code = key(line.code);
        const lineAmount = number(line.quantity) * (prices.get(code) || 0);
        calculatedAmount += lineAmount;

        // Brojači proveravaju sve liste, kao zasebne petlje u originalnoj ruti.
        for (let j = 0; j < CODE_KEYS.length; j++) {
            const group = CODE_KEYS[j];
            if (CODE_GROUPS[group].has(code)) has[group] = true;
        }
        if (!CODE_GROUPS.konstatacija.has(code)) onlyKonstatacija = false;

        // Prioritet šifara za iznose ostaje isti kao u originalnom if/else lancu.
        for (let j = 0; j < CODE_KEYS.length; j++) {
            const group = CODE_KEYS[j];
            if (!CODE_GROUPS[group].has(code)) continue;
            if (group === "woma" || group === "crpljenje" ||
                group === "odgusenja" || group === "finalizacija") {
                result[group].amount += lineAmount;
            }
            break;
        }
    }

    if (onlyKonstatacija) {
        result.konstatacija = { amount: calculatedAmount, count: 1 };
    }
    if (has.odgusenja && !has.zamene) result.odgusenja.count = 1;
    if (has.crpljenje && !has.zamene && !has.woma) result.crpljenje.count = 1;
    if (has.woma && !has.zamene) result.woma.count = 1;
    if (has.finalizacija) result.finalizacija.count = 1;
    if (has.bager) result.bager = { amount: calculatedAmount, count: 1 };
    if (has.rucnoKopanje) result.rucnoKopanje = { amount: calculatedAmount, count: 1 };
    if (has.zamene) {
        result.zamene = { amount: amount, count: 1 };
        result[replacementBand(amount)] = { amount: amount, count: 1 };
    }
    return result;
}

function createCalculator(options) {
    options = options || {};
    const unitSets = {
        BEOGRAD: new Set(list(options.radneJedinice).map(key)),
        ISTOK: new Set(list(options.istok).map(key)),
        ZAPAD: new Set(list(options.zapad).map(key))
    };
    const contractorIds = Array.from(new Set(list(options.podizvodjaci).map(key).filter(Boolean)));
    const contractorSet = new Set(contractorIds);
    const masters = list(options.majstori);
    const mastersById = new Map();
    const mastersByCard = new Map();
    const prices = new Map();
    const productPrices = new Map();
    const cenovnik = list(options.cenovnik);
    const proizvodi = list(options.proizvodi);
    const dayFormatter = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Europe/Belgrade", year: "numeric", month: "2-digit", day: "2-digit"
    });

    for (let i = 0; i < cenovnik.length; i++) {
        const item = cenovnik[i] || {};
        prices.set(key(item.code), number(item.price));
    }
    for (let i = 0; i < proizvodi.length; i++) {
        const item = proizvodi[i] || {};
        productPrices.set(key(item.uniqueId), number(item.price));
    }
    for (let i = 0; i < masters.length; i++) {
        const master = masters[i] || {};
        const masterId = key(master.uniqueId);
        if (masterId) mastersById.set(masterId, master);
        const card = key(master.brojKartice);
        if (!card) continue;
        if (!mastersByCard.has(card)) mastersByCard.set(card, []);
        mastersByCard.get(card).push({ master: master, index: i });
    }

    function getDay(checkIn) {
        const fields = [checkIn.year, checkIn.month, checkIn.date];
        let complete = true;
        for (let i = 0; i < fields.length; i++) {
            if (fields[i] === undefined || fields[i] === null || key(fields[i]) === "") complete = false;
        }
        if (complete) {
            // Zadržava originalno brojanje meseci; npr. "01" i 1 su isti mesec.
            return fields.map(function (value, index) {
                const normalized = /^\d+$/.test(key(value)) ? String(Number(value)) : key(value);
                return index === 0 ? normalized : normalized.padStart(2, "0");
            }).join("-");
        }
        if (checkIn.datetime === undefined || checkIn.datetime === null || checkIn.datetime === "") return "";
        let time = checkIn.datetime;
        if (typeof time === "string" && /^\d+$/.test(time)) time = Number(time);
        const date = new Date(time);
        if (!Number.isFinite(date.getTime())) return "";
        const parts = dayFormatter.formatToParts(date);
        const dateParts = {};
        for (let i = 0; i < parts.length; i++) dateParts[parts[i].type] = parts[i].value;
        return dateParts.year + "-" + dateParts.month + "-" + dateParts.day;
    }

    return function calculate(input) {
        input = input || {};
        const nalozi = list(input.nalozi);
        const reversi = list(input.reversi);
        const cekiranja = list(input.cekiranja);
        const trecaLica = list(input.trecaLica);
        const result = { regions: {}, contractors: [] };
        const contractorsById = new Map();
        const ordersByNumber = new Map();

        for (let i = 0; i < REGION_KEYS.length; i++) {
            result.regions[REGION_KEYS[i]] = { all: makeMetrics(true), subcontractors: makeMetrics(false) };
        }
        for (let i = 0; i < contractorIds.length; i++) {
            const id = contractorIds[i];
            const master = mastersById.get(id) || {};
            const contractor = {
                id: id,
                name: key(master.ime || master.name || master.naziv || id),
                regions: {}
            };
            for (let j = 0; j < REGION_KEYS.length; j++) contractor.regions[REGION_KEYS[j]] = makeMetrics(false);
            contractorsById.set(id, contractor);
            result.contractors.push(contractor);
        }

        for (let i = 0; i < nalozi.length; i++) {
            const order = nalozi[i] || {};
            const orderNumber = key(order.broj);
            if (orderNumber) ordersByNumber.set(orderNumber, order);
            const masterId = key(order.majstor);
            const isContractor = contractorSet.has(masterId);
            const metrics = calculateOrder(order, prices);
            const unit = key(order.radnaJedinica);
            for (let j = 0; j < REGION_KEYS.length; j++) {
                const region = REGION_KEYS[j];
                if (!unitSets[region].has(unit)) continue;
                addMetrics(result.regions[region].all, metrics);
                if (isContractor) {
                    addMetrics(result.regions[region].subcontractors, metrics);
                    addMetrics(contractorsById.get(masterId).regions[region], metrics);
                }
            }
        }

        // Dodatni pokazatelji pripadaju isključivo "all" prikazu.
        // Za njih je zadržan obuhvat originalnog Excel izveštaja.
        for (let i = 0; i < reversi.length; i++) {
            const reversal = reversi[i] || {};
            const order = ordersByNumber.get(key(reversal.nalog));
            if (!order) continue;
            const lines = list(reversal.zaduzenje);
            let amount = 0;
            for (let j = 0; j < lines.length; j++) {
                const line = lines[j] || {};
                const price = productPrices.get(key(line.uniqueId)) || 0;
                amount += (number(line.quantity) - number(line.quantity2)) * price;
            }
            for (let j = 0; j < REGION_KEYS.length; j++) {
                const region = REGION_KEYS[j];
                if (region !== "BEOGRAD" && !unitSets[region].has(key(order.radnaJedinica))) continue;
                result.regions[region].all.reversi.amount += amount;
                result.regions[region].all.reversi.count++;
            }
        }

        const attendanceSeen = new Set();
        for (let i = 0; i < cekiranja.length; i++) {
            const checkIn = cekiranja[i] || {};
            const card = key(checkIn.brojKartice);
            if (!card) continue;
            const matchingMasters = mastersByCard.get(card) || [];
            const day = getDay(checkIn);
            if (!day) continue;
            for (let j = 0; j < matchingMasters.length; j++) {
                const entry = matchingMasters[j];
                const attendanceKey = entry.index + "/" + day;
                if (attendanceSeen.has(attendanceKey)) continue;
                attendanceSeen.add(attendanceKey);
                result.regions.BEOGRAD.all.ekipe.count++;
                const region = key(entry.master.region).toUpperCase();
                if (region === "ISTOK" || region === "ZAPAD") result.regions[region].all.ekipe.count++;
            }
        }

        for (let i = 0; i < trecaLica.length; i++) {
            const order = trecaLica[i] || {};
            const master = mastersById.get(key(order.majstor));
            const region = key(master ? master.region : "BEOGRAD").toUpperCase();
            const amount = number(order.ukupanIznos);
            result.regions.BEOGRAD.all.trecaLica.amount += amount;
            result.regions.BEOGRAD.all.trecaLica.count++;
            if (region === "ISTOK" || region === "ZAPAD") {
                result.regions[region].all.trecaLica.amount += amount;
                result.regions[region].all.trecaLica.count++;
            }
        }

        for (let i = 0; i < REGION_KEYS.length; i++) {
            roundMetrics(result.regions[REGION_KEYS[i]].all);
            roundMetrics(result.regions[REGION_KEYS[i]].subcontractors);
        }
        for (let i = 0; i < result.contractors.length; i++) {
            for (let j = 0; j < REGION_KEYS.length; j++) roundMetrics(result.contractors[i].regions[REGION_KEYS[j]]);
        }
        result.contractors.sort(function (a, b) {
            return b.regions.BEOGRAD.overall.amount - a.regions.BEOGRAD.overall.amount || a.name.localeCompare(b.name, "sr");
        });
        return result;
    };
}

module.exports = { createCalculator: createCalculator };
