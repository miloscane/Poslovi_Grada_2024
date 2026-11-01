"use strict";

// Uključuje se u postojeći Express server; ne pokreće novi server i ne menja Excel rutu.
var crypto = require("node:crypto");
var path = require("node:path");
var createCalculator = require("./dashboardObracun").createCalculator;

var TIME_ZONE = "Europe/Belgrade";
var DAY_MS = 24 * 60 * 60 * 1000;
var STATUSES = ["Fakturisan", "Spreman za fakturisanje", "Nalog u Stambenom"];
var dateFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit"
});
var timeFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
});

function parts(formatter, value) {
    var values = {};
    var list = formatter.formatToParts(value);
    for (var i = 0; i < list.length; i++) {
        if (list[i].type !== "literal") values[list[i].type] = list[i].value;
    }
    return values;
}

function todayInBelgrade(now) {
    var p = parts(dateFormatter, now || new Date());
    return p.year + "-" + p.month + "-" + p.day;
}

function badRequest(message) {
    var error = new Error(message);
    error.statusCode = 400;
    return error;
}

function dateMs(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        throw badRequest("Datum mora biti u formatu GGGG-MM-DD.");
    }
    var ms = Date.parse(value + "T00:00:00.000Z");
    if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== value) {
        throw badRequest("Datum ne postoji: " + value + ".");
    }
    return ms;
}

function addDays(value, days) {
    return new Date(dateMs(value) + days * DAY_MS).toISOString().slice(0, 10);
}

// Granice dana su u Beogradu, nezavisno od TZ podešavanja Node procesa.
// Zato dan prelaska na letnje/zimsko vreme može imati 23/25 sati.
function startOfDay(value) {
    var target = dateMs(value);
    var guess = target;
    for (var i = 0; i < 4; i++) {
        var p = parts(timeFormatter, new Date(guess));
        var civil = Date.parse(p.year + "-" + p.month + "-" + p.day + "T" +
            p.hour + ":" + p.minute + ":" + p.second + ".000Z");
        var correction = target - civil;
        guess += correction;
        if (correction === 0) break;
    }
    return guess;
}

function resolvePeriod(query, today, maxRangeDays) {
    var mode = query.mode === undefined ? "month" : query.mode;
    var from;
    var to;
    var month = null;

    if (mode === "month") {
        month = query.month === undefined ? today.slice(0, 7) : query.month;
        if (typeof month !== "string" || !/^\d{4}-\d{2}$/.test(month)) {
            throw badRequest("Mesec mora biti u formatu GGGG-MM.");
        }
        from = month + "-01";
        var start = new Date(dateMs(from));
        start.setUTCMonth(start.getUTCMonth() + 1);
        to = new Date(start.getTime() - DAY_MS).toISOString().slice(0, 10);
    } else if (mode === "range") {
        from = query.from;
        to = query.to;
    } else {
        throw badRequest("Nepoznat način izbora perioda.");
    }

    var length = (dateMs(to) - dateMs(from)) / DAY_MS + 1;
    if (length <= 0) throw badRequest("Početni datum mora biti pre krajnjeg datuma ili isti dan.");
    if (length > maxRangeDays) {
        throw badRequest("Izaberite period do " + maxRangeDays + " dana.");
    }
    return { mode: mode, month: month, from: from, to: to };
}

function datesBetween(from, to) {
    var dates = [];
    var end = dateMs(to);
    for (var ms = dateMs(from); ms <= end; ms += DAY_MS) {
        dates.push(new Date(ms).toISOString().slice(0, 10));
    }
    return dates;
}

// Postojeći helperi dobijaju lokalni datum sa istim kalendarskim danom.
// Tako zadržavamo TAČAN format već sačuvan u tvojoj bazi (uključujući tačke/nule).
function legacyDate(iso) {
    var ymd = iso.split("-");
    var date = new Date(0);
    date.setFullYear(Number(ymd[0]), Number(ymd[1]) - 1, Number(ymd[2]));
    date.setHours(12, 0, 0, 0);
    return date;
}

function dateKeys(dates, format) {
    var values = [];
    for (var i = 0; i < dates.length; i++) {
        var value = format(legacyDate(dates[i]));
        if (typeof value !== "string") {
            throw new Error("Helper za datum mora vratiti string, kao u postojećem izveštaju.");
        }
        values.push(value);
    }
    return values;
}

function distinct(values) {
    return Array.from(new Set(values));
}

function selectPeriod(raw, receiptKeys, workDateKeys, fromMs, untilMs) {
    var receiptSet = new Set(receiptKeys);
    var workSet = new Set(workDateKeys);
    var nalozi = [];
    var orderNumbers = new Set();
    for (var i = 0; i < raw.nalozi.length; i++) {
        var order = raw.nalozi[i];
        if (receiptSet.has(order.prijemnica?.datum?.datum)) {
            nalozi.push(order);
            if (order.broj !== undefined && order.broj !== null) orderNumbers.add(String(order.broj));
        }
    }
    return {
        nalozi: nalozi,
        reversi: raw.reversi.filter(function (r) { return orderNumbers.has(String(r.nalog)); }),
        cekiranja: raw.cekiranja.filter(function (c) {
            var time = Number(c.datetime);
            return Number.isFinite(time) && time >= fromMs && time < untilMs;
        }),
        trecaLica: raw.trecaLica.filter(function (t) { return workSet.has(t.datumRadova); })
    };
}

function secureHeaders(res) {
    res.set({
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
        "X-Robots-Tag": "noindex, nofollow",
        "X-Content-Type-Options": "nosniff"
    });
}

function sameToken(received, expected) {
    if (typeof received !== "string" || received.length > 2048 ||
        typeof expected !== "string" || expected.length === 0) return false;
    var a = crypto.createHash("sha256").update(received, "utf8").digest();
    var b = crypto.createHash("sha256").update(expected, "utf8").digest();
    return crypto.timingSafeEqual(a, b);
}

module.exports = function registerDashboard(server, deps) {
    var requiredCollections = [
        "naloziDB", "magacinReversiDB", "proizvodiDB", "checkInMajstoraDB",
        "majstoriDB", "naloziTrecihLicaDB"
    ];
    for (var i = 0; i < requiredCollections.length; i++) {
        if (!deps[requiredCollections[i]] || typeof deps[requiredCollections[i]].find !== "function") {
            throw new Error("Dashboard: nedostaje kolekcija " + requiredCollections[i]);
        }
    }
    var requiredFunctions = [
        "getCenovnik", "getPodizvodjaci", "getRadneJedinice", "getIstok", "getZapad",
        "getDateAsStringForDisplay", "getDateAsStringForInputObject"
    ];
    for (var j = 0; j < requiredFunctions.length; j++) {
        if (typeof deps[requiredFunctions[j]] !== "function") {
            throw new Error("Dashboard: nedostaje funkcija " + requiredFunctions[j]);
        }
    }

    var basePath = deps.basePath || "/finansijskiDashboard";
    if (!/^\/[A-Za-z0-9/_-]+$/.test(basePath)) throw new Error("Neispravan basePath dashboarda.");
    basePath = basePath.replace(/\/+$/, "");
    var maxRangeDays = deps.maxRangeDays || 3660;
    var getToken = deps.getToken || function () { return process.env.DASHBOARD_API_TOKEN; };
    //var view = path.join(__dirname, "views", "finansijskiDashboard.ejs");
    var view = "finansijskiDashboard.ejs";
    function auth(req, res, next) {
        secureHeaders(res);
        var token = getToken();
        if (typeof token !== "string" || !token) {
            return res.status(503).json({ success: false, message: "Pristup dashboardu još nije podešen." });
        }
        if (!sameToken(req.params.token, token)) {
            return res.status(401).json({ success: false, message: "Link za pristup nije ispravan ili je istekao." });
        }
        next();
    }

    server.get(basePath + "/:token", auth, function (req, res) {
        res.render(view, {
            dashboardApiUrl: (req.baseUrl || "") + basePath + "/" + encodeURIComponent(req.params.token) + "/podaci"
        });
    });

    server.get(basePath + "/:token/podaci", auth, async function (req, res) {
        try {
            var now = typeof deps.now === "function" ? deps.now() : new Date();
            var today = todayInBelgrade(now);
            var yesterday = addDays(today, -1);
            var period = resolvePeriod(req.query || {}, today, maxRangeDays);
            var selectedDates = datesBetween(period.from, period.to);
            var selectedReceiptKeys = dateKeys(selectedDates, deps.getDateAsStringForDisplay);
            var selectedWorkKeys = dateKeys(selectedDates, deps.getDateAsStringForInputObject);
            var yesterdayReceiptKeys = dateKeys([yesterday], deps.getDateAsStringForDisplay);
            var yesterdayWorkKeys = dateKeys([yesterday], deps.getDateAsStringForInputObject);
            var allReceiptKeys = distinct(selectedReceiptKeys.concat(yesterdayReceiptKeys));
            var allWorkKeys = distinct(selectedWorkKeys.concat(yesterdayWorkKeys));
            var fromMs = startOfDay(period.from);
            var untilMs = startOfDay(addDays(period.to, 1));
            var yesterdayFromMs = startOfDay(yesterday);
            var yesterdayUntilMs = startOfDay(today);

            var config = {
                cenovnik: deps.getCenovnik(), podizvodjaci: deps.getPodizvodjaci(),
                radneJedinice: deps.getRadneJedinice(), istok: deps.getIstok(), zapad: deps.getZapad()
            };
            var keys = Object.keys(config);
            for (var k = 0; k < keys.length; k++) {
                if (!Array.isArray(config[keys[k]])) {
                    throw new Error("Dashboard: " + keys[k] + " mora biti niz.");
                }
            }

            // Jedno učitavanje oba perioda; istorijski mesec ne povlači sve dane do danas.
            var reads = await Promise.all([
                deps.naloziDB.find({
                    statusNaloga: { $in: STATUSES },
                    "prijemnica.datum.datum": { $in: allReceiptKeys }
                }, { projection: {
                    _id: 0, broj: 1, majstor: 1, radnaJedinica: 1, ukupanIznos: 1,
                    "prijemnica.datum.datum": 1, "obracun.code": 1, "obracun.quantity": 1
                } }).toArray(),
                deps.majstoriDB.find({}, { projection: {
                    _id: 0, uniqueId: 1, ime:1, name: 1, naziv: 1, region: 1, brojKartice: 1
                } }).toArray(),
                deps.proizvodiDB.find({}, { projection: { _id: 0, uniqueId: 1, price: 1 } }).toArray(),
                deps.checkInMajstoraDB.find({ $or: [
                    { datetime: { $gte: fromMs, $lt: untilMs } },
                    { datetime: { $gte: yesterdayFromMs, $lt: yesterdayUntilMs } }
                ] }, { projection: { _id: 0, brojKartice: 1, datetime: 1, year: 1, month: 1, date: 1 } }).toArray(),
                deps.naloziTrecihLicaDB.find({ datumRadova: { $in: allWorkKeys } }, {
                    projection: { _id: 0, majstor: 1, ukupanIznos: 1, datumRadova: 1 }
                }).toArray()
            ]);

            var numbers = [];
            for (var n = 0; n < reads[0].length; n++) {
                if (reads[0][n].broj !== undefined && reads[0][n].broj !== null) numbers.push(reads[0][n].broj);
            }
            numbers = distinct(numbers);
            var reversi = numbers.length ? await deps.magacinReversiDB.find({ nalog: { $in: numbers } }, {
                projection: { _id: 0, nalog: 1, "zaduzenje.uniqueId": 1, "zaduzenje.quantity": 1, "zaduzenje.quantity2": 1 }
            }).toArray() : [];

            config.majstori = reads[1];
            config.proizvodi = reads[2];
            var calculate = createCalculator(config);
            var raw = { nalozi: reads[0], reversi: reversi, cekiranja: reads[3], trecaLica: reads[4] };
            var data = calculate(selectPeriod(raw, selectedReceiptKeys, selectedWorkKeys, fromMs, untilMs));
            var previous = calculate(selectPeriod(raw, yesterdayReceiptKeys, yesterdayWorkKeys, yesterdayFromMs, yesterdayUntilMs));

            res.json({
                success: true,
                meta: {
                    today: today, yesterday: yesterday, generatedAt: new Date().toISOString(),
                    timeZone: TIME_ZONE, dateBasis: "prijemnica.datum.datum", statuses: STATUSES
                },
                period: period,
                data: data,
                yesterday: { date: yesterday, data: previous }
            });
        } catch (error) {
            var status = error.statusCode === 400 ? 400 : 500;
            if (status === 500 && typeof deps.logError === "function") {
                // Ne prosleđujemo req.url: u njemu je token.
                deps.logError(error);
            }
            res.status(status).json({
                success: false,
                message: status === 400 ? error.message : "Podaci trenutno nisu dostupni. Pokušajte ponovo."
            });
        }
    });
};

// Čiste funkcije za provere kalendarskih granica bez pristupa produkcionoj bazi.
module.exports.calendar = { todayInBelgrade: todayInBelgrade, addDays: addDays, startOfDay: startOfDay, resolvePeriod: resolvePeriod };
