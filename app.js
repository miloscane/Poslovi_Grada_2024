//Server
const server							=	require('express')();
const https								= require("https");
const http								=	require('http').Server(server);
const fs 									=	require('fs');
const express							=	require('express');
const bodyParser					=	require('body-parser');    
const session							=	require('express-session');
const nodemailer					=	require('nodemailer');
const dotenv 							=	require('dotenv');
const cookieParser				=	require('cookie-parser');
const crypto							=	require('node:crypto');
const {MongoClient}				=	require('mongodb');
const io = require('socket.io')(http, {
  pingTimeout: 3600000,   // 30 seconds instead of default ~5s
  pingInterval: 10000   // keep-alive pings every 10s
});
const aws									= require('aws-sdk');
const multer							= require('multer');
const multerS3						= require('multer-s3-transform');
const sharp 							= require('sharp');
const pdfParse						=	require('pdf-parse');
const {Worker,SHARE_ENV}	=	require('worker_threads');
const schedule 						= require('node-schedule');
const request 						=	require('request');
const axios								=	require('axios');
const qs									=	require('qs');
const path 								= require('path');
const ExcelJS 						= require("exceljs");
const cors								=	require('cors');
dotenv.config();

var ntsHeader = {
    'accept': 'text/plain',
    'nts-application': 'nts-rest-api',
    'Content-Type': 'application/json'
};

var ntsOptions = {
    url: 'https://app.nts-international.net/NTSSecurity/login',
    method: 'POST',
    headers: ntsHeader,
    auth: {username:process.env.ntsusername,password:process.env.ntspassword}
};

var websiteHeader = {
    'accept': 'text/plain',
    'Content-Type': 'application/json'
};

var websiteOptions = {
    url: 'https://www.poslovigrada.rs/nalog',
    method: 'POST',
    headers: websiteHeader
};

const data = qs.stringify({
  username: process.env.telematicskey,  // Replace with your actual key
  password: process.env.telematicspass, // Replace with your actual secret key
  grant_type: 'password'
});

var baseUrl = "https://api.gpsiot.net";
var config = {
	method: 'post',
	url: baseUrl+'/token', // Replace with your actual URL
	headers: {
		'Content-Type': 'application/x-www-form-urlencoded'
	},
	data: data
};


var token;
var telematicsId = process.env.telematicsid;


/*request(websiteOptions, (error,response,body)=>{
	if(error){
		console.log(error)
	}else{
		//console.log(response.body);
		console.log("-------------------------");
		var json = response.body;
		//console.log(json.results[0].geometry.location)
	}
})*/


/*var geoCodeHeader = {
    'accept': 'text/plain',
    'Content-Type': 'application/json'
};

var geoCodeOptions = {
    url: 'https://maps.googleapis.com/maps/api/geocode/json?address='+encodeURIComponent("Vidikovački Venac 90")+',Beograd&key='+process.env.googlegeocoding,
    method: 'GET',
    headers: geoCodeHeader
};

request(geoCodeOptions, (error,response,body)=>{
	if(error){
		console.log(error)
	}else{
		//console.log(response.body);
		console.log("-------------------------");
		var json = JSON.parse(response.body);
		//console.log(json.results[0].geometry.location)
	}
})*/


/*request(ntsOptions, (error,response,body)=>{
	if(error){
		console.log(error)
	}else{
		console.log("request recevied");
		//console.log(response.headers['set-cookie']);
		var cookie = response.headers['set-cookie'];
		var headers = {
			'accept': 'application/json',
	    'Cookie': cookie,
	    'Content-Type': 'application/json'
		}
		var options = {
		    url: 'https://app.nts-international.net/ntsapi/allvehicles',
		    method: 'GET',
		    headers: headers
		};
		console.log("Request2 sent");
		request(options, (error,response2,body2)=>{
			if(error){
				console.log(error)
			}else{
				console.log("request2 received");
				console.log(JSON.parse(response2.body));

			}
		});
	}
});*/

/*request(ntsOptions, (error,response,body)=>{
	if(error){
		console.log(error)
	}else{
		console.log("request recevied");
		//console.log(response.headers['set-cookie']);
		var cookie = response.headers['set-cookie'];
		var headers = {
			'accept': 'application/json',
	    'Cookie': cookie,
	    'Content-Type': 'application/json'
		}
		var options = {
		    url: 'https://app.nts-international.net/ntsapi/allvehicles',
		    method: 'GET',
		    headers: headers
		};
		console.log("Request2 sent");
		request(options, (error,response2,body2)=>{
			if(error){
				console.log(error)
			}else{
				console.log("request2 received");
				var array = JSON.parse(response2.body);
				var csvString = "Broj Tablice,Opis,ID\r\n";
				for(var i=0;i<array.length;i++){
					csvString += array[i].licenceplate+","+array[i].description+","+array[i].id+"\r\n"
				}
				fs.writeFileSync("./Vozila.csv",csvString,"utf8");	
			}
		});
	}
});*/

/*request(options, (error,response,body)=>{
	if(error){
		console.log(error)
	}else{
		console.log("request recevied");
		//console.log(response.headers['set-cookie']);
		var cookie = response.headers['set-cookie'];
		var headers = {
			'accept': 'application/json',
	    'Cookie': cookie,
	    'Content-Type': 'application/json'
		}
		var options = {
		    url: 'https://app.nts-international.net/ntsapi/stops?vehicle=44537&from=2024-04-18 00:00:00&to=2024-04-19 00:00:00&timzeone=UTC&version=2.3',
		    method: 'GET',
		    headers: headers
		};
		console.log("Request2 sent");
		request(options, (error,response2,body2)=>{
			if(error){
				console.log(error)
			}else{
				console.log("request2 received");
				console.log(JSON.parse(response2.body))
			}
		});
	}
});*/

/*request(options, (error,response,body)=>{
	if(error){
		console.log(error)
	}else{
		console.log("request recevied");
		//console.log(response.headers['set-cookie']);
		var cookie = response.headers['set-cookie'];
		var headers = {
			'accept': 'application/json',
	    'Cookie': cookie,
	    'Content-Type': 'application/json'
		}
		var options = {
		    url: 'http://app.nts-international.net/ntsapi/allvehiclestate?timezone=UTC&sensors=true&ioin=true',
		    method: 'GET',
		    headers: headers
		};
		console.log("Request2 sent");
		request(options, (error,response2,body2)=>{
			if(error){
				console.log(error)
			}else{
				console.log("request2 received");
				console.log(JSON.parse(response2.body))
			}
		});
	}
});*/

server.set('view engine','ejs');
var viewArray	=	[__dirname+'/views'];
var viewFolder	=	fs.readdirSync('views');
for(var i=0;i<viewFolder.length;i++){
	if(viewFolder[i].split(".").length==1){
		viewArray.push(__dirname+'/'+viewFolder[i])
	}
}
server.set('views', viewArray);
server.use(express.static(__dirname + '/public'));
server.use(bodyParser.json({limit:'50mb'}));  
server.use(bodyParser.urlencoded({ limit:'50mb',extended: true }));
server.use(cookieParser());
server.use(session({
	secret: process.env.sessionsecret,
    resave: true,
    saveUninitialized: true
}));
const mongourl	=	process.env.mongourl;
const client 	= 	new MongoClient(mongourl,{});


var transporter = nodemailer.createTransport({
	host: process.env.transporterhost,
	port: 465,
	secure: true,
	auth: {
		user: process.env.transporteruser,
		pass: process.env.transporterpass
	}
});

const spacesEndpointSlike = new aws.Endpoint("fra1.digitaloceanspaces.com/slike");
const s3Slike = new aws.S3({
  endpoint: spacesEndpointSlike,
  credentials: {
    accessKeyId: process.env.storageaccesskey,
    secretAccessKey: process.env.storageaccesskeysecret,
  }
});

const spacesEndpointNalozi = new aws.Endpoint("fra1.digitaloceanspaces.com/nalozi");
const s3Nalozi = new aws.S3({
  endpoint: spacesEndpointNalozi,
  credentials: {
    accessKeyId: process.env.storageaccesskey,
    secretAccessKey: process.env.storageaccesskeysecret,
  }
});

const spacesEndpointPrijemnice = new aws.Endpoint("fra1.digitaloceanspaces.com/prijemniceTest");
const s3Prijemnice = new aws.S3({
  endpoint: spacesEndpointPrijemnice,
  credentials: {
    accessKeyId: process.env.storageaccesskey,
    secretAccessKey: process.env.storageaccesskeysecret,
  }
});


/*const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: 'poslovi-grada-2024',
    acl: 'public-read',
    key: function (request, file, cb) {
      console.log(file);
      cb(null, new Date().getTime().toString() + file.originalname);
    }
  })
}).array('image', 10);*/

//110164390

const uploadSlika = multer({
  storage: multerS3({
    s3: s3Slike,
    bucket: 'poslovi-grada-2024',
    acl: 'public-read',
    shouldTransform: function (req, file, cb) {
      cb(null, /^image/i.test(file.mimetype))
    },
    transforms: [{
      id: 'original',
      key: function (req, file, cb) {
      	var filename = "";
      	if(req.body){
      		if(req.body.json){
      			filename = JSON.parse(req.body.json).broj;
      		}
      	}
        cb(null, filename+ "--"+new Date().getTime().toString() +".jpg")
      },
      transform: function (req, file, cb) {
        cb(null, sharp({ failOnError: false }).resize(800,null).withMetadata().jpeg())
      }
    }/*, {
      id: 'thumbnail',
      key: function (req, file, cb) {
        cb(null, "Compressed-"+new Date().getTime().toString() +".jpg")
      },
      transform: function (req, file, cb) {
        cb(null, sharp().resize(1400,1900, {kernel: sharp.kernel.nearest,fit: 'contain',position: 'center center',background: { r: 255, g: 255, b: 255, alpha: 1 }}).jpeg())
      }
    }*/]
  })
}).array('image', 20);

const uploadNalozi = multer({
  storage: multerS3({
    s3: s3Nalozi,
    bucket: 'poslovi-grada-2024',
    acl: 'public-read',
    key: function (request, file, cb) {
      cb(null, new Date().getTime().toString() +"-"+ file.originalname);
    }
  })
}).single('nalog');

const uploadPrijemnica = multer({
  storage: multerS3({
    s3: s3Prijemnice,
    bucket: 'poslovi-grada-2024',
    acl: 'public-read',
    key: function (request, file, cb) {
      cb(null, new Date().getTime().toString() +"-"+ file.originalname);
    }
  })
}).array('prijemnica',500);

var mailPotpis = "<br>&nbsp;<br>Срдачан поздрав,<br>ВиК Портал Послова Града<br><img style='width:200px' src='https://portal.poslovigrada.rs/images/logo.png'>";
var resetPassLimit = 1.8e6; //30 minuta
var podizvodjaci  = ["SeHQZ--1672650353244","IIwY4--1672650358507","e3MHS--1675759749849","eupy8--1676039178890","S5mdP--1677669290493","0ztkS--1672041761145","ylSnq--1672041756318","mile--1672650353244","LLgsa--1672650358507"];
var radneJedinice = ["NOVI BEOGRAD","ZEMUN","ČUKARICA","SAVSKI VENAC","VRAČAR","RAKOVICA","ZVEZDARA","VOŽDOVAC","STARI GRAD","PALILULA"];
var meseciJson    = [{name:"Februar 2024",string:"02.2024"},{name:"Mart 2024",string:"03.2024"},{name:"April 2024",string:"04.2024"},{name:"Maj 2024",string:"05.2024"},{name:"Jun 2024",string:"06.2024"},{name:"Jul 2024",string:"07.2024"},{name:"Avgust 2024",string:"08.2024"},{name:"Septembar 2024",string:"09.2024"},{name:"Oktobar 2024",string:"10.2024"},{name:"Novembar 2024",string:"11.2024"},{name:"Decembar 2024",string:"12.2024"},{name:"Januar 2025",string:"01.2025"},{name:"Februar 2025",string:"02.2025"},{name:"Mart 2025",string:"03.2025"},{name:"April 2025",string:"04.2025"},{name:"Maj 2025",string:"05.2025"},{name:"Jun 2025",string:"06.2025"},{name:"Jul 2025",string:"07.2025"}]
var daniUNedelji 	=	["Недеља","Понедељак","Уторак","Среда","Четвртак","Петак","Субота"];
var istok         = ["ZVEZDARA","RAKOVICA","VOŽDOVAC","PALILULA","VRAČAR"];
var zapad         = ["NOVI BEOGRAD","ZEMUN","ČUKARICA","SAVSKI VENAC","STARI GRAD"];

var podelaOpstina = [
	{
		naziv:"SEVER",
		radneJedinice: ["PALILULA","STARI GRAD"]
	},
	{
		naziv:"ZAPAD",
		radneJedinice: ["NOVI BEOGRAD","ZEMUN"]
	},
	{
		naziv:"ISTOK",
		radneJedinice: ["ZVEZDARA","VOŽDOVAC","VRAČAR"]
	},
	{
		naziv:"JUG",
		radneJedinice: ["RAKOVICA","ČUKARICA","SAVSKI VENAC"]
	}
]


var phoneAccessCode = generateId(25);
setInterval(function(){
	phoneAccessCode = generateId(25);
	io.emit("phoneAccessCode",phoneAccessCode)
},1.8e+6);

function hashString(string){
	if (typeof string === 'string'){
		var hash	=	crypto.createHash('md5').update(string).digest('hex')
	}else{
		var hash    = "?"
	}
	
	return hash
}


function logError(error){
	console.log(error)
	var errorJSON = {};
	errorJSON.datetime = new Date().getTime();
	errorJSON.date = getDateAsStringForDisplay(new Date());
	errorJSON.error = error.toString()
	errorJSON.jsonerror = error;
	errorJSON.errorstack = error.stack;
	errorJSON.errormessage = error.message;
	if(errorDB){
		errorDB.insertOne(errorJSON)
		.then((dbResponse)=>{
			//console.log(dbResponse)
		}).catch((err)=>{
			console.log(err);
		})	
	}
}

function generateId(length) {
	var result           = [];
	var characters       = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
	var charactersLength = characters.length;
	for (var i = 0; i < length; i++ ) {
		result.push(characters.charAt(Math.floor(Math.random() * charactersLength)));
	}
	return result.join('');
}

function getDateAsStringForInputObject(date){
	var yearString	=	date.getFullYear();
	var month		=	eval(date.getMonth()+1);
	var monthString	=	(month<10) ? "0" + month : month;
	var day			=	date.getDate();
	var dayString	=	(day<10) ? "0" + day : day;
	return	yearString+"-"+monthString+"-"+dayString;
}

function getDateAsStringForDisplay(date){
	var yearString	=	date.getFullYear();
	var month		=	eval(date.getMonth()+1);
	var monthString	=	(month<10) ? "0" + month : month;
	var day			=	date.getDate();
	var dayString	=	(day<10) ? "0" + day : day;
	return	dayString+"."+monthString+"."+yearString;
}

function getDatetimeFromSerbia(str){//gets dd.mm.yyyy
	var array = str.split(".");
	return new Date(array[2]+"-"+array[1]+"-"+array[0]).getTime()
}

function reshuffleDate(date){//gets yyyy-mm-dd and returns dd.mm.yyyy
  var array = date.split("-");
  return  array[2]+"."+array[1]+"."+array[0];
}

function reshuffleDate2(date){//gets yyyy-mm-dd and returns dd.mm.yyyy
  var array = date.split(".");
  return  array[2]+"-"+array[1]+"-"+array[0];
}

function istiDatum(d1, d2) {
  return d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();
}

function arraysEqual(a, b) {
	if (a === b) return true;
	if (a == null || b == null) return false;
	if (a.length !== b.length) return false;

	for (var i = 0; i < a.length; ++i) {
	  if (a[i] !== b[i]) return false;
	}
	return true;
}

function parseNalog(data,user,lokacija){
	//datumi se upisuju kao dd.mm.yyyy
	var nalogArray	=	data.split("\n");
	var currentDate = new Date();
	var nalogJson	=	{
		uniqueId: generateId(15) +"--"+ new Date().getTime().toString(),
		digitalizacija: {
			datetime: currentDate.getTime(),
			datum: getDateAsStringForDisplay(currentDate),
			korisnik: {
				ime: user.name,
				id: user.email
			},
			lokacija: lokacija
		},
		broj: "",
		punaAdresa: "",
		adresa: "",
		opis:"",
		vrstaRada: "",
		radnaJedinica: "",
		datum:{
			punDatum: "",
			datum: "",
			datetime: 0
		},
		obracun:[],
		ukupanIznos: 0,
		ukupanIznosPodizvodjaca: 0,
		kategorijeRadova: [],
		statusNaloga: "Primljen",
		majstor: "",
		faktura:{
			pdv:"35",
			broj:"",
			penal:0,
			samoBroj:0,
			premijus:{},
			pg:{},
			podizvodjac:{},
			datum:{
				datetime: 0,
				datum: ""
			}
		},
		prijemnica:{
			broj: "",
			validanObracun: false,//true ako se parsePrijemnice pokaze da radi posao
			iznosSaCenovnika: 0,
			datum:{
				datetime: 0,
				datum: ""
			},
			lokacija: ""
		}
	}
	for(var i=0;i<nalogArray.length;i++){
		var line = nalogArray[i];
		if(nalogArray[i+1]){
			var nextLine	=	nalogArray[i+1];
		}

		//Broj narudzbenice
		if(line.startsWith("N A R U")){
			nalogJson.broj = line.split("br.")[1].trim();
		}

		//Adresa
		if(line.startsWith("Adresa:")){
			nalogJson.punaAdresa	=	"";
			for(var j=1;j<5;j++){
				if(!nalogArray[i+j].startsWith("Radna jed")){
					nalogJson.punaAdresa += nalogArray[i+j].replace(/(\r\n|\n|\r)/gm, "");
				}else{
					break;
				}
			}
			nalogJson.adresa = nalogJson.punaAdresa.split(",")[0]
		}

		//Radna Jedinica
		if(line.startsWith("Radna jed")){
			nalogJson.radnaJedinica	=	"";
			for(var j=1;j<5;j++){
				if(!nalogArray[i+j].startsWith("Zaht")){
					nalogJson.radnaJedinica += nalogArray[i+j].replace(/(\r\n|\n|\r)/gm, "");
				}else{
					break;
				}
			}
			//console.log("Radna Jedinica: " + nalogJson.radnaJedinica);
		}

		//Datum
		if(line.startsWith("Datum:")){
			nalogJson.datum.punDatum	=	"";
			for(var j=1;j<5;j++){
				if(!nalogArray[i+j].startsWith("Vrsta rada:")){
					nalogJson.datum.punDatum += nalogArray[i+j].replace(/(\r\n|\n|\r)/gm, "");
				}else{
					break;
				}
			}
			nalogJson.datum.datum = nalogJson.datum.punDatum.split("god.")[0].split(" 00:")[0];
			nalogJson.datum.datetime = getDatetimeFromSerbia(nalogJson.datum.datum);
		}

		//Opis
		if(line.startsWith("Opis:")){
			nalogJson.opis		=	"";
			for(var j=1;j<5;j++){
				if(!nalogArray[i+j].startsWith("Rad")){
					nalogJson.opis += nalogArray[i+j].replace(/(\r\n|\n|\r)/gm, "");
				}else{
					break;
				}
			}
		}

		//Vrsta Rada
		if(line.startsWith("Vrsta rada:")){
			nalogJson.vrstaRada	=	"";
			for(var j=1;j<5;j++){
				if(!nalogArray[i+j].startsWith("MiV rada:")){
					nalogJson.vrstaRada += nalogArray[i+j].replace(/(\r\n|\n|\r)/gm, "");
				}else{
					break;
				}
			}
		}

		//Zahtevalac
		if(line.startsWith("Zahtevalac:")){
			nalogJson.zahtevalac	=	"";
			for(var j=1;j<5;j++){
				if(!nalogArray[i+j].startsWith("Broj zaht")){
					nalogJson.zahtevalac += nalogArray[i+j].replace(/(\r\n|\n|\r)/gm, "");
				}else{
					break;
				}
			}
			//console.log("Zahtevalac: " + nalogJson.zahtevalac);
		}

	}
	return nalogJson;
}

function parsePrijemnica(textdata){
	var prijemnicaJson = {};
	var rowArray	=	textdata.split("\n");
	for(var i=0;i<rowArray.length;i++){
		if(rowArray[i].includes("CenaUk cena")){
			var loopBreaker = 0;
			var j = i+1;
			var obracunArray = [];
			while(loopBreaker<1000 && !rowArray[j].includes("Inicijalni rok")){
				obracunArray.push(rowArray[j])
				j++;
				loopBreaker++;
			}
			var countedItems = 0;
			for(var j=0;j<obracunArray.length;j++){
				if(obracunArray[j].includes("80.01.") || obracunArray[j].includes("80.02.") || obracunArray[j].includes("80.03.") || obracunArray[j].includes("80.04.")){
					countedItems++;
				}
			}

			var sortedObracunArray = [];
			for(j=1;j<=countedItems;j++){
				for(var k=0;k<obracunArray.length;k++){
					var obracunNumber = Number(obracunArray[k].split("80.0")[0]);
					if(obracunNumber==j){
						sortedObracunArray.push(obracunArray[k]);
						if(obracunArray[k+1]){
							for(var l=k+1;l<obracunArray.length;l++){
								var nextObracunNumber = Number(obracunArray[l].split("80.0")[0]);
								if(nextObracunNumber==j+1){
									break;
								}else{
									sortedObracunArray[sortedObracunArray.length-1]=sortedObracunArray[sortedObracunArray.length-1].toString()+obracunArray[l];
								}
							}
						}
					}
				}
			}
			var obracun = [];
			for(var j=0;j<sortedObracunArray.length;j++){
				var obracunJson = {};
				obracunJson.code = "80.0"+sortedObracunArray[j].split("80.0")[1].substring(0,8);
				//12 je proizvoljna duzina sifre, da bi se sklonilo 0.00 iz sifre, duzina je proizvoljna jer posle sifre ide ime, a ono ima dosta slova
				var ostatak = sortedObracunArray[j].substring(12,sortedObracunArray[j].length-1);
				var quantityIndex = -1;
				for(var k=0;k<ostatak.length;k++){
					if(ostatak[k]=="0" && ostatak[k+1]=="." && ostatak[k+2]=="0" && ostatak[k+3]=="0"){
						quantityIndex = k+4;
						break;
					}
				}
				if(obracunJson.code=="80.04.02.001"){
					var priceStartIndex = -1;
					for(var k=0;k<ostatak.length;k++){
						if(ostatak[k]=="1" && ostatak[k+1]=="." && ostatak[k+2]=="0" && ostatak[k+3]=="0"){
							priceStartIndex = k+4;
							break;
						}
					}
					var price = ostatak.substring(priceStartIndex,ostatak.length-1).split(".")[0]+"."+ostatak.substring(priceStartIndex,ostatak.length-1).split(".")[1][0]+ostatak.substring(priceStartIndex,ostatak.length-1).split(".")[1][1];
					price = price.split(",").join("");
					obracunJson.price = price;
				}
				var foundQuantity = "";
				if(quantityIndex>=0){
					for(var k=quantityIndex;k<ostatak.length;k++){
						foundQuantity = foundQuantity + ostatak[k];
						if(ostatak[k]=="."){
							foundQuantity = foundQuantity + ostatak[k+1]+ostatak[k+2]
							break;
						}
					}
					obracunJson.quantity = foundQuantity;
				}else{
					obracunJson.quantity = false;
					console.log("FAILED QUANTITY");
				}
				//komentarisno ispod ne radi za dvocifrene brojeve 10.00 na primer nije mogaod a nadje
				//obracunJson.quantity = ostatak.split("0.00")[1].split(".")[0] + "."+ostatak.split("0.00")[1].split(".")[1][0] + ostatak.split("0.00")[1].split(".")[1][1];
				obracun.push(obracunJson);
			}
			prijemnicaJson.obracun = obracun;
			/*for(var j=0;j<prijemnicaJson.obracun.length;j++){
				if(prijemnicaJson.obracun[j].code=="80.04.02.001"){
					console.log("PRIJEMNICA SA UVECANOM STAVKOM!!");
					//console.log(textdata)
				}
			}*/
		}
		

		if(rowArray[i].includes("Broj naloga:")){
			prijemnicaJson.nalog = rowArray[i].split("Broj naloga:")[1];
		}
		if(rowArray[i].includes("PRIJEMNICA br.")){
			prijemnicaJson.broj = rowArray[i].split("PRIJEMNICA br.")[1].trim();
		}
		if(rowArray[i].includes("prometa:")){
			prijemnicaJson.datum = rowArray[i+1];
			var tempArray = prijemnicaJson.datum.split(".");
			prijemnicaJson.datetime = new Date(tempArray[2]+"-"+tempArray[1]+"-"+tempArray[0]).getTime();
		}

		if(rowArray[i].includes("Ukupno za plaćanje")){
			var iznosi = rowArray[i+1].slice(4);
			prijemnicaJson.ukupanIznos = iznosi.split(".")[0].replace(/,/g, "")+"."+iznosi.split(".")[1].substring(0,2);
			prijemnicaJson.iznosSaPenalom = iznosi.split(".")[iznosi.split(".").length-2].slice(2).replace(/,/g, "")+"."+iznosi.split(".")[iznosi.split(".").length-1];
			prijemnicaJson.penal = parseFloat(prijemnicaJson.iznosSaPenalom)/parseFloat(prijemnicaJson.ukupanIznos)*100;
		}
	}

	//provera tacnosti obracuna
	var iznosSaCenovnika = 0;
	for(var i=0;i<prijemnicaJson.obracun.length;i++){
		for(var j=0;j<cenovnik.length;j++){
			if(prijemnicaJson.obracun[i].code==cenovnik[j].code){
				iznosSaCenovnika = iznosSaCenovnika + parseFloat(cenovnik[j].price)*parseFloat(prijemnicaJson.obracun[i].quantity);
			}
		}		
	}
	prijemnicaJson.iznosSaCenovnika = iznosSaCenovnika;
	if(parseFloat(prijemnicaJson.iznosSaCenovnika)==parseFloat(prijemnicaJson.ukupanIznos)){
		prijemnicaJson.validanObracun = true;
	}else{
		prijemnicaJson.validanObracun = false;
	}
	
	return prijemnicaJson
}

function brojSaRazmacima(x) {
  if(!x){
    return 0
  }
    numberAsString = x.toString().replace(/,/g, " ")
    var parts = numberAsString.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    if(parts.length==1){
        parts[1] = "00";
    }else{
        if(parts[1].length==1){
            parts[1]=parts[1]+"0";
        }else if(parts[1].length>2){
          if(Number(parts[1][2])>5){
            var lastDigit = Number(parts[1][1])+1;
          }else{
            var lastDigit = Number(parts[1][1])
          }
          if(lastDigit==10){
            parts[1] = eval(Number(parts[1][0])+1).toString() + "0";
          }else{
            parts[1] = eval(Number(parts[1][0])).toString() + lastDigit;
          }
            parts[1]=parts[1][0].toString() + lastDigit;
            //parts[1]=parts[1][0].toString() + parts[1][1].toString();
        }
    }
    return parts.join(",");
}

function dhm(t){
    var cd = 24 * 60 * 60 * 1000,
        ch = 60 * 60 * 1000,
        d = Math.floor(t / cd),
        h = Math.floor( (t - d * cd) / ch),
        m = Math.round( (t - d * cd - h * ch) / 60000),
        pad = function(n){ return n < 10 ? '0' + n : n; };
  if( m === 60 ){
    h++;
    m = 0;
  }
  if( h === 24 ){
    d++;
    h = 0;
  }
  return [d, pad(h), pad(m)].join(':');
}

function getMonday(date) {
  const day = date.getDay(); // Get the current day of the week (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
  const diff = day === 0 ? -6 : 1 - day; // Adjust so that Monday is the first day
  const monday = new Date(date);
  monday.setDate(date.getDate() + diff);
  return monday;
}

function smartSplitCSVLine(line) {
  const result = [];
  let current = '';
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        // Escaped quote (""), add one quote
        current += '"';
        i++; // Skip next quote
      } else {
        // Toggle insideQuotes
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current); // Push the last field

  return result;
}

function checkBearerToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ error: "Missing Authorization header" });
    }

    const parts = authHeader.split(" ");

    if (parts.length !== 2 || parts[0] !== "Bearer") {
        return res.status(401).json({ error: "Invalid Authorization format" });
    }

    const token = parts[1];

    if (token !== process.env.API_BEARER_TOKEN) {
        return res.status(403).json({ error: "Invalid token" });
    }

    next();
}



var navigacijaInfo = [];
var cenovnik;
var cenovnik2024;
var cenovnikHigh;
var cenovnikLow;
var usersDB;
var nalozi2024DB;
var naloziDB;
var istorijaNalogaDB;
var majstoriDB;
var izvestajiDB;
var pricesDB;
var prices2024DB;
var pricesHighDB;
var pricesHigh2024DB;
var pricesLowDB;
var proizvodiDB;
var ucinakMajstoraDB;
var errorDB;
var navigacijaInfoDB;
var dodeljivaniNaloziDB;
var stambenoDB;
var stambeno2DB;
var pomocniciDB;
var checkInMajstoraDB;
var ekipeDB;
var opomeneDB;
var dnevniIzvestajiDB;
var stopoviDB;
var trecaLicaDB;
var cenovniciTrecihLicaDB;
var naloziTrecihLicaDB;
var izvestajiTrecihLicaDB;
var opomeneDispeceraDB;
var opravdanjaDispeceraDB;
var dnevneEkipeDB;
var stariCenovnikJsons = [];
var stareSpecifikacijePodizvodjacaDB;
var cuprijaMaterijalDB;
var cuprijaReversiDB;
var cuprijaObrisaniReversiDB;
var cuprijaUlaziDB;
var alatDB;
var alatZaduzenjaDB;
var vozilaDB;
var zaduzenjaVozilaDB;
var cuprijaAlatDB;
var cuprijaAlatZaduzenjaDB;

http.listen(process.env.PORT, async function(){
	console.log("Poslovi Grada 2024");
	console.log("Server Started v1.4");
	console.log("Timezone offset: "+new Date().getTimezoneOffset())
	console.log("----------------------------------")
	console.log("Connecting to database....");
	var dbConnectionStart	=	new Date().getTime();
	client.connect()
	.then(async () => {
		console.log("Connected to database in " + eval(new Date().getTime()/1000-dbConnectionStart/1000).toFixed(2)+"s")
		usersDB								=	client.db("Poslovi_Grada_2024").collection('Users');
		nalozi2024DB					=	client.db("Poslovi_Grada_2024").collection('Nalozi');
		naloziDB							=	client.db("Poslovi_Grada_2024").collection('Nalozi 2025');
		istorijaNalogaDB			=	client.db("Poslovi_Grada_2024").collection('istorijaNaloga');
		majstoriDB						=	client.db("Poslovi_Grada_2024").collection('Majstori');
		izvestajiDB						=	client.db("Poslovi_Grada_2024").collection('Izvestaji');
		pricesDB							=	client.db("Poslovi_Grada_2024").collection('Cenovnik 2025');
		prices2024DB					=	client.db("Poslovi_Grada_2024").collection('Cenovnik');
		pricesHighDB					=	client.db("Poslovi_Grada_2024").collection('CenovnikHigh2025');
		pricesHigh2024DB					=	client.db("Poslovi_Grada_2024").collection('CenovnikHigh');
		pricesLowDB						=	client.db("Poslovi_Grada_2024").collection('CenovnikLow');
		ucinakMajstoraDB			=	client.db("Poslovi_Grada_2024").collection('ucinakMajstora');
		proizvodiDB						=	client.db("Poslovi_Grada_2024").collection('magacinProizvodi');
		magacinUlaziDB				=	client.db("Poslovi_Grada_2024").collection('magacinUlazi');
		magacinReversiDB			=	client.db("Poslovi_Grada_2024").collection('magacinReversi');
		specifikacijePodizvodjacaDB			=	client.db("Poslovi_Grada_2024").collection('specifikacijePodizvodjaca');
		stareSpecifikacijePodizvodjacaDB			=	client.db("Poslovi_Grada_2024").collection('stareSpecifikacijePodizvodjaca');
		errorDB								=	client.db("Poslovi_Grada_2024").collection('errors');
		stambenoDB 						=	client.db("Poslovi_Grada_2024").collection('PortalStambeno');
		stambeno2DB 					=	client.db("Poslovi_Grada_2024").collection('PortalStambeno2');
		navigacijaInfoDB			=	client.db("Poslovi_Grada_2024").collection('NavigacijaInfo');
		dodeljivaniNaloziDB		=	client.db("Poslovi_Grada_2024").collection('dodeljivaniNalozi');
		pomocniciDB						=	client.db("Poslovi_Grada_2024").collection('Pomocnici');
		prisustvoDB						=	client.db("Poslovi_Grada_2024").collection('Prisustvo');
		portalStambenoTestDB	=	client.db("Poslovi_Grada_2024").collection('portalStambenoTest');
		checkInMajstoraDB			=	client.db("Poslovi_Grada_2024").collection('checkInMajstora');
		ekipeDB								=	client.db("Poslovi_Grada_2024").collection('Ekipe');
		opomeneDB							=	client.db("Poslovi_Grada_2024").collection('Opomene');
		dnevniIzvestajiDB			=	client.db("Poslovi_Grada_2024").collection('dnevniIzvestaji');
		stopoviDB							=	client.db("Poslovi_Grada_2024").collection('Stopovi');
		trecaLicaDB						=	client.db("Poslovi_Grada_2024").collection('Treca Lica');
		cenovniciTrecihLicaDB = client.db("Poslovi_Grada_2024").collection('Cenovnici Trecih Lica')
		naloziTrecihLicaDB 		= client.db("Poslovi_Grada_2024").collection('Nalozi Trecih Lica');
		izvestajiTrecihLicaDB = client.db("Poslovi_Grada_2024").collection('Izvestaji Trecih Lica');
		opomeneDispeceraDB 		= client.db("Poslovi_Grada_2024").collection('Opomene dispecera');
		opravdanjaDispeceraDB	= client.db("Poslovi_Grada_2024").collection('Opravdanja dispecera');
		dnevneEkipeDB					= client.db("Poslovi_Grada_2024").collection('Dnevne Ekipe');
		cuprijaReversiDB							=	client.db("Poslovi_Grada_2024").collection('cuprijaReversi');
		cuprijaObrisaniReversiDB			=	client.db("Poslovi_Grada_2024").collection('cuprijaObrisaniReversi');
		cuprijaMaterijalDB		=	client.db("Poslovi_Grada_2024").collection('cuprijaMaterijal');
		cuprijaUlaziDB				=	client.db("Poslovi_Grada_2024").collection('cuprijaUlazi');
		alatDB	=	client.db("Poslovi_Grada_2024").collection('alati');
		alatZaduzenjaDB	=	client.db("Poslovi_Grada_2024").collection('alatiZaduzenja');
		vozilaDB	=	client.db("Poslovi_Grada_2024").collection('Vozila');
		zaduzenjaVozilaDB	=	client.db("Poslovi_Grada_2024").collection('Zaduzenja Vozila');
		cuprijaAlatDB	=	client.db("Poslovi_Grada_2024").collection('cuprija alati');
		cuprijaAlatZaduzenjaDB	=	client.db("Poslovi_Grada_2024").collection('cuprija alatiZaduzenja');

		nalozi2023DB					=	client.db("Poslovi-Grada").collection('nalozi');
		nalozi2022DB					=	client.db("Poslovi-Grada").collection('nalozi2022');
		stariIzvestajiDB			=	client.db("Poslovi-Grada").collection('izvestaji-sa-terena');
		stariCenovnikDB				=	client.db("Poslovi-Grada").collection('Cenovnik');
		stariUcinakMajstoraDB	=	client.db("Poslovi-Grada").collection('UcinakMajstora');
		stariProizvodiDB			=	client.db("Poslovi-Grada").collection('magacin-proizvodi-4');
		stariMagacinUlaziDB		=	client.db("Poslovi-Grada").collection('magacin-ulazi-4');
		stariMagacinReversiDB	=	client.db("Poslovi-Grada").collection('magacin-reversi-4');


		/*var nalozi = await naloziDB.find({}).toArray();
		var izvestaji = await dnevniIzvestajiDB.find({}).toArray();
		var majstori = await majstoriDB.find({}).toArray();
		var cenovnik = await pricesDB.find({}).toArray();

		for(var i=0;i<izvestaji.length;i++){
			var izvestaj = izvestaji[i];
			delete izvestaj.vremeDolaska
    	delete izvestaj.vremeOdlaska
    	delete izvestaj.izlazak
    	delete izvestaj.prviNalog
    	delete izvestaj.odsustvo
    	delete izvestaj.komentarVremena
    	delete izvestaj.komentarKontrole
    	delete izvestaj.nagrada
    	delete izvestaj.nagradaRazlog
			for(var j=0;j<majstori.length;j++){
				if(izvestaj.majstor==majstori[j].uniqueId){
					izvestaj.majstor= majstori[j].ime;
				}
			}
			delete izvestaj._id;
			delete izvestaj.uniqueId;
			delete izvestaj.vozilo;
			delete izvestaj.kazna;
			delete izvestaj.kaznaRazlog;
			for(var j=0;j<izvestaj.nalozi.length;j++){
				var nalog = izvestaj.nalozi[j];
				nalog.ucinakMajstora = nalog.iznos;
				delete nalog.iznos;
				delete nalog.radnaJedinica;
				delete nalog.adresa;
				nalog.obracunNaloga = [];
				nalog.obracunatIznosNaloga = 0;
				for(var k=0;k<nalozi.length;k++){
					if(nalozi[k].broj==nalog.broj){
						nalog.obracunNaloga = nalozi[k].obracun;
						nalog.obracunatIznosNaloga = nalozi[k].ukupanIznos
					}
				}
				if(nalog.obracunNaloga.length==0){
					izvestaj.nalozi.splice(j,1);
					j--;
				}else{
					for(var k=0;k<nalog.obracunNaloga.length;k++){

						for(var l=0;l<cenovnik.length;l++){
							if(cenovnik[l].code==nalog.obracunNaloga[k].code){
								nalog.obracunNaloga[k].nazivStavke = cenovnik[l].name;
								nalog.obracunNaloga[k].jedinicaMere = cenovnik[l].unit;
								nalog.obracunNaloga[k].iznosPoJediniciMere = cenovnik[l].price;
							}
						}
						delete nalog.obracunNaloga[k].code;
						nalog.obracunNaloga[k].ukupanIznos = nalog.obracunNaloga[k].price;
						nalog.obracunNaloga[k].kolicina = nalog.obracunNaloga[k].quantity;
						delete nalog.obracunNaloga[k].price;
						delete nalog.obracunNaloga[k].quantity;
						delete nalog.obracunNaloga[k].priceCenovnik;
					}
				}
			}
			if(izvestaj.nalozi.length==0){
				izvestaji.splice(i,1);
				i--;
			}
		}
		fs.writeFileSync(
		    "izvestaji.json",
		    JSON.stringify(izvestaji, null, 2),
		    "utf8"
		);
		console.log("Wrote")*/

		/*var setObj = {
			$set:{
				deleted: true
			}
		}

		var response = await cuprijaMaterijalDB.updateMany({"name":""},setObj);
		console.log(response)*/

		/*var setObj = {
			$set:{
				"faktura.penal":100,
			}
		}

		var response = await naloziDB.updateMany(
			{
				"prijemnica.broj": { $ne: "" },
				"faktura.penal": 0
			},
			setObj
		);
		console.log(response)*/

		/*var proizvodi = await proizvodiDB.find({}).toArray();
		var csvString = "Sifra;Naziv;Cena\r\n";
		for(var i=0;i<proizvodi.length;i++){
			var cena = proizvodi[i].price ? proizvodi[i].price : 0;
			csvString += proizvodi[i].uniqueId+";"+proizvodi[i].name+";"+cena+"\r\n"
		}
		fs.writeFileSync("proizvodi.csv",csvString,{encoding:"utf8"});*/


		/*var nalozi = await naloziDB.find({}).toArray();//obracun
		var nalozi2024 = await nalozi2024DB.find({}).toArray();//obracun
		var nalozi2023 = await nalozi2023DB.find({}).toArray();

		var ventili = [
			{velicina:"1/2",brojVentila:0,nalozi:[],sifre:["80.01.06.017","80.01.06.049"],sifre2024:["80.01.06.001","80.01.06.033"],sifre2023:["34.02.04.001"]},
			{velicina:"3/4",brojVentila:0,nalozi:[],sifre:["80.01.06.018","80.01.06.050"],sifre2024:["80.01.06.002","80.01.06.034"],sifre2023:["34.02.04.002"]},
			{velicina:"1",brojVentila:0,nalozi:[],sifre:["80.01.06.019","80.01.06.051"],sifre2024:["80.01.06.003","80.01.06.035"],sifre2023:["34.02.04.003"]},
			{velicina:"5/4",brojVentila:0,nalozi:[],sifre:["80.01.06.020","80.01.06.052"],sifre2024:["80.01.06.004","80.01.06.036"],sifre2023:["34.02.04.004"]},
			{velicina:"6/4",brojVentila:0,nalozi:[],sifre:["80.01.06.021","80.01.06.053"],sifre2024:["80.01.06.005","80.01.06.037"],sifre2023:["34.02.04.005"]},
			{velicina:"2",brojVentila:0,nalozi:[],sifre:["80.01.06.022","80.01.06.054"],sifre2024:["80.01.06.006","80.01.06.038"],sifre2023:["34.02.04.006"]},
			{velicina:"2 1/2",brojVentila:0,nalozi:[],sifre:["80.01.06.023","80.01.06.055"],sifre2024:["80.01.06.007","80.01.06.039"],sifre2023:["34.02.04.007"]},
			{velicina:"3",brojVentila:0,nalozi:[],sifre:["80.01.06.024","80.01.06.056"],sifre2024:["80.01.06.008","80.01.06.040"],sifre2023:["34.02.04.008"]}
		];

		var ukupnoVentila = 0;
		var svegaVentila = 0;
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalog.obracun.length;j++){
				var stavka = nalog.obracun[j];
				for(var k=0;k<ventili.length;k++){
					if(ventili[k].sifre.indexOf(stavka.code)>=0){
						ventili[k].brojVentila = ventili[k].brojVentila + parseFloat(stavka.quantity);
						ukupnoVentila = ukupnoVentila + parseFloat(stavka.quantity);
					}
				}
			}
		}
		console.log("Ukupno ventila za novi ugovor: "+ukupnoVentila);
		svegaVentila = svegaVentila + ukupnoVentila;
		ukupnoVentila = 0;

		for(var i=0;i<nalozi2024.length;i++){
			var nalog = nalozi2024[i];
			for(var j=0;j<nalog.obracun.length;j++){
				var stavka = nalog.obracun[j];
				for(var k=0;k<ventili.length;k++){
					if(ventili[k].sifre2024.indexOf(stavka.code)>=0){
						ventili[k].brojVentila = ventili[k].brojVentila + parseFloat(stavka.quantity);
						ukupnoVentila = ukupnoVentila + parseFloat(stavka.quantity);
					}
				}
			}
		}
		console.log("Ukupno ventila za prethodni ugovor: "+ukupnoVentila);
		svegaVentila = svegaVentila + ukupnoVentila;
		ukupnoVentila = 0;

		for(var i=0;i<nalozi2023.length;i++){
			var nalog = nalozi2023[i];
			for(var j=0;j<nalog.fakturisanje.length;j++){
				var stavka = nalog.fakturisanje[j];
				for(var k=0;k<ventili.length;k++){
					if(ventili[k].sifre2023.indexOf(stavka.sifraArtikla)>=0){
						ventili[k].brojVentila = ventili[k].brojVentila + parseFloat(stavka.izvedenaKolicina);
						ukupnoVentila = ukupnoVentila + parseFloat(stavka.izvedenaKolicina);
					}
				}
			}
		}
		console.log("Ukupno ventila za ugovor 2023: "+ukupnoVentila);
		console.log("---------------------------------")
		svegaVentila = svegaVentila + ukupnoVentila;
		for(var i=0;i<ventili.length;i++){
			console.log(ventili[i].velicina)
			console.log("  " + ventili[i].brojVentila)
			console.log("------------------")
		}
		console.log("SVEGA VENTILA: "+svegaVentila)
		console.log("DONE")*/

		/*var setObj = {$set:{
			stanje: 0,
			datumPopisa: "06.03.2026",
			datetimePopisa: 1772755200000
		}};
		var response = await cuprijaMaterijalDB.updateMany({},setObj)
		console.log(response)*/

		/*function extractItems(csvText) {
		  var lines = csvText.split('\n');
		  var result = [];

		  for (var i = 0; i < lines.length; i++) {
		    var line = lines[i].trim();
		    if (!line) continue;

		    var lastComma = line.lastIndexOf(',');
		    if (lastComma === -1) continue;

		    var name = line.substring(0, lastComma).trim();
		    var unit = line.substring(lastComma + 1).trim();

		    // remove surrounding quotes if present
		    if (name.startsWith('"') && name.endsWith('"')) {
		      name = name.substring(1, name.length - 1);
		    }

		    result.push({
		      name: name,
		      unit: unit
		    });
		  }

		  return result;
		}

		var items = extractItems(fs.readFileSync("cuprijaMaterijal.csv",{encoding:"utf8"}));
		for(var i=0;i<items.length;i++){
			items[i].uniqueId = generateId(8);
			items[i].code = eval(i+1).toString().padStart(5,"0");
			console.log(items[i].unit)
		}
		var response = await cuprijaMaterijalDB.insertMany(items);
		console.log(response)*/

		/*nalozi2023DB.find({}).toArray()
		.then((nalozi)=>{
			var naloziToExport = [];
			var odNaloga = 1834;
			var doNaloga = 3201;
			var brojeviFaktura = []
			for(var i=1834;i<=3201;i++){
				var json = {};
				json.broj = i;
				json.nalog = {};
				brojeviFaktura.push(json);
			}

			for(var i=0;i<brojeviFaktura.length;i++){
				for(var j=0;j<nalozi.length;j++){
					if(nalozi[j].brojFakture){
						if(nalozi[j].brojFakture.includes("/2024")){
							if(brojeviFaktura[i].broj==Number(nalozi[j].brojFakture.toLowerCase().split("/")[0].split("s-")[1])){
								brojeviFaktura[i].nalog = JSON.parse(JSON.stringify(nalozi[j]));
								break;
							}
						}
					}
				}
			}


			var ukupanIznos = 0;
			var osnovica = 0;
			var neoporezivo = 0;
			var csvString = "Broj fakture;Broj Naloga;Iznos Naloga;Pdv\r\n";
			for(var i=0;i<brojeviFaktura.length;i++){
				var iznosNaloga = parseFloat(brojeviFaktura[i].nalog.ukupanIznos);
				if(isNaN(iznosNaloga)){
					console.log("NEDEFINISAN IZNOS!!!!")
				}else{
					ukupanIznos = ukupanIznos + iznosNaloga;
					var pdv = 0;
					if(iznosNaloga<500000){
						osnovica = osnovica + iznosNaloga;
						pdv = iznosNaloga*0.2;
					}else{
						neoporezivo = neoporezivo + iznosNaloga;
					}
				}
				csvString += brojeviFaktura[i].nalog.brojFakture +";"+ brojeviFaktura[i].nalog.broj +";"+brojeviFaktura[i].nalog.ukupanIznos+";"+pdv+"\r\n";
			}

			console.log("Ukupan iznos: " + brojSaRazmacima(ukupanIznos))
			console.log("Osnovica: " + brojSaRazmacima(osnovica))
			console.log("Neoporezivo: " + brojSaRazmacima(neoporezivo))
			fs.writeFileSync("./februar2024.csv",csvString,{encoding:"utf8"});
			console.log("Wrote file")

		})
		.catch((error)=>{
			console.log(error)
		})*/

		/*stariCenovnikDB.find({}).toArray()
		.then((stariCenovnik)=>{
			var csvString = "Stavka;Cena\r\n";
			for(var i=0;i<stariCenovnik.length;i++){
				csvString += stariCenovnik[i].name +";"+stariCenovnik[i].price+"\r\n"
			}
			fs.writeFileSync("./stariCenovnik.csv",csvString,{encoding:"utf8"});
			console.log("Wrote file");
		})
		.catch((error)=>{
			console.log(error)
		})

		pricesDB.find({}).toArray()
		.then((stariCenovnik)=>{
			var csvString = "Stavka;Cena\r\n";
			for(var i=0;i<stariCenovnik.length;i++){
				csvString += stariCenovnik[i].name +";"+stariCenovnik[i].price+"\r\n"
			}
			fs.writeFileSync("./cenovnik.csv",csvString,{encoding:"utf8"});
			console.log("Wrote file");
		})
		.catch((error)=>{
			console.log(error)
		})*/

		navigacijaInfo = await navigacijaInfoDB.find({}).toArray();
		console.log("Navigacija inicijalizovana");		
		cenovnik = await pricesDB.find({}).toArray();
		cenovnik2024 = await prices2024DB.find({}).toArray();
		stariCenovnik = await stariCenovnikDB.find({}).toArray()
		cenovnikHigh = await pricesHighDB.find({}).toArray()
		cenovnikHigh2024 = await pricesHigh2024DB.find({}).toArray()
		cenovnikLow = await pricesLowDB.find({}).toArray();
		console.log("Cenovnici inicijalizovani");

		var registerFinansijskiDashboard = require(
		    "./dashboard-izvestaji/dashboardIzvestaji"
		);

		registerFinansijskiDashboard(server, {
		    naloziDB: naloziDB,
		    magacinReversiDB: magacinReversiDB,
		    proizvodiDB: proizvodiDB,
		    checkInMajstoraDB: checkInMajstoraDB,
		    majstoriDB: majstoriDB,
		    naloziTrecihLicaDB: naloziTrecihLicaDB,

		    getCenovnik: function () {
		        return cenovnik;
		    },

		    getPodizvodjaci: function () {
		        return podizvodjaci;
		    },

		    getRadneJedinice: function () {
		        return radneJedinice;
		    },

		    getIstok: function () {
		        return istok;
		    },

		    getZapad: function () {
		        return zapad;
		    },

		    getDateAsStringForDisplay: getDateAsStringForDisplay,
		    getDateAsStringForInputObject: getDateAsStringForInputObject,

		    getToken: function () {
		        return process.env.DASHBOARD_API_TOKEN;
		    },

		    logError: logError
		});

		/*var csvString = "Sifra;Naziv;Jedinica;Cena\r\n"
		for(var i=0;i<cenovnikHigh.length;i++){
			csvString += cenovnikHigh[i].code+";"+cenovnikHigh[i].name+";"+cenovnikHigh[i].unit+";"+cenovnikHigh[i].price+"\r\n";
		}
		fs.writeFileSync("cenovnikPodizvodjaca.csv",csvString,{encoding:"utf8"});
		console.log("Wrote file")*/

		/*var cenovnikPodizvodjaca = await pricesDB.find({}).toArray();
		for(var i=0;i<cenovnikPodizvodjaca.length;i++){
			cenovnikPodizvodjaca[i].price = "???";
			//console.log(cenovnikPodizvodjaca[i].code)
		}

		console.log("***************************************************************************************");
		console.log("***************************************************************************************");
		console.log("***************************************************************************************");
		console.log("***************************************************************************************");
		console.log("***************************************************************************************");
		var stringArray = fs.readFileSync("podizvodjaci.csv",{encoding:"utf8"}).split("\r\n");
		for(var i=0;i<stringArray.length;i++){
			var array = smartSplitCSVLine(stringArray[i]);
			for(var j=0;j<cenovnikPodizvodjaca.length;j++){
				if(cenovnikPodizvodjaca[j].code==array[0]){
					//console.log(array[0])
					cenovnikPodizvodjaca[j].price = parseFloat(array[1].replace(/,/g, ''));
				}
			}

		}
		var counter = 0;
		for(var i=0;i<cenovnikPodizvodjaca.length;i++){
			if(cenovnikPodizvodjaca[i].price=="???"){
				//console.log(cenovnikPodizvodjaca[i])
				counter++;
				if(isNaN(cenovnikPodizvodjaca[i].price)){
					console.log("Problem: ")
					console.log(cenovnikPodizvodjaca[i])
				}
			}
		}
		console.log("DONE")
		var response = await pricesHighDB.insertMany(cenovnikPodizvodjaca);
		console.log(response)*/

		//var response = await pricesHighDB.insertMany(toInsert);
		//console.log(response);

		/*var stringArray = fs.readFileSync("noviCenovnik.csv",{encoding:"utf8"}).split("\r\n");
		var toInsert = [];
		for(var i=0;i<stringArray.length;i++){
			var array = smartSplitCSVLine(stringArray[i]);
			var json = {};
			//code,name,unit,price
			json.code = array[1];
			json.name = array[2];
			json.unit = array[3];
			json.price = parseFloat(array[4].replace(/,/g, ''));
			json.marker = 2;
			toInsert.push(json);
		}
		var response = await pricesDB.insertMany(toInsert);
		console.log(response);*/

		

		/*var nalozi2024 = await nalozi2024DB.find({"digitalizacija.stambeno.vik":"VIK 2025"}).toArray();
		var brojeviNaloga = []
		for(var i=0;i<nalozi2024.length;i++){
			brojeviNaloga.push(nalozi2024[i].broj)
		}
		var response = await nalozi2024DB.deleteMany({broj:{$in:brojeviNaloga}});
		console.log(response)*/
		

		/*proizvodiDB.find({}).toArray()
		.then((proizvodi)=>{
			proizvodi.sort((a, b) => {
			  const aParts = a.code.split('.').map(Number);
			  const bParts = b.code.split('.').map(Number);
			  
			  for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
			    const aPart = aParts[i] || 0;
			    const bPart = bParts[i] || 0;
			    if (aPart !== bPart) {
			      return aPart - bPart;
			    }
			  }
			  return 0;
			});
			var csvString = "Sifra,Naziv\r\n";
			for(var i=0;i<proizvodi.length;i++){
				csvString += proizvodi[i].code +","+proizvodi[i].name+"\r\n";
			}
			fs.writeFileSync("magacin.csv",csvString,{encoding:"utf8"});
			console.log("Wrote file");
		})
		.catch((error)=>{
			console.log(error)
		})*/
		
		/*var magacinCsv = fs.readFileSync("./magacin.csv",{encoding:"utf8"});
		var magacinCsvArray = magacinCsv.split("\r\n");
		magacinCsvArray.splice(0,1);
		var itemsArray = [];
		for(var i=0;i<magacinCsvArray.length;i++){
			var itemArray = magacinCsvArray[i].split(";");
			if(itemArray[2]!=""){
				if(itemArray[2].startsWith("80")){
					var codesArray = itemArray[2].split(/\s+/).filter(code => code.trim() !== "");
					var json = {};
					json.magacinCode = itemArray[0];
					json.codes = codesArray;
					itemsArray.push(json);
				}
				
			}
		}


		async function updateItems(itemsArray, proizvodiDB) {
		    for (const value of itemsArray) {
		        const setObj = { $set: { codes: value.codes } };
		        const result = await proizvodiDB.updateOne({ code: value.magacinCode }, setObj);
		        console.log(result);
		    }
		}

		updateItems(itemsArray, proizvodiDB)
    .then(() => console.log("All updates complete"))
    .catch(err => console.error("Error updating items:", err));*/




		//ZA KNJIGOVODJU

		/*naloziDB.find({}).toArray()
		.then((nalozi)=>{
			var naloziToExport = [];
			var month = "12"
			for(var i=0;i<nalozi.length;i++){
				if(nalozi[i].faktura.broj){
					if(nalozi[i].faktura.broj.length>3){
						if(nalozi[i].prijemnica.datum.datum.includes("."+month+".2024")){
							naloziToExport.push(nalozi[i])
						}
					}
					
				}
			}

			for(var i=0;i<naloziToExport.length;i++){
				if(naloziToExport[i].prijemnica.datum.datum){
					if(naloziToExport[i].prijemnica.datum.datum.length>3){
						var dateElements = naloziToExport[i].prijemnica.datum.datum.split(".");
						naloziToExport[i].sorting = new Date(dateElements[2]+"-"+dateElements[1]+"-"+dateElements[0]).getTime();
					}
				}
			}

			naloziToExport.sort((a, b) => parseFloat(b.sorting) - parseFloat(a.sorting));

			var problemNalozi = [];

			var csvString = "Datum,Broj Fakture,Konto,Stranka,Prazno,Prazno,Datum,Datum,Prazno,Prazno,Duguje,Potrazuje,Prazno,Prazno\r\n";
			for(var i=0;i<naloziToExport.length;i++){
				var iznosBezPDVa = parseFloat(naloziToExport[i].ukupanIznos)*0.675;
				if(!isNaN(iznosBezPDVa)){
					if(iznosBezPDVa<500000){
						var iznosPDV = iznosBezPDVa*0.2;
						var iznosSaPDVom = iznosBezPDVa*1.2;
						var datumPDV = "";
						if(naloziToExport[i].prijemnica.datum.datum){
							if(naloziToExport[i].prijemnica.datum.datum.length>3){
								datumPDV = naloziToExport[i].prijemnica.datum.datum;
								csvString+=datumPDV+","+naloziToExport[i].faktura.broj+",2040,1,,,"+datumPDV+","+datumPDV+",,,"+iznosSaPDVom+",,,,\r\n";
								csvString+=datumPDV+","+naloziToExport[i].faktura.broj+",6142,,,,"+datumPDV+","+datumPDV+",,,,"+iznosBezPDVa+",,,\r\n";
								csvString+=datumPDV+","+naloziToExport[i].faktura.broj+",4700,,,,"+datumPDV+","+datumPDV+",,,,"+iznosPDV+",,,\r\n";
							}else{
								naloziToExport[i].problem = "Nema polja definisan datum prometa";
								problemNalozi.push(naloziToExport[i])
							}
						}
					}else if(iznosBezPDVa==0){
						naloziToExport[i].problem = "Iznos naloga je nula";
						problemNalozi.push(naloziToExport[i]);
					}else{
						naloziToExport[i].problem = "Iznos preko pola miliona";
						problemNalozi.push(naloziToExport[i]);
					}
				}else{
					naloziToExport[i].problem = "Nedefinisan iznos";
					problemNalozi.push(naloziToExport[i]);
				}
			}
			for(var i=0;i<problemNalozi.length;i++){
				csvString+="NAPOMENA:"+",Broj fakture: "+problemNalozi[i].faktura.broj+",Broj naloga: "+problemNalozi[i].broj+",Problem: "+problemNalozi[i].problem+", , , , , , , , , , ,\r\n";
			}
			fs.writeFileSync("./Minimax-"+month+"-2024.csv",csvString,"utf8");
			console.log("Written ")
		})
		.catch((error)=>{
			console.log(error)
		})*/















		//ZA PREMIJUS

		/*var nalozi = await naloziDB.find({}).toArray();
		var nalozi2024 = await nalozi2024DB.find({}).toArray();
		for(var i=0;i<nalozi2024.length;i++){
			nalozi.push(nalozi2024[i])
		}
		var hmNalozi = await client.db("Hausmajstor").collection('Nalozi').find({}).toArray();
		for(var i=0;i<hmNalozi.length;i++){
			//hmNalozi.vrstaRada = "HAUSMAJSTOR"
			nalozi.push(hmNalozi[i])
		}

		var naloziToExport = [];
		var month = 7;
		for(var i=0;i<nalozi.length;i++){
			if(nalozi[i].faktura.broj){
				if(nalozi[i].faktura.broj.length>3){
					if(nalozi[i].prijemnica.datum.datum.includes("."+month.toString().padStart(2,'0')+".2026")){
						naloziToExport.push(nalozi[i])
					}
				}
			}
		}

		for(var i=0;i<naloziToExport.length;i++){
			if(naloziToExport[i].prijemnica.datum.datum){
				if(naloziToExport[i].prijemnica.datum.datum.length>3){
					var dateElements = naloziToExport[i].prijemnica.datum.datum.split(".");
					naloziToExport[i].sorting = new Date(dateElements[2]+"-"+dateElements[1]+"-"+dateElements[0]).getTime();
				}
			}
		}

		naloziToExport.sort((a, b) => parseFloat(b.sorting) - parseFloat(a.sorting));

		var problemNalozi = [];

		var csvString = "Broj Fakture;Datum PDV;Iznos/Osnovica;Penal;PDV;Iznos sa penalom i PDV;PG Iznos/Osnovica;PG PDV;PG Penal;PG Iznos sa PDVom;Vrsta Naloga\r\n";
		for(var i=0;i<naloziToExport.length;i++){
			var osnovica = parseFloat(naloziToExport[i].ukupanIznos);
			var iznosPenala = eval(osnovica* (100 - naloziToExport[i].faktura.penal)/100);
			var pdv = osnovica<=500000 ? osnovica*0.2 : 0;
			var iznosSaPenalomIPdv = osnovica + pdv - iznosPenala;
			var umanjenje = naloziToExport[i].vrstaRada=="HAUSMAJSTOR" ? 1 : 0.675;
			var pgOsnovica = osnovica * umanjenje;
			var pgPdv = pgOsnovica <=500000 ? pgOsnovica*0.2 : 0;
			var pgPenal = iznosPenala;
			var pgIznosSaPDVom = pgOsnovica + pgPdv - pgPenal;

			if(!isNaN(osnovica)){
				datumPDV = naloziToExport[i].prijemnica.datum.datum;
				csvString += naloziToExport[i].faktura.broj + ";" + datumPDV + ";" + osnovica.toFixed(2) + ";" + iznosPenala.toFixed(2) + ";" + pdv.toFixed(2) + ";" + iznosSaPenalomIPdv.toFixed(2) + ";" +pgOsnovica.toFixed(2) + ";" + pgPdv.toFixed(2) + ";" + pgPenal.toFixed(2) + ";" + pgIznosSaPDVom.toFixed(2) + ";" + naloziToExport[i].vrstaRada + "\r\n"
				
				//csvString += naloziToExport[i].faktura.broj + "," +datumPDV+ "," + iznosBezPDVa + "," + pdv + "," + iznosSaPDVom+"\r\n";
				if(osnovica==0){
					naloziToExport[i].problem = "Iznos naloga je nula";
					console.log(naloziToExport[i].broj)
					console.log("Nula")
					problemNalozi.push(naloziToExport[i]);
				}
			}else{
				naloziToExport[i].problem = "Nedefinisan iznos";
				console.log("Nema iznos");
				problemNalozi.push(naloziToExport[i]);
			}
		}
		for(var i=0;i<problemNalozi.length;i++){
			csvString+="NAPOMENA:"+",Broj fakture: "+problemNalozi[i].faktura.broj+" , Broj naloga: "+problemNalozi[i].broj+",Problem: "+problemNalozi[i].problem+", \r\n";
		}
		fs.writeFileSync("./PG-Premijus-"+month+"-2026.csv",csvString,"utf8");
		console.log("Written Premijus")*/


		/*var nalozi = await naloziDB.find({}).toArray();
		var nalozi2024 = await nalozi2024DB.find({}).toArray();
		for(var i=0;i<nalozi2024.length;i++){
			nalozi.push(nalozi2024[i])
		}
		var hmNalozi = await client.db("Hausmajstor").collection('Nalozi').find({}).toArray();
		for(var i=0;i<hmNalozi.length;i++){
			//hmNalozi.vrstaRada = "HAUSMAJSTOR"
			nalozi.push(hmNalozi[i])
		}

		var naloziToExport = [];
		var month = 3;
		for(var i=0;i<nalozi.length;i++){
			if(nalozi[i].faktura.broj){
				if(nalozi[i].faktura.broj.length>3){
					if(nalozi[i].prijemnica.datum.datum.includes("."+month.toString().padStart(2,'0')+".2026")){
						naloziToExport.push(nalozi[i])
					}
				}
			}
		}

		for(var i=0;i<naloziToExport.length;i++){
			if(naloziToExport[i].prijemnica.datum.datum){
				if(naloziToExport[i].prijemnica.datum.datum.length>3){
					var dateElements = naloziToExport[i].prijemnica.datum.datum.split(".");
					naloziToExport[i].sorting = new Date(dateElements[2]+"-"+dateElements[1]+"-"+dateElements[0]).getTime();
				}
			}
		}

		naloziToExport.sort((a, b) => parseFloat(b.sorting) - parseFloat(a.sorting));

		var problemNalozi = [];

		var csvString = "Broj Fakture;Datum PDV;Iznos/Osnovica;Penal;PDV;Iznos sa penalom i PDV;PG Iznos/Osnovica;PG PDV;PG Penal;PG Iznos sa PDVom;Vrsta Naloga\r\n";
		for(var i=0;i<naloziToExport.length;i++){
			var osnovica = parseFloat(naloziToExport[i].ukupanIznos);
			var iznosPenala = eval(osnovica* (100 - naloziToExport[i].faktura.penal)/100);
			var pdv = osnovica<=500000 ? osnovica*0.2 : 0;
			var iznosSaPenalomIPdv = osnovica + pdv - iznosPenala;
			var umanjenje = naloziToExport[i].vrstaRada=="HAUSMAJSTOR" ? 1 : 0.675;
			var pgOsnovica = osnovica * umanjenje;
			var pgPdv = pgOsnovica <=500000 ? pgOsnovica*0.2 : 0;
			var pgPenal = iznosPenala;
			var pgIznosSaPDVom = pgOsnovica + pgPdv - pgPenal;

			if(!isNaN(osnovica)){
				datumPDV = naloziToExport[i].prijemnica.datum.datum;
				csvString += naloziToExport[i].faktura.broj + ";" + datumPDV + ";" + osnovica.toFixed(2) + ";" + iznosPenala.toFixed(2) + ";" + pdv.toFixed(2) + ";" + iznosSaPenalomIPdv.toFixed(2) + ";" +pgOsnovica.toFixed(2) + ";" + pgPdv.toFixed(2) + ";" + pgPenal.toFixed(2) + ";" + pgIznosSaPDVom.toFixed(2) + ";" + naloziToExport[i].vrstaRada + "\r\n"
				
				//csvString += naloziToExport[i].faktura.broj + "," +datumPDV+ "," + iznosBezPDVa + "," + pdv + "," + iznosSaPDVom+"\r\n";
				if(osnovica==0){
					naloziToExport[i].problem = "Iznos naloga je nula";
					console.log(naloziToExport[i].broj)
					console.log("Nula")
					problemNalozi.push(naloziToExport[i]);
				}
			}else{
				naloziToExport[i].problem = "Nedefinisan iznos";
				console.log("Nema iznos");
				problemNalozi.push(naloziToExport[i]);
			}
		}
		for(var i=0;i<problemNalozi.length;i++){
			csvString+="NAPOMENA:"+",Broj fakture: "+problemNalozi[i].faktura.broj+" , Broj naloga: "+problemNalozi[i].broj+",Problem: "+problemNalozi[i].problem+", \r\n";
		}
		fs.writeFileSync("./PG-Premijus-"+month+"-2026.csv",csvString,"utf8");
		console.log("Written Premijus")*/

		//ZA PREMIJUS Godisnje

		/*var nalozi = await naloziDB.find({}).toArray();
		var nalozi2024 = await nalozi2024DB.find({}).toArray();
		for(var i=0;i<nalozi2024.length;i++){
			nalozi.push(nalozi2024[i])
		}
		var hmNalozi = await client.db("Hausmajstor").collection('Nalozi').find({}).toArray();
		for(var i=0;i<hmNalozi.length;i++){
			//hmNalozi.vrstaRada = "HAUSMAJSTOR"
			nalozi.push(hmNalozi[i])
		}

		var naloziToExport = [];
		var month = 3;
		for(var i=0;i<nalozi.length;i++){
			if(nalozi[i].faktura.broj){
				if(nalozi[i].faktura.broj.length>3){
					if(nalozi[i].prijemnica.datum.datum.includes(".2025")){
						naloziToExport.push(nalozi[i])
					}
				}
			}
		}

		for(var i=0;i<naloziToExport.length;i++){
			if(naloziToExport[i].prijemnica.datum.datum){
				if(naloziToExport[i].prijemnica.datum.datum.length>3){
					var dateElements = naloziToExport[i].prijemnica.datum.datum.split(".");
					naloziToExport[i].sorting = new Date(dateElements[2]+"-"+dateElements[1]+"-"+dateElements[0]).getTime();
				}
			}
		}

		naloziToExport.sort((a, b) => parseFloat(b.sorting) - parseFloat(a.sorting));

		var problemNalozi = [];

		var csvString = "Broj Fakture;Samo Broj;Datum PDV;Iznos/Osnovica;Penal;PDV;Iznos sa penalom i PDV;PG Iznos/Osnovica;PG PDV;PG Penal;PG Iznos sa PDVom;Vrsta Naloga;Mesec\r\n";
		for(var i=0;i<naloziToExport.length;i++){
			var osnovica = parseFloat(naloziToExport[i].ukupanIznos);
			var iznosPenala = eval(osnovica* (100 - naloziToExport[i].faktura.penal)/100);
			var pdv = osnovica<=500000 ? osnovica*0.2 : 0;
			var iznosSaPenalomIPdv = osnovica + pdv - iznosPenala;
			var umanjenje = naloziToExport[i].vrstaRada=="HAUSMAJSTOR" ? 1 : 0.675;
			var pgOsnovica = osnovica * umanjenje;
			var pgPdv = pgOsnovica <=500000 ? pgOsnovica*0.2 : 0;
			var pgPenal = iznosPenala;
			var pgIznosSaPDVom = pgOsnovica + pgPdv - pgPenal;

			if(!isNaN(osnovica)){
				datumPDV = naloziToExport[i].prijemnica.datum.datum;
				var mesecString = naloziToExport[i].prijemnica.datum.datum.split(".")[1]+"."+naloziToExport[i].prijemnica.datum.datum.split(".")[2];
				csvString += naloziToExport[i].faktura.broj + ";" +naloziToExport[i].faktura.samoBroj+";"+ datumPDV + ";" + osnovica.toFixed(2) + ";" + iznosPenala.toFixed(2) + ";" + pdv.toFixed(2) + ";" + iznosSaPenalomIPdv.toFixed(2) + ";" +pgOsnovica.toFixed(2) + ";" + pgPdv.toFixed(2) + ";" + pgPenal.toFixed(2) + ";" + pgIznosSaPDVom.toFixed(2) + ";" + naloziToExport[i].vrstaRada + ";"+mesecString+"\r\n"
				
				//csvString += naloziToExport[i].faktura.broj + "," +datumPDV+ "," + iznosBezPDVa + "," + pdv + "," + iznosSaPDVom+"\r\n";
				if(osnovica==0){
					naloziToExport[i].problem = "Iznos naloga je nula";
					console.log(naloziToExport[i].broj)
					console.log("Nula")
					problemNalozi.push(naloziToExport[i]);
				}
			}else{
				naloziToExport[i].problem = "Nedefinisan iznos";
				console.log("Nema iznos");
				problemNalozi.push(naloziToExport[i]);
			}
		}
		for(var i=0;i<problemNalozi.length;i++){
			csvString+="NAPOMENA:"+",Broj fakture: "+problemNalozi[i].faktura.broj+" , Broj naloga: "+problemNalozi[i].broj+",Problem: "+problemNalozi[i].problem+", \r\n";
		}
		fs.writeFileSync("./PG-Premijus-2025.csv",csvString,"utf8");
		console.log("Written Premijus")*/







		/*naloziDB.find({}).toArray()
		.then((nalozi)=>{
			var naloziToExport = [];
			var month = 5;
			for(var i=0;i<nalozi.length;i++){
				if(nalozi[i].faktura.broj){
					if(nalozi[i].faktura.broj.length>3){
						if(nalozi[i].prijemnica.datum.datum.includes("."+month.toString().padStart(2,'0')+".2025")){
							naloziToExport.push(nalozi[i])
						}
					}
					
				}
			}

			for(var i=0;i<naloziToExport.length;i++){
				if(naloziToExport[i].prijemnica.datum.datum){
					if(naloziToExport[i].prijemnica.datum.datum.length>3){
						var dateElements = naloziToExport[i].prijemnica.datum.datum.split(".");
						naloziToExport[i].sorting = new Date(dateElements[2]+"-"+dateElements[1]+"-"+dateElements[0]).getTime();
					}
				}
			}

			naloziToExport.sort((a, b) => parseFloat(b.sorting) - parseFloat(a.sorting));

			var problemNalozi = [];

			var csvString = "Broj Fakture,Datum PDV,Iznos/Osnovica,Penal,PDV,Iznos sa penalom i PDV,PG Iznos/Osnovica,PG PDV,PG Penal,PG Iznos sa PDVom\r\n";
			for(var i=0;i<naloziToExport.length;i++){
				var osnovica = parseFloat(naloziToExport[i].ukupanIznos);
				var iznosPenala = eval(osnovica* (100 - naloziToExport[i].faktura.penal)/100);
				var pdv = osnovica<=500000 ? osnovica*0.2 : 0;
				var iznosSaPenalomIPdv = osnovica + pdv - iznosPenala;
				var pgOsnovica = osnovica * 0.675;
				var pgPdv = pgOsnovica <=500000 ? pgOsnovica*0.2 : 0;
				var pgPenal = iznosPenala;
				var pgIznosSaPDVom = pgOsnovica + pgPdv - pgPenal;

				if(!isNaN(osnovica)){
					datumPDV = naloziToExport[i].prijemnica.datum.datum;
					csvString += naloziToExport[i].faktura.broj + "," + datumPDV + "," + osnovica.toFixed(2) + "," + iznosPenala.toFixed(2) + "," + pdv.toFixed(2) + "," + iznosSaPenalomIPdv.toFixed(2) + "," +pgOsnovica.toFixed(2) + "," + pgPdv.toFixed(2) + "," + pgPenal.toFixed(2) + "," + pgIznosSaPDVom.toFixed(2) + "\r\n"
					
					//csvString += naloziToExport[i].faktura.broj + "," +datumPDV+ "," + iznosBezPDVa + "," + pdv + "," + iznosSaPDVom+"\r\n";
					if(osnovica==0){
						naloziToExport[i].problem = "Iznos naloga je nula";
						console.log(naloziToExport[i].broj)
						console.log("Nula")
						problemNalozi.push(naloziToExport[i]);
					}
				}else{
					naloziToExport[i].problem = "Nedefinisan iznos";
					console.log("Nema iznos");
					problemNalozi.push(naloziToExport[i]);
				}
			}
			for(var i=0;i<problemNalozi.length;i++){
				csvString+="NAPOMENA:"+",Broj fakture: "+problemNalozi[i].faktura.broj+" , Broj naloga: "+problemNalozi[i].broj+",Problem: "+problemNalozi[i].problem+", \r\n";
			}
			fs.writeFileSync("./PG-Premijus-"+month+"-2025.csv",csvString,"utf8");
			console.log("Written Premijus")
		})
		.catch((error)=>{
			console.log(error)
		})*/






		/*
			crpljenje 35.04.16.017, 35.04.16.006, 35.04.16.012, 35.04.16.013
			lift 35.04.16.005, 35.04.16.010
			odgusenje 35.03.14.001, 35.03.14.007, 35.03.14.005
		*/
		/*naloziDB.find({}).toArray()
		.then((nalozi)=>{
			var meseci = [{ime:"Mart 2024",nalozi:0,odgusenja:0,crpljenja:0,str:"03.2024"},{ime:"April 2024",nalozi:0,odgusenja:0,crpljenja:0,str:"04.2024"},{ime:"Maj 2024",nalozi:0,odgusenja:0,crpljenja:0,str:"05.2024"},{ime:"Jun 2024",nalozi:0,odgusenja:0,crpljenja:0,str:"06.2024"},{ime:"Jul 2024",nalozi:0,odgusenja:0,crpljenja:0,str:"07.2024"},{ime:"Avgust 2024",nalozi:0,odgusenja:0,crpljenja:0,str:"08.2024"},{ime:"Septembar 2024",nalozi:0,odgusenja:0,crpljenja:0,str:"09.2024"}];
			//Stari Hermina
			//mart do januar
			for(var i=0;i<nalozi.length;i++){
				for(var j=0;j<meseci.length;j++){
					if(nalozi[i].datum.datum.includes(meseci[j].str)){
						meseci[j].nalozi++;

						var odgusenje = false;
						for(var k=0;k<nalozi[i].obracun.length;k++){
							//80.02.09.001, 80.02.09.002, 80.02.09.004
							if(nalozi[i].obracun[k].code=="80.02.09.005" || nalozi[i].obracun[k].code=="80.02.09.001" || nalozi[i].obracun[k].code=="80.02.09.002" || nalozi[i].obracun[k].code=="80.02.09.004"){
								odgusenje = true;
								meseci[j].odgusenja++;
								break;
							}
						}

						var crpljenje = false;
						for(var k=0;k<nalozi[i].obracun.length;k++){
							//80.02.09.010,011,012,
							if(nalozi[i].obracun[k].code=="80.02.09.019" || nalozi[i].obracun[k].code=="80.02.09.010" || nalozi[i].obracun[k].code=="80.02.09.011" || nalozi[i].obracun[k].code=="80.02.09.012"){
									crpljenje = true;
									meseci[j].crpljenja++;
									break;
							}
						}

						var lift = false;
						for(var k=0;k<nalozi[i].obracun.length;k++){
							if(nalozi[i].obracun[k].code=="80.02.09.009"){
									lift = true;
									meseci[j].crpljenja++;
							}
						}
					}
				}
			}
			console.log(meseci);

			nalozi2023DB.find({}).toArray()
			.then((stariNalozi)=>{
				var meseciStari = [{ime:"Mart 2023",nalozi:0,odgusenja:0,crpljenja:0,str:"03.2023"},{ime:"April 2023",nalozi:0,odgusenja:0,crpljenja:0,str:"04.2023"},{ime:"Maj 2023",nalozi:0,odgusenja:0,crpljenja:0,str:"05.2023"},{ime:"Jun 2023",nalozi:0,odgusenja:0,crpljenja:0,str:"06.2023"},{ime:"Jul 2023",nalozi:0,odgusenja:0,crpljenja:0,str:"07.2023"},{ime:"Avgust 2023",nalozi:0,odgusenja:0,crpljenja:0,str:"08.2023"},{ime:"Septembar 2023",nalozi:0,odgusenja:0,crpljenja:0,str:"09.2023"}];
				for(var i=0;i<stariNalozi.length;i++){
					for(var j=0;j<meseciStari.length;j++){
						if(stariNalozi[i].datum.includes(meseciStari[j].str)){
							meseciStari[j].nalozi++;
							var odgusenje = false;
							for(var k=0;k<stariNalozi[i].fakturisanje.length;k++){
								//35.03.14.001, 35.03.14.007, 35.03.14.005
								if(stariNalozi[i].fakturisanje[k].sifraArtikla == "35.03.14.001" || stariNalozi[i].fakturisanje[k].sifraArtikla == "35.03.14.007" || stariNalozi[i].fakturisanje[k].sifraArtikla == "35.03.14.005"){
									odgusnje = true;
									meseciStari[j].odgusenja++;
									break;
								}
							}

							var crpljenje = false;
							for(var k=0;k<stariNalozi[i].fakturisanje.length;k++){
								//35.04.16.017, 35.04.16.006, 35.04.16.012, 35.04.16.013
								if(stariNalozi[i].fakturisanje[k].sifraArtikla == "35.04.16.017" || stariNalozi[i].fakturisanje[k].sifraArtikla == "35.04.16.006" || stariNalozi[i].fakturisanje[k].sifraArtikla == "35.04.16.012" || stariNalozi[i].fakturisanje[k].sifraArtikla == "35.04.16.013"){
									crpljenje = true;
									meseciStari[j].crpljenja++;
									break;
								}
							}

							var lift = false;
							for(var k=0;k<stariNalozi[i].fakturisanje.length;k++){
								//35.04.16.005, 35.04.16.010
								if(stariNalozi[i].fakturisanje[k].sifraArtikla == "35.04.16.005" || stariNalozi[i].fakturisanje[k].sifraArtikla == "35.04.16.010"){
									lift = true;
									meseciStari[j].crpljenja++;
									break
								}
							}
						}
						



					}
				}
				console.log("------------------------------------");
				console.log("STARI UGOVOR");
				console.log(meseciStari);
			})

		})
		.catch((error)=>{
			console.log(error)
		})*/


		/*naloziDB.find({majstor:{$in:podizvodjaci},statusNaloga:{$in:["Spreman za fakturisanje","Fakturisan"]}}).toArray()
		.then((nalozi)=>{
			var naloziToShow = []
			var ukupnaSuma = 0;
			var ukupnoNaloga = 0;
			var Oktobar28 = 1730073600000;
			var Novembar30 = 1732924800000;
			for(var i=0;i<nalozi.length;i++){
				if(nalozi[i].datum.datetime>Oktobar28 && nalozi[i].datum.datetime<Novembar30){
					naloziToShow.push(nalozi[i])
				}
			}

			for(var i=0;i<naloziToShow.length;i++){
				//console.log(naloziToShow[i].ukupanIznos)
				ukupnaSuma = ukupnaSuma + parseFloat(naloziToShow[i].ukupanIznos);
				ukupnoNaloga++;
			}

			console.log("Iznos PG:" + brojSaRazmacima(ukupnaSuma));
			console.log("Broj naloga:" + ukupnoNaloga);
		})
		.catch((error)=>{
			console.log(error);
		})*/



		/*naloziDB.find({}).toArray()
		.then((nalozi)=>{
			var naloziToExport = [];
			var dateStart = new Date("2025-03-01");
			var dateEnd = new Date("2025-04-16");
			var sifre = ["80.02.09.001","80.02.09.002","80.02.09.005","80.02.10.007","80.02.09.022","80.02.09.020","80.02.09.021"];
			for(var i=0;i<nalozi.length;i++){
				var odlazak = false;
				if(Number(nalozi[i].datum.datetime)>dateStart.getTime() && Number(nalozi[i].datum.datetime)<dateEnd.getTime()){
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(nalozi[i].obracun[j].code=="80.04.01.002"){
							odlazak=true;
							break;
						}
					}

					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifre.indexOf(nalozi[i].obracun[j].code)>=0 && odlazak==true){
							naloziToExport.push(nalozi[i]);
							break;
						}
					}
				}
			}
			var csvString = "Broj Naloga,Datum,Radna Jedinica,Adresa,Status,Iznos\r\n";
			for(var i=0;i<naloziToExport.length;i++){
				csvString += naloziToExport[i].broj+","+naloziToExport[i].datum.datum+","+naloziToExport[i].radnaJedinica+","+naloziToExport[i].adresa+","+naloziToExport[i].statusNaloga+","+naloziToExport[i].ukupanIznos+"\r\n"
			}
			fs.writeFileSync("./marija.csv",csvString,"utf8");	


			console.log("Wrote file 1")
		})
		.catch((error)=>{
			console.log(error)
		})*/

		/*naloziDB.find({}).toArray()
		.then((nalozi)=>{
			var naloziToExport = [];
			var dateCutOff = new Date("2025-01-15");
			var sifre = ["80.02.10.007"];
			for(var i=0;i<nalozi.length;i++){
				if(Number(nalozi[i].datum.datetime)>dateCutOff.getTime()){
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifre.indexOf(nalozi[i].obracun[j].code)>=0){
							naloziToExport.push(nalozi[i]);
							break;
						}
					}
				}
			}
			var csvString = "Broj Naloga,Datum,Radna Jedinica,Adresa,Status,Iznos\r\n";
			for(var i=0;i<naloziToExport.length;i++){
				csvString += naloziToExport[i].broj+","+naloziToExport[i].datum.datum+","+naloziToExport[i].radnaJedinica+","+naloziToExport[i].adresa+","+naloziToExport[i].statusNaloga+","+naloziToExport[i].ukupanIznos+"\r\n"
			}
			fs.writeFileSync("./10_007.csv",csvString,"utf8");	


			console.log("Wrote file 2")
		})
		.catch((error)=>{
			console.log(error)
		})*/

		/*var meseci = [];

		for(var i=2022;i<=2025;i++){
			for(var j=1;j<=12;j++){
				if(j==2 && i==2025){
					break;
				}
				var json = {};
				json.mesec = j.toString().padStart(2,"0")+"."+i.toString();
				json.mesecBroj = j;
				json.godinaBroj = i;
				json.nalozi = [];
				meseci.push(json)
			}
		}

		naloziDB.find({}).toArray()
		.then((nalozi2024)=>{
			nalozi2023DB.find({}).toArray()
			.then((nalozi2023)=>{
				nalozi2022DB.find({}).toArray()
				.then((nalozi2022)=>{
					for(var i=0;i<meseci.length;i++){
						for(var j=0;j<nalozi2022.length;j++){
							if(nalozi2022[j].datum.includes(meseci[i].mesec)){
								meseci[i].nalozi.push(nalozi2022[j])
							}
						}

						for(var j=0;j<nalozi2023.length;j++){
							if(nalozi2023[j].datum.includes(meseci[i].mesec)){
								meseci[i].nalozi.push(nalozi2023[j])
							}
						}

						for(var j=0;j<nalozi2024.length;j++){
							if(nalozi2024[j].datum.datum.includes(meseci[i].mesec)){
								meseci[i].nalozi.push(nalozi2024[j])
							}
						}
					}
					console.log(meseci)
					var csvString = "Broj;Datum;Mesec;Godina;Tip;Iznos\r\n";
					for(var i=0;i<meseci.length;i++){
						
						for(var j=0;j<meseci[i].nalozi.length;j++){
							if(!isNaN(parseFloat(meseci[i].nalozi[j].ukupanIznos))){
								csvString += meseci[i].nalozi[j].broj+";";
								if (typeof meseci[i].nalozi[j].datum === 'string' || meseci[i].nalozi[j].datum instanceof String){
									csvString += meseci[i].nalozi[j].datum.split("god")[0];
								}else{
									csvString += meseci[i].nalozi[j].datum.datum;
								}
								csvString+=";"+meseci[i].mesecBroj+";"+meseci[i].godinaBroj+";TIP;"+meseci[i].nalozi[j].ukupanIznos+"\r\n";
							}
							
						}
					}
					fs.writeFileSync("./Nalozi.csv",csvString,"utf8");
					console.log("Wrote File")

				})
				.catch((error)=>{
					console.log(error);
				})
			})
			.catch((error)=>{
				console.log(error)
			})
		})
		.catch((error)=>{
			console.log(error);
		})*/

		/*for(var i=2024;i<=2024;i++){
			for(var j=1;j<=12;j++){
				var json = {};
				json.mesec = j.toString().padStart(2,"0")+"."+i.toString();
				json.mesecBroj = j;
				json.godinaBroj = i;
				json.nalozi = [];
				meseci.push(json)
			}
		}


		naloziDB.find({}).toArray()
		.then((nalozi)=>{
			for(var i=0;i<meseci.length;i++){
				for(var j=0;j<nalozi.length;j++){
					if(nalozi[j].datum.datum.includes(meseci[i].mesec)){
						meseci[i].nalozi.push(nalozi[j])
					}
				}
			}

		console.log(meseci)
			
			var woma = ["80.02.09.020","80.02.09.021","80.02.09.022"];
			var rucno = ["80.02.09.001","80.02.09.002","80.02.09.003","80.02.09.004","80.02.09.005"];
			var crp = ["80.02.09.009","80.02.09.010","80.02.09.012","80.02.09.025"];
			var kop = ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.025"];
			var mas = ["80.03.01.019","80.03.01.020","80.03.01.025"];
			var kup = ["80.01.05.057","80.01.05.058","80.01.05.059","80.01.05.060","80.01.05.061","80.01.05.062","80.01.05.063","80.01.05.064"];

			var csvString = "Broj;Datum;Mesec;Godina;Opstina;Tip;Iznos\r\n";
			for(var i=0;i<meseci.length;i++){
				
				for(var j=0;j<meseci[i].nalozi.length;j++){
					meseci[i].nalozi[j].tipNaloga = "ZAMENA";
					var kategorisan = false;
					for(var k=0;k<meseci[i].nalozi[j].obracun.length;k++){
						if(mas.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
							meseci[i].nalozi[j].tipNaloga = "BAGER";
							kategorisan = true;
							break;
						}
					}

					if(!kategorisan){
						for(var k=0;k<meseci[i].nalozi[j].obracun.length;k++){
							if(kop.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
								meseci[i].nalozi[j].tipNaloga = "KOPANJE";
								kategorisan = true;
								break;
							}
						}	
					}

					if(!kategorisan){
						for(var k=0;k<meseci[i].nalozi[j].obracun.length;k++){
							if(woma.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
								meseci[i].nalozi[j].tipNaloga = "WOMA";
								kategorisan = true;
								break;
							}
						}
					}

					if(!kategorisan){
						for(var k=0;k<meseci[i].nalozi[j].obracun.length;k++){
							if(rucno.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
								if(parseFloat(meseci[i].nalozi[j].ukupanIznos)<20000){
									meseci[i].nalozi[j].tipNaloga = "SAJLA";
									kategorisan = true;
									break;
								}
							}
						}
					}

					if(!kategorisan){
						for(var k=0;k<meseci[i].nalozi[j].obracun.length;k++){
							if(crp.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
								if(parseFloat(meseci[i].nalozi[j].ukupanIznos)<10000){
									meseci[i].nalozi[j].tipNaloga = "CRPLJENJE";
									kategorisan = true;
									break;
								}
							}
						}
					}

					if(!kategorisan){
						for(var k=0;k<meseci[i].nalozi[j].obracun.length;k++){
							if(kup.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
								if(parseFloat(meseci[i].nalozi[j].ukupanIznos)<5500){
									meseci[i].nalozi[j].tipNaloga = "SPOJKA";
									kategorisan = true;
									break;
								}
							}
						}
					}

					if(!kategorisan){
						for(var k=0;k<meseci[i].nalozi[j].obracun.length;k++){
							if(kup.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
								if(parseFloat(meseci[i].nalozi[j].ukupanIznos)<5500){
									meseci[i].nalozi[j].tipNaloga = "SPOJKA";
									kategorisan = true;
									break;
								}
							}
						}
					}

					if(!kategorisan){
						if(meseci[i].nalozi[j].obracun.length==2){
							if(meseci[i].nalozi[j].obracun[0].code=="80.04.01.002" && meseci[i].nalozi[j].obracun[1].code=="80.04.01.005"){
								meseci[i].nalozi[j].tipNaloga = "LOKALNO";
								kategorisan = true;
							}else if(meseci[i].nalozi[j].obracun[0].code=="80.04.01.005" && meseci[i].nalozi[j].obracun[1].code=="80.04.01.002"){
								meseci[i].nalozi[j].tipNaloga = "LOKALNO";
								kategorisan = true;
							}
						}else if(meseci[i].nalozi[j].obracun.length==1){
							if(meseci[i].nalozi[j].obracun[0].code=="80.04.01.002" || meseci[i].nalozi[j].obracun[0].code=="80.04.01.005"){
								meseci[i].nalozi[j].tipNaloga = "LOKALNO";
								kategorisan = true;
							}
						}
					}
					

					if(!isNaN(parseFloat(meseci[i].nalozi[j].ukupanIznos))){
						csvString += meseci[i].nalozi[j].broj+";";
						if (typeof meseci[i].nalozi[j].datum === 'string' || meseci[i].nalozi[j].datum instanceof String){
							csvString += meseci[i].nalozi[j].datum.split("god")[0];
						}else{
							csvString += meseci[i].nalozi[j].datum.datum;
						}
						csvString+=";"+meseci[i].mesecBroj+";"+meseci[i].godinaBroj+";"+meseci[i].nalozi[j].radnaJedinica+";"+meseci[i].nalozi[j].tipNaloga+";"+meseci[i].nalozi[j].ukupanIznos+"\r\n";
					}else{
						console.log("BEZ IZNOSA!!!!")
					}
					
				}
			}
			fs.writeFileSync("./Nalozi2024-5.csv",csvString,"utf8");
			console.log("Wrote File 4")
		})
		.catch((error)=>{
			console.log(error);
		})*/


		/*naloziDB.find({"datum.datum":{$regex:"01.2025"},majstor:{$in:podizvodjaci}}).toArray()
		.then((nalozi)=>{
			console.log(nalozi.length)
			console.log(nalozi);
			majstoriDB.find({uniqueId:{$in:podizvodjaci}}).toArray()
			.then((majstori)=>{
				for(var i=0;i<majstori.length;i++){
					majstori[i].nalozi = 0;
					majstori[i].brojevi = [];
					for(var j=0;j<nalozi.length;j++){
						if(majstori[i].uniqueId==nalozi[j].majstor){
							majstori[i].nalozi++;
							majstori[i].brojevi.push(nalozi[j].broj);
						}
					}
				}
				console.log(majstori)
			})
		})
		.catch((error)=>{
			console.log(error)
		})*/

		/*naloziDB.find({$or: [{ "datum.datum": { $regex: "01\\.2025" } },{ "datum.datum": { $regex: "02\\.2025" } }],majstor:{$in:podizvodjaci}}).toArray()
		.then((nalozi)=>{
			majstoriDB.find({}).toArray()
			.then((majstori)=>{
				for(var i=0;i<nalozi.length;i++){
					for(var j=0;j<majstori.length;j++){
						if(nalozi[i].majstor==majstori[j].uniqueId){
							nalozi[i].imeMajstora = majstori[j].ime;
						}
					}
				}
				console.log(nalozi)
				var csvString = "Ime,Broj Naloga,Datum"+"\r\n";
				for(var i=0;i<nalozi.length;i++){
					csvString += nalozi[i].imeMajstora+","+nalozi[i].broj+","+nalozi[i].datum.datum+"\r\n"
				}
				fs.writeFileSync("marija.csv",csvString,{encoding:"utf8"});
				console.log("Wrote file")
			})
			.catch((error)=>{
				console.log(error);
			})
		})
		.catch((error)=>{
			console.log(error)
		})*/

		/*const isFirst7Numbers = str => /^\d{7}/.test(str);
		var potvrdjeni = fs.readFileSync("Nalozi.csv",{encoding:"utf8"});
		var potvrdjeniArray = potvrdjeni.split("\n");
		var potvrdjeniBrojevi = [];
		for(var i=0;i<potvrdjeniArray.length;i++){
			if(isFirst7Numbers(potvrdjeniArray[i].split(",")[0])){
				potvrdjeniBrojevi.push(potvrdjeniArray[i].split(",")[0].toString())
			}
		}

		naloziDB.find({"prijemnica.datum.datum":{$regex:"02.2025"},statusNaloga:{$in:["Fakturisan","Spreman za fakturisanje"]}}).toArray()
		.then((nalozi)=>{
			naloziDB.find({broj:{$in:potvrdjeniBrojevi}}).toArray()
			.then((nalozi2)=>{
				for(var i=0;i<nalozi2.length;i++){
					nalozi.push(nalozi2[i])
				}
				var ukupanIznos = 2754875.53;
				var osnovicaZaPDV = 0;
				var neoporezivo = 1820171.20;
				for(var i=0;i<nalozi.length;i++){
					ukupanIznos = ukupanIznos + parseFloat(nalozi[i].ukupanIznos);
					if(parseFloat(nalozi[i].ukupanIznos)<500000){
						osnovicaZaPDV = osnovicaZaPDV + parseFloat(nalozi[i].ukupanIznos)
					}else{
						neoporezivo = neoporezivo + parseFloat(nalozi[i].ukupanIznos);
					}
				}
				console.log("Ukupno bez PDV: "+brojSaRazmacima(ukupanIznos))
				console.log("Osnovica za PDV: "+brojSaRazmacima(osnovicaZaPDV))
				console.log("Neoporezivo: "+brojSaRazmacima(neoporezivo))
				console.log("PDV: "+brojSaRazmacima(osnovicaZaPDV*0.2))
			})
			
		})
		.catch((error)=>{
			console.log(error)
		})*/

		//09.03

		/*naloziDB.find({"prijemnica.datum.datum":{$regex:"03.2025"}}).toArray()
		.then((totalNalozi)=>{
			var brojeviNaloga = [];
			for(var i=0;i<totalNalozi.length;i++){
				brojeviNaloga.push(totalNalozi[i].broj)
			}
			naloziDB.find({statusNaloga:{$nin:["Fakturisan","Storniran"]}}).toArray()
			.then((nalozi2)=>{
				for(var i=0;i<nalozi2.length;i++){
					if(brojeviNaloga.indexOf(nalozi2[i].broj)<0){
						totalNalozi.push(nalozi2[i])
					}
				}

				var nalozi = [];
				//var startDate = "2025-03-10";
				//var endDate = "2025-03-14";
				for(var i=0;i<totalNalozi.length;i++){
					//if(totalNalozi[i].datum.datetime>new Date(startDate).getTime() &&totalNalozi[i].datum.datetime<new Date(endDate).getTime() ){
						nalozi.push(totalNalozi[i])
					//}
				}
				
				var woma = ["80.02.09.020","80.02.09.021","80.02.09.022"];
				var rucno = ["80.02.09.001","80.02.09.002","80.02.09.003","80.02.09.004","80.02.09.005"];
				var crp = ["80.02.09.009","80.02.09.010","80.02.09.012","80.02.09.025"];
				var kop = ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.025"];
				var mas = ["80.03.01.019","80.03.01.020","80.03.01.025"];
				var kup = ["80.01.05.057","80.01.05.058","80.01.05.059","80.01.05.060","80.01.05.061","80.01.05.062","80.01.05.063","80.01.05.064"];

				for(var i=0;i<nalozi.length;i++){
					nalozi[i].tipNaloga = "ZAMENA";
				}


				for(var i=0;i<nalozi.length;i++){
					if(nalozi[i].tipNaloga=="ZAMENA"){
						for(var k=0;k<nalozi[i].obracun.length;k++){
							if(kop.indexOf(nalozi[i].obracun[k].code)>=0){
								nalozi[i].tipNaloga = "KOPANJE";
							}
						}
					}
					

					if(nalozi[i].tipNaloga=="ZAMENA"){
						for(var k=0;k<nalozi[i].obracun.length;k++){
							if(woma.indexOf(nalozi[i].obracun[k].code)>=0){
								nalozi[i].tipNaloga = "WOMA";
							}
						}
					}

					

					if(nalozi[i].tipNaloga=="ZAMENA"){
						for(var k=0;k<nalozi[i].obracun.length;k++){
							if(rucno.indexOf(nalozi[i].obracun[k].code)>=0){
								if(parseFloat(nalozi[i].ukupanIznos)<20000){
									nalozi[i].tipNaloga = "SAJLA";
								}
							}
						}
					}

					

					if(nalozi[i].tipNaloga=="ZAMENA"){
						for(var k=0;k<nalozi[i].obracun.length;k++){
							if(crp.indexOf(nalozi[i].obracun[k].code)>=0){
								if(parseFloat(nalozi[i].ukupanIznos)<10000){
									nalozi[i].tipNaloga = "CRPLJENJE";
								}
							}
						}
					}

					

					if(nalozi[i].tipNaloga=="ZAMENA"){
						for(var k=0;k<nalozi[i].obracun.length;k++){
							if(kup.indexOf(nalozi[i].obracun[k].code)>=0){
								if(parseFloat(nalozi[i].ukupanIznos)<5500){
									nalozi[i].tipNaloga = "SPOJKA";
								}
							}
						}
					}

					

					if(nalozi[i].tipNaloga=="ZAMENA"){
						for(var k=0;k<nalozi[i].obracun.length;k++){
							if(kup.indexOf(nalozi[i].obracun[k].code)>=0){
								if(parseFloat(nalozi[i].ukupanIznos)<5500){
									nalozi[i].tipNaloga = "SPOJKA";
								}
							}
						}
					}

					
					if(nalozi[i].tipNaloga=="ZAMENA"){
						if(nalozi[i].obracun.length==2){
							if(nalozi[i].obracun[0].code=="80.04.01.002" && nalozi[i].obracun[1].code=="80.04.01.005"){
								nalozi[i].tipNaloga = "LOKALNO";
							}else if(nalozi[i].obracun[0].code=="80.04.01.005" && nalozi[i].obracun[1].code=="80.04.01.002"){
								nalozi[i].tipNaloga = "LOKALNO";
							}
						}else if(nalozi[i].obracun.length==1){
							if(nalozi[i].obracun[0].code=="80.04.01.002" || nalozi[i].obracun[0].code=="80.04.01.005"){
								nalozi[i].tipNaloga = "LOKALNO";
							}
						}
					}
				}

				var csvString = "Broj naloga;Radna Jedinica;Datum Naloga; Datum Prijemnice;Tip Naloga; Iznos\r\n";
				for(var i=0;i<nalozi.length;i++){
					csvString += nalozi[i].broj + ";" +nalozi[i].radnaJedinica +";"+ nalozi[i].datum.datum + ";" + nalozi[i].prijemnica.datum.datum+ ";" + nalozi[i].tipNaloga + ";"+nalozi[i].ukupanIznos+"\r\n"; 
				}					
				fs.writeFileSync("nalozi.csv",csvString,{encoding:"Utf8"})
				console.log("Wrote file")

			})
		})
		.catch((error)=>{
			console.log(error)
		})*/

		/*majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray()
		.then((majstori)=>{
			for(var i=0;i<majstori.length;i++){
				console.log(majstori[i].ime)
				console.log(brojSaRazmacima(majstori[i].mesecnaPlata))
				console.log("------------------------------------")
			}
		})
		.catch((error)=>{
			console.log(error)
		})*/


		//poruke za zakazivanje , telefonski automat, reklamacija (moze vise)



		/*naloziDB.find({}).toArray()
		.then((nalozi)=>{
			var ukupnoNaloga = 0;
			var ukupanIznos = 0;
				var woma = ["80.02.09.020","80.02.09.021","80.02.09.022"];
				var kop = ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.025"];
				for(var i=0;i<nalozi.length;i++){
						for(var k=0;k<nalozi[i].obracun.length;k++){
							if(kop.indexOf(nalozi[i].obracun[k].code)>=0){
								nalozi[i].tipNaloga = "KOPANJE";
							}
						}
					

					if(nalozi[i].tipNaloga!="KOPANJE"){
						for(var k=0;k<nalozi[i].obracun.length;k++){
							if(woma.indexOf(nalozi[i].obracun[k].code)>=0){
								nalozi[i].tipNaloga = "WOMA";
								ukupnoNaloga++;
								ukupanIznos = ukupanIznos + parseFloat(nalozi[i].ukupanIznos)
								break;
							}
						}
					}
				}
				console.log("Broj Naloga: "+ukupnoNaloga)
				console.log("Iznos: "+brojSaRazmacima(ukupanIznos))

		})
		.catch((error)=>{
			console.log(error)
		})*/



		/*dodeljivaniNaloziDB.find({"datum.datum":{$regex:"02.2025"}}).toArray()
		.then((dodele)=>{
			var array = [];
			for(var i=0;i<radneJedinice.length;i++){
				var json = {};
				json.radnaJedinica = radneJedinice[i];
				json.dates = [];
				var startDate = new Date("2025-02-15");
				for(var j=0;j<13;j++){
					var dateJson = {};
					dateJson.datum = new Date(startDate);
					dateJson.ekipe = [];
					json.dates.push(dateJson);
					startDate.setDate(startDate.getDate()+1);
				}
				//console.log(json)
				array.push(json)
			}
			//console.log(array)

			majstoriDB.find({}).toArray()
			.then((majstori)=>{
				for(var i=0;i<dodele.length;i++){
					for(var j=0;j<majstori.length;j++){
						if(majstori[j].uniqueId==dodele[i].majstor){
							dodele[i].imeMajstora = majstori[j].ime;
						}
					}



					for(var j=0;j<array.length;j++){
						for(var k=0;k<array[j].dates.length;k++){
							if(istiDatum(array[j].dates[k].datum,new Date(dodele[i].datum.datetime)) && dodele[i].radnaJedinica==array[j].radnaJedinica){

								var vecUListi = false;
								for(var l=0;l<array[j].dates[k].ekipe.length;l++){
									if(array[j].dates[k].ekipe[l].uniqueId==dodele[i].majstor){
										vecUListi = true;
									}
								}

								if(!vecUListi){
									var json2 = {};
									json2.uniqueId = dodele[i].majstor;
									json2.imeMajstora = dodele[i].imeMajstora;
									var vecNaNekojOpstini = false;
									for(var l=0;l<array.length;l++){
										if(array[l].radnaJedinica!=array[j].radnaJedinica){
											for(var m=0;m<array[l].dates.length;m++){
												for(var n=0;n<array[l].dates[m].ekipe.length;n++){
													if(array[l].dates[m].ekipe[n].uniqueId==dodele[i].majstor){
														vecNaNekojOpstini = true;
													}
												}
											}
										}
									}

									if(!vecNaNekojOpstini){
										array[j].dates[k].ekipe.push(json2)
									}
								}
							}
						}
					}
				}

				for(var i=0;i<array.length;i++){
					console.log(array[i].radnaJedinica);
					for(var j=0;j<array[i].dates.length;j++){
						console.log("  "+getDateAsStringForDisplay(array[i].dates[j].datum) +" -> "+array[i].dates[j].ekipe.length);
						for(var k=0;k<array[i].dates[j].ekipe.length;k++){
							console.log("        "+array[i].dates[j].ekipe[k].imeMajstora)
						}
					}
				}
			})
			.catch((error)=>{
				console.log(error)
			})
		})
		.catch((error)=>{
			console.log(error)
		})*/

		/*naloziDB.find({"prijemnica.datum.datum":{$regex:"08.2025"}}).toArray()
		.then((nalozi)=>{
			var brojeviNaloga = [];
			for(var i=0;i<nalozi.length;i++){
				brojeviNaloga.push(Number(nalozi[i].broj));
			}
			portalStambenoTestDB.find({broj_naloga:{$in:brojeviNaloga}}).toArray()
			.then((ispravke)=>{
				for(var i=0;i<nalozi.length;i++){
					nalozi[i].ispravke = [];
					for(var j=0;j<ispravke.length;j++){
						if(Number(nalozi[i].broj)==ispravke[j].broj_naloga){
							nalozi[i].ispravke.push(ispravke[j])
						}
					}
					nalozi[i].maxIznos = nalozi[i].ukupanIznos ? parseFloat(nalozi[i].ukupanIznos) : 0;
					for(var j=0;j<nalozi[i].ispravke.length;j++){
						var iznos = 0;
						for(var k=0;k<nalozi[i].ispravke[j].order_lines.length;k++){
							iznos = iznos + parseFloat(nalozi[i].ispravke[j].order_lines[k].ukupna_cena_dobavljaca)
						}
						if(nalozi[i].maxIznos<iznos){
							nalozi[i].maxIznos = parseFloat(iznos)
						}
					}

				}
				var woma = ["80.02.09.020","80.02.09.021","80.02.09.022"];
				var rucno = ["80.02.09.001","80.02.09.002","80.02.09.003","80.02.09.004","80.02.09.005"];
				var crp = ["80.02.09.009","80.02.09.010","80.02.09.012","80.02.09.025"];
				var kop = ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.025"];
				var mas = ["80.03.01.019","80.03.01.020","80.03.01.025"];
				var kup = ["80.01.05.057","80.01.05.058","80.01.05.059","80.01.05.060","80.01.05.061","80.01.05.062","80.01.05.063","80.01.05.064"];

				for(var i=0;i<nalozi.length;i++){
					nalozi[i].tipNaloga = "ZAMENA";
				}


				for(var i=0;i<nalozi.length;i++){
					if(nalozi[i].tipNaloga=="ZAMENA"){
						for(var k=0;k<nalozi[i].obracun.length;k++){
							if(kop.indexOf(nalozi[i].obracun[k].code)>=0){
								nalozi[i].tipNaloga = "KOPANJE";
							}
						}
					}
					

					if(nalozi[i].tipNaloga=="ZAMENA"){
						for(var k=0;k<nalozi[i].obracun.length;k++){
							if(woma.indexOf(nalozi[i].obracun[k].code)>=0){
								nalozi[i].tipNaloga = "WOMA";
							}
						}
					}

					

					if(nalozi[i].tipNaloga=="ZAMENA"){
						for(var k=0;k<nalozi[i].obracun.length;k++){
							if(rucno.indexOf(nalozi[i].obracun[k].code)>=0){
								if(parseFloat(nalozi[i].ukupanIznos)<20000){
									nalozi[i].tipNaloga = "SAJLA";
								}
							}
						}
					}

					

					if(nalozi[i].tipNaloga=="ZAMENA"){
						for(var k=0;k<nalozi[i].obracun.length;k++){
							if(crp.indexOf(nalozi[i].obracun[k].code)>=0){
								if(parseFloat(nalozi[i].ukupanIznos)<10000){
									nalozi[i].tipNaloga = "CRPLJENJE";
								}
							}
						}
					}

					

					if(nalozi[i].tipNaloga=="ZAMENA"){
						for(var k=0;k<nalozi[i].obracun.length;k++){
							if(kup.indexOf(nalozi[i].obracun[k].code)>=0){
								if(parseFloat(nalozi[i].ukupanIznos)<5500){
									nalozi[i].tipNaloga = "SPOJKA";
								}
							}
						}
					}

					

					if(nalozi[i].tipNaloga=="ZAMENA"){
						for(var k=0;k<nalozi[i].obracun.length;k++){
							if(kup.indexOf(nalozi[i].obracun[k].code)>=0){
								if(parseFloat(nalozi[i].ukupanIznos)<5500){
									nalozi[i].tipNaloga = "SPOJKA";
								}
							}
						}
					}

					
					if(nalozi[i].tipNaloga=="ZAMENA"){
						if(nalozi[i].obracun.length==2){
							if(nalozi[i].obracun[0].code=="80.04.01.002" && nalozi[i].obracun[1].code=="80.04.01.005"){
								nalozi[i].tipNaloga = "LOKALNO";
							}else if(nalozi[i].obracun[0].code=="80.04.01.005" && nalozi[i].obracun[1].code=="80.04.01.002"){
								nalozi[i].tipNaloga = "LOKALNO";
							}
						}else if(nalozi[i].obracun.length==1){
							if(nalozi[i].obracun[0].code=="80.04.01.002" || nalozi[i].obracun[0].code=="80.04.01.005"){
								nalozi[i].tipNaloga = "LOKALNO";
							}
						}
					}
				}

				var csvString = "Broj naloga;Radna Jedinica;Datum Naloga; Datum Prijemnice;Tip Naloga; Iznos; Max Iznos\r\n";
				for(var i=0;i<nalozi.length;i++){
					csvString += nalozi[i].broj + ";" +nalozi[i].radnaJedinica +";"+ nalozi[i].datum.datum + ";" + nalozi[i].prijemnica.datum.datum+ ";" + nalozi[i].tipNaloga + ";"+nalozi[i].ukupanIznos+";"+nalozi[i].maxIznos+"\r\n"; 
				}					
				fs.writeFileSync("nalozi3.csv",csvString,{encoding:"Utf8"})
				console.log("Wrote file")
			})
			.catch((error)=>{
				console.log(error);
			})
		})
		.catch((error)=>{
			console.log(error)
		})*/





		/*naloziDB.find({"prijemnica.datum.datum":{$regex:"03.2025"}}).toArray()
		.then((fakturisaniNalozi)=>{
			naloziDB.find({statusNaloga:{$nin:["Fakturisan","Storniran"]}}).toArray()
			.then((aktivniNalozi)=>{
				var brojeviNaloga = [];
				for(var i=0;i<fakturisaniNalozi.length;i++){
					brojeviNaloga.push(fakturisaniNalozi[i].broj);
				}
				for(var i=0;i<aktivniNalozi.length;i++){
					if(brojeviNaloga.indexOf(aktivniNalozi[i].broj)<0){
						brojeviNaloga.push(aktivniNalozi[i].broj)
					}
				}
				naloziDB.find({broj:{$in:brojeviNaloga}}).toArray()
				.then((nalozi)=>{

					var woma = ["80.02.09.020","80.02.09.021","80.02.09.022"];
					var rucno = ["80.02.09.001","80.02.09.002","80.02.09.003","80.02.09.004","80.02.09.005"];
					var crp = ["80.02.09.009","80.02.09.010","80.02.09.012","80.02.09.025"];
					var kop = ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.025"];
					var mas = ["80.03.01.019","80.03.01.020","80.03.01.025"];
					var kup = ["80.01.05.057","80.01.05.058","80.01.05.059","80.01.05.060","80.01.05.061","80.01.05.062","80.01.05.063","80.01.05.064"];

					for(var i=0;i<nalozi.length;i++){
						nalozi[i].tipNaloga = "ZAMENA";
						if(parseFloat(nalozi[i].ukupanIznos)==0){
							nalozi.splice(i,1);
							i--;
						}
					}


					for(var i=0;i<nalozi.length;i++){
						if(nalozi[i].tipNaloga=="ZAMENA"){
							for(var k=0;k<nalozi[i].obracun.length;k++){
								if(kop.indexOf(nalozi[i].obracun[k].code)>=0){
									nalozi[i].tipNaloga = "KOPANJE";
								}
							}
						}
						

						if(nalozi[i].tipNaloga=="ZAMENA"){
							for(var k=0;k<nalozi[i].obracun.length;k++){
								if(woma.indexOf(nalozi[i].obracun[k].code)>=0){
									nalozi[i].tipNaloga = "WOMA";
								}
							}
						}

						

						if(nalozi[i].tipNaloga=="ZAMENA"){
							for(var k=0;k<nalozi[i].obracun.length;k++){
								if(rucno.indexOf(nalozi[i].obracun[k].code)>=0){
									if(parseFloat(nalozi[i].ukupanIznos)<20000){
										nalozi[i].tipNaloga = "SAJLA";
									}
								}
							}
						}

						

						/*if(nalozi[i].tipNaloga=="ZAMENA"){
							for(var k=0;k<nalozi[i].obracun.length;k++){
								if(crp.indexOf(nalozi[i].obracun[k].code)>=0){
									if(parseFloat(nalozi[i].ukupanIznos)<10000){
										nalozi[i].tipNaloga = "CRPLJENJE";
									}
								}
							}
						}

						

						if(nalozi[i].tipNaloga=="ZAMENA"){
							for(var k=0;k<nalozi[i].obracun.length;k++){
								if(kup.indexOf(nalozi[i].obracun[k].code)>=0){
									if(parseFloat(nalozi[i].ukupanIznos)<5500){
										nalozi[i].tipNaloga = "SPOJKA";
									}
								}
							}
						}

						

						if(nalozi[i].tipNaloga=="ZAMENA"){
							for(var k=0;k<nalozi[i].obracun.length;k++){
								if(kup.indexOf(nalozi[i].obracun[k].code)>=0){
									if(parseFloat(nalozi[i].ukupanIznos)<5500){
										//nalozi[i].tipNaloga = "SPOJKA";
									}
								}
							}
						}

						
						if(nalozi[i].tipNaloga=="ZAMENA"){
							if(nalozi[i].obracun.length==2){
								if(nalozi[i].obracun[0].code=="80.04.01.002" && nalozi[i].obracun[1].code=="80.04.01.005"){
									nalozi[i].tipNaloga = "LOKALNO";
								}else if(nalozi[i].obracun[0].code=="80.04.01.005" && nalozi[i].obracun[1].code=="80.04.01.002"){
									nalozi[i].tipNaloga = "LOKALNO";
								}
							}else if(nalozi[i].obracun.length==1){
								if(nalozi[i].obracun[0].code=="80.04.01.002" || nalozi[i].obracun[0].code=="80.04.01.005"){
									nalozi[i].tipNaloga = "LOKALNO";
								}
							}
						}
					}
					var csvString = "Broj naloga;Radna Jedinica;Tip;Iznos\r\n";
					for(var i=0;i<nalozi.length;i++){
						csvString += nalozi[i].broj + ";" +nalozi[i].radnaJedinica +";"+nalozi[i].tipNaloga+";"+ nalozi[i].ukupanIznos+"\r\n"; 
					}					
					fs.writeFileSync("nalozi.csv",csvString,{encoding:"Utf8"})
					console.log("Wrote file");
				})



			})
		})
		.catch((error)=>{
			console.log(error)
		})*/


		/*naloziDB.find({majstor:{$in:podizvodjaci},"datum.datum":{$regex:".2025"}}).toArray()
		.then((nalozi)=>{
			var majstorJson = [];
			for(var i=0;i<podizvodjaci.length;i++){
				var json = {};
				json.uniqueId = podizvodjaci[i];
				json.nalozi = 0;
				majstorJson.push(json);
			}

			majstoriDB.find({uniqueId:{$in:podizvodjaci}}).toArray()
			.then((majstori)=>{
				for(var i=0;i<majstori.length;i++){
					for(var j=0;j<majstorJson.length;j++){
						if(majstorJson[j].uniqueId==majstori[i].uniqueId){
							majstorJson[j].ime = majstori[i].ime;
						}
					}
				}

				for(var i=0;i<majstorJson.length;i++){
					for(var j=0;j<nalozi.length;j++){
						if(majstorJson[i].uniqueId==nalozi[j].majstor){
							majstorJson[i].nalozi++;
						}
					}
					console.log(majstorJson[i].ime + ": "+majstorJson[i].nalozi)
				}
			})
			.catch((error)=>{
				console.log(error)
			})

		})
		.catch((error)=>{
			console.log(error)
		})*/

				

		/*var meseci = [
			{ime:"Maj 2024",str:"05.2024",sorting:0},
			{ime:"Jun 2024",str:"06.2024",sorting:1},
			{ime:"Jul 2024",str:"07.2024",sorting:2},
			{ime:"Avgust 2024",str:"08.2024",sorting:3},
			{ime:"Septembar 2024",str:"09.2024",sorting:4},
			{ime:"Oktobar 2024",str:"10.2024",sorting:5},
			{ime:"Novembar 2024",str:"11.2024",sorting:6},
			{ime:"Decembar 2024",str:"12.2024",sorting:7},
			{ime:"Januar 2025",str:"01.2025",sorting:8},
			{ime:"Februar 2025",str:"02.2025",sorting:9},
			{ime:"Mart 2025",str:"03.2025",sorting:10},
			{ime:"April 2025",str:"04.2025",sorting:11},
			{ime:"Maj 2025",str:"05.2025",sorting:12}
		]

		naloziDB.find({majstor:{$in:podizvodjaci},statusNaloga:{$nin:["Storniran"]}}).toArray()
		.then((nalozi)=>{
			majstoriDB.find({uniqueId:{$in:podizvodjaci}}).toArray()
			.then((majstori)=>{
				pricesLowDB.find({}).toArray()
				.then((pricesLow)=>{
					pricesLowDB.find({}).toArray()
					.then((pricesHigh)=>{
						var cutOff = new Date("2024-05-01");
						var naloziToExport = [];
						for(var i=0;i<nalozi.length;i++){
							if(nalozi[i].datum.datetime>cutOff.getTime()){
								for(var j=0;j<majstori.length;j++){
									if(majstori[j].uniqueId==nalozi[i].majstor){
										nalozi[i].imeMajstora = majstori[j].ime;
										for(var k=0;k<meseci.length;k++){
											if(nalozi[i].datum.datum.includes(meseci[k].str)){
												nalozi[i].mesec = meseci[k].sorting.toString().padStart(2,"0") + " "+ meseci[k].ime;
											}
										}

										var cenovnik;
										if(nalozi[i].majstor=="SeHQZ--1672650353244" || nalozi[i].majstor=="IIwY4--1672650358507"){
											cenovnik = pricesHigh;
										}else{
											cenovnik = pricesLow;
										}

										var ukupanIznosPodizvodjaca = 0;
										for(var k=0;k<nalozi[i].obracun.length;k++){
											for(var l=0;l<cenovnik.length;l++){//code, quantity
												if(cenovnik[l].code==nalozi[i].obracun[k].code){
													ukupanIznosPodizvodjaca = ukupanIznosPodizvodjaca + cenovnik[l].price*parseFloat(nalozi[i].obracun[k].quantity);
												}
											}
										}
										nalozi[i].ukupanIznosPodizvodjaca = ukupanIznosPodizvodjaca;


										naloziToExport.push(nalozi[i])
									}
								}
							}
						}


						

						var csvString = "Broj Naloga;Podizvodjac;Mesec;Iznos PG;Iznos\r\n";
						for(var i=0;i<naloziToExport.length;i++){
							var nalog = naloziToExport[i];
							csvString +=  nalog.broj + ";" + nalog.imeMajstora + ";" + nalog.mesec + ";" + nalog.ukupanIznos + ";" + nalog.ukupanIznosPodizvodjaca + "\r\n";
						}
						fs.writeFileSync("nalozi.csv",csvString,{encoding:"Utf8"})
						console.log("Wrote file");
						


					})
					.catch((error)=>{
						console.log(error);
					});
				})
				.catch((error)=>{
					console.log(error);
				});
			})
			.catch((error)=>{
				console.log(error)
			})
			
		})
		.catch((error)=>{
			console.log(error)
		})*/

		/*naloziDB.find({vrstaRada:"TEKUCE"}).toArray()
		.then((nalozi)=>{
			var startTime = new Date("2024-05-01");
			var novembar = new Date("2024-11-01");
			var naloziToShow = [];
			for(var i=0;i<nalozi.length;i++){
				if(nalozi[i].datum.datetime>=startTime.getTime()){
					naloziToShow.push(nalozi[i])
				}
			}

			var preNovembra = 0;
			var posleNovembra = 0;
			for(var i=0;i<naloziToShow.length;i++){
				if(naloziToShow[i].datum.datetime<=novembar.getTime()){
					preNovembra = preNovembra + parseFloat(naloziToShow[i].ukupanIznos);
				}else if(naloziToShow[i].datum.datetime>novembar.getTime()){
					posleNovembra = posleNovembra + parseFloat(naloziToShow[i].ukupanIznos);
				}
			}

			console.log("Tekuce popravke od 01.05.2024 do 01.11.2024")
			console.log("     "+brojSaRazmacima(parseFloat(preNovembra)));
			console.log("---")

			console.log("Tekuce popravke od 01.11.2024 do danas")
			console.log("     "+brojSaRazmacima(posleNovembra))
			console.log("---")


		})
		.catch((error)=>{
			console.log(error)
		})*/

		/*naloziDB.find({}).toArray()
		.then(async (nalozi)=>{
			var startTime = new Date("2024-05-01");
			var cutOff = new Date("2024-11-01")
			var naloziToShow = [];
			for(var i=0;i<nalozi.length;i++){
				if(nalozi[i].datum.datetime>=startTime.getTime()){
					naloziToShow.push(nalozi[i])
				}
			}

			// Create a lookup map for cenovnik
			const cenovnikMap = {};
			for (const item of cenovnik) {
			    cenovnikMap[item.code] = item.name;
			}

			// Assign names using the map
			for (const nalog of nalozi) {
			    for (const obr of nalog.obracun) {
			        if (cenovnikMap[obr.code]) {
			            obr.name = cenovnikMap[obr.code];
			        }
			    }
			}

			var naloziToExport = [];
			var targets = ['3"', '2"/5"', '2"', '6/4"', '5/4"', '1"', '160' , '125' , '110', 'ventil' , 'Ventil'];
			for(var i=0;i<nalozi.length;i++){
				var isVodovodKanalizacija = false;
				for(var j=0;j<nalozi[i].obracun.length;j++){
					if(nalozi[i].obracun[j].name){
						if(targets.some(str => nalozi[i].obracun[j].name.includes(str))){
							isVodovodKanalizacija = true;
							break;
						}	
					}
					
				}
				if(isVodovodKanalizacija){
					var isStemanje = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(nalozi[i].obracun[j].code.includes("80.03.03.")){
							var lastNumber = Number(nalozi[i].obracun[j].code.split(".")[3]);
							if(lastNumber>=17 && lastNumber<=138){
								isStemanje = true;
							}
						}
					}
					nalozi[i].tipNaloga = "ZAMENA";
					var masinski = ['80.03.01.020','80.03.01.019'];
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(nalozi[i].obracun[j].name){
							if(masinski.indexOf(nalozi[i].obracun[j].code)>=0){
								nalozi[i].tipNaloga = "MASINSKI ISKOP";
								break;
							}	
						}
					}

					var rucni = ['80.03.01.001','80.03.01.002','80.03.01.003','80.03.01.004','80.03.01.005','80.03.01.006'];
					if(nalozi[i].tipNaloga!="MASINSKI ISKOP"){
						for(var j=0;j<nalozi[i].obracun.length;j++){
							if(nalozi[i].obracun[j].name){
								if(rucni.indexOf(nalozi[i].obracun[j].code)>=0){
									nalozi[i].tipNaloga = "RUCNI ISKOP";
									break;
								}	
							}
						}	
					}

					if(!isStemanje){
						nalozi[i].vreme = "PRE NOVEMBRA";
						if(nalozi[i].datum.datetime>=cutOff.getTime()){
							nalozi[i].vreme = "POSLE NOVEMBRA";
						}
						naloziToExport.push(nalozi[i])
					}
				}
			}

			var csvString = "Broj naloga;Vreme;Tip naloga;Iznos\r\n";
			for(var i=0;i<naloziToExport.length;i++){
				csvString += naloziToExport[i].broj + ";" + naloziToExport[i].vreme + ";" +naloziToExport[i].tipNaloga+ ";" + naloziToExport[i].ukupanIznos +"\r\n";
			}

			fs.writeFileSync("nalozi.csv",csvString,{encoding:"Utf8"})
						console.log("Wrote file");
			


		})
		.catch((error)=>{
			console.log(error)
		})*/



//ertik, izmedju

		/*naloziDB.find({}).toArray()
		.then(async (nalozi)=>{
			var startTime = new Date("2024-02-01");
			var cutOff = new Date()
			var naloziToShow = [];
			for(var i=0;i<nalozi.length;i++){
				if(nalozi[i].datum.datetime>=startTime.getTime()){
					naloziToShow.push(nalozi[i])
				}
			}

			// Create a lookup map for cenovnik
			const cenovnikMap = {};
			for (const item of cenovnik) {
			    cenovnikMap[item.code] = item.name;
			}

			// Assign names using the map
			for (const nalog of nalozi) {
			    for (const obr of nalog.obracun) {
			        if (cenovnikMap[obr.code]) {
			            obr.name = cenovnikMap[obr.code];
			        }
			    }
			}

			var naloziToExport = [];
			var exported = [];
			var slic = ["80.03.03.017","80.03.03.018","80.03.03.019","80.03.03.020","80.03.03.021","80.03.03.022","80.03.03.023","80.03.03.024"];
			var krpljenje = ["80.03.03.121","80.03.03.122","80.03.03.123","80.03.03.124","80.03.03.125","80.03.03.126","80.03.03.127","80.03.03.128","80.03.03.129","80.03.03.130","80.03.03.131","80.03.03.132","80.03.03.133","80.03.03.133","80.03.03.134","80.03.03.135","80.03.03.136","80.03.03.137","80.03.03.138"];
			for(var i=0;i<nalozi.length;i++){
				var jesteSlic = false;
				var jesteKrp = false;
				for(var j=0;j<nalozi[i].obracun.length;j++){
					if(slic.indexOf(nalozi[i].obracun[j].code)>=0){
						jesteSlic = true;
					}

					if(krpljenje.indexOf(nalozi[i].obracun[j].code)>=0){
						jesteKrp = true;
					}
				}
				if(jesteSlic && jesteKrp){
					exported.push(nalozi[i].broj);
					naloziToExport.push(nalozi[i]);
				}
			}


			var targets = ['ertik', 'ERTIK','spit', 'SPIT','STAN','stan','Stan','st.','St.','ST.'];
			var excludeTargets = ['dgu', 'agu'];
			for (var i = 0; i < nalozi.length; i++) {
				for(var j=0;j<targets.length;j++){
					if(nalozi[i].opis){
						if(nalozi[i].opis.includes(targets[j])){
							if (exported.indexOf(nalozi[i].broj) < 0) {
								var shouldExclude = false;
								for(var k=0;k<excludeTargets.length;k++){
									if(nalozi[i].opis.includes(excludeTargets[k])){
										shouldExclude = true;
									}
								}
								if(!shouldExclude){
									naloziToExport.push(nalozi[i]);
									exported.push(nalozi[i].broj)
								}
								
							}	
						}
					}
					
				}
			}

			var csvString = "Broj naloga;Vreme;Iznos\r\n";
			naloziToExport.sort((a, b) => a.datum.datetime - b.datum.datetime);
			for(var i=0;i<naloziToExport.length;i++){
				csvString += naloziToExport[i].broj + ";" + naloziToExport[i].datum.datum.split(".")[1]+"."+naloziToExport[i].datum.datum.split(".")[2] + ";" + naloziToExport[i].ukupanIznos +"\r\n";
			}

			fs.writeFileSync("nalozi.csv",csvString,{encoding:"Utf8"})
			console.log("Wrote file");
			


		})
		.catch((error)=>{
			console.log(error)
		})*/


		/*naloziDB.find({majstor:{$in:podizvodjaci}}).toArray()
		.then((nalozi)=>{
			var cutOff = new Date("2025-02-01");
			var naloziToExport = [];
			for(var i=0;i<nalozi.length;i++){
				if(Number(nalozi[i].datum.datetime)>cutOff.getTime()){
					naloziToExport.push(nalozi[i])
				}
			}

			majstoriDB.find({uniqueId:{$in:podizvodjaci}}).toArray()
			.then((majstori)=>{
				var json = [];
				for(var i=0;i<majstori.length;i++){
					var tempJson = {};
					tempJson.podizvodjac = majstori[i].ime;
					tempJson.uniqueId = majstori[i].uniqueId;
					tempJson.nalozi = [];
					tempJson.pare = 0;
					json.push(tempJson)
				}

				for(var i=0;i<json.length;i++){
					for(var j=0;j<naloziToExport.length;j++){
						if(naloziToExport[j].majstor==json[i].uniqueId){
							json[i].nalozi.push(naloziToExport[j]);
							if(!isNaN(parseFloat(naloziToExport[j].ukupanIznos))){
								json[i].pare = json[i].pare + parseFloat(naloziToExport[j].ukupanIznos);
							}
						}
					}
				}

				for(var i=0;i<json.length;i++){
					console.log(json[i].podizvodjac)
					console.log("Ukupno novca: "+brojSaRazmacima(json[i].pare));
					console.log("Ukupno naloga: "+json[i].nalozi.length)
					console.log("------------------")
				}



			})
			.catch((error)=>{
				console.log(error)
			})
			

		})
		.catch((error)=>{
			console.log(error)
		})*/


		/*var nalozi = await naloziDB.find({}).toArray();
		var naloziToExport = [];
		for(var i=0;i<nalozi.length;i++){
			if(nalozi[i].prijemnica.datum.datum.includes("05.2025")){
				naloziToExport.push(nalozi[i])
			}
		}
		var brojeviNaloga = [];
		for(var i=0;i<naloziToExport.length;i++){
			brojeviNaloga.push(naloziToExport[i].broj)
		}	
		var reversi = await magacinReversiDB.find({nalog:{$in:brojeviNaloga}}).toArray();

		var proizvodi = await proizvodiDB.find({}).toArray();
		var zaduzeneStavke = [];
		for(var i=0;i<reversi.length;i++){
			for(var j=0;j<reversi[i].zaduzenje.length;j++){
				var stavkaPostoji = false;
				var indexStavke = -1;
				for(var k=0;k<zaduzeneStavke.length;k++){
					if(zaduzeneStavke[k].uniqueId==reversi[i].zaduzenje[j].uniqueId){
						stavkePostoji = true;
						indexStavke = k;
						break;
					}
				}
				var uzeto = isNaN(parseFloat(reversi[i].zaduzenje[j].quantity)) ? 0 : parseFloat(reversi[i].zaduzenje[j].quantity);
				var vraceno = isNaN(parseFloat(reversi[i].zaduzenje[j].quantity2)) ? 0 : parseFloat(reversi[i].zaduzenje[j].quantity2);
				if(stavkaPostoji){
					
					zaduzeneStavke[indexStavke].kolicina += uzeto - vraceno;
				}else{
					var json = {};
					json.uniqueId = reversi[i].zaduzenje[j].uniqueId;
					json.kolicina = uzeto - vraceno;
					zaduzeneStavke.push(json)
				}
			}
		}

		for(var i=0;i<zaduzeneStavke.length;i++){
			zaduzeneStavke[i].cena = 0;
			zaduzeneStavke[i].naziv = 0;
			for(var j=0;j<proizvodi.length;j++){
				if(proizvodi[j].uniqueId==zaduzeneStavke[i].uniqueId){
					zaduzeneStavke[i].cena = isNaN(parseFloat(proizvodi[j].price)) ? 0 : parseFloat(proizvodi[j].price);
					zaduzeneStavke[i].naziv = proizvodi[j].name;
				}
			}
		}

		var csvString = "Naziv;Kolicina;Cena stavke\r\n"
		for(var i=0;i<zaduzeneStavke.length;i++){
			csvString+=zaduzeneStavke[i].naziv+";"+zaduzeneStavke[i].kolicina+";"+zaduzeneStavke[i].cena+"\r\n"
		}
		fs.writeFileSync("potrosnja.csv",csvString,{encoding:"utf8"});
		console.log("Wrote file")*/


		/*var nalozi = await naloziDB.find({"prijemnica.datum.datum":{$regex:"06.2025"}}).toArray()
		console.log(nalozi.length)
		for(var i=0;i<nalozi.length;i++){
			if(podizvodjaci.indexOf(nalozi[i].majstor)<0){
				nalozi.splice(i,1);
				i--;
			}
		}
		console.log(nalozi.length);
		var iznos = 0;
		var naloziPreko50k = 0;
		var iznosStanova = 0;
		var brojStanova = 0;
		var iznosOdgusenja = 0;
		var brojOdgusenja = 0;
		var targets = ['ertik', 'ERTIK','spit', 'SPIT','STAN','stan','Stan','st.','St.','ST.'];
		var odgusenjeCodes = ['80.02.09.001','80.02.09.002','80.02.09.005','80.02.10.007'];
		var odlazak = [];
		var brojeviNaloga = []
		for(var i=0;i<nalozi.length;i++){
			iznos = iznos + parseFloat(nalozi[i].ukupanIznos);
			if(parseFloat(nalozi[i].ukupanIznos)>=50000){
				naloziPreko50k++;
			}

			var jesteStan = false;
			for(var j=0;j<targets.length;j++){
				if(nalozi[i].opis){
					if(nalozi[i].opis.includes(targets[j])){
						jesteStan = true;
					}
				}
			}
			if(jesteStan){
				iznosStanova = iznosStanova + parseFloat(nalozi[i].ukupanIznos);
				brojStanova++;
			}

			var jesteOdgusenje = false;
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(odgusenjeCodes.indexOf(nalozi[i].obracun[j].code)>0){
					jesteOdgusenje = true;
				}
			}

			if(jesteOdgusenje){
				var jesteOdgusenje = true;
				for(var j=0;j<nalozi[i].obracun.length;j++){
					if(odgusenjeCodes.indexOf(nalozi[i].obracun[j].code)<0 && nalozi[i].obracun[j].code!="80.04.01.002" ){
						jesteOdgusenje = false;
					}
				}
				if(jesteOdgusenje){
					iznosOdgusenja = iznosOdgusenja + parseFloat(nalozi[i].ukupanIznos);
					brojOdgusenja++;
					brojeviNaloga.push(nalozi[i].broj)
				}
				
			}
		}

		console.log("СТАТИСТИКА ПОДИЗВОЂАЧА ЗА МЕСЕЦ ЈУН 2025.")
		console.log("  Укупан износ: " + brojSaRazmacima(iznos) + " дин. / " + nalozi.length + " налога" )
		console.log("  Налози преко 50 000 дин.: " + naloziPreko50k + " налога" )
		console.log("  Одгушења: " + brojSaRazmacima(iznosOdgusenja) + " дин. / " + brojOdgusenja + " налога" )
		console.log("  Станови: " + brojSaRazmacima(iznosStanova) + " дин. / " + brojStanova + " налога" )
		console.log(brojeviNaloga)*/

		/*var nalozi = await naloziDB.find({"prijemnica.datum.datum":{$regex:"06.2025"}}).toArray();
		var sifreOdgusenja = ["80.02.09.001","80.02.09.002","80.02.09.005","80.02.10.007","80.02.10.003"];
		var naloziJson = []
		for(var i=0;i<nalozi.length;i++){
			var imaOdgusenje = false;
			var json = {};
			json.iznos = 0;
			json.nalog = nalozi[i].broj;
			json.radnaJedinica = nalozi[i].radnaJedinica;
			json.adresa = nalozi[i].adresa;
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifreOdgusenja.indexOf(nalozi[i].obracun[j].code)>=0){
					for(var k=0;k<cenovnik.length;k++){
						if(nalozi[i].obracun[j].code==cenovnik[k].code){
							json.iznos = json.iznos + parseFloat(cenovnik[k].price)*parseFloat(nalozi[i].obracun[j].quantity);
							//break;
						}
					}
					imaOdgusenje = true;
				}
			}
			if(imaOdgusenje){
				json.iznos = json.iznos + 1150;
				naloziJson.push(json);
			}
		}

		var csvString = "Broj naloga;Radna Jedinica;Adresa;Iznos\r\n";
		for(var i=0;i<naloziJson.length;i++){
			csvString += naloziJson[i].nalog +";"+naloziJson[i].radnaJedinica+";"+naloziJson[i].adresa+";"+naloziJson[i].iznos+"\r\n";
		}
		fs.writeFileSync("odgusenja.csv",csvString,{encoding:"utf8"});
		console.log("Wrote file")*/

		/*var stavkeStringArray = fs.readFileSync("stavke.csv",{encoding:"utf8"}).split("\r\n");
		var stavke = [];
		for(var i=0;i<stavkeStringArray.length;i++){
			var stavkaJson = {};
			stavkaJson.code = stavkeStringArray[i];
			stavkaJson.koriscenaKolicina = 0;
			stavke.push(stavkaJson);
		}

		console.log("Pocinjem analizu")

		var nalozi = await naloziDB.find({majstor:{$in:podizvodjaci}}).toArray();
		console.log(nalozi.length)
		var ukupnoStavki = 0;
		var ukupnoSaKolicinama = 0;
		var cenovnikAnaliza = await pricesDB.find({}).toArray();
		for(var i=0;i<cenovnikAnaliza.length;i++){
			cenovnikAnaliza[i].korisceno = 0;
			cenovnikAnaliza[i].koriscenaKolicina = 0;
		}
		for(var i=0;i<nalozi.length;i++){
			for(var j=0;j<nalozi[i].obracun.length;j++){
				ukupnoStavki++;
				var kolicina = isNaN(parseFloat(nalozi[i].obracun[j].quantity)) ? 0 : parseFloat(nalozi[i].obracun[j].quantity);
				if(kolicina==0){
					//console.log(nalozi[i].obracun[j].quantity)
				}
				ukupnoSaKolicinama = ukupnoSaKolicinama + kolicina;
			}
		}



		for(var i=0;i<nalozi.length;i++){
			for(var j=0;j<nalozi[i].obracun.length;j++){
				for(var k=0;k<cenovnikAnaliza.length;k++){
					
					if(nalozi[i].obracun[j].code==cenovnikAnaliza[k].code){
						cenovnikAnaliza[k].korisceno++;
						var kolicina = isNaN(parseFloat(nalozi[i].obracun[j].quantity)) ? 0 : parseFloat(nalozi[i].obracun[j].quantity);
						cenovnikAnaliza[k].koriscenaKolicina = cenovnikAnaliza[k].koriscenaKolicina + kolicina;
						break;
					}
				}
			}
		}

		for(var i=0;i<stavke.length;i++){
			for(var j=0;j<cenovnikAnaliza.length;j++){
				if(cenovnikAnaliza[j].code==stavke[i].code){
					stavke[i].koriscenaKolicina = cenovnikAnaliza[j].koriscenaKolicina;
				}
			}
		}

		var csvString = "Sifra;Kolicina\r\n";
		for(var i=0;i<stavke.length;i++){
			csvString += stavke[i].code + ";" + stavke[i].koriscenaKolicina + "\r\n"
		}
		fs.writeFileSync("analiza.csv",csvString,{encoding:"utf8"});
		console.log("wrote file");*/

		/*console.log("Pocinjem analizu")

		var nalozi = await naloziDB.find({}).toArray();
		var ukupnoStavki = 0;
		var ukupnoSaKolicinama = 0;
		var cenovnikAnaliza = await pricesDB.find({}).toArray();
		for(var i=0;i<cenovnikAnaliza.length;i++){
			cenovnikAnaliza[i].korisceno = 0;
			cenovnikAnaliza[i].koriscenaKolicina = 0;
		}
		console.log("Analiziram ukupno stavke")
		for(var i=0;i<nalozi.length;i++){
			for(var j=0;j<nalozi[i].obracun.length;j++){
				ukupnoStavki++;
				var kolicina = isNaN(parseFloat(nalozi[i].obracun[j].quantity)) ? 0 : parseFloat(nalozi[i].obracun[j].quantity);
				if(kolicina==0){
					//console.log(nalozi[i].obracun[j].quantity)
				}
				ukupnoSaKolicinama = ukupnoSaKolicinama + kolicina;
			}
		}
		console.log("Ukupno stavki: "+ukupnoStavki)
		console.log("Ukupno stavki sa kolicinama: "+ukupnoSaKolicinama);

		for(var i=0;i<nalozi.length;i++){
			for(var j=0;j<nalozi[i].obracun.length;j++){
				for(var k=0;k<cenovnikAnaliza.length;k++){
					
					if(nalozi[i].obracun[j].code==cenovnikAnaliza[k].code){
						cenovnikAnaliza[k].korisceno++;
						var kolicina = isNaN(parseFloat(nalozi[i].obracun[j].quantity)) ? 0 : parseFloat(nalozi[i].obracun[j].quantity);
						cenovnikAnaliza[k].koriscenaKolicina = cenovnikAnaliza[k].koriscenaKolicina + kolicina;
						break;
					}
				}
			}
		}


		var maksimum = 6;
		var csvString = "Sifra stavke;Naziv stavke;Jedinica mere;Cena;Ukupno puta korisceno;Procenat Koriscenja;Skaliran procenat koriscenja [6%];Procenat koriscenja kolicina;Skaliran procenat koriscenja kolicina [6%]\r\n";
		for(var i=0;i<cenovnikAnaliza.length;i++){
			cenovnikAnaliza[i].procenatKoriscenja = eval(100*cenovnikAnaliza[i].korisceno/ukupnoStavki);
			cenovnikAnaliza[i].skaliranProcenatKoriscenja = 100*(cenovnikAnaliza[i].procenatKoriscenja)/maksimum;

			cenovnikAnaliza[i].procenatKoriscenjaKolicina = eval(100*cenovnikAnaliza[i].koriscenaKolicina/ukupnoSaKolicinama);
			cenovnikAnaliza[i].skaliranProcenatKoriscenjaKolicina = 100*(cenovnikAnaliza[i].procenatKoriscenjaKolicina)/maksimum;
			csvString += cenovnikAnaliza[i].code +";"+cenovnikAnaliza[i].name+";"+cenovnikAnaliza[i].unit+";"+cenovnikAnaliza[i].price+";"+cenovnikAnaliza[i].korisceno+";"+cenovnikAnaliza[i].procenatKoriscenja+";"+cenovnikAnaliza[i].skaliranProcenatKoriscenja+";"+cenovnikAnaliza[i].procenatKoriscenjaKolicina+";"+cenovnikAnaliza[i].skaliranProcenatKoriscenjaKolicina+"\r\n";
		}
		fs.writeFileSync("analiza.csv",csvString,{encoding:"utf8"});
		console.log("wrote file");*/

		/*var nalozi = [];
		var naloziApril = await naloziDB.find({"datum.datum":{$regex:"04.2025"}}).toArray();
		for(var i=0;i<naloziApril.length;i++){
			naloziApril[i].mesec = "April 2025";
			nalozi.push(naloziApril[i])
		}
		var naloziMaj = await naloziDB.find({"datum.datum":{$regex:"05.2025"}}).toArray();
		for(var i=0;i<naloziMaj.length;i++){
			naloziMaj[i].mesec = "Maj 2025";
			nalozi.push(naloziMaj[i])
		}
		var naloziJun = await naloziDB.find({"datum.datum":{$regex:"06.2025"}}).toArray();
		for(var i=0;i<naloziJun.length;i++){
			naloziJun[i].mesec = "Jun 2025";
			nalozi.push(naloziJun[i]);
		}
		var woma	= ["80.02.09.020","80.02.09.021","80.02.09.022"];
		var rucno = ["80.02.09.001","80.02.09.002","80.02.09.003","80.02.09.004","80.02.09.005"];
		var crp   = ["80.02.09.009","80.02.09.010","80.02.09.012","80.02.09.025"];
		var kop 	= ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.025"];
		var mas 	= ["80.03.01.019","80.03.01.020","80.03.01.025"];
		var kup 	= ["80.01.05.057","80.01.05.058","80.01.05.059","80.01.05.060","80.01.05.061","80.01.05.062","80.01.05.063","80.01.05.064"];

		for(var i=0;i<nalozi.length;i++){
			console.log(nalozi[i].mesec)
			nalozi[i].tipNaloga = "ZAMENA";
			if(parseFloat(nalozi[i].ukupanIznos)==0){
				nalozi.splice(i,1);
				i--;
			}
		}


		for(var i=0;i<nalozi.length;i++){
			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(kop.indexOf(nalozi[i].obracun[k].code)>=0){
						nalozi[i].tipNaloga = "KOPANJE";
					}
				}
			}
			

			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(woma.indexOf(nalozi[i].obracun[k].code)>=0){
						nalozi[i].tipNaloga = "WOMA";
					}
				}
			}

			

			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(rucno.indexOf(nalozi[i].obracun[k].code)>=0){
						if(parseFloat(nalozi[i].ukupanIznos)<20000){
							nalozi[i].tipNaloga = "SAJLA";
						}
					}
				}
			}

			

			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(kup.indexOf(nalozi[i].obracun[k].code)>=0){
						if(parseFloat(nalozi[i].ukupanIznos)<5500){
							//nalozi[i].tipNaloga = "SPOJKA";
						}
					}
				}
			}

			
			if(nalozi[i].tipNaloga=="ZAMENA"){
				if(nalozi[i].obracun.length==2){
					if(nalozi[i].obracun[0].code=="80.04.01.002" && nalozi[i].obracun[1].code=="80.04.01.005"){
						nalozi[i].tipNaloga = "LOKALNO";
					}else if(nalozi[i].obracun[0].code=="80.04.01.005" && nalozi[i].obracun[1].code=="80.04.01.002"){
						nalozi[i].tipNaloga = "LOKALNO";
					}
				}else if(nalozi[i].obracun.length==1){
					if(nalozi[i].obracun[0].code=="80.04.01.002" || nalozi[i].obracun[0].code=="80.04.01.005"){
						nalozi[i].tipNaloga = "LOKALNO";
					}
				}
			}
		}
		var csvString = "Broj naloga;Mesec;Radna Jedinica;Tip;Iznos\r\n";
		for(var i=0;i<nalozi.length;i++){
			csvString += nalozi[i].broj + ";"+nalozi[i].mesec+";" +nalozi[i].radnaJedinica +";"+nalozi[i].tipNaloga+";"+ nalozi[i].ukupanIznos+"\r\n"; 
		}					
		fs.writeFileSync("nalozi.csv",csvString,{encoding:"Utf8"})
		console.log("Wrote file");*/

		/*var cenovnikString = fs.readFileSync("cenovnik.csv",{encoding:"utf8"});
		var cenovnikStringArray = cenovnikString.split("\r\n");
		var cenovnikJson = [];
		for(var i=1;i<cenovnikStringArray.length;i++){
			var tempArray = smartSplitCSVLine(cenovnikStringArray[i]);
			var json = [];
			json.sifra = tempArray[0];
			json.stariNaziv = tempArray[1];
			json.noviNaziv = tempArray[2];
			json.jedinicaMere = tempArray[3];
			json.maxCena = tempArray[5];
			json.novaCena = parseFloat(tempArray[6]);
			cenovnikJson.push(json)
		}
		//console.log(cenovnikJson)
		for(var i=0;i<cenovnikJson.length;i++){
			cenovnikJson[i].cena = cenovnikJson.novaCena;
			for(var j=0;j<cenovnik.length;j++){
				if(cenovnikJson[i].sifra==cenovnik[j].code){
					cenovnikJson[i].cena = cenovnik[j].price;
				}
			}

			cenovnikJson[i].cenaVelikihPodizvodjaca = cenovnikJson.novaCena;
			for(var j=0;j<cenovnikHigh.length;j++){
				if(cenovnikJson[i].sifra==cenovnikHigh[j].code){
					cenovnikJson[i].cenaVelikihPodizvodjaca = cenovnikHigh[j].price;
				}
			}


			cenovnikJson[i].cenaNiskihPodizvodjaca = cenovnikJson.novaCena;
			for(var j=0;j<cenovnikLow.length;j++){
				if(cenovnikJson[i].sifra==cenovnikLow[j].code){
					cenovnikJson[i].cenaNiskihPodizvodjaca = cenovnikLow[j].price;
				}
			}
		}

		var csvString = "Sifra;Stari naziv;Novi Naziv;Jedinica mere;Max cena;Nova Cena;Stara Cena;Cena velikog podizvodjaca;Cena malog podizvodjaca\r\n"
		for(var i=0;i<cenovnikJson.length;i++){
			var cena = cenovnikJson[i];
			csvString += cena.sifra+";"+cena.stariNaziv+";"+cena.noviNaziv+";"+cena.jedinicaMere+";"+cena.maxCena+";"+cena.novaCena+";"+cena.cena+";"+cena.cenaVelikihPodizvodjaca+";"+cena.cenaNiskihPodizvodjaca+"\r\n";
		}
		fs.writeFileSync("cenovnikAnaliza.csv",csvString,{encoding:"utf8"})
		console.log("Wrote file");*/


		/*var nalozi = await naloziDB.find({}).toArray();
		var rucno = ["80.02.09.001","80.02.09.002","80.02.09.003","80.02.09.004","80.02.09.005"];
		var crp   = ["80.02.09.009","80.02.09.010","80.02.09.012","80.02.09.025"];
		var naloziToExport = [];
		var brojeviNaloga = [];
		for(var i=0;i<nalozi.length;i++){
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(crp.indexOf(nalozi[i].obracun[j].code)>=0){
					naloziToExport.push(nalozi[i]);
					brojeviNaloga.push(nalozi[i].broj)
				}
			}
		}
		console.log(brojeviNaloga.length)

		var counter  =	0;
		var dodele = await dodeljivaniNaloziDB.find({nalog:{$in:brojeviNaloga}}).toArray()
		for(var i=0;i<dodele.length;i++){
			if(dodele[i].majstor=="PS9fh--1692263743552"){
				counter++;
			}
		}
		console.log("Crpljenje "+counter);*/


		/*var nalozi = [];
		var naloziApril = await naloziDB.find({"datum.datum":{$regex:"04.2025"}}).toArray();
		for(var i=0;i<naloziApril.length;i++){
			naloziApril[i].mesec = "April 2025";
			nalozi.push(naloziApril[i])
		}
		var naloziMaj = await naloziDB.find({"datum.datum":{$regex:"05.2025"}}).toArray();
		for(var i=0;i<naloziMaj.length;i++){
			naloziMaj[i].mesec = "Maj 2025";
			nalozi.push(naloziMaj[i])
		}
		var naloziJun = await naloziDB.find({"datum.datum":{$regex:"06.2025"}}).toArray();
		for(var i=0;i<naloziJun.length;i++){
			naloziJun[i].mesec = "Jun 2025";
			nalozi.push(naloziJun[i]);
		}


		var naloziApril = await naloziDB.find({"datum.datum":{$regex:"04.2024"}}).toArray();
		for(var i=0;i<naloziApril.length;i++){
			naloziApril[i].mesec = "April 2024";
			nalozi.push(naloziApril[i])
		}
		var naloziMaj = await naloziDB.find({"datum.datum":{$regex:"05.2024"}}).toArray();
		for(var i=0;i<naloziMaj.length;i++){
			naloziMaj[i].mesec = "Maj 2024";
			nalozi.push(naloziMaj[i])
		}
		var naloziJun = await naloziDB.find({"datum.datum":{$regex:"06.2024"}}).toArray();
		for(var i=0;i<naloziJun.length;i++){
			naloziJun[i].mesec = "Jun 2024";
			nalozi.push(naloziJun[i]);
		};

		var woma	= ["80.02.09.020","80.02.09.021","80.02.09.022"];
		var rucno = ["80.02.09.001","80.02.09.002","80.02.09.003","80.02.09.004","80.02.09.005"];
		var crp   = ["80.02.09.009","80.02.09.010","80.02.09.012","80.02.09.025"];
		var kop 	= ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.025"];
		var mas 	= ["80.03.01.019","80.03.01.020","80.03.01.025"];
		var kup 	= ["80.01.05.057","80.01.05.058","80.01.05.059","80.01.05.060","80.01.05.061","80.01.05.062","80.01.05.063","80.01.05.064"];

		for(var i=0;i<nalozi.length;i++){
			nalozi[i].tipNaloga = "ZAMENA";
			if(parseFloat(nalozi[i].ukupanIznos)==0){
				nalozi.splice(i,1);
				i--;
			}
		}


		for(var i=0;i<nalozi.length;i++){
			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(kop.indexOf(nalozi[i].obracun[k].code)>=0){
						nalozi[i].tipNaloga = "KOPANJE";
					}
				}
			}
			

			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(woma.indexOf(nalozi[i].obracun[k].code)>=0){
						nalozi[i].tipNaloga = "WOMA";
					}
				}
			}

			

			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(rucno.indexOf(nalozi[i].obracun[k].code)>=0){
						if(parseFloat(nalozi[i].ukupanIznos)<20000){
							nalozi[i].tipNaloga = "SAJLA";
						}
					}
				}
			}

			

			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(kup.indexOf(nalozi[i].obracun[k].code)>=0){
						if(parseFloat(nalozi[i].ukupanIznos)<5500){
							nalozi[i].tipNaloga = "SPOJKA";
						}
					}
				}
			}

			
			if(nalozi[i].tipNaloga=="ZAMENA"){
				if(nalozi[i].obracun.length==2){
					if(nalozi[i].obracun[0].code=="80.04.01.002" && nalozi[i].obracun[1].code=="80.04.01.005"){
						nalozi[i].tipNaloga = "LOKALNO";
					}else if(nalozi[i].obracun[0].code=="80.04.01.005" && nalozi[i].obracun[1].code=="80.04.01.002"){
						nalozi[i].tipNaloga = "LOKALNO";
					}
				}else if(nalozi[i].obracun.length==1){
					if(nalozi[i].obracun[0].code=="80.04.01.002" || nalozi[i].obracun[0].code=="80.04.01.005"){
						nalozi[i].tipNaloga = "LOKALNO";
					}
				}
			}
		}


		var meseci = ["April 2024","Maj 2024","Jun 2024","April 2025","Maj 2025","Jun 2025"];
		var radneJedinice = ["NOVI BEOGRAD","ZEMUN","RAKOVICA","ČUKARICA","SAVSKI VENAC","ZVEZDARA","VOŽDOVAC","VRAČAR","PALILULA","STARI GRAD"];
		var tipoviNaloga = ["ZAMENA","KOPANJE","SAJLA","LOKALNO","SPOJKA","WOMA"];
		for(var i=0;i<meseci.length;i++){
			for(var j=0;j<radneJedinice.length;j++){
				console.log(meseci[i]+" / "+radneJedinice[j])
				for(var k=0;k<tipoviNaloga.length;k++){
					var ukupanIznos = 0;
					var ukupnoNaloga = 0;
					for(var l=0;l<nalozi.length;l++){
						if(nalozi[l].mesec == meseci[i] && nalozi[l].radnaJedinica == radneJedinice[j] && nalozi[l].tipNaloga==tipoviNaloga[k]){
							ukupnoNaloga++;
							ukupanIznos = ukupanIznos + parseFloat(nalozi[l].ukupanIznos);
						}
					}
					console.log(ukupnoNaloga);
				}	
			}
		}*/


		/*var csvString = "Broj naloga;Mesec;Radna Jedinica;Tip;Iznos\r\n";
		for(var i=0;i<nalozi.length;i++){
			csvString += nalozi[i].broj + ";"+nalozi[i].mesec+";" +nalozi[i].radnaJedinica +";"+nalozi[i].tipNaloga+";"+ nalozi[i].ukupanIznos+"\r\n"; 
		}					
		fs.writeFileSync("nalozi.csv",csvString,{encoding:"Utf8"})
		console.log("Wrote file");*/

		/*var nalozi = await nalozi2023DB.find({}).toArray();
		var meseci = ["April 2023","Maj 2023","Jun 2023"];
		var radneJedinice = ["NOVI BEOGRAD","ZEMUN","RAKOVICA","ČUKARICA","SAVSKI VENAC","ZVEZDARA","VOŽDOVAC","VRAČAR","PALILULA","STARI GRAD"];
		for(var i=0;i<meseci.length;i++){
			
			for(var j=0;j<radneJedinice.length;j++){
				var ukupanIznos = 0;
				var ukupnoNaloga = 0;
				for(var k=0;k<nalozi.length;k++){
					if(nalozi[k].radnaJedinica==radneJedinice[j]){
						if(nalozi[k].radPregledan.includes("04.2023") && meseci[i]=="April 2023"){
							ukupanIznos = ukupanIznos + parseFloat(nalozi[k].ukupanIznos);
							ukupnoNaloga++;
						}else if(nalozi[k].radPregledan.includes("05.2023") && meseci[i]=="Maj 2023"){
							ukupanIznos = ukupanIznos + parseFloat(nalozi[k].ukupanIznos);
							ukupnoNaloga++;
						}else if(nalozi[k].radPregledan.includes("06.2023") && meseci[i]=="Jun 2023"){
							ukupanIznos = ukupanIznos + parseFloat(nalozi[k].ukupanIznos);
							ukupnoNaloga++;
						}
					}
				}
				console.log(meseci[i] +" / "+ radneJedinice[j]);
				console.log(ukupanIznos)
				console.log(ukupnoNaloga);
				console.log("---------------------")

			}
		}*/

		/*var nalozi = await portalStambenoTestDB.find({vrsta_promene:"STATUS",datum_izdavanja_naloga: {$regex: /^2025\-(04|05|06)/}}).toArray();
		var separated = [];
		for(var i=0;i<nalozi.length;i++){
			if(nalozi[i].status_code=="IZVRSEN"){
				nalozi[i].starttime = new Date(nalozi[i].datum_azuriranja).getTime();
				for(var j=0;j<nalozi.length;j++){
					if(nalozi[j].status_code=="FAKTURISAN" && nalozi[i].broj_naloga==nalozi[j].broj_naloga){
						nalozi[i].endtime = new Date(nalozi[j].datum_azuriranja).getTime();
						//console.log(nalozi[i].endtime)
						nalozi[i].dani = (nalozi[i].endtime - nalozi[i].starttime) / (1000 * 60 * 60 * 24);
						console.log(nalozi[i].dani)
					}
				}
			}
		}*/


		//ZA HERMINU
		/*var mesec = "10.2025"
		//Hermina Wome
		var nalozi = await naloziDB.find({}).toArray();
		var nalozi2024 = await nalozi2024DB.find({}).toArray();
		for(var i=0;i<nalozi2024.length;i++){
			nalozi.push(nalozi2024[i])
		}
		var naloziToExport = [];
		for(var i=0;i<nalozi.length;i++){
			if(nalozi[i].prijemnica.datum.datum.includes(mesec)){
				var woma = ["80.02.09.020","80.02.09.021","80.02.09.022"];
				nalozi[i].iznosWoma = 0;
				for(var j=0;j<nalozi[i].obracun.length;j++){
					if(woma.indexOf(nalozi[i].obracun[j].code)>=0){
						for(var k=0;k<cenovnik.length;k++){
							if(cenovnik[k].code==nalozi[i].obracun[j].code){
								nalozi[i].iznosWoma += nalozi[i].obracun[j].quantity*cenovnik[k].price;
								break;
							}
							
						}
						
					}
				}
				if(nalozi[i].iznosWoma>0){
					naloziToExport.push(nalozi[i]);
				}
			}
		}

		var csvString = "Broj naloga;Radna Jedinica;Adresa;Datum Naloga; Datum Prijemnice; Iznos naloga; Iznos Wome\r\n";
		for(var i=0;i<naloziToExport.length;i++){
			csvString += naloziToExport[i].broj + ";" +naloziToExport[i].radnaJedinica +";"+naloziToExport[i].adresa+";"+ naloziToExport[i].datum.datum + ";" + naloziToExport[i].prijemnica.datum.datum+ ";" +naloziToExport[i].ukupanIznos +";"+naloziToExport[i].iznosWoma+"\r\n"; 
		}					
		fs.writeFileSync("naloziWome.csv",csvString,{encoding:"Utf8"})
		console.log("Wrote file")


		//Hermina kopanje rucno
		var nalozi = await naloziDB.find({}).toArray();
		var nalozi2024 = await nalozi2024DB.find({}).toArray();
		for(var i=0;i<nalozi2024.length;i++){
			nalozi.push(nalozi2024[i])
		}
		var naloziToExport = [];
		for(var i=0;i<nalozi.length;i++){
			if(nalozi[i].prijemnica.datum.datum.includes(mesec)){
				var kop = ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.025"];
				nalozi[i].iznosKop = 0;
				for(var j=0;j<nalozi[i].obracun.length;j++){
					if(kop.indexOf(nalozi[i].obracun[j].code)>=0){
						for(var k=0;k<cenovnik.length;k++){
							if(cenovnik[k].code==nalozi[i].obracun[j].code){
								nalozi[i].iznosKop += nalozi[i].obracun[j].quantity*cenovnik[k].price;
								break;
							}
							
						}
						
					}
				}
				if(nalozi[i].iznosKop>0){
					naloziToExport.push(nalozi[i]);
				}
			}
		}

		var csvString = "Broj naloga;Radna Jedinica;Adresa;Datum Naloga; Datum Prijemnice; Iznos naloga; Iznos Kopanja\r\n";
		for(var i=0;i<naloziToExport.length;i++){
			csvString += naloziToExport[i].broj + ";" +naloziToExport[i].radnaJedinica +";"+naloziToExport[i].adresa+";"+ naloziToExport[i].datum.datum + ";" + naloziToExport[i].prijemnica.datum.datum+ ";" +naloziToExport[i].ukupanIznos +";"+naloziToExport[i].iznosKop+"\r\n"; 
		}					
		fs.writeFileSync("naloziRucnoKopanje.csv",csvString,{encoding:"Utf8"})
		console.log("Wrote file")


		//Hermina masinsko kopanje
		var nalozi = await naloziDB.find({}).toArray();
		var nalozi2024 = await nalozi2024DB.find({}).toArray();
		for(var i=0;i<nalozi2024.length;i++){
			nalozi.push(nalozi2024[i])
		}
		var naloziToExport = [];
		for(var i=0;i<nalozi.length;i++){
			if(nalozi[i].prijemnica.datum.datum.includes(mesec)){
				var mas = ["80.03.01.019","80.03.01.020","80.03.01.025"];
				nalozi[i].iznosKop = 0;
				for(var j=0;j<nalozi[i].obracun.length;j++){
					if(mas.indexOf(nalozi[i].obracun[j].code)>=0){
						for(var k=0;k<cenovnik.length;k++){
							if(cenovnik[k].code==nalozi[i].obracun[j].code){
								nalozi[i].iznosKop += nalozi[i].obracun[j].quantity*cenovnik[k].price;
								break;
							}
							
						}
						
					}
				}
				if(nalozi[i].iznosKop>0){
					naloziToExport.push(nalozi[i]);
				}
			}
		}

		var csvString = "Broj naloga;Radna Jedinica;Adresa;Datum Naloga; Datum Prijemnice; Iznos naloga; Iznos Kopanja\r\n";
		for(var i=0;i<naloziToExport.length;i++){
			csvString += naloziToExport[i].broj + ";" +naloziToExport[i].radnaJedinica +";"+naloziToExport[i].adresa+";"+ naloziToExport[i].datum.datum + ";" + naloziToExport[i].prijemnica.datum.datum+ ";" +naloziToExport[i].ukupanIznos +";"+naloziToExport[i].iznosKop+"\r\n"; 
		}					
		fs.writeFileSync("naloziMasinskoKopanje.csv",csvString,{encoding:"Utf8"})
		console.log("Wrote file")*/







		/*var nalozi = await naloziDB.find({majstor:"3XIoPOY--1751371868923"}).toArray();
		var nalozi2024 = await nalozi2024DB.find({majstor:"3XIoPOY--1751371868923"}).toArray();
		for(var i=0;i<nalozi2024.length;i++){
			nalozi.push(nalozi2024[i])
		}
		var ukupanIznos = 0;
		for(var i=0;i<nalozi.length;i++){
			ukupanIznos = ukupanIznos + parseFloat(nalozi[i].ukupanIznos)
		}

		nalozi.sort((a, b) => a.datum.datetime - b.datum.datetime);
		console.log("MEGABILD");
		console.log("Iznos naloga: "+brojSaRazmacima(ukupanIznos));
		console.log("Ukupno naloga: "+nalozi.length);
		//console.log("Prvi nalog : "+nalozi[0].datum.datum);
		//console.log("Drugi nalog : "+nalozi[0].datum.datum);*/


		/*var nalozi = await naloziDB.find({"datum.datum":{$regex:"09.2025"}}).toArray();
		var cutOff2 = new Date("2025-09-14").getTime();
		var cutOff1 = new Date("2025-09-01").getTime();
		for(var i=0;i<nalozi.length;i++){
			//console.log(nalozi[i].datum.datetime + " vs "+cutOff)
			//if(nalozi[i].datum.datetime>cutOff1 && nalozi[i].datum.datetime<cutOff2){
				//nalozi.splice(i,1);
				//i--;
			//}
		}
		var saIznosom = 0;
		var ukupanIznos = 0;
		for(var i=0;i<nalozi.length;i++){
			if(parseFloat(nalozi[i].ukupanIznos)>0){
				saIznosom++;
			}
			ukupanIznos = ukupanIznos + parseFloat(nalozi[i].ukupanIznos)
		}
		console.log("Iznos naloga: "+brojSaRazmacima(ukupanIznos));
		console.log("Ukupno naloga: "+nalozi.length);
		console.log("Ukupno obracunatih naloga: "+saIznosom);

		nalozi.sort((a, b) => a.datum.datetime - b.datum.datetime);

		var woma	= ["80.02.09.020","80.02.09.021","80.02.09.022"];
		var rucno = ["80.02.09.001","80.02.09.002","80.02.09.003","80.02.09.004","80.02.09.005"];
		var crp   = ["80.02.09.009","80.02.09.010","80.02.09.012","80.02.09.025"];
		var kop 	= ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.025"];
		var mas 	= ["80.03.01.019","80.03.01.020","80.03.01.025"];
		var kup 	= ["80.01.05.057","80.01.05.058","80.01.05.059","80.01.05.060","80.01.05.061","80.01.05.062","80.01.05.063","80.01.05.064"];

		for(var i=0;i<nalozi.length;i++){
			nalozi[i].tipNaloga = "ZAMENA";
		}


		for(var i=0;i<nalozi.length;i++){
			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(kop.indexOf(nalozi[i].obracun[k].code)>=0){
						nalozi[i].tipNaloga = "KOPANJE";
					}
				}
			}
			

			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(woma.indexOf(nalozi[i].obracun[k].code)>=0){
						nalozi[i].tipNaloga = "WOMA";
					}
				}
			}

			

			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(rucno.indexOf(nalozi[i].obracun[k].code)>=0){
						if(parseFloat(nalozi[i].ukupanIznos)<20000){
							nalozi[i].tipNaloga = "SAJLA";
						}
					}
				}
			}

			

			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(kup.indexOf(nalozi[i].obracun[k].code)>=0){
						if(parseFloat(nalozi[i].ukupanIznos)<5500){
							nalozi[i].tipNaloga = "SPOJKA";
						}
					}
				}
			}

			
			if(nalozi[i].tipNaloga=="ZAMENA"){
				if(nalozi[i].obracun.length==2){
					if(nalozi[i].obracun[0].code=="80.04.01.002" && nalozi[i].obracun[1].code=="80.04.01.005"){
						nalozi[i].tipNaloga = "LOKALNO";
					}else if(nalozi[i].obracun[0].code=="80.04.01.005" && nalozi[i].obracun[1].code=="80.04.01.002"){
						nalozi[i].tipNaloga = "LOKALNO";
					}
				}else if(nalozi[i].obracun.length==1){
					if(nalozi[i].obracun[0].code=="80.04.01.002" || nalozi[i].obracun[0].code=="80.04.01.005"){
						nalozi[i].tipNaloga = "LOKALNO";
					}
				}
			}
		}

		var csvString = "Broj naloga;Mesec;Radna Jedinica;Tip;Iznos\r\n";
		for(var i=0;i<nalozi.length;i++){
			csvString += nalozi[i].broj + ";"+nalozi[i].mesec+";" +nalozi[i].radnaJedinica +";"+nalozi[i].tipNaloga+";"+ nalozi[i].ukupanIznos+"\r\n"; 
		}					
		fs.writeFileSync("nalozi2.csv",csvString,{encoding:"Utf8"})
		console.log("Wrote file");*/


		/*var nalozi = [];
		var nalozi = await nalozi2024DB.find({statusNaloga:{$nin:["Storniran"]}}).toArray();
		var meseci = [];
		for(var i=0;i<nalozi.length;i++){
			nalozi[i].mesecBroj = "02.2024";
			nalozi[i].mesec = "Februar 2024";
			if(nalozi[i].datum.datum.split(".")[1]){
				for(var j=0;j<meseciJson.length;j++){
					if(nalozi[i].datum.datum.includes(meseciJson[j].string)){
						nalozi[i].mesecBroj = meseciJson[j].string;
						nalozi[i].mesec = meseciJson[j].name;
					}
				}	
			}
		}
		nalozi.sort((a, b) => Number(a.datum.datetime) - Number(b.datum.datetime));

		var woma	= ["80.02.09.020","80.02.09.021","80.02.09.022"];
		var rucno = ["80.02.09.001","80.02.09.002","80.02.09.003","80.02.09.004","80.02.09.005"];
		var crp   = ["80.02.09.009","80.02.09.010","80.02.09.012","80.02.09.025"];
		var kop 	= ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.025"];
		var mas 	= ["80.03.01.019","80.03.01.020","80.03.01.025"];
		var kup 	= ["80.01.05.057","80.01.05.058","80.01.05.059","80.01.05.060","80.01.05.061","80.01.05.062","80.01.05.063","80.01.05.064"];

		for(var i=0;i<nalozi.length;i++){
			nalozi[i].tipNaloga = "ZAMENA";
			if(parseFloat(nalozi[i].ukupanIznos)==0){
				nalozi.splice(i,1);
				i--;
			}
		}


		for(var i=0;i<nalozi.length;i++){
			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(kop.indexOf(nalozi[i].obracun[k].code)>=0){
						nalozi[i].tipNaloga = "KOPANJE";
					}
				}
			}
			

			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(woma.indexOf(nalozi[i].obracun[k].code)>=0){
						nalozi[i].tipNaloga = "WOMA";
					}
				}
			}

			

			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(rucno.indexOf(nalozi[i].obracun[k].code)>=0){
						if(parseFloat(nalozi[i].ukupanIznos)<20000){
							nalozi[i].tipNaloga = "SAJLA";
						}
					}
				}
			}

			

			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(kup.indexOf(nalozi[i].obracun[k].code)>=0){
						if(parseFloat(nalozi[i].ukupanIznos)<5500){
							nalozi[i].tipNaloga = "SPOJKA";
						}
					}
				}
			}

			
			if(nalozi[i].tipNaloga=="ZAMENA"){
				if(nalozi[i].obracun.length==2){
					if(nalozi[i].obracun[0].code=="80.04.01.002" && nalozi[i].obracun[1].code=="80.04.01.005"){
						nalozi[i].tipNaloga = "LOKALNO";
					}else if(nalozi[i].obracun[0].code=="80.04.01.005" && nalozi[i].obracun[1].code=="80.04.01.002"){
						nalozi[i].tipNaloga = "LOKALNO";
					}
				}else if(nalozi[i].obracun.length==1){
					if(nalozi[i].obracun[0].code=="80.04.01.002" || nalozi[i].obracun[0].code=="80.04.01.005"){
						nalozi[i].tipNaloga = "LOKALNO";
					}
				}
			}
		}


		var csvString = "Broj naloga;Mesec;Radna Jedinica;Tip;Iznos\r\n";
		for(var i=0;i<nalozi.length;i++){
			csvString += nalozi[i].broj + ";"+nalozi[i].mesec+";" +nalozi[i].radnaJedinica +";"+nalozi[i].tipNaloga+";"+ nalozi[i].ukupanIznos+"\r\n"; 
		}					
		fs.writeFileSync("nalozi.csv",csvString,{encoding:"Utf8"})
		console.log("Wrote file");*/

		/*var specifikacije = await specifikacijePodizvodjacaDB.find({}).toArray();
		var brojeviNaloga = [];
		for(var i=0;i<specifikacije.length;i++){
			for(var j=0;j<specifikacije[i].nalozi.length;j++){
				brojeviNaloga.push(specifikacije[i].nalozi[j].broj);
			}
		}
		console.log("Specifikacije nadjene")
		var nalozi2024 = await nalozi2024DB.find({broj:{$in:brojeviNaloga}}).toArray();
		var nalozi = await naloziDB.find({broj:{$in:brojeviNaloga}}).toArray();
		console.log("Nalozi nadjeni")
		for(var i=0;i<nalozi2024.length;i++){
			nalozi.push(nalozi2024[i]);
		}

		for(var i=0;i<specifikacije.length;i++){
			console.log(specifikacije[i].brojSpecifikacije)
			console.log(specifikacije[i].datum.datum)
			for(var j=0;j<specifikacije[i].nalozi.length;j++){
				for(var k=0;k<nalozi.length;k++){
					if(nalozi[k].broj==specifikacije[i].nalozi[j].broj){
						specifikacije[i].nalozi[j].vik = "VIK 2024";
						if(nalozi[k].digitalizacija.stambeno){
							if(nalozi[k].digitalizacija.stambeno.vik){
								specifikacije[i].nalozi[j].vik = nalozi[k].digitalizacija.stambeno.vik;
							}
						}
						console.log(specifikacije[i].nalozi[j].vik)
						
					}
				}
			}
			console.log("------------------------")
		}
		console.log("DONE")*/

		/*var specifikacije = await specifikacijePodizvodjacaDB.find({}).toArray();
		var specifikacijeZaImport = [];
		for(var i=0;i<specifikacije.length;i++){
			var datumSpecifikacije = new Date(reshuffleDate2(specifikacije[i].datum.datum));
			datumSpecifikacije.setHours(0);
			datumSpecifikacije.setMinutes(0);
			var cutOff = new Date("2025-07-28");
			cutOff.setHours(0);
			cutOff.setMinutes(0);
			//console.log(datumSpecifikacije.getTime() + " vs "+cutOff.getTime())
			if(datumSpecifikacije.getTime()<=cutOff.getTime()){
				specifikacijeZaImport.push(specifikacije[i])
			}
		}*/

		/*var brojeviNaloga = [];
		for(var i=0;i<specifikacijeZaImport.length;i++){
			for(var j=0;j<specifikacijeZaImport[i].nalozi.length;j++){
				brojeviNaloga.push(specifikacijeZaImport[i].nalozi[j].broj);
			}
		}
		var nalozi2024 = await nalozi2024DB.find({broj:{$in:brojeviNaloga}}).toArray();
		var nalozi = await naloziDB.find({broj:{$in:brojeviNaloga}}).toArray();
		console.log("Nalozi nadjeni")
		for(var i=0;i<nalozi2024.length;i++){
			nalozi.push(nalozi2024[i]);
		}

		for(var i=0;i<specifikacijeZaImport.length;i++){
			console.log(specifikacijeZaImport[i].brojSpecifikacije)
			console.log(specifikacijeZaImport[i].datum.datum)
			for(var j=0;j<specifikacijeZaImport[i].nalozi.length;j++){
				for(var k=0;k<nalozi.length;k++){
					if(nalozi[k].broj==specifikacijeZaImport[i].nalozi[j].broj){
						specifikacijeZaImport[i].nalozi[j].vik = "VIK 2024";
						if(nalozi[k].digitalizacija.stambeno){
							if(nalozi[k].digitalizacija.stambeno.vik){
								specifikacijeZaImport[i].nalozi[j].vik = nalozi[k].digitalizacija.stambeno.vik;
							}
						}
						console.log(specifikacijeZaImport[i].nalozi[j].vik)
						
					}
				}
			}
			console.log("------------------------")
		}*/

		//var deletionIds = [];
		//for(var i=0;i<specifikacijeZaImport.length;i++){
			//deletionIds.push(specifikacijeZaImport[i].uniqueId);
		//}
		//var response = await specifikacijePodizvodjacaDB.deleteMany({uniqueId:{$in:deletionIds}});
		//var response = await stareSpecifikacijePodizvodjacaDB.insertMany(specifikacijeZaImport);
		//console.log(response)
		//console.log("DONE")


		/*var nalozi = await nalozi2024DB.find({"prijemnica.datum.datum":{$regex:"09.2024"}}).toArray();

		var woma	= ["80.02.09.020","80.02.09.021","80.02.09.022"];
		var rucno = ["80.02.09.001","80.02.09.002","80.02.09.003","80.02.09.004","80.02.09.005"];
		var crp   = ["80.02.09.009","80.02.09.010","80.02.09.012","80.02.09.025"];
		var kop 	= ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.025"];
		var mas 	= ["80.03.01.019","80.03.01.020","80.03.01.025"];
		var kup 	= ["80.01.05.057","80.01.05.058","80.01.05.059","80.01.05.060","80.01.05.061","80.01.05.062","80.01.05.063","80.01.05.064"];

		for(var i=0;i<nalozi.length;i++){
			nalozi[i].tipNaloga = "ZAMENA";
			if(parseFloat(nalozi[i].ukupanIznos)==0){
				nalozi.splice(i,1);
				i--;
			}
		}


		for(var i=0;i<nalozi.length;i++){
			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(kop.indexOf(nalozi[i].obracun[k].code)>=0){
						nalozi[i].tipNaloga = "ZAMENA";//Kopanje
					}
				}
			}
			

			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(woma.indexOf(nalozi[i].obracun[k].code)>=0){
						nalozi[i].tipNaloga = "WOMA";
					}
				}
			}

			

			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(rucno.indexOf(nalozi[i].obracun[k].code)>=0){
						if(parseFloat(nalozi[i].ukupanIznos)<20000){
							nalozi[i].tipNaloga = "SAJLA";
						}
					}
				}
			}

			

			if(nalozi[i].tipNaloga=="ZAMENA"){
				for(var k=0;k<nalozi[i].obracun.length;k++){
					if(kup.indexOf(nalozi[i].obracun[k].code)>=0){
						if(parseFloat(nalozi[i].ukupanIznos)<5500){
							nalozi[i].tipNaloga = "ZAMENA";//Spojka
						}
					}
				}
			}

			
			if(nalozi[i].tipNaloga=="ZAMENA"){
				if(nalozi[i].obracun.length==2){
					if(nalozi[i].obracun[0].code=="80.04.01.002" && nalozi[i].obracun[1].code=="80.04.01.005"){
						nalozi[i].tipNaloga = "LOKALNO";
					}else if(nalozi[i].obracun[0].code=="80.04.01.005" && nalozi[i].obracun[1].code=="80.04.01.002"){
						nalozi[i].tipNaloga = "LOKALNO";
					}
				}else if(nalozi[i].obracun.length==1){
					if(nalozi[i].obracun[0].code=="80.04.01.002" || nalozi[i].obracun[0].code=="80.04.01.005"){
						nalozi[i].tipNaloga = "LOKALNO";
					}
				}
			}
		}

		var kategorije = [];
		for(var i=0;i<nalozi.length;i++){
			var kategorijaPostoji = false;
			for(var j=0;j<kategorije.length;j++){
				if(nalozi[i].tipNaloga==kategorije[j].tipNaloga){
					kategorijaPostoji = true;
					break;
				}
			}
			if(!kategorijaPostoji){
				var json = {};
				json.tipNaloga = nalozi[i].tipNaloga;
				json.radneJedinice = [];
				for(var j=0;j<radneJedinice.length;j++){
					var json2 = {};
					json2.radnaJedinica = radneJedinice[j];
					json2.brojNaloga = 0;
					json.radneJedinice.push(json2)
				}
				kategorije.push(json);
			}
			
		}

		for(var i=0;i<nalozi.length;i++){
			for(var j=0;j<kategorije.length;j++){
				if(nalozi[i].tipNaloga==kategorije[j].tipNaloga){
					for(var k=0;k<kategorije[j].radneJedinice.length;k++){
						if(kategorije[j].radneJedinice[k].radnaJedinica==nalozi[i].radnaJedinica){
							kategorije[j].radneJedinice[k].brojNaloga++;
						}
						
					}
				}
			}
		}

		for(var i=0;i<kategorije.length;i++){
			console.log(kategorije[i].tipNaloga)
			for(var j=0;j<kategorije[i].radneJedinice.length;j++){
				console.log("  "+kategorije[i].radneJedinice[j].radnaJedinica)
				console.log("  "+kategorije[i].radneJedinice[j].brojNaloga)
			}
		}*/
		
		/*var izvestaji = await dnevniIzvestajiDB.find({}).toArray();
		console.log(izvestaji.length)
		var datum = new Date("2025-09-21");
		var ideviIzvestaja = [];
		for(var i=0;i<izvestaji.length;i++){
			if(new Date(izvestaji[i].date).getTime()<datum.getTime()){
				ideviIzvestaja.push(izvestaji[i].uniqueId);
			}
		}

		console.log(ideviIzvestaja.length)
		var setObj = {$set:{
			kazna:"",
			kaznaRazlog:"",
		}}
		var response = await dnevniIzvestajiDB.updateMany({uniqueId:{$in:ideviIzvestaja}},setObj)
		console.log(response)*/


		// POVLACENJE LOKACIJA!!!!!
		/*var nalozi = await naloziDB.find({"coordinates.lat": { $exists: false },statusNaloga:{$nin:["Fakturisan","Nalog u Stambenom","Storniran","Završeno","Spreman za fakturisanje"]}}).toArray()
		//console.log(nalozi)
		for(var i=0;i<nalozi.length;i++){
			try{
				var nalogJson = nalozi[i];
				const query = encodeURIComponent((nalogJson.adresa || "").trim() + ", Beograd");
				const url = "https://nominatim.openstreetmap.org/search?format=json&q="+query;

				const response = await axios.get(url, {
				  headers: { "User-Agent": "MyApp/1.0 (miloscane@gmail.com)" } // Nominatim requires UA
				});

				if (response.data.length > 0) {
				  const result = response.data[0]; // take best match
				  console.log("Lat:", result.lat, "Lon:", result.lon);
				  var setObj = {$set:{
				  	coordinates:{lat:parseFloat(result.lat),lng: parseFloat(result.lon)},
				  	mapaTest: "1"
				  }};
				  var response2 = await naloziDB.updateOne({broj:nalogJson.broj.toString()},setObj);
				  console.log(response2)
				  console.log("Updated "+eval(i+1) + " out of "+nalozi.length+". "+nalogJson.broj)
				} else {
				  console.log("No results found for "+nalogJson.adresa);
				}
				console.log("--------------------")
				await sleep(2000);
			}catch(err){
				const status = err?.response?.status;
   			 console.error(`Error for "${nalogJson.adresa}":`, status || err.message);
			}
			
			
		}*/


		/*const config = {
        url: 'https://maps.googleapis.com/maps/api/geocode/json?address='+encodeURIComponent(nalogJson.adresa + ', Beograd')+'&key='+process.env.googlegeocoding,
        method: 'GET', // If necessary
        headers: { 
            'accept': 'text/plain',
		    		'Content-Type': 'application/json'
        }
    };

    var response = await axios(config);
    var json = response.data;
		nalogJson.coordinates = {}; 
		if(json.hasOwnProperty("results")){
			if(json.results.length>0){
				if(json.results[0].hasOwnProperty("geometry")){
					nalogJson.coordinates = json.results[0].geometry.location; 
				}
			}
		}*/

		//var nalozi = await naloziDB.find({statusNaloga:"Stanari koče"}).toArray();




		//ZA MILICU
		/*var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci},aktivan:true}).toArray();
		var izvestaji = await dnevniIzvestajiDB.find({date:{$regex:"2026-01"}}).toArray();
		for(var i=0;i<izvestaji.length;i++){
			izvestaji[i].majstorInfo = {};
			for(var j=0;j<majstori.length;j++){
				if(majstori[j].uniqueId==izvestaji[i].majstor){
					izvestaji[i].majstorInfo = majstori[j]
				}
			}
		}

		console.log("**********************  TRECA LICA *****************")
		for(var i=0;i<izvestaji.length;i++){
			for(var j=0;j<izvestaji[i].nalozi.length;j++){
				if(izvestaji[i].nalozi[j].broj=="1111111" || izvestaji[i].nalozi[j].broj.startsWith("00")){
					console.log(izvestaji[i].majstorInfo.ime + " "+reshuffleDate(izvestaji[i].date))
					console.log("----------------")
					break;
				}
			}
		}

		console.log("**********************  NALOZI SA NULAMA *****************")
		for(var i=0;i<izvestaji.length;i++){
			for(var j=0;j<izvestaji[i].nalozi.length;j++){
				if(isNaN(parseFloat(izvestaji[i].nalozi[j].ucinak.replace(/,/g, "."))) || parseFloat(izvestaji[i].nalozi[j].ucinak.replace(/,/g, "."))==0){
					console.log(izvestaji[i].majstorInfo.ime + " "+reshuffleDate(izvestaji[i].date))
					console.log("----------------")
					break;
				}
			}
		}
		console.log("DONE")*/




		/*var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci},aktivan:true}).toArray();
		var izvestaji = await dnevniIzvestajiDB.find({date:{$regex:"2025-11"}}).toArray();
		for(var i=0;i<izvestaji.length;i++){
			izvestaji[i].majstorInfo = {};
			for(var j=0;j<majstori.length;j++){
				if(majstori[j].uniqueId==izvestaji[i].majstor){
					izvestaji[i].majstorInfo = majstori[j]
				}
			}
		}

		console.log("**********************  Cekirano Crpljenje i konstatacija *****************")
		for(var i=0;i<izvestaji.length;i++){
			for(var j=0;j<izvestaji[i].nalozi.length;j++){
				if(izvestaji[i].nalozi[j].tipoviRada.indexOf("Црпљење")>=0 && izvestaji[i].nalozi[j].tipoviRada.indexOf("Констатација")>=0){
					console.log(izvestaji[i].majstorInfo.ime + " "+reshuffleDate(izvestaji[i].date))
					console.log("----------------")
					break;
				}
			}
		}

		console.log("**********************  Cekirano Popis i konstatacija *****************")
		for(var i=0;i<izvestaji.length;i++){
			for(var j=0;j<izvestaji[i].nalozi.length;j++){
				if(izvestaji[i].nalozi[j].tipoviRada.indexOf("Попис")>=0 && izvestaji[i].nalozi[j].tipoviRada.indexOf("Констатација")>=0){
					console.log(izvestaji[i].majstorInfo.ime + " "+reshuffleDate(izvestaji[i].date))
					console.log("----------------")
					break;
				}
			}
		}
		console.log("DONE")*/
		
		//2022 - 2023 = 35.04.16.004 ; 2024 = 80.02.09.008 ; 2025 = 80.02.09.008;

		/*var nalozi = await naloziDB.find({}).toArray();
		var nalozi2024 = await nalozi2024DB.find({}).toArray();
		for(var i=0;i<nalozi.length;i++){
			nalozi[i].godina = 2024;
		}
		for(var i=0;i<nalozi2024.length;i++){
			nalozi[i].godina = 2024;
			nalozi.push(nalozi2024[i])
		}
		var nalozi2023 = await client.db("Poslovi-Grada").collection('nalozi').find({}).toArray();
		for(var i=0;i<nalozi2023.length;i++){
			nalozi[i].godina = 2023;
			nalozi.push(nalozi2023[i])
		}
		var nalozi2022 = await client.db("Poslovi-Grada").collection('nalozi2022').find({}).toArray();
		for(var i=0;i<nalozi2022.length;i++){
			nalozi[i].godina = 2022;
			nalozi.push(nalozi2022[i])
		}
		var dezinfekcijaBroj = 0;
		for(var i=0;i<nalozi.length;i++){
			var dezinfekcija = false;
			if([2022,2023].indexOf(nalozi[i].godina)>=0){
				if(nalozi[i].obracun){
					console.log(nalozi[i].obracun)
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(nalozi[i].obracun[j].code=="35.04.16.004" || nalozi[i].obracun[j].code=="80.02.09.008"){
							dezinfekcija = true;
							break
						}
					}
				}
			}else{
				if(nalozi[i].obracun){
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(nalozi[i].obracun[j].code=="80.02.09.008"){
							dezinfekcija = true;
							break
						}
					}
				}
				
			}
			if(dezinfekcija==true){
				dezinfekcijaBroj++;
			}
		}
		console.log(nalozi.length)
		console.log(dezinfekcijaBroj)*/

		/*var proizvodi = await proizvodiDB.find({}).toArray();
		var reversi = await magacinReversiDB.find({}).toArray();
		for(var i=0;i<proizvodi.length;i++){
			proizvodi[i].kolicina = 0;
			for(var j=0;j<reversi.length;j++){
				for(var k=0;k<reversi[j].zaduzenje.length;k++){
					if(reversi[j].zaduzenje[k].uniqueId==proizvodi[i].uniqueId){
						var uzeto = isNaN(parseFloat(reversi[j].zaduzenje[k].quantity)) ? 0 : parseFloat(reversi[j].zaduzenje[k].quantity);
						var vraceno = isNaN(parseFloat(reversi[j].zaduzenje[k].quantity2)) ? 0 : parseFloat(reversi[j].zaduzenje[k].quantity2);
						proizvodi[i].kolicina = proizvodi[i].kolicina + uzeto - vraceno;
					}
				}
			}
		}
		proizvodi.sort((a, b) => b.kolicina - a.kolicina);
		for(var i=0;i<proizvodi.length;i++){
			console.log(proizvodi[i].name + " - "+proizvodi[i].kolicina.toFixed(2) + " "+proizvodi[i].unit);
		}

		console.log("Done")*/

		/*var iznosNaloga = 0;
		var nalozi = await naloziDB.find({"prijemnica.datum.datum":{$regex:"11.2025"}}).toArray();
		for(var i=0;i<nalozi.length;i++){
			iznosNaloga = iznosNaloga + parseFloat(nalozi[i].ukupanIznos);

		}
		console.log(brojSaRazmacima(iznosNaloga))
		console.log(nalozi.length)*/

		/*var poredjenje = [
			{
				datum:"07.2023",
				nalozi: []
			},
			{
				datum:"08.2023",
				nalozi: []
			},
			{
				datum:"09.2023",
				nalozi: []
			},
			{
				datum:"10.2023",
				nalozi: []
			},
			{
				datum:"11.2023",
				nalozi: []
			},
			{
				datum:"07.2024",
				nalozi: []
			},
			{
				datum:"08.2024",
				nalozi: []
			},
			{
				datum:"09.2024",
				nalozi: []
			},
			{
				datum:"10.2024",
				nalozi: []
			},
			{
				datum:"11.2024",
				nalozi: []
			},
			{
				datum:"07.2025",
				nalozi: []
			},
			{
				datum:"08.2025",
				nalozi: []
			},
			{
				datum:"09.2025",
				nalozi: []
			},
			{
				datum:"10.2025",
				nalozi: []
			},
			{
				datum:"11.2025",
				nalozi: []
			}
		]

		var nalozi = await naloziDB.find({}).toArray();
		var nalozi2024 = await nalozi2024DB.find({}).toArray();
		var nalozi2023 = await nalozi2023DB.find({}).toArray();

		for(var i=0;i<nalozi2024.length;i++){
			nalozi.push(nalozi2024[i])
		}
		for(var i=0;i<nalozi2023.length;i++){
			nalozi.push(nalozi2023[i])
		}

		for(var i=0;i<poredjenje.length;i++){
			for(var j=0;j<nalozi.length;j++){
				if(nalozi[j].prijemnica){
					if(nalozi[j].prijemnica.datum.datum.includes(poredjenje[i].datum)){
						poredjenje[i].nalozi.push(nalozi[j])
					}
				}else{
					if(nalozi[j].datum.includes(poredjenje[i].datum)){
						poredjenje[i].nalozi.push(nalozi[j])
					}
				}
				
			}
		}

		for(var i=0;i<poredjenje.length;i++){
			console.log(poredjenje[i].datum);
			var ukupanIznos = 0;
			for(var j=0;j<poredjenje[i].nalozi.length;j++){
				var iznosNaloga = isNaN(parseFloat(poredjenje[i].nalozi[j].ukupanIznos)) ? 0 : parseFloat(poredjenje[i].nalozi[j].ukupanIznos)
				ukupanIznos = ukupanIznos + iznosNaloga;
			}
			console.log("   Iznos: "+brojSaRazmacima(ukupanIznos))
			console.log("   Broj naloga: "+poredjenje[i].nalozi.length)
			console.log("   Prosek naloga: "+brojSaRazmacima(ukupanIznos/poredjenje[i].nalozi.length))
		}*/


		/*var nalozi = await naloziDB.find({}).toArray();
		var json = [
			{
				datum:"09.2025",
				nalozi:[],
				ukupanIznos: 0,
				zameneDo50: 0,
				zameneDo100: 0,
				zameneDo150: 0,
				zamenePreko150: 0
			},
			{
				datum:"10.2025",
				nalozi:[],
				ukupanIznos: 0,
				zameneDo50: 0,
				zameneDo100: 0,
				zameneDo150: 0,
				zamenePreko150: 0
			},
			{
				datum:"11.2025",
				nalozi:[],
				ukupanIznos: 0,
				zameneDo50: 0,
				zameneDo100: 0,
				zameneDo150: 0,
				zamenePreko150: 0
			},
		];

		for(var i=0;i<json.length;i++){
			for(var j=0;j<nalozi.length;j++){
				if(nalozi[j].prijemnica.datum.datum.includes(json[i].datum)){
					json[i].nalozi.push(nalozi[j])
				}
			}
		}

		for(var i=0;i<json.length;i++){
			for(var j=0;j<json[i].nalozi.length;j++){
				
				if(json[i].nalozi[j].opis){
					if(json[i].nalozi[j].opis.toLowerCase().includes("amena")){
						json[i].ukupanIznos = json[i].ukupanIznos + parseFloat(json[i].nalozi[j].ukupanIznos);
						if(parseFloat(json[i].nalozi[j].ukupanIznos)<50000){
							json[i].zameneDo50++;
						}else if(parseFloat(json[i].nalozi[j].ukupanIznos)<100000 && parseFloat(json[i].nalozi[j].ukupanIznos)>=50000){
							json[i].zameneDo100++;
						}else if(parseFloat(json[i].nalozi[j].ukupanIznos)<150000 && parseFloat(json[i].nalozi[j].ukupanIznos)>=100000){
							json[i].zameneDo150++;
						}else if(parseFloat(json[i].nalozi[j].ukupanIznos)>=150000){
							json[i].zamenePreko150++;
						}
					}
				}
				
			}
			json[i].nalozi = json[i].nalozi.length;

		}

		console.log(json)*/

		/*var nalozi = await naloziDB.find({statusNaloga:"Fakturisan"}).toArray();

		var woma	= ["80.02.09.003","80.02.09.004","80.02.09.020","80.02.09.021","80.02.09.022","80.02.09.023","80.02.09.024","80.02.09.025","80.02.09.026","80.02.09.027","80.02.09.028","80.02.09.029","80.04.01.006","80.02.09.031"];
		var crp   = ["80.02.09.007","80.02.09.008","80.02.09.009","80.02.09.010","80.02.09.011","80.02.09.012","80.02.09.013","80.02.09.014","80.02.09.015","80.02.09.016","80.02.09.017","80.02.09.018","80.04.01.012"];
		var kop 	= ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.004","80.03.01.005","80.03.01.006","80.03.01.007","80.03.01.008","80.03.01.009","80.03.01.010","80.03.01.011","80.03.01.012","80.03.01.013","80.03.01.014","80.03.01.015","80.03.01.016","80.03.01.017","80.03.01.018","80.03.01.025","80.03.01.028","80.03.04.001","80.03.04.002","80.03.04.003","80.03.04.004","80.03.04.005","80.03.04.006","80.03.04.007","80.03.04.008","80.03.04.009","80.03.04.010","80.03.04.011","80.03.04.012","80.03.04.013","80.03.08.001","80.03.08.005","80.03.08.006","80.03.08.008","80.03.08.011"];
		var mas 	= ["80.03.01.019","80.03.01.020","80.03.01.021","80.03.01.022","80.03.01.023","80.03.01.024","80.03.01.026","80.03.01.027","80.03.01.029","80.03.01.030","80.03.04.014","80.03.04.015","80.03.04.023","80.03.04.024","80.03.04.028","80.03.04.030","80.03.04.032","80.03.04.037","80.03.04.038"];
		var odgusenja = ["80.02.09.001","80.02.09.002","80.02.09.005","80.02.09.006","80.02.10.003","80.02.10.004","80.02.10.005","80.02.10.007"];
		var finalizacija = ["80.03.02.001","80.03.02.002","80.03.02.003","80.03.02.004","80.03.02.005","80.03.02.006","80.03.02.007","80.03.02.008","80.03.02.009","80.03.02.010","80.03.02.011","80.03.02.012","80.03.02.013","80.03.02.014","80.03.02.015","80.03.02.016","80.03.03.004","80.03.03.005","80.03.03.006","80.03.03.007","80.03.03.008","80.03.03.009","80.03.03.010","80.03.03.011","80.03.03.012","80.03.03.013","80.03.03.014","80.03.03.015","80.03.03.016","80.03.03.017","80.03.03.018","80.03.03.019","80.03.03.020","80.03.03.021","80.03.03.022","80.03.03.023","80.03.03.024","80.03.03.025","80.03.03.026","80.03.03.027","80.03.03.028","80.03.03.029","80.03.03.030","80.03.03.031","80.03.03.032","80.03.03.033","80.03.03.034","80.03.03.035","80.03.03.036","80.03.03.037","80.03.03.038","80.03.03.039","80.03.03.040","80.03.03.041","80.03.03.042","80.03.03.043","80.03.03.044","80.03.03.045","80.03.03.046","80.03.03.047","80.03.03.048","80.03.03.142","80.03.04.016","80.03.04.017","80.03.04.018","80.03.04.019","80.03.04.020","80.03.04.021","80.03.04.022","80.03.04.025","80.03.04.026","80.03.04.027","80.03.04.029","80.03.04.031","80.03.04.033","80.03.04.034","80.03.04.035","80.03.04.036","80.03.05.002","80.03.05.003","80.03.05.004","80.03.05.005","80.03.05.006","80.03.05.007","80.03.05.008","80.03.05.009","80.03.05.010","80.03.05.011","80.03.05.012","80.03.05.013","80.03.06.002","80.03.06.003","80.03.06.004","80.03.06.005","80.03.06.006","80.03.06.007","80.03.06.011","80.03.06.013","80.03.06.014","80.03.07.002","80.03.07.003","80.03.07.004","80.03.07.005","80.03.07.006","80.03.07.007","80.03.07.008","80.03.07.009","80.03.07.010","80.03.07.013","80.03.07.014","80.03.07.015","80.03.07.016","80.03.07.017","80.03.07.018","80.03.07.019","80.03.07.022","80.03.07.023","80.03.08.002","80.03.08.003","80.03.08.004","80.03.08.007","80.03.08.009","80.03.08.010","80.03.08.012","80.03.08.013","80.03.09.001","80.03.09.002","80.03.09.003","80.03.09.004","80.03.09.005","80.03.09.006","80.03.09.007","80.03.09.008","80.03.09.009","80.04.01.001","80.04.01.003"];
		var zamene = ["80.01.01.017","80.01.01.018","80.01.01.019","80.01.01.020","80.01.01.021","80.01.01.022","80.01.01.023","80.01.01.024","80.01.01.025","80.01.01.026","80.01.01.027","80.01.01.028","80.01.01.029","80.01.01.030","80.01.01.031","80.01.01.032","80.01.01.033","80.01.01.034","80.01.01.035","80.01.01.036","80.01.01.037","80.01.01.038","80.01.01.039","80.01.01.040","80.01.01.041","80.01.01.042","80.01.01.043","80.01.01.044","80.01.01.045","80.01.01.046","80.01.01.047","80.01.01.048","80.01.02.009","80.01.02.010","80.01.02.011","80.01.02.012","80.01.02.013","80.01.02.014","80.01.02.015","80.01.02.016","80.01.02.017","80.01.02.018","80.01.02.019","80.01.02.020","80.01.02.021","80.01.02.022","80.01.02.023","80.01.02.024","80.01.02.036","80.01.02.037","80.01.02.038","80.01.02.039","80.01.02.040","80.01.02.041","80.01.02.042","80.01.02.043","80.01.02.044","80.01.02.045","80.01.02.046","80.01.02.047","80.01.02.048","80.01.02.049","80.01.02.050","80.01.02.051","80.01.02.064","80.01.02.065","80.01.02.066","80.01.02.067","80.01.02.068","80.01.02.069","80.01.02.070","80.01.02.071","80.01.02.072","80.01.02.073","80.01.02.074","80.01.02.075","80.01.02.076","80.01.02.077","80.01.02.078","80.01.02.079","80.01.02.093","80.01.02.094","80.01.02.095","80.01.02.096","80.01.02.097","80.01.02.098","80.01.02.099","80.01.02.100","80.01.02.101","80.01.02.102","80.01.02.103","80.01.02.104","80.01.02.105","80.01.02.106","80.01.02.107","80.01.02.108","80.01.02.139","80.01.02.140","80.01.02.141","80.01.02.142","80.01.02.143","80.01.02.144","80.01.02.145","80.01.02.146","80.01.02.147","80.01.02.148","80.01.02.149","80.01.02.150","80.01.02.151","80.01.02.152","80.01.02.153","80.01.02.154","80.01.02.155","80.01.02.156","80.01.02.157","80.01.02.158","80.01.02.159","80.01.02.160","80.01.02.161","80.01.02.162","80.01.02.163","80.01.02.164","80.01.02.165","80.01.02.166","80.01.02.167","80.01.02.168","80.01.02.169","80.01.02.170","80.01.02.171","80.01.02.172","80.01.02.173","80.01.02.174","80.01.02.175","80.01.02.176","80.01.02.177","80.01.02.178","80.01.02.179","80.01.02.180","80.01.02.181","80.01.02.182","80.01.02.183","80.01.02.184","80.01.02.185","80.01.02.186","80.01.02.187","80.01.02.188","80.01.02.202","80.01.02.203","80.01.02.204","80.01.02.205","80.01.02.206","80.01.02.207","80.01.02.208","80.01.02.209","80.01.02.210","80.01.02.211","80.01.02.212","80.01.02.213","80.01.02.214","80.01.02.215","80.01.02.216","80.01.02.217","80.01.03.001","80.01.03.002","80.01.03.003","80.01.03.004","80.01.03.005","80.01.03.006","80.01.03.007","80.01.03.008","80.01.03.009","80.01.03.010","80.01.03.011","80.01.03.012","80.01.03.013","80.01.03.014","80.01.03.015","80.01.03.016","80.01.04.001","80.01.04.002","80.01.04.003","80.01.04.004","80.01.04.005","80.01.04.006","80.01.04.007","80.01.04.008","80.01.04.009","80.01.05.009","80.01.05.010","80.01.05.011","80.01.05.012","80.01.05.013","80.01.05.014","80.01.05.015","80.01.05.016","80.01.05.017","80.01.05.018","80.01.05.019","80.01.05.020","80.01.05.021","80.01.05.022","80.01.05.023","80.01.05.024","80.01.05.033","80.01.05.034","80.01.05.035","80.01.05.036","80.01.05.037","80.01.05.038","80.01.05.039","80.01.05.040","80.01.05.041","80.01.05.042","80.01.05.043","80.01.05.044","80.01.05.045","80.01.05.046","80.01.05.047","80.01.05.048","80.01.05.065","80.01.05.066","80.01.05.067","80.01.05.068","80.01.05.069","80.01.05.070","80.01.05.071","80.01.05.072","80.01.05.073","80.01.05.074","80.01.05.075","80.01.05.076","80.01.05.077","80.01.05.078","80.01.05.079","80.01.05.080","80.01.05.081","80.01.05.082","80.01.05.083","80.01.05.084","80.01.05.085","80.01.05.086","80.01.05.087","80.01.05.088","80.01.05.089","80.01.05.090","80.01.05.091","80.01.05.092","80.01.05.093","80.01.05.094","80.01.05.095","80.01.05.096","80.01.06.009","80.01.06.010","80.01.06.011","80.01.06.012","80.01.06.013","80.01.06.014","80.01.06.015","80.01.06.016","80.01.06.017","80.01.06.018","80.01.06.019","80.01.06.020","80.01.06.021","80.01.06.022","80.01.06.023","80.01.06.024","80.01.06.041","80.01.06.042","80.01.06.043","80.01.06.044","80.01.06.045","80.01.06.046","80.01.06.047","80.01.06.048","80.01.06.049","80.01.06.050","80.01.06.051","80.01.06.052","80.01.06.053","80.01.06.054","80.01.06.055","80.01.06.056","80.01.07.009","80.01.07.010","80.01.07.011","80.01.07.012","80.01.07.013","80.01.07.014","80.01.07.015","80.01.07.016","80.01.07.017","80.01.07.018","80.01.07.019","80.01.07.020","80.01.07.021","80.01.07.022","80.01.07.023","80.01.07.024","80.01.08.009","80.01.08.010","80.01.08.011","80.01.08.012","80.01.08.013","80.01.08.014","80.01.08.015","80.01.08.016","80.01.08.017","80.01.08.018","80.01.08.019","80.01.08.020","80.01.08.021","80.01.08.022","80.01.08.023","80.01.08.024","80.01.08.033","80.01.08.034","80.01.08.035","80.01.08.036","80.01.08.037","80.01.08.038","80.01.08.039","80.01.08.040","80.01.08.041","80.01.08.042","80.01.08.043","80.01.08.044","80.01.08.045","80.01.08.046","80.01.08.047","80.01.08.048","80.01.08.057","80.01.08.058","80.01.08.059","80.01.08.065","80.01.08.066","80.01.08.067","80.01.08.081","80.01.08.082","80.01.08.083","80.01.08.084","80.01.08.085","80.01.08.086","80.01.08.087","80.01.08.088","80.01.08.089","80.01.08.090","80.01.08.091","80.01.08.092","80.01.08.093","80.01.08.094","80.01.08.095","80.01.08.096","80.01.08.105","80.01.08.106","80.01.08.107","80.01.08.108","80.01.08.109","80.01.08.110","80.01.08.111","80.01.08.112","80.01.08.113","80.01.08.114","80.01.08.115","80.01.08.116","80.01.08.117","80.01.08.118","80.01.08.119","80.01.08.120","80.01.08.129","80.01.08.130","80.01.08.131","80.01.08.132","80.01.08.133","80.01.08.134","80.01.08.135","80.01.08.136","80.01.08.137","80.01.08.138","80.01.08.139","80.01.08.140","80.01.08.141","80.01.08.142","80.01.08.143","80.01.08.144","80.01.08.153","80.01.08.154","80.01.08.155","80.01.08.161","80.01.08.162","80.01.08.163","80.01.08.178","80.01.08.179","80.01.08.180","80.01.08.181","80.01.08.182","80.01.08.183","80.01.08.184","80.01.08.186","80.01.08.187","80.01.08.188","80.01.08.189","80.01.08.190","80.01.08.191","80.01.08.192","80.01.08.201","80.01.08.202","80.01.08.203","80.01.08.204","80.01.08.205","80.01.08.206","80.01.08.207","80.01.08.208","80.01.08.209","80.01.08.210","80.01.08.211","80.01.08.212","80.01.08.213","80.01.08.214","80.01.08.215","80.01.08.216","80.01.09.009","80.01.09.010","80.01.09.011","80.01.09.012","80.01.09.013","80.01.09.014","80.01.09.015","80.01.09.016","80.01.09.017","80.01.09.018","80.01.09.019","80.01.09.020","80.01.09.021","80.01.09.022","80.01.09.023","80.01.09.024","80.01.10.009","80.01.10.010","80.01.10.011","80.01.10.012","80.01.10.013","80.01.10.014","80.01.10.015","80.01.10.016","80.01.10.017","80.01.10.018","80.01.10.019","80.01.10.020","80.01.10.021","80.01.10.022","80.01.10.023","80.01.10.024","80.01.11.001","80.01.11.002","80.01.11.003","80.01.11.004","80.01.11.005","80.01.11.006","80.01.11.007","80.01.11.008","80.01.11.009","80.01.11.010","80.01.11.011","80.01.11.012","80.01.11.013","80.01.11.014","80.01.11.015","80.01.11.016","80.01.11.017","80.01.11.018","80.01.11.019","80.01.11.020","80.01.11.021","80.01.11.022","80.01.11.023","80.01.11.024","80.01.12.001","80.01.12.002","80.01.12.003","80.01.12.004","80.01.12.005","80.01.12.006","80.01.12.007","80.01.12.008","80.01.13.009","80.01.13.010","80.01.13.011","80.01.13.012","80.01.13.013","80.01.13.014","80.01.13.015","80.01.13.016","80.01.13.017","80.01.13.018","80.01.13.019","80.01.13.020","80.01.13.021","80.01.13.022","80.01.13.023","80.01.13.024","80.01.14.009","80.01.14.010","80.01.14.011","80.01.14.012","80.01.14.013","80.01.14.014","80.01.14.015","80.01.14.016","80.01.14.017","80.01.14.018","80.01.14.019","80.01.14.020","80.01.14.021","80.01.14.022","80.01.14.023","80.01.14.024","80.01.14.033","80.01.14.034","80.01.14.035","80.01.14.036","80.01.14.037","80.01.14.038","80.01.14.039","80.01.14.040","80.01.14.041","80.01.14.042","80.01.14.043","80.01.14.044","80.01.14.045","80.01.14.046","80.01.14.047","80.01.14.048","80.01.15.001","80.01.15.002","80.01.15.003","80.01.15.004","80.01.15.005","80.01.15.006","80.01.15.007","80.01.15.008","80.01.15.009","80.01.15.010","80.01.15.011","80.01.15.012","80.01.15.013","80.01.15.014","80.01.15.015","80.01.15.016","80.01.16.001","80.01.16.002","80.01.16.003","80.01.16.004","80.01.16.005","80.01.16.006","80.02.01.001","80.02.01.002","80.02.01.003","80.02.01.004","80.02.01.005","80.02.01.006","80.02.01.007","80.02.01.008","80.02.01.009","80.02.01.010","80.02.01.011","80.02.01.012","80.02.01.013","80.02.01.014","80.02.01.015","80.02.01.016","80.02.01.017","80.02.01.018","80.02.01.019","80.02.01.020","80.02.01.021","80.02.01.022","80.02.01.023","80.02.01.024","80.02.01.025","80.02.01.026","80.02.01.027","80.02.01.028","80.02.01.029","80.02.01.030","80.02.01.031","80.02.01.032","80.02.01.033","80.02.01.034","80.02.01.035","80.02.01.036","80.02.01.037","80.02.01.038","80.02.01.039","80.02.01.040","80.02.01.041","80.02.02.001","80.02.02.002","80.02.02.003","80.02.02.004","80.02.02.005","80.02.02.006","80.02.02.007","80.02.02.008","80.02.02.009","80.02.02.010","80.02.02.011","80.02.02.012","80.02.02.013","80.02.02.014","80.02.02.015","80.02.02.016","80.02.02.017","80.02.02.018","80.02.02.019","80.02.02.020","80.02.02.021","80.02.02.022","80.02.02.023","80.02.02.024","80.02.02.025","80.02.02.026","80.02.02.027","80.02.02.028","80.02.02.029","80.02.02.030","80.02.02.031","80.02.02.032","80.02.02.033","80.02.02.034","80.02.02.035","80.02.02.036","80.02.02.037","80.02.02.038","80.02.02.039","80.02.02.040","80.02.03.025","80.02.03.026","80.02.03.027","80.02.03.028","80.02.03.029","80.02.03.030","80.02.03.031","80.02.03.032","80.02.03.033","80.02.03.034","80.02.03.035","80.02.03.036","80.02.03.037","80.02.03.038","80.02.03.039","80.02.03.040","80.02.03.041","80.02.03.042","80.02.03.043","80.02.03.044","80.02.03.045","80.02.03.046","80.02.03.047","80.02.03.048","80.02.03.049","80.02.03.050","80.02.03.051","80.02.03.052","80.02.03.053","80.02.03.054","80.02.03.055","80.02.03.056","80.02.03.057","80.02.03.058","80.02.03.059","80.02.03.060","80.02.03.061","80.02.03.062","80.02.03.063","80.02.03.064","80.02.03.065","80.02.03.066","80.02.03.067","80.02.03.068","80.02.03.069","80.02.03.070","80.02.03.071","80.02.03.072","80.02.04.007","80.02.04.008","80.02.04.009","80.02.04.010","80.02.04.011","80.02.04.012","80.02.04.013","80.02.04.014","80.02.04.015","80.02.04.016","80.02.04.017","80.02.04.018","80.02.04.019","80.02.04.020","80.02.04.021","80.02.04.022","80.02.04.023","80.02.04.030","80.02.04.031","80.02.04.032","80.02.04.033","80.02.04.034","80.02.04.035","80.02.04.036","80.02.04.037","80.02.04.038","80.02.04.039","80.02.04.040","80.02.04.041","80.02.04.047","80.02.04.048","80.02.04.049","80.02.04.050","80.02.04.051","80.02.04.052","80.02.04.053","80.02.04.054","80.02.04.055","80.02.04.056","80.02.04.057","80.02.04.058","80.02.04.059","80.02.04.060","80.02.04.061","80.02.04.068","80.02.04.069","80.02.04.070","80.02.04.071","80.02.04.072","80.02.04.073","80.02.04.074","80.02.04.075","80.02.04.076","80.02.04.077","80.02.04.078","80.02.04.079","80.02.04.086","80.02.04.087","80.02.04.088","80.02.04.089","80.02.04.090","80.02.04.091","80.02.04.092","80.02.04.093","80.02.04.094","80.02.04.095","80.02.04.096","80.02.04.097","80.02.04.104","80.02.04.105","80.02.04.106","80.02.04.107","80.02.04.108","80.02.04.109","80.02.04.110","80.02.04.111","80.02.04.112","80.02.04.113","80.02.04.114","80.02.04.115","80.02.04.124","80.02.04.125","80.02.04.126","80.02.04.127","80.02.04.129","80.02.04.130","80.02.04.131","80.02.04.132","80.02.04.133","80.02.04.134","80.02.04.135","80.02.04.137","80.02.04.138","80.02.04.139","80.02.04.152","80.02.04.153","80.02.04.154","80.02.04.155","80.02.04.156","80.02.04.157","80.02.04.158","80.02.04.159","80.02.04.160","80.02.04.161","80.02.04.162","80.02.04.163","80.02.04.164","80.02.04.165","80.02.04.166","80.02.04.167","80.02.04.168","80.02.04.169","80.02.04.170","80.02.04.171","80.02.04.172","80.02.04.173","80.02.04.174","80.02.04.175","80.02.04.188","80.02.04.189","80.02.04.190","80.02.04.191","80.02.04.192","80.02.04.193","80.02.04.194","80.02.04.195","80.02.04.196","80.02.04.197","80.02.04.198","80.02.04.199","80.02.04.200","80.02.04.201","80.02.04.202","80.02.04.203","80.02.04.204","80.02.04.205","80.02.04.206","80.02.04.207","80.02.04.208","80.02.04.209","80.02.04.210","80.02.04.211","80.02.04.221","80.02.04.222","80.02.04.223","80.02.04.224","80.02.04.225","80.02.04.226","80.02.04.227","80.02.04.228","80.02.04.229","80.02.04.230","80.02.04.231","80.02.04.232","80.02.04.233","80.02.04.234","80.02.04.235","80.02.04.236","80.02.04.237","80.02.04.238","80.02.04.248","80.02.04.249","80.02.04.250","80.02.04.251","80.02.04.252","80.02.04.253","80.02.04.254","80.02.04.255","80.02.04.256","80.02.04.257","80.02.04.258","80.02.04.259","80.02.04.260","80.02.04.261","80.02.04.262","80.02.04.263","80.02.04.264","80.02.04.265","80.02.05.006","80.02.05.007","80.02.05.008","80.02.05.009","80.02.05.010","80.02.05.011","80.02.05.012","80.02.05.013","80.02.05.014","80.02.05.015","80.02.06.001","80.02.06.002","80.02.06.003","80.02.06.004","80.02.06.005","80.02.06.006","80.02.07.001","80.02.07.002","80.02.07.003","80.02.07.004","80.02.07.005","80.02.08.001","80.02.08.002","80.02.08.005","80.02.08.006","80.02.08.007","80.02.08.008","80.02.08.009","80.02.08.010","80.02.08.011","80.02.08.012","80.02.09.030","80.02.10.001","80.02.10.002","80.02.10.006","80.02.10.008","80.02.11.001","80.02.11.005","80.02.11.009","80.02.11.020","80.02.11.021","80.02.11.022","80.02.11.023","80.02.11.024","80.02.11.025","80.02.11.026","80.02.11.027","80.02.11.028","80.02.11.029","80.02.11.030","80.02.11.040","80.02.11.041","80.02.11.042","80.02.11.043","80.02.11.044","80.02.11.045","80.02.11.046","80.02.11.047","80.02.11.048","80.02.11.060","80.02.11.061","80.02.11.062","80.02.11.063","80.02.11.064","80.02.11.065","80.02.11.066","80.02.11.067","80.02.11.068","80.02.11.080","80.02.11.081","80.02.11.082","80.02.11.083","80.02.11.084","80.02.11.085","80.02.11.090","80.02.11.091","80.02.11.092","80.02.11.100","80.02.11.101","80.02.11.102","80.02.11.110","80.02.11.120","80.03.03.001","80.03.03.002","80.03.03.003","80.03.03.049","80.03.03.050","80.03.03.051","80.03.03.052","80.03.03.053","80.03.03.054","80.03.03.055","80.03.03.056","80.03.03.057","80.03.03.058","80.03.03.059","80.03.03.060","80.03.03.061","80.03.03.062","80.03.03.063","80.03.03.064","80.03.03.065","80.03.03.066","80.03.03.067","80.03.03.068","80.03.03.069","80.03.03.070","80.03.03.071","80.03.03.072","80.03.03.073","80.03.03.074","80.03.03.075","80.03.03.076","80.03.03.077","80.03.03.078","80.03.03.079","80.03.03.080","80.03.03.081","80.03.03.082","80.03.03.083","80.03.03.084","80.03.03.085","80.03.03.086","80.03.03.087","80.03.03.088","80.03.03.089","80.03.03.090","80.03.03.091","80.03.03.092","80.03.03.093","80.03.03.094","80.03.03.095","80.03.03.096","80.03.03.097","80.03.03.098","80.03.03.099","80.03.03.100","80.03.03.101","80.03.03.102","80.03.03.103","80.03.03.104","80.03.03.105","80.03.03.106","80.03.03.107","80.03.03.108","80.03.03.109","80.03.03.110","80.03.03.111","80.03.03.112","80.03.03.113","80.03.03.114","80.03.03.115","80.03.03.116","80.03.03.117","80.03.03.118","80.03.03.119","80.03.03.120","80.03.03.121","80.03.03.122","80.03.03.123","80.03.03.124","80.03.03.125","80.03.03.126","80.03.03.127","80.03.03.128","80.03.03.129","80.03.03.130","80.03.03.131","80.03.03.132","80.03.03.133","80.03.03.134","80.03.03.135","80.03.03.136","80.03.03.137","80.03.03.138","80.03.03.139","80.03.03.140","80.03.03.141","80.03.05.001","80.03.06.001","80.03.06.010","80.03.06.012","80.03.07.001","80.03.07.011","80.03.07.012","80.03.07.020","80.03.07.021","80.04.01.002","80.04.01.004","80.04.01.005","80.04.01.007","80.04.01.008","80.04.01.009","80.04.01.010","80.04.01.011","80.04.01.013","80.04.01.014","80.04.01.015","80.04.01.016"];

		var json = [
			{
				datum:"08.2025",
				nalozi:[],
				woma:0,
				crpljenjeIDezinfekcija:0,
				rucnoKopanje:0,
				masinskoKopanje:0,
				odgusenje:0,
				finalizacija:0,
				zamene:0
			},
			{
				datum:"09.2025",
				nalozi:[],
				woma:0,
				crpljenjeIDezinfekcija:0,
				rucnoKopanje:0,
				masinskoKopanje:0,
				odgusenje:0,
				finalizacija:0,
				zamene:0
			},
			{
				datum:"10.2025",
				nalozi:[],
				woma:0,
				crpljenjeIDezinfekcija:0,
				rucnoKopanje:0,
				masinskoKopanje:0,
				odgusenje:0,
				finalizacija:0,
				zamene:0
			},
			{
				datum:"11.2025",
				nalozi:[],
				woma:0,
				crpljenjeIDezinfekcija:0,
				rucnoKopanje:0,
				masinskoKopanje:0,
				odgusenje:0,
				finalizacija:0,
				zamene:0
			}
		];

		for(var i=0;i<json.length;i++){
			//delete json[i].nalozi;
			for(var j=0;j<nalozi.length;j++){
				if(nalozi[j].prijemnica.datum.datum.includes(json[i].datum)){
					for(var k=0;k<nalozi[j].obracun.length;k++){
						var iznos = isNaN(parseFloat(nalozi[j].obracun[k].price)) ? 0 : parseFloat(nalozi[j].obracun[k].price);
						if(woma.indexOf(nalozi[j].obracun[k].code)>=0){
							
							json[i].woma = json[i].woma+iznos;
						}else if(crp.indexOf(nalozi[j].obracun[k].code)>=0){
							json[i].crpljenjeIDezinfekcija = json[i].crpljenjeIDezinfekcija+iznos;
						}else if(kop.indexOf(nalozi[j].obracun[k].code)>=0){
							json[i].rucnoKopanje = json[i].rucnoKopanje+iznos;
						}else if(mas.indexOf(nalozi[j].obracun[k].code)>=0){
							json[i].masinskoKopanje = json[i].masinskoKopanje+iznos;
						}else if(odgusenja.indexOf(nalozi[j].obracun[k].code)>=0){
							json[i].odgusenje = json[i].odgusenje+iznos;
						}else if(finalizacija.indexOf(nalozi[j].obracun[k].code)>=0){
							json[i].finalizacija = json[i].finalizacija+iznos;
						}else if(zamene.indexOf(nalozi[j].obracun[k].code)>=0){
							json[i].zamene = json[i].zamene+iznos;
							json[i].nalozi.push(nalozi[j]);
							break;
						}
					}
				}
			}
		}

		for(var i=0;i<json.length;i++){
			delete json[i].woma;
			delete json[i].crpljenjeIDezinfekcija;
			delete json[i].rucnoKopanje;
			delete json[i].masinskoKopanje;
			delete json[i].odgusenje;
			delete json[i].finalizacija;
			delete json[i].zamene;
			json[i].brojZamena = json[i].nalozi.length;
			json[i].zamene20_40 = 0;
			json[i].zamene40_60 = 0;
			json[i].zamene60_100 = 0;
			json[i].zamene100_140 = 0;
			json[i].zamene140_180 = 0;
			json[i].zamene180_250 = 0;
			json[i].zamenePreko250 = 0;
			for(var j=0;j<json[i].nalozi.length;j++){
				var iznos = isNaN(parseFloat(nalozi[j].ukupanIznos)) ? 0 : parseFloat(nalozi[j].ukupanIznos);
				if(iznos>=20000 && iznos<=40000){
					json[i].zamene20_40++;
				}else if(iznos>40000 && iznos<=60000){
					json[i].zamene40_60++;
				}else if(iznos>60000 && iznos<=100000){
					json[i].zamene60_100++;
				}else if(iznos>100000 && iznos<=140000){
					json[i].zamene100_140++;
				}else if(iznos>140000 && iznos<=180000){
					json[i].zamene140_180++;
				}else if(iznos>180000 && iznos<=250000){
					json[i].zamene180_250++;
				}else if(iznos>260000){
					json[i].zamenePreko250++;
				}
			}
			delete json[i].nalozi;
		}

		console.log(json)*/

		/*var adrese = [];
		var nalozi2022 = await nalozi2022DB.find({}).toArray();
		var nalozi2023 = await nalozi2023DB.find({}).toArray();
		var nalozi2024 = await nalozi2024DB.find({}).toArray();
		var nalozi = await naloziDB.find({}).toArray();
		var elektroNalozi = await client.db("ProLineElektro").collection('Nalozi').find({}).toArray();

		for(var i=0;i<nalozi2024.length;i++){
			var adresaJson = {};
			adresaJson.adresa = nalozi2024[i].adresa;
			adresaJson.radnaJedinica = nalozi2024[i].radnaJedinica;
			adresaJson.nalozi = [];
			if(nalozi2024[i].coordinates){
				adresaJson.coordinates = nalozi2024[i].coordinates;
			}

			
			var exists = adrese.some(a =>
	        a.adresa === nalozi2024[i].adresa &&
	        a.radnaJedinica === nalozi2024[i].radnaJedinica
	    );
	    if(!exists){
	    	adrese.push(adresaJson);
	    }
		}

		for(var i=0;i<nalozi.length;i++){
			var adresaJson = {};
			adresaJson.adresa = nalozi[i].adresa;
			adresaJson.radnaJedinica = nalozi[i].radnaJedinica;
			adresaJson.nalozi = [];
			if(nalozi[i].coordinates){
				adresaJson.coordinates = nalozi[i].coordinates;
			}

			var exists = adrese.some(a =>
	        a.adresa === nalozi[i].adresa &&
	        a.radnaJedinica === nalozi[i].radnaJedinica
	    );
	    if(!exists){
	    	adrese.push(adresaJson);
	    }
		}

		for(var i=0;i<elektroNalozi.length;i++){
			var adresaJson = {};
			adresaJson.adresa = elektroNalozi[i].adresa;
			adresaJson.radnaJedinica = elektroNalozi[i].radnaJedinica;
			adresaJson.nalozi = [];
			if(elektroNalozi[i].coordinates){
				adresaJson.coordinates = elektroNalozi[i].coordinates;
			}

			var exists = adrese.some(a =>
	        a.adresa === elektroNalozi[i].adresa &&
	        a.radnaJedinica === elektroNalozi[i].radnaJedinica
	    );
	    if(!exists){
	    	adrese.push(adresaJson);
	    }
		}

		for(var i=0;i<nalozi2022.length;i++){
			var adresaJson = {};
			adresaJson.adresa = nalozi2022[i].adresa.split(",")[0];
			adresaJson.radnaJedinica = nalozi2022[i].radnaJedinica;
			adresaJson.nalozi = [];
			if(nalozi2022[i].coordinates){
				adresaJson.coordinates = nalozi2022[i].coordinates;
			}

			
			var exists = adrese.some(a =>
	        a.adresa === nalozi2022[i].adresa &&
	        a.radnaJedinica === nalozi2022[i].radnaJedinica
	    );
	    if(!exists){
	    	adrese.push(adresaJson);
	    }
		}

		for(var i=0;i<nalozi2023.length;i++){
			var adresaJson = {};
			adresaJson.adresa = nalozi2023[i].adresa.split(",")[0];
			adresaJson.radnaJedinica = nalozi2023[i].radnaJedinica;
			adresaJson.nalozi = [];
			if(nalozi2023[i].coordinates){
				adresaJson.coordinates = nalozi2023[i].coordinates;
			}

			
			var exists = adrese.some(a =>
	        a.adresa === nalozi2023[i].adresa &&
	        a.radnaJedinica === nalozi2023[i].radnaJedinica
	    );
	    if(!exists){
	    	adrese.push(adresaJson);
	    }
		}

		

		
		console.log("Adrese: "+adrese.length)
		console.log("Nalozi: "+eval(nalozi2022.length+nalozi2023.length+nalozi2024.length+nalozi.length+elektroNalozi.length));

		for(var i=0;i<adrese.length;i++){
			for(var j=0;j<nalozi2022.length;j++){
				if(nalozi2022[j].adresa.includes(adrese[i].adresa) || nalozi2022[j].adresa==adrese[i].adresa){
					adrese[i].nalozi.push(nalozi2022[j].broj)
				}
			}
			for(var j=0;j<nalozi2023.length;j++){
				if(nalozi2023[j].adresa.includes(adrese[i].adresa) || nalozi2023[j].adresa==adrese[i].adresa){
					adrese[i].nalozi.push(nalozi2023[j].broj)
				}
			}
			for(var j=0;j<nalozi2024.length;j++){
				if(nalozi2024[j].adresa.includes(adrese[i].adresa) || nalozi2024[j].adresa==adrese[i].adresa){
					adrese[i].nalozi.push(nalozi2024[j].broj)
				}
			}
			for(var j=0;j<nalozi.length;j++){
				if(nalozi[j].adresa.includes(adrese[i].adresa) || nalozi[j].adresa==adrese[i].adresa){
					adrese[i].nalozi.push(nalozi[j].broj)
				}
			}
			for(var j=0;j<elektroNalozi.length;j++){
				if(elektroNalozi[j].adresa.includes(adrese[i].adresa) || elektroNalozi[j].adresa==adrese[i].adresa){
					adrese[i].nalozi.push(elektroNalozi[j].broj)
				}
			}
		}

		console.log(adrese)

		fs.writeFileSync("adrese.json",JSON.stringify(adrese),{encoding:"utf8"})
		console.log("Wrote file");*/


		/*var adrese = JSON.parse(fs.readFileSync("adreseSaKoordinatama.json",{encoding:"utf8"}));
		//console.log(adrese)
		var counter = 0;
		for (let i = 0; i < adrese.length; i++) {
		  //adrese[i].coordinates = null;
		  if(!adrese[i].coordinates){
		  	counter++;
		  	/*try {
			    const street = encodeURIComponent((adrese[i].adresa || "").trim());
			    const county = encodeURIComponent((adrese[i].radnaJedinica || "").trim());

			    const url =
			      "http://192.168.100.4:8080/search" +
			      "?format=json" +
			      "&limit=1" +
			      "&street=" + street +
			      "&county=" + county +
			      "&city=Belgrade" +
			      "&country=Serbia";

			    const response = await axios.get(url, {
			      headers: {
			        "User-Agent": "MyApp/1.0 (miloscane@gmail.com)"
			      }
			    });

			    if (response.data.length > 0) {
			      const result = response.data[0];

			      adrese[i].coordinates = {
			        lat: parseFloat(result.lat),
			        lng: parseFloat(result.lon)
			      };
			      //fs.writeFileSync("adreseSaKoordinatama.json",JSON.stringify(adrese),{encoding:"utf8"})
			      console.log(i+"/"+adrese.length)
			    } else {
			      console.log("No results found for", adrese[i].adresa);
			    }

			    console.log("--------------------");
			    await sleep(50); // very good 👍 respecting rate limits
			  } catch (err) {
			    const status = err?.response?.status;
			    console.error(`Error for "${adrese[i].adresa}":`, status || err.message);
			  }
		  }

		}*/
//		fs.writeFileSync("adreseSaKoordinatama.json",JSON.stringify(adrese),{encoding:"utf8"})
	//	console.log("Wrote file")
		/*var izvestajiZaPrint = [];
		var nalogBroj = "1856347";
		var majstori = await majstoriDB.find({}).toArray();
		var izvestaji = await dnevniIzvestajiDB.find({}).toArray();
		for(var i=0;i<izvestaji.length;i++){
			var nalogFound = false;
			for(var j=0;j<izvestaji[i].nalozi.length;j++){
				if(izvestaji[i].nalozi[j].broj==nalogBroj){
					izvestajiZaPrint.push(izvestaji[i]);
				}
			}
		}


		for(var i=0;i<izvestajiZaPrint.length;i++){

			for(var j=0;j<majstori.length;j++){
				if(majstori[j].uniqueId==izvestajiZaPrint[i].majstor){
					izvestajiZaPrint[i].majstor = majstori[j].ime;
				}
			}
			console.log(izvestajiZaPrint[i].majstor + " - "+reshuffleDate(izvestajiZaPrint[i].date))
		}*/

		/*var nalozi = await naloziDB.find({$or:[{"digitalizacija.stambeno.datum":"2025-12-18"},{"digitalizacija.stambeno.datum":"2025-12-19"}]}).toArray();
		console.log(nalozi)
		for(var i=0;i<nalozi.length;i++){
			console.log(nalozi[i].broj)
		}*/




		
		/*const targets = [ 'spit', 'stan', 'st.'];
		const excludeTargets = ['dgu', 'agu'];
		//const targets = ['spit', 'stan', 'st.'];
		//const excludeTargets = ['ertik','dgu', 'agu','vert','horiz','hor'];

		function matches(text) {
			const value = text.toLowerCase();

			const hasTarget = targets.some(t => value.includes(t));
			const hasExclude = excludeTargets.some(e => value.includes(e));

			return hasTarget && !hasExclude;
		}
		

		var nalozi = await naloziDB.find({}).toArray();
		var nalozi2024 = await nalozi2024DB.find({}).toArray();
		for(var i=0;i<nalozi2024.length;i++){
			nalozi.push(nalozi2024[i])
		}
		var meseci2024 = [
			{
				mesec: "Januar 2024",
				mesecStr: "01.2024",
				nalozi: []
			},
			{
				mesec: "Februar 2024",
				mesecStr: "02.2024",
				nalozi: []
			},
			{
				mesec: "Mart 2024",
				mesecStr: "03.2024",
				nalozi: []
			},
			{
				mesec: "April 2024",
				mesecStr: "04.2024",
				nalozi: []
			},
			{
				mesec: "Maj 2024",
				mesecStr: "05.2024",
				nalozi: []
			},
			{
				mesec: "Jun 2024",
				mesecStr: "06.2024",
				nalozi: []
			},
			{
				mesec: "Jul 2024",
				mesecStr: "07.2024",
				nalozi: []
			},
			{
				mesec: "Avgust 2024",
				mesecStr: "08.2024",
				nalozi: []
			},
			{
				mesec: "Septembar 2024",
				mesecStr: "09.2024",
				nalozi: []
			},
			{
				mesec: "Oktobar 2024",
				mesecStr: "10.2024",
				nalozi: []
			},
			{
				mesec: "Novembar 2024",
				mesecStr: "11.2024",
				nalozi: []
			},
			{
				mesec: "Decembar 2024",
				mesecStr: "12.2024",
				nalozi: []
			}
		];

		var meseci2025 = [
			{
				mesec: "Januar 2025",
				mesecStr: "01.2025",
				nalozi: []
			},
			{
				mesec: "Februar 2025",
				mesecStr: "02.2025",
				nalozi: []
			},
			{
				mesec: "Mart 2025",
				mesecStr: "03.2025",
				nalozi: []
			},
			{
				mesec: "April 2025",
				mesecStr: "04.2025",
				nalozi: []
			},
			{
				mesec: "Maj 2025",
				mesecStr: "05.2025",
				nalozi: []
			},
			{
				mesec: "Jun 2025",
				mesecStr: "06.2025",
				nalozi: []
			},
			{
				mesec: "Jul 2025",
				mesecStr: "07.2025",
				nalozi: []
			},
			{
				mesec: "Avgust 2025",
				mesecStr: "08.2025",
				nalozi: []
			},
			{
				mesec: "Septembar 2025",
				mesecStr: "09.2025",
				nalozi: []
			},
			{
				mesec: "Oktobar 2025",
				mesecStr: "10.2025",
				nalozi: []
			},
			{
				mesec: "Novembar 2025",
				mesecStr: "11.2025",
				nalozi: []
			},
			{
				mesec: "Decembar 2025",
				mesecStr: "12.2025",
				nalozi: []
			}
		];

		

		for(var i=0;i<nalozi.length;i++){
			nalozi[i].podizvodjac = 0;
			if(podizvodjaci.indexOf(nalozi[i].majstor)>=0){
				nalozi[i].podizvodjac = 1;
			}

			var mesecFound = false;
			for(var j=0;j<meseci2025.length;j++){
				var mesec = meseci2025[j];
				if(nalozi[i].datum.datum.includes(mesec.mesecStr)){
					mesec.nalozi.push(nalozi[i]);
					mesecFound = true;
					break;
				}
			}
			if(!mesecFound){
				for(var j=0;j<meseci2024.length;j++){
					var mesec = meseci2024[j];
					if(nalozi[i].datum.datum.includes(mesec.mesecStr)){
						mesec.nalozi.push(nalozi[i]);
						break;
					}
				}	
			}
		}



		

		for(var i=0;i<meseci2024.length;i++){
			var mesec = meseci2024[i];

			mesec.wome = {};
			mesec.wome.iznos = 0;

			mesec.crpljenje = {};
			mesec.crpljenje.iznos = 0;

			mesec.rucnoKopanje = {};
			mesec.rucnoKopanje.iznos = 0;

			mesec.bager = {};
			mesec.bager.iznos = 0;

			mesec.odgusenje = {};
			mesec.odgusenje.iznos = 0;

			mesec.finalizacija = {};
			mesec.finalizacija.iznos = 0;

			mesec.zamene = {};
			mesec.zamene.iznos = 0;

		}

		for(var i=0;i<meseci2025.length;i++){
			var mesec = meseci2025[i];

			mesec.wome = {};
			mesec.wome.iznos = 0;

			mesec.crpljenje = {};
			mesec.crpljenje.iznos = 0;

			mesec.rucnoKopanje = {};
			mesec.rucnoKopanje.iznos = 0;

			mesec.bager = {};
			mesec.bager.iznos = 0;

			mesec.odgusenje = {};
			mesec.odgusenje.iznos = 0;

			mesec.finalizacija = {};
			mesec.finalizacija.iznos = 0;

			mesec.zamene = {};
			mesec.zamene.iznos = 0;
		}

		console.log("gotovo")

		var cenovnik2024KategorijeString = fs.readFileSync("cenovnik2024Kategorije.csv",{encoding:"utf8"});
		var cenovnik2024KategorijeArray = cenovnik2024KategorijeString.split("\r\n");

		for(var i=0;i<cenovnik2024.length;i++){
			for(var j=0;j<cenovnik2024KategorijeArray.length;j++){
				if(cenovnik2024[i].code==cenovnik2024KategorijeArray[j].split(",")[0]){
					cenovnik2024[i].kategorija = cenovnik2024KategorijeArray[j].split(",")[1];
				}
			}
		}


		var woma	= ["80.02.09.003","80.02.09.004","80.02.09.020","80.02.09.021","80.02.09.022","80.02.09.023","80.02.09.024","80.02.09.025","80.02.09.026","80.02.09.027","80.02.09.028","80.02.09.029","80.04.01.006","80.02.09.031"];
		var crp   = ["80.02.09.007","80.02.09.008","80.02.09.009","80.02.09.010","80.02.09.011","80.02.09.012","80.02.09.013","80.02.09.014","80.02.09.015","80.02.09.016","80.02.09.017","80.02.09.018","80.04.01.012"];
		var kop 	= ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.004","80.03.01.005","80.03.01.006","80.03.01.007","80.03.01.008","80.03.01.009","80.03.01.010","80.03.01.011","80.03.01.012","80.03.01.013","80.03.01.014","80.03.01.015","80.03.01.016","80.03.01.017","80.03.01.018","80.03.01.025","80.03.01.028","80.03.04.001","80.03.04.002","80.03.04.003","80.03.04.004","80.03.04.005","80.03.04.006","80.03.04.007","80.03.04.008","80.03.04.009","80.03.04.010","80.03.04.011","80.03.04.012","80.03.04.013","80.03.08.001","80.03.08.005","80.03.08.006","80.03.08.008","80.03.08.011"];
		var mas 	= ["80.03.01.019","80.03.01.020","80.03.01.021","80.03.01.022","80.03.01.023","80.03.01.024","80.03.01.026","80.03.01.027","80.03.01.029","80.03.01.030","80.03.04.014","80.03.04.015","80.03.04.023","80.03.04.024","80.03.04.028","80.03.04.030","80.03.04.032","80.03.04.037","80.03.04.038"];
		var odgusenja = ["80.02.09.001","80.02.09.002","80.02.09.005","80.02.09.006","80.02.10.003","80.02.10.004","80.02.10.005","80.02.10.007"];
		var finalizacija = ["80.03.02.001","80.03.02.002","80.03.02.003","80.03.02.004","80.03.02.005","80.03.02.006","80.03.02.007","80.03.02.008","80.03.02.009","80.03.02.010","80.03.02.011","80.03.02.012","80.03.02.013","80.03.02.014","80.03.02.015","80.03.02.016","80.03.03.004","80.03.03.005","80.03.03.006","80.03.03.007","80.03.03.008","80.03.03.009","80.03.03.010","80.03.03.011","80.03.03.012","80.03.03.013","80.03.03.014","80.03.03.015","80.03.03.016","80.03.03.017","80.03.03.018","80.03.03.019","80.03.03.020","80.03.03.021","80.03.03.022","80.03.03.023","80.03.03.024","80.03.03.025","80.03.03.026","80.03.03.027","80.03.03.028","80.03.03.029","80.03.03.030","80.03.03.031","80.03.03.032","80.03.03.033","80.03.03.034","80.03.03.035","80.03.03.036","80.03.03.037","80.03.03.038","80.03.03.039","80.03.03.040","80.03.03.041","80.03.03.042","80.03.03.043","80.03.03.044","80.03.03.045","80.03.03.046","80.03.03.047","80.03.03.048","80.03.03.142","80.03.04.016","80.03.04.017","80.03.04.018","80.03.04.019","80.03.04.020","80.03.04.021","80.03.04.022","80.03.04.025","80.03.04.026","80.03.04.027","80.03.04.029","80.03.04.031","80.03.04.033","80.03.04.034","80.03.04.035","80.03.04.036","80.03.05.002","80.03.05.003","80.03.05.004","80.03.05.005","80.03.05.006","80.03.05.007","80.03.05.008","80.03.05.009","80.03.05.010","80.03.05.011","80.03.05.012","80.03.05.013","80.03.06.002","80.03.06.003","80.03.06.004","80.03.06.005","80.03.06.006","80.03.06.007","80.03.06.011","80.03.06.013","80.03.06.014","80.03.07.002","80.03.07.003","80.03.07.004","80.03.07.005","80.03.07.006","80.03.07.007","80.03.07.008","80.03.07.009","80.03.07.010","80.03.07.013","80.03.07.014","80.03.07.015","80.03.07.016","80.03.07.017","80.03.07.018","80.03.07.019","80.03.07.022","80.03.07.023","80.03.08.002","80.03.08.003","80.03.08.004","80.03.08.007","80.03.08.009","80.03.08.010","80.03.08.012","80.03.08.013","80.03.09.001","80.03.09.002","80.03.09.003","80.03.09.004","80.03.09.005","80.03.09.006","80.03.09.007","80.03.09.008","80.03.09.009","80.04.01.001","80.04.01.003"];
		var zamene = ["80.01.01.017","80.01.01.018","80.01.01.019","80.01.01.020","80.01.01.021","80.01.01.022","80.01.01.023","80.01.01.024","80.01.01.025","80.01.01.026","80.01.01.027","80.01.01.028","80.01.01.029","80.01.01.030","80.01.01.031","80.01.01.032","80.01.01.033","80.01.01.034","80.01.01.035","80.01.01.036","80.01.01.037","80.01.01.038","80.01.01.039","80.01.01.040","80.01.01.041","80.01.01.042","80.01.01.043","80.01.01.044","80.01.01.045","80.01.01.046","80.01.01.047","80.01.01.048","80.01.02.009","80.01.02.010","80.01.02.011","80.01.02.012","80.01.02.013","80.01.02.014","80.01.02.015","80.01.02.016","80.01.02.017","80.01.02.018","80.01.02.019","80.01.02.020","80.01.02.021","80.01.02.022","80.01.02.023","80.01.02.024","80.01.02.036","80.01.02.037","80.01.02.038","80.01.02.039","80.01.02.040","80.01.02.041","80.01.02.042","80.01.02.043","80.01.02.044","80.01.02.045","80.01.02.046","80.01.02.047","80.01.02.048","80.01.02.049","80.01.02.050","80.01.02.051","80.01.02.064","80.01.02.065","80.01.02.066","80.01.02.067","80.01.02.068","80.01.02.069","80.01.02.070","80.01.02.071","80.01.02.072","80.01.02.073","80.01.02.074","80.01.02.075","80.01.02.076","80.01.02.077","80.01.02.078","80.01.02.079","80.01.02.093","80.01.02.094","80.01.02.095","80.01.02.096","80.01.02.097","80.01.02.098","80.01.02.099","80.01.02.100","80.01.02.101","80.01.02.102","80.01.02.103","80.01.02.104","80.01.02.105","80.01.02.106","80.01.02.107","80.01.02.108","80.01.02.139","80.01.02.140","80.01.02.141","80.01.02.142","80.01.02.143","80.01.02.144","80.01.02.145","80.01.02.146","80.01.02.147","80.01.02.148","80.01.02.149","80.01.02.150","80.01.02.151","80.01.02.152","80.01.02.153","80.01.02.154","80.01.02.155","80.01.02.156","80.01.02.157","80.01.02.158","80.01.02.159","80.01.02.160","80.01.02.161","80.01.02.162","80.01.02.163","80.01.02.164","80.01.02.165","80.01.02.166","80.01.02.167","80.01.02.168","80.01.02.169","80.01.02.170","80.01.02.171","80.01.02.172","80.01.02.173","80.01.02.174","80.01.02.175","80.01.02.176","80.01.02.177","80.01.02.178","80.01.02.179","80.01.02.180","80.01.02.181","80.01.02.182","80.01.02.183","80.01.02.184","80.01.02.185","80.01.02.186","80.01.02.187","80.01.02.188","80.01.02.202","80.01.02.203","80.01.02.204","80.01.02.205","80.01.02.206","80.01.02.207","80.01.02.208","80.01.02.209","80.01.02.210","80.01.02.211","80.01.02.212","80.01.02.213","80.01.02.214","80.01.02.215","80.01.02.216","80.01.02.217","80.01.03.001","80.01.03.002","80.01.03.003","80.01.03.004","80.01.03.005","80.01.03.006","80.01.03.007","80.01.03.008","80.01.03.009","80.01.03.010","80.01.03.011","80.01.03.012","80.01.03.013","80.01.03.014","80.01.03.015","80.01.03.016","80.01.04.001","80.01.04.002","80.01.04.003","80.01.04.004","80.01.04.005","80.01.04.006","80.01.04.007","80.01.04.008","80.01.04.009","80.01.05.009","80.01.05.010","80.01.05.011","80.01.05.012","80.01.05.013","80.01.05.014","80.01.05.015","80.01.05.016","80.01.05.017","80.01.05.018","80.01.05.019","80.01.05.020","80.01.05.021","80.01.05.022","80.01.05.023","80.01.05.024","80.01.05.033","80.01.05.034","80.01.05.035","80.01.05.036","80.01.05.037","80.01.05.038","80.01.05.039","80.01.05.040","80.01.05.041","80.01.05.042","80.01.05.043","80.01.05.044","80.01.05.045","80.01.05.046","80.01.05.047","80.01.05.048","80.01.05.065","80.01.05.066","80.01.05.067","80.01.05.068","80.01.05.069","80.01.05.070","80.01.05.071","80.01.05.072","80.01.05.073","80.01.05.074","80.01.05.075","80.01.05.076","80.01.05.077","80.01.05.078","80.01.05.079","80.01.05.080","80.01.05.081","80.01.05.082","80.01.05.083","80.01.05.084","80.01.05.085","80.01.05.086","80.01.05.087","80.01.05.088","80.01.05.089","80.01.05.090","80.01.05.091","80.01.05.092","80.01.05.093","80.01.05.094","80.01.05.095","80.01.05.096","80.01.06.009","80.01.06.010","80.01.06.011","80.01.06.012","80.01.06.013","80.01.06.014","80.01.06.015","80.01.06.016","80.01.06.017","80.01.06.018","80.01.06.019","80.01.06.020","80.01.06.021","80.01.06.022","80.01.06.023","80.01.06.024","80.01.06.041","80.01.06.042","80.01.06.043","80.01.06.044","80.01.06.045","80.01.06.046","80.01.06.047","80.01.06.048","80.01.06.049","80.01.06.050","80.01.06.051","80.01.06.052","80.01.06.053","80.01.06.054","80.01.06.055","80.01.06.056","80.01.07.009","80.01.07.010","80.01.07.011","80.01.07.012","80.01.07.013","80.01.07.014","80.01.07.015","80.01.07.016","80.01.07.017","80.01.07.018","80.01.07.019","80.01.07.020","80.01.07.021","80.01.07.022","80.01.07.023","80.01.07.024","80.01.08.009","80.01.08.010","80.01.08.011","80.01.08.012","80.01.08.013","80.01.08.014","80.01.08.015","80.01.08.016","80.01.08.017","80.01.08.018","80.01.08.019","80.01.08.020","80.01.08.021","80.01.08.022","80.01.08.023","80.01.08.024","80.01.08.033","80.01.08.034","80.01.08.035","80.01.08.036","80.01.08.037","80.01.08.038","80.01.08.039","80.01.08.040","80.01.08.041","80.01.08.042","80.01.08.043","80.01.08.044","80.01.08.045","80.01.08.046","80.01.08.047","80.01.08.048","80.01.08.057","80.01.08.058","80.01.08.059","80.01.08.065","80.01.08.066","80.01.08.067","80.01.08.081","80.01.08.082","80.01.08.083","80.01.08.084","80.01.08.085","80.01.08.086","80.01.08.087","80.01.08.088","80.01.08.089","80.01.08.090","80.01.08.091","80.01.08.092","80.01.08.093","80.01.08.094","80.01.08.095","80.01.08.096","80.01.08.105","80.01.08.106","80.01.08.107","80.01.08.108","80.01.08.109","80.01.08.110","80.01.08.111","80.01.08.112","80.01.08.113","80.01.08.114","80.01.08.115","80.01.08.116","80.01.08.117","80.01.08.118","80.01.08.119","80.01.08.120","80.01.08.129","80.01.08.130","80.01.08.131","80.01.08.132","80.01.08.133","80.01.08.134","80.01.08.135","80.01.08.136","80.01.08.137","80.01.08.138","80.01.08.139","80.01.08.140","80.01.08.141","80.01.08.142","80.01.08.143","80.01.08.144","80.01.08.153","80.01.08.154","80.01.08.155","80.01.08.161","80.01.08.162","80.01.08.163","80.01.08.178","80.01.08.179","80.01.08.180","80.01.08.181","80.01.08.182","80.01.08.183","80.01.08.184","80.01.08.186","80.01.08.187","80.01.08.188","80.01.08.189","80.01.08.190","80.01.08.191","80.01.08.192","80.01.08.201","80.01.08.202","80.01.08.203","80.01.08.204","80.01.08.205","80.01.08.206","80.01.08.207","80.01.08.208","80.01.08.209","80.01.08.210","80.01.08.211","80.01.08.212","80.01.08.213","80.01.08.214","80.01.08.215","80.01.08.216","80.01.09.009","80.01.09.010","80.01.09.011","80.01.09.012","80.01.09.013","80.01.09.014","80.01.09.015","80.01.09.016","80.01.09.017","80.01.09.018","80.01.09.019","80.01.09.020","80.01.09.021","80.01.09.022","80.01.09.023","80.01.09.024","80.01.10.009","80.01.10.010","80.01.10.011","80.01.10.012","80.01.10.013","80.01.10.014","80.01.10.015","80.01.10.016","80.01.10.017","80.01.10.018","80.01.10.019","80.01.10.020","80.01.10.021","80.01.10.022","80.01.10.023","80.01.10.024","80.01.11.001","80.01.11.002","80.01.11.003","80.01.11.004","80.01.11.005","80.01.11.006","80.01.11.007","80.01.11.008","80.01.11.009","80.01.11.010","80.01.11.011","80.01.11.012","80.01.11.013","80.01.11.014","80.01.11.015","80.01.11.016","80.01.11.017","80.01.11.018","80.01.11.019","80.01.11.020","80.01.11.021","80.01.11.022","80.01.11.023","80.01.11.024","80.01.12.001","80.01.12.002","80.01.12.003","80.01.12.004","80.01.12.005","80.01.12.006","80.01.12.007","80.01.12.008","80.01.13.009","80.01.13.010","80.01.13.011","80.01.13.012","80.01.13.013","80.01.13.014","80.01.13.015","80.01.13.016","80.01.13.017","80.01.13.018","80.01.13.019","80.01.13.020","80.01.13.021","80.01.13.022","80.01.13.023","80.01.13.024","80.01.14.009","80.01.14.010","80.01.14.011","80.01.14.012","80.01.14.013","80.01.14.014","80.01.14.015","80.01.14.016","80.01.14.017","80.01.14.018","80.01.14.019","80.01.14.020","80.01.14.021","80.01.14.022","80.01.14.023","80.01.14.024","80.01.14.033","80.01.14.034","80.01.14.035","80.01.14.036","80.01.14.037","80.01.14.038","80.01.14.039","80.01.14.040","80.01.14.041","80.01.14.042","80.01.14.043","80.01.14.044","80.01.14.045","80.01.14.046","80.01.14.047","80.01.14.048","80.01.15.001","80.01.15.002","80.01.15.003","80.01.15.004","80.01.15.005","80.01.15.006","80.01.15.007","80.01.15.008","80.01.15.009","80.01.15.010","80.01.15.011","80.01.15.012","80.01.15.013","80.01.15.014","80.01.15.015","80.01.15.016","80.01.16.001","80.01.16.002","80.01.16.003","80.01.16.004","80.01.16.005","80.01.16.006","80.02.01.001","80.02.01.002","80.02.01.003","80.02.01.004","80.02.01.005","80.02.01.006","80.02.01.007","80.02.01.008","80.02.01.009","80.02.01.010","80.02.01.011","80.02.01.012","80.02.01.013","80.02.01.014","80.02.01.015","80.02.01.016","80.02.01.017","80.02.01.018","80.02.01.019","80.02.01.020","80.02.01.021","80.02.01.022","80.02.01.023","80.02.01.024","80.02.01.025","80.02.01.026","80.02.01.027","80.02.01.028","80.02.01.029","80.02.01.030","80.02.01.031","80.02.01.032","80.02.01.033","80.02.01.034","80.02.01.035","80.02.01.036","80.02.01.037","80.02.01.038","80.02.01.039","80.02.01.040","80.02.01.041","80.02.02.001","80.02.02.002","80.02.02.003","80.02.02.004","80.02.02.005","80.02.02.006","80.02.02.007","80.02.02.008","80.02.02.009","80.02.02.010","80.02.02.011","80.02.02.012","80.02.02.013","80.02.02.014","80.02.02.015","80.02.02.016","80.02.02.017","80.02.02.018","80.02.02.019","80.02.02.020","80.02.02.021","80.02.02.022","80.02.02.023","80.02.02.024","80.02.02.025","80.02.02.026","80.02.02.027","80.02.02.028","80.02.02.029","80.02.02.030","80.02.02.031","80.02.02.032","80.02.02.033","80.02.02.034","80.02.02.035","80.02.02.036","80.02.02.037","80.02.02.038","80.02.02.039","80.02.02.040","80.02.03.025","80.02.03.026","80.02.03.027","80.02.03.028","80.02.03.029","80.02.03.030","80.02.03.031","80.02.03.032","80.02.03.033","80.02.03.034","80.02.03.035","80.02.03.036","80.02.03.037","80.02.03.038","80.02.03.039","80.02.03.040","80.02.03.041","80.02.03.042","80.02.03.043","80.02.03.044","80.02.03.045","80.02.03.046","80.02.03.047","80.02.03.048","80.02.03.049","80.02.03.050","80.02.03.051","80.02.03.052","80.02.03.053","80.02.03.054","80.02.03.055","80.02.03.056","80.02.03.057","80.02.03.058","80.02.03.059","80.02.03.060","80.02.03.061","80.02.03.062","80.02.03.063","80.02.03.064","80.02.03.065","80.02.03.066","80.02.03.067","80.02.03.068","80.02.03.069","80.02.03.070","80.02.03.071","80.02.03.072","80.02.04.007","80.02.04.008","80.02.04.009","80.02.04.010","80.02.04.011","80.02.04.012","80.02.04.013","80.02.04.014","80.02.04.015","80.02.04.016","80.02.04.017","80.02.04.018","80.02.04.019","80.02.04.020","80.02.04.021","80.02.04.022","80.02.04.023","80.02.04.030","80.02.04.031","80.02.04.032","80.02.04.033","80.02.04.034","80.02.04.035","80.02.04.036","80.02.04.037","80.02.04.038","80.02.04.039","80.02.04.040","80.02.04.041","80.02.04.047","80.02.04.048","80.02.04.049","80.02.04.050","80.02.04.051","80.02.04.052","80.02.04.053","80.02.04.054","80.02.04.055","80.02.04.056","80.02.04.057","80.02.04.058","80.02.04.059","80.02.04.060","80.02.04.061","80.02.04.068","80.02.04.069","80.02.04.070","80.02.04.071","80.02.04.072","80.02.04.073","80.02.04.074","80.02.04.075","80.02.04.076","80.02.04.077","80.02.04.078","80.02.04.079","80.02.04.086","80.02.04.087","80.02.04.088","80.02.04.089","80.02.04.090","80.02.04.091","80.02.04.092","80.02.04.093","80.02.04.094","80.02.04.095","80.02.04.096","80.02.04.097","80.02.04.104","80.02.04.105","80.02.04.106","80.02.04.107","80.02.04.108","80.02.04.109","80.02.04.110","80.02.04.111","80.02.04.112","80.02.04.113","80.02.04.114","80.02.04.115","80.02.04.124","80.02.04.125","80.02.04.126","80.02.04.127","80.02.04.129","80.02.04.130","80.02.04.131","80.02.04.132","80.02.04.133","80.02.04.134","80.02.04.135","80.02.04.137","80.02.04.138","80.02.04.139","80.02.04.152","80.02.04.153","80.02.04.154","80.02.04.155","80.02.04.156","80.02.04.157","80.02.04.158","80.02.04.159","80.02.04.160","80.02.04.161","80.02.04.162","80.02.04.163","80.02.04.164","80.02.04.165","80.02.04.166","80.02.04.167","80.02.04.168","80.02.04.169","80.02.04.170","80.02.04.171","80.02.04.172","80.02.04.173","80.02.04.174","80.02.04.175","80.02.04.188","80.02.04.189","80.02.04.190","80.02.04.191","80.02.04.192","80.02.04.193","80.02.04.194","80.02.04.195","80.02.04.196","80.02.04.197","80.02.04.198","80.02.04.199","80.02.04.200","80.02.04.201","80.02.04.202","80.02.04.203","80.02.04.204","80.02.04.205","80.02.04.206","80.02.04.207","80.02.04.208","80.02.04.209","80.02.04.210","80.02.04.211","80.02.04.221","80.02.04.222","80.02.04.223","80.02.04.224","80.02.04.225","80.02.04.226","80.02.04.227","80.02.04.228","80.02.04.229","80.02.04.230","80.02.04.231","80.02.04.232","80.02.04.233","80.02.04.234","80.02.04.235","80.02.04.236","80.02.04.237","80.02.04.238","80.02.04.248","80.02.04.249","80.02.04.250","80.02.04.251","80.02.04.252","80.02.04.253","80.02.04.254","80.02.04.255","80.02.04.256","80.02.04.257","80.02.04.258","80.02.04.259","80.02.04.260","80.02.04.261","80.02.04.262","80.02.04.263","80.02.04.264","80.02.04.265","80.02.05.006","80.02.05.007","80.02.05.008","80.02.05.009","80.02.05.010","80.02.05.011","80.02.05.012","80.02.05.013","80.02.05.014","80.02.05.015","80.02.06.001","80.02.06.002","80.02.06.003","80.02.06.004","80.02.06.005","80.02.06.006","80.02.07.001","80.02.07.002","80.02.07.003","80.02.07.004","80.02.07.005","80.02.08.001","80.02.08.002","80.02.08.005","80.02.08.006","80.02.08.007","80.02.08.008","80.02.08.009","80.02.08.010","80.02.08.011","80.02.08.012","80.02.09.030","80.02.10.001","80.02.10.002","80.02.10.006","80.02.10.008","80.02.11.001","80.02.11.005","80.02.11.009","80.02.11.020","80.02.11.021","80.02.11.022","80.02.11.023","80.02.11.024","80.02.11.025","80.02.11.026","80.02.11.027","80.02.11.028","80.02.11.029","80.02.11.030","80.02.11.040","80.02.11.041","80.02.11.042","80.02.11.043","80.02.11.044","80.02.11.045","80.02.11.046","80.02.11.047","80.02.11.048","80.02.11.060","80.02.11.061","80.02.11.062","80.02.11.063","80.02.11.064","80.02.11.065","80.02.11.066","80.02.11.067","80.02.11.068","80.02.11.080","80.02.11.081","80.02.11.082","80.02.11.083","80.02.11.084","80.02.11.085","80.02.11.090","80.02.11.091","80.02.11.092","80.02.11.100","80.02.11.101","80.02.11.102","80.02.11.110","80.02.11.120","80.03.03.001","80.03.03.002","80.03.03.003","80.03.03.049","80.03.03.050","80.03.03.051","80.03.03.052","80.03.03.053","80.03.03.054","80.03.03.055","80.03.03.056","80.03.03.057","80.03.03.058","80.03.03.059","80.03.03.060","80.03.03.061","80.03.03.062","80.03.03.063","80.03.03.064","80.03.03.065","80.03.03.066","80.03.03.067","80.03.03.068","80.03.03.069","80.03.03.070","80.03.03.071","80.03.03.072","80.03.03.073","80.03.03.074","80.03.03.075","80.03.03.076","80.03.03.077","80.03.03.078","80.03.03.079","80.03.03.080","80.03.03.081","80.03.03.082","80.03.03.083","80.03.03.084","80.03.03.085","80.03.03.086","80.03.03.087","80.03.03.088","80.03.03.089","80.03.03.090","80.03.03.091","80.03.03.092","80.03.03.093","80.03.03.094","80.03.03.095","80.03.03.096","80.03.03.097","80.03.03.098","80.03.03.099","80.03.03.100","80.03.03.101","80.03.03.102","80.03.03.103","80.03.03.104","80.03.03.105","80.03.03.106","80.03.03.107","80.03.03.108","80.03.03.109","80.03.03.110","80.03.03.111","80.03.03.112","80.03.03.113","80.03.03.114","80.03.03.115","80.03.03.116","80.03.03.117","80.03.03.118","80.03.03.119","80.03.03.120","80.03.03.121","80.03.03.122","80.03.03.123","80.03.03.124","80.03.03.125","80.03.03.126","80.03.03.127","80.03.03.128","80.03.03.129","80.03.03.130","80.03.03.131","80.03.03.132","80.03.03.133","80.03.03.134","80.03.03.135","80.03.03.136","80.03.03.137","80.03.03.138","80.03.03.139","80.03.03.140","80.03.03.141","80.03.05.001","80.03.06.001","80.03.06.010","80.03.06.012","80.03.07.001","80.03.07.011","80.03.07.012","80.03.07.020","80.03.07.021","80.04.01.002","80.04.01.004","80.04.01.005","80.04.01.007","80.04.01.008","80.04.01.009","80.04.01.010","80.04.01.011","80.04.01.013","80.04.01.014","80.04.01.015","80.04.01.016"];

		for(var i=0;i<meseci2024.length;i++){
			var mesec = meseci2024[i];
			for(var j=0;j<mesec.nalozi.length;j++){
				var nalog = mesec.nalozi[j];
				for(var k=0;k<nalog.obracun.length;k++){
					var stavka = nalog.obracun[k];
					var nalogObradjen = false;
					if(nalog.digitalizacija){
						if(nalog.digitalizacija.stambeno){
							if(nalog.digitalizacija.stambeno=="VIK 2025"){
								nalogObradjen = true;
								var price = 0;
								for(var l=0;l<cenovnik.length;l++){
									if(cenovnik[l].code==stavka.code){
										price = parseFloat(cenovnik[l].price);
										break;
									}
								}
								if(price>0){
									if(woma.indexOf(stavka.code)>=0){
										mesec.wome.iznos = mesec.wome.iznos + parseFloat(stavka.quantity)*price;
									}else if(crp.indexOf(stavka.code)>=0){
										mesec.crpljenje.iznos = mesec.crpljenje.iznos + parseFloat(stavka.quantity)*price;
									}else if(kop.indexOf(stavka.code)>=0){
										mesec.rucnoKopanje.iznos = mesec.rucnoKopanje.iznos + parseFloat(stavka.quantity)*price;
									}else if(mas.indexOf(stavka.code)>=0){
										mesec.bager.iznos = mesec.bager.iznos + parseFloat(stavka.quantity)*price;
									}else if(odgusenja.indexOf(stavka.code)>=0){
										mesec.odgusenje.iznos = mesec.odgusenje.iznos + parseFloat(stavka.quantity)*price;
									}else if(finalizacija.indexOf(stavka.code)>=0){
										mesec.finalizacija.iznos = mesec.finalizacija.iznos + parseFloat(stavka.quantity)*price;
									}else if(zamene.indexOf(stavka.code)>=0){
										mesec.zamene.iznos = mesec.zamene.iznos + parseFloat(stavka.quantity)*price;
									}
								}

								
							}
						}
					}
					if(!nalogObradjen){
						var price = 0;
						var kategorija = "";
						for(var l=0;l<cenovnik2024.length;l++){
							if(cenovnik2024[l].code==stavka.code){
								price = parseFloat(cenovnik2024[l].price)
								kategorija = cenovnik2024[l].kategorija;
								break;
							}
						}
						if(price>0){
							if(kategorija=="WOMA"){
								mesec.wome.iznos = mesec.wome.iznos + parseFloat(stavka.quantity)*price;
							}else if(kategorija=="CRPLJENJE"){
								mesec.crpljenje.iznos = mesec.crpljenje.iznos + parseFloat(stavka.quantity)*price;
							}else if(kategorija=="KOPANJE"){
								mesec.rucnoKopanje.iznos = mesec.rucnoKopanje.iznos + parseFloat(stavka.quantity)*price;
							}else if(kategorija=="BAGER"){
								mesec.bager.iznos = mesec.bager.iznos + parseFloat(stavka.quantity)*price;
							}else if(kategorija=="SAJLA"){
								mesec.odgusenje.iznos = mesec.odgusenje.iznos + parseFloat(stavka.quantity)*price;
							}else if(kategorija=="FINALIZACIJA"){
								mesec.finalizacija.iznos = mesec.finalizacija.iznos + parseFloat(stavka.quantity)*price;
							}else if(kategorija=="ZAMENA"){
								mesec.zamene.iznos = mesec.zamene.iznos + parseFloat(stavka.quantity)*price;
							}
						}
					}
					
				}
			}
		}
		for(var i=0;i<meseci2024.length;i++){
			var mesec = meseci2024[i];
			delete mesec.nalozi;
		}

		fs.writeFileSync("nalozi2024.json",JSON.stringify(meseci2024),{encoding:"utf8"})
		console.log("Gotova 2024")

		for(var i=0;i<meseci2025.length;i++){
			var mesec = meseci2025[i];
			for(var j=0;j<mesec.nalozi.length;j++){
				var nalog = mesec.nalozi[j];
				for(var k=0;k<nalog.obracun.length;k++){
					var stavka = nalog.obracun[k];
					if(nalog.digitalizacija){
						if(nalog.digitalizacija.stambeno){
							if(nalog.digitalizacija.stambeno=="VIK 2025"){
								var price = 0;
								for(var l=0;l<cenovnik.length;l++){
									if(cenovnik[l].code==stavka.code){
										price = parseFloat(cenovnik[l].price);
										break;
									}
								}
								if(price>0){
									if(woma.indexOf(stavka.code)>=0){
										mesec.wome.iznos = mesec.wome.iznos + parseFloat(stavka.quantity)*price;
									}else if(crp.indexOf(stavka.code)>=0){
										mesec.crpljenje.iznos = mesec.crpljenje.iznos + parseFloat(stavka.quantity)*price;
									}else if(kop.indexOf(stavka.code)>=0){
										mesec.rucnoKopanje.iznos = mesec.rucnoKopanje.iznos + parseFloat(stavka.quantity)*price;
									}else if(mas.indexOf(stavka.code)>=0){
										mesec.bager.iznos = mesec.bager.iznos + parseFloat(stavka.quantity)*price;
									}else if(odgusenja.indexOf(stavka.code)>=0){
										mesec.odgusenje.iznos = mesec.odgusenje.iznos + parseFloat(stavka.quantity)*price;
									}else if(finalizacija.indexOf(stavka.code)>=0){
										mesec.finalizacija.iznos = mesec.finalizacija.iznos + parseFloat(stavka.quantity)*price;
									}else if(zamene.indexOf(stavka.code)>=0){
										mesec.zamene.iznos = mesec.zamene.iznos + parseFloat(stavka.quantity)*price;
									}
								}

								
							}else{
								var price = 0;
								var kategorija = "";
								for(var l=0;l<cenovnik2024.length;l++){
									if(cenovnik2024[l].code==stavka.code){
										price = parseFloat(cenovnik2024[l].price)
										kategorija = cenovnik2024[l].kategorija;
										break;
									}
								}
								if(price>0){
									if(kategorija=="WOMA"){
										mesec.wome.iznos = mesec.wome.iznos + parseFloat(stavka.quantity)*price;
									}else if(kategorija=="CRPLJENJE"){
										mesec.crpljenje.iznos = mesec.crpljenje.iznos + parseFloat(stavka.quantity)*price;
									}else if(kategorija=="KOPANJE"){
										mesec.rucnoKopanje.iznos = mesec.rucnoKopanje.iznos + parseFloat(stavka.quantity)*price;
									}else if(kategorija=="BAGER"){
										mesec.bager.iznos = mesec.bager.iznos + parseFloat(stavka.quantity)*price;
									}else if(kategorija=="SAJLA"){
										mesec.odgusenje.iznos = mesec.odgusenje.iznos + parseFloat(stavka.quantity)*price;
									}else if(kategorija=="FINALIZACIJA"){
										mesec.finalizacija.iznos = mesec.finalizacija.iznos + parseFloat(stavka.quantity)*price;
									}else if(kategorija=="ZAMENA"){
										mesec.zamene.iznos = mesec.zamene.iznos + parseFloat(stavka.quantity)*price;
									}
								}
							}
						}
					}
				}
			}
		}

		for(var i=0;i<meseci2025.length;i++){
			var mesec = meseci2025[i];
			delete mesec.nalozi;
		}

		fs.writeFileSync("nalozi2025.json",JSON.stringify(meseci2025),{encoding:"utf8"})
		console.log("Gotova 2025")*/












		/*for(var i=0;i<meseci2025.length;i++){
			meseci2025[i].iznosi = [];
			meseci2025[i].iznosiPodizvodjaca = [];
		}

		for(var i=0;i<meseci2024.length;i++){
			meseci2024[i].iznosi = [];
			meseci2024[i].iznosiPodizvodjaca = [];
		}

		for(var i=0;i<nalozi.length;i++){
			for(var j=0;j<meseci2025.length;j++){
				var mesec = meseci2025[j];
				if(nalozi[i].datum.datum.includes(mesec.mesecStr)){
					if(nalozi[i].opis){
						if(matches(nalozi[i].opis)){
							if(nalozi[i].statusNaloga=="Fakturisan"){
								var iznos = isNaN(parseFloat(nalozi[i].ukupanIznos)) ? 0 : parseFloat(nalozi[i].ukupanIznos);
								if(iznos>0){
									if(podizvodjaci.indexOf(nalozi[i].majstor)>=0){
										mesec.iznosiPodizvodjaca.push(iznos);
									}else{
										mesec.iznosi.push(iznos);
									}
								}
							}
						}
					}
				}
			}
		}

		for(var i=0;i<nalozi.length;i++){
			for(var j=0;j<meseci2024.length;j++){
				var mesec = meseci2024[j];
				if(nalozi[i].datum.datum.includes(mesec.mesecStr)){
					if(nalozi[i].opis){
						if(matches(nalozi[i].opis)){
							if(nalozi[i].statusNaloga=="Fakturisan"){
								var iznos = isNaN(parseFloat(nalozi[i].ukupanIznos)) ? 0 : parseFloat(nalozi[i].ukupanIznos);
								if(iznos>0){
									if(podizvodjaci.indexOf(nalozi[i].majstor)>=0){
										mesec.iznosiPodizvodjaca.push(iznos);
									}else{
										mesec.iznosi.push(iznos);
									}
								}
							}
						}
					}
				}
			}
		}

		fs.writeFileSync("nalozi2025.json",JSON.stringify(meseci2025),{encoding:"utf8"})
		fs.writeFileSync("nalozi2024.json",JSON.stringify(meseci2024),{encoding:"utf8"})
		console.log("Wrote file")*/
		


		/*var acaNalozi = [
  "1869188",
  "1868814",
  "1868835",
  "1868101",
  "1868127",
  "1866621",
  "1870881",
  "1869658",
  "1869661",
  "1867136",
  "1869710",
  "1869929",
  "1869964",
  "1870064",
  "1870060",
  "1870053",
  "1870243",
  "1870742",
  "1870741",
  "1870774",
  "1870881",
  "1870878",
  "1871140",
  "1871171",
  "1871512",
  "1871736",
  "1866862",
  "1871810",
  "1868327",
  "1868802",
  "1871956",
  "1871959",
  "1871961",
  "1871967",
  "1872057",
  "1872185",
  "1872346"
];

		var nalozi = await naloziDB.find({broj:{$in:acaNalozi}}).toArray();
		var reversi = await magacinReversiDB.find({nalog:{$in:acaNalozi}}).toArray();
		var proizvodi = await proizvodiDB.find({}).toArray();
		var naloziJson = []
		for(var i=0;i<nalozi.length;i++){
			nalozi[i].reversi = [];
			for(var j=0;j<reversi.length;j++){
				if(reversi[j].nalog==nalozi[i].broj){
					for(var k=0;k<reversi[j].zaduzenje.length;k++){
						for(var l=0;l<proizvodi.length;l++){
							if(proizvodi[l].uniqueId==reversi[j].zaduzenje[k].uniqueId){
								reversi[j].zaduzenje[k].naziv = proizvodi[l].name;
								reversi[j].zaduzenje[k].unit = proizvodi[l].unit;
								reversi[j].zaduzenje[k].price = parseFloat(proizvodi[l].price);
							}
						}
					}
					nalozi[i].reversi.push(reversi[j])
				}
			}
		}

		for(var i=0;i<nalozi.length;i++){
			nalozi[i].ukupanIznosPodizvodjaca = 0;
			for(var j=0;j<nalozi[i].obracun.length;j++){
				for(var k=0;k<cenovnikHigh.length;k++){
					if(cenovnikHigh[k].code==nalozi[i].obracun[j].code){
						nalozi[i].obracun[j].cenaPodizvodjaca = parseFloat(nalozi[i].obracun[j].quantity)*parseFloat(cenovnikHigh[k].price);
						nalozi[i].obracun[j].naziv = cenovnikHigh[k].name;
						nalozi[i].obracun[j].unit = cenovnikHigh[k].unit;
						nalozi[i].obracun[j].price = cenovnikHigh[k].price;
						nalozi[i].ukupanIznosPodizvodjaca = nalozi[i].ukupanIznosPodizvodjaca + nalozi[i].obracun[j].cenaPodizvodjaca;
					}
				}
			}
		}
		fs.writeFileSync("nalozi.json",JSON.stringify(nalozi),{encoding:"utf8"});
		console.log("Struktura naloga aleksandar saric")*/
		/*for(var i=0;i<nalozi.length;i++){
			//1st line
			console.log("Broj naloga: "+nalozi[i].broj)
			console.log("Radna Jedinica: "+nalozi[i].radnaJedinica)
			console.log("Adresa: "+nalozi[i].adresa)
			//2nd line
			console.log("Opis naloga: "+nalozi[i].opis)
			//3rd line 
			console.log("Odradjene stavke")
			//4th line
			console.log("Naziv")
			console.log("Kolicina")
			console.log("Jedinica")
			console.log("Cena J/M")
			console.log("Ukupno")
			

			for(var j=0;j<nalozi[i].obracun.length;j++){
				//New line each loop
				console.log(nalozi[i].obracun[j].naziv)
				console.log(nalozi[i].obracun[j].quantity)
				console.log(nalozi[i].obracun[j].unit)
				console.log(nalozi[i].obracun[j].price)
				console.log(nalozi[i].obracun[j].cenaPodizvodjaca)
			}
			//new line
			console.log("Ukupna cena radova")
			//new line
			console.log(nalozi[i].ukupanIznosPodizvodjaca)
			//new line
			console.log("Zaduzen materijal")
			//new line
			for(var j=0;j<nalozi[i].reversi.length;j++){
				//New line each loop
				console.log("Broj reversa:" + nalozi[i].reversi[j].broj)
				//new line
				console.log("Materijal");
				//new line
				console.log("Stavka")
				console.log("Uzeto")
				console.log("Vraceno")
				console.log("Cena po jedinici mere")
				console.log("Ukupna cena")
				var cenaZaduzenja = 0;
				for(var k=0;k<nalozi[i].reversi[j].zaduzenje.length;k++){
					//new line each loop
					console.log(nalozi[i].reversi[j].zaduzenje[k].naziv)
					console.log(nalozi[i].reversi[j].zaduzenje[k].quantity+nalozi[i].reversi[j].zaduzenje[k].unit)
					console.log(nalozi[i].reversi[j].zaduzenje[k].quantity2+nalozi[i].reversi[j].zaduzenje[k].unit)
					console.log(nalozi[i].reversi[j].zaduzenje[k].price);
					console.log(parseFloat(nalozi[i].reversi[j].zaduzenje[k].price)*(parseFloat(nalozi[i].reversi[j].zaduzenje[k].quantity)-parseFloat(nalozi[i].reversi[j].zaduzenje[k].quantity2)))
					cenaZaduzenja = cenaZaduzenja + parseFloat(nalozi[i].reversi[j].zaduzenje[k].price)*(parseFloat(nalozi[i].reversi[j].zaduzenje[k].quantity)-parseFloat(nalozi[i].reversi[j].zaduzenje[k].quantity2));
				}
				//new line
				console.log("Ukupna cena materijala: "+cenaZaduzenja);
			}
		}*/
		//await exportNaloziReportOneSheet(nalozi, "nalozi_report.xlsx");


		//Za podizvodjace
		/*var opstine = ["STARI GRAD","SAVSKI VENAC","VRAČAR"];
		var nalozi = await naloziDB.find({statusNaloga:"Fakturisan",radnaJedinica:{$in:opstine}}).toArray();
		var woma	= ["80.02.09.003","80.02.09.004","80.02.09.020","80.02.09.021","80.02.09.022","80.02.09.023","80.02.09.024","80.02.09.025","80.02.09.026","80.02.09.027","80.02.09.028","80.02.09.029","80.04.01.006","80.02.09.031"];
		var crp   = ["80.02.09.007","80.02.09.008","80.02.09.009","80.02.09.010","80.02.09.011","80.02.09.012","80.02.09.013","80.02.09.014","80.02.09.015","80.02.09.016","80.02.09.017","80.02.09.018","80.04.01.012"];
		var kop 	= ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.004","80.03.01.005","80.03.01.006","80.03.01.007","80.03.01.008","80.03.01.009","80.03.01.010","80.03.01.011","80.03.01.012","80.03.01.013","80.03.01.014","80.03.01.015","80.03.01.016","80.03.01.017","80.03.01.018","80.03.01.025","80.03.01.028","80.03.04.001","80.03.04.002","80.03.04.003","80.03.04.004","80.03.04.005","80.03.04.006","80.03.04.007","80.03.04.008","80.03.04.009","80.03.04.010","80.03.04.011","80.03.04.012","80.03.04.013","80.03.08.001","80.03.08.005","80.03.08.006","80.03.08.008","80.03.08.011"];
		var mas 	= ["80.03.01.019","80.03.01.020","80.03.01.021","80.03.01.022","80.03.01.023","80.03.01.024","80.03.01.026","80.03.01.027","80.03.01.029","80.03.01.030","80.03.04.014","80.03.04.015","80.03.04.023","80.03.04.024","80.03.04.028","80.03.04.030","80.03.04.032","80.03.04.037","80.03.04.038"];
		var odgusenja = ["80.02.09.001","80.02.09.002","80.02.09.005","80.02.09.006","80.02.10.003","80.02.10.004","80.02.10.005","80.02.10.007"];
		var finalizacija = ["80.03.02.001","80.03.02.002","80.03.02.003","80.03.02.004","80.03.02.005","80.03.02.006","80.03.02.007","80.03.02.008","80.03.02.009","80.03.02.010","80.03.02.011","80.03.02.012","80.03.02.013","80.03.02.014","80.03.02.015","80.03.02.016","80.03.03.004","80.03.03.005","80.03.03.006","80.03.03.007","80.03.03.008","80.03.03.009","80.03.03.010","80.03.03.011","80.03.03.012","80.03.03.013","80.03.03.014","80.03.03.015","80.03.03.016","80.03.03.017","80.03.03.018","80.03.03.019","80.03.03.020","80.03.03.021","80.03.03.022","80.03.03.023","80.03.03.024","80.03.03.025","80.03.03.026","80.03.03.027","80.03.03.028","80.03.03.029","80.03.03.030","80.03.03.031","80.03.03.032","80.03.03.033","80.03.03.034","80.03.03.035","80.03.03.036","80.03.03.037","80.03.03.038","80.03.03.039","80.03.03.040","80.03.03.041","80.03.03.042","80.03.03.043","80.03.03.044","80.03.03.045","80.03.03.046","80.03.03.047","80.03.03.048","80.03.03.142","80.03.04.016","80.03.04.017","80.03.04.018","80.03.04.019","80.03.04.020","80.03.04.021","80.03.04.022","80.03.04.025","80.03.04.026","80.03.04.027","80.03.04.029","80.03.04.031","80.03.04.033","80.03.04.034","80.03.04.035","80.03.04.036","80.03.05.002","80.03.05.003","80.03.05.004","80.03.05.005","80.03.05.006","80.03.05.007","80.03.05.008","80.03.05.009","80.03.05.010","80.03.05.011","80.03.05.012","80.03.05.013","80.03.06.002","80.03.06.003","80.03.06.004","80.03.06.005","80.03.06.006","80.03.06.007","80.03.06.011","80.03.06.013","80.03.06.014","80.03.07.002","80.03.07.003","80.03.07.004","80.03.07.005","80.03.07.006","80.03.07.007","80.03.07.008","80.03.07.009","80.03.07.010","80.03.07.013","80.03.07.014","80.03.07.015","80.03.07.016","80.03.07.017","80.03.07.018","80.03.07.019","80.03.07.022","80.03.07.023","80.03.08.002","80.03.08.003","80.03.08.004","80.03.08.007","80.03.08.009","80.03.08.010","80.03.08.012","80.03.08.013","80.03.09.001","80.03.09.002","80.03.09.003","80.03.09.004","80.03.09.005","80.03.09.006","80.03.09.007","80.03.09.008","80.03.09.009","80.04.01.001","80.04.01.003"];
		var zamene = ["80.01.01.017","80.01.01.018","80.01.01.019","80.01.01.020","80.01.01.021","80.01.01.022","80.01.01.023","80.01.01.024","80.01.01.025","80.01.01.026","80.01.01.027","80.01.01.028","80.01.01.029","80.01.01.030","80.01.01.031","80.01.01.032","80.01.01.033","80.01.01.034","80.01.01.035","80.01.01.036","80.01.01.037","80.01.01.038","80.01.01.039","80.01.01.040","80.01.01.041","80.01.01.042","80.01.01.043","80.01.01.044","80.01.01.045","80.01.01.046","80.01.01.047","80.01.01.048","80.01.02.009","80.01.02.010","80.01.02.011","80.01.02.012","80.01.02.013","80.01.02.014","80.01.02.015","80.01.02.016","80.01.02.017","80.01.02.018","80.01.02.019","80.01.02.020","80.01.02.021","80.01.02.022","80.01.02.023","80.01.02.024","80.01.02.036","80.01.02.037","80.01.02.038","80.01.02.039","80.01.02.040","80.01.02.041","80.01.02.042","80.01.02.043","80.01.02.044","80.01.02.045","80.01.02.046","80.01.02.047","80.01.02.048","80.01.02.049","80.01.02.050","80.01.02.051","80.01.02.064","80.01.02.065","80.01.02.066","80.01.02.067","80.01.02.068","80.01.02.069","80.01.02.070","80.01.02.071","80.01.02.072","80.01.02.073","80.01.02.074","80.01.02.075","80.01.02.076","80.01.02.077","80.01.02.078","80.01.02.079","80.01.02.093","80.01.02.094","80.01.02.095","80.01.02.096","80.01.02.097","80.01.02.098","80.01.02.099","80.01.02.100","80.01.02.101","80.01.02.102","80.01.02.103","80.01.02.104","80.01.02.105","80.01.02.106","80.01.02.107","80.01.02.108","80.01.02.139","80.01.02.140","80.01.02.141","80.01.02.142","80.01.02.143","80.01.02.144","80.01.02.145","80.01.02.146","80.01.02.147","80.01.02.148","80.01.02.149","80.01.02.150","80.01.02.151","80.01.02.152","80.01.02.153","80.01.02.154","80.01.02.155","80.01.02.156","80.01.02.157","80.01.02.158","80.01.02.159","80.01.02.160","80.01.02.161","80.01.02.162","80.01.02.163","80.01.02.164","80.01.02.165","80.01.02.166","80.01.02.167","80.01.02.168","80.01.02.169","80.01.02.170","80.01.02.171","80.01.02.172","80.01.02.173","80.01.02.174","80.01.02.175","80.01.02.176","80.01.02.177","80.01.02.178","80.01.02.179","80.01.02.180","80.01.02.181","80.01.02.182","80.01.02.183","80.01.02.184","80.01.02.185","80.01.02.186","80.01.02.187","80.01.02.188","80.01.02.202","80.01.02.203","80.01.02.204","80.01.02.205","80.01.02.206","80.01.02.207","80.01.02.208","80.01.02.209","80.01.02.210","80.01.02.211","80.01.02.212","80.01.02.213","80.01.02.214","80.01.02.215","80.01.02.216","80.01.02.217","80.01.03.001","80.01.03.002","80.01.03.003","80.01.03.004","80.01.03.005","80.01.03.006","80.01.03.007","80.01.03.008","80.01.03.009","80.01.03.010","80.01.03.011","80.01.03.012","80.01.03.013","80.01.03.014","80.01.03.015","80.01.03.016","80.01.04.001","80.01.04.002","80.01.04.003","80.01.04.004","80.01.04.005","80.01.04.006","80.01.04.007","80.01.04.008","80.01.04.009","80.01.05.009","80.01.05.010","80.01.05.011","80.01.05.012","80.01.05.013","80.01.05.014","80.01.05.015","80.01.05.016","80.01.05.017","80.01.05.018","80.01.05.019","80.01.05.020","80.01.05.021","80.01.05.022","80.01.05.023","80.01.05.024","80.01.05.033","80.01.05.034","80.01.05.035","80.01.05.036","80.01.05.037","80.01.05.038","80.01.05.039","80.01.05.040","80.01.05.041","80.01.05.042","80.01.05.043","80.01.05.044","80.01.05.045","80.01.05.046","80.01.05.047","80.01.05.048","80.01.05.065","80.01.05.066","80.01.05.067","80.01.05.068","80.01.05.069","80.01.05.070","80.01.05.071","80.01.05.072","80.01.05.073","80.01.05.074","80.01.05.075","80.01.05.076","80.01.05.077","80.01.05.078","80.01.05.079","80.01.05.080","80.01.05.081","80.01.05.082","80.01.05.083","80.01.05.084","80.01.05.085","80.01.05.086","80.01.05.087","80.01.05.088","80.01.05.089","80.01.05.090","80.01.05.091","80.01.05.092","80.01.05.093","80.01.05.094","80.01.05.095","80.01.05.096","80.01.06.009","80.01.06.010","80.01.06.011","80.01.06.012","80.01.06.013","80.01.06.014","80.01.06.015","80.01.06.016","80.01.06.017","80.01.06.018","80.01.06.019","80.01.06.020","80.01.06.021","80.01.06.022","80.01.06.023","80.01.06.024","80.01.06.041","80.01.06.042","80.01.06.043","80.01.06.044","80.01.06.045","80.01.06.046","80.01.06.047","80.01.06.048","80.01.06.049","80.01.06.050","80.01.06.051","80.01.06.052","80.01.06.053","80.01.06.054","80.01.06.055","80.01.06.056","80.01.07.009","80.01.07.010","80.01.07.011","80.01.07.012","80.01.07.013","80.01.07.014","80.01.07.015","80.01.07.016","80.01.07.017","80.01.07.018","80.01.07.019","80.01.07.020","80.01.07.021","80.01.07.022","80.01.07.023","80.01.07.024","80.01.08.009","80.01.08.010","80.01.08.011","80.01.08.012","80.01.08.013","80.01.08.014","80.01.08.015","80.01.08.016","80.01.08.017","80.01.08.018","80.01.08.019","80.01.08.020","80.01.08.021","80.01.08.022","80.01.08.023","80.01.08.024","80.01.08.033","80.01.08.034","80.01.08.035","80.01.08.036","80.01.08.037","80.01.08.038","80.01.08.039","80.01.08.040","80.01.08.041","80.01.08.042","80.01.08.043","80.01.08.044","80.01.08.045","80.01.08.046","80.01.08.047","80.01.08.048","80.01.08.057","80.01.08.058","80.01.08.059","80.01.08.065","80.01.08.066","80.01.08.067","80.01.08.081","80.01.08.082","80.01.08.083","80.01.08.084","80.01.08.085","80.01.08.086","80.01.08.087","80.01.08.088","80.01.08.089","80.01.08.090","80.01.08.091","80.01.08.092","80.01.08.093","80.01.08.094","80.01.08.095","80.01.08.096","80.01.08.105","80.01.08.106","80.01.08.107","80.01.08.108","80.01.08.109","80.01.08.110","80.01.08.111","80.01.08.112","80.01.08.113","80.01.08.114","80.01.08.115","80.01.08.116","80.01.08.117","80.01.08.118","80.01.08.119","80.01.08.120","80.01.08.129","80.01.08.130","80.01.08.131","80.01.08.132","80.01.08.133","80.01.08.134","80.01.08.135","80.01.08.136","80.01.08.137","80.01.08.138","80.01.08.139","80.01.08.140","80.01.08.141","80.01.08.142","80.01.08.143","80.01.08.144","80.01.08.153","80.01.08.154","80.01.08.155","80.01.08.161","80.01.08.162","80.01.08.163","80.01.08.178","80.01.08.179","80.01.08.180","80.01.08.181","80.01.08.182","80.01.08.183","80.01.08.184","80.01.08.186","80.01.08.187","80.01.08.188","80.01.08.189","80.01.08.190","80.01.08.191","80.01.08.192","80.01.08.201","80.01.08.202","80.01.08.203","80.01.08.204","80.01.08.205","80.01.08.206","80.01.08.207","80.01.08.208","80.01.08.209","80.01.08.210","80.01.08.211","80.01.08.212","80.01.08.213","80.01.08.214","80.01.08.215","80.01.08.216","80.01.09.009","80.01.09.010","80.01.09.011","80.01.09.012","80.01.09.013","80.01.09.014","80.01.09.015","80.01.09.016","80.01.09.017","80.01.09.018","80.01.09.019","80.01.09.020","80.01.09.021","80.01.09.022","80.01.09.023","80.01.09.024","80.01.10.009","80.01.10.010","80.01.10.011","80.01.10.012","80.01.10.013","80.01.10.014","80.01.10.015","80.01.10.016","80.01.10.017","80.01.10.018","80.01.10.019","80.01.10.020","80.01.10.021","80.01.10.022","80.01.10.023","80.01.10.024","80.01.11.001","80.01.11.002","80.01.11.003","80.01.11.004","80.01.11.005","80.01.11.006","80.01.11.007","80.01.11.008","80.01.11.009","80.01.11.010","80.01.11.011","80.01.11.012","80.01.11.013","80.01.11.014","80.01.11.015","80.01.11.016","80.01.11.017","80.01.11.018","80.01.11.019","80.01.11.020","80.01.11.021","80.01.11.022","80.01.11.023","80.01.11.024","80.01.12.001","80.01.12.002","80.01.12.003","80.01.12.004","80.01.12.005","80.01.12.006","80.01.12.007","80.01.12.008","80.01.13.009","80.01.13.010","80.01.13.011","80.01.13.012","80.01.13.013","80.01.13.014","80.01.13.015","80.01.13.016","80.01.13.017","80.01.13.018","80.01.13.019","80.01.13.020","80.01.13.021","80.01.13.022","80.01.13.023","80.01.13.024","80.01.14.009","80.01.14.010","80.01.14.011","80.01.14.012","80.01.14.013","80.01.14.014","80.01.14.015","80.01.14.016","80.01.14.017","80.01.14.018","80.01.14.019","80.01.14.020","80.01.14.021","80.01.14.022","80.01.14.023","80.01.14.024","80.01.14.033","80.01.14.034","80.01.14.035","80.01.14.036","80.01.14.037","80.01.14.038","80.01.14.039","80.01.14.040","80.01.14.041","80.01.14.042","80.01.14.043","80.01.14.044","80.01.14.045","80.01.14.046","80.01.14.047","80.01.14.048","80.01.15.001","80.01.15.002","80.01.15.003","80.01.15.004","80.01.15.005","80.01.15.006","80.01.15.007","80.01.15.008","80.01.15.009","80.01.15.010","80.01.15.011","80.01.15.012","80.01.15.013","80.01.15.014","80.01.15.015","80.01.15.016","80.01.16.001","80.01.16.002","80.01.16.003","80.01.16.004","80.01.16.005","80.01.16.006","80.02.01.001","80.02.01.002","80.02.01.003","80.02.01.004","80.02.01.005","80.02.01.006","80.02.01.007","80.02.01.008","80.02.01.009","80.02.01.010","80.02.01.011","80.02.01.012","80.02.01.013","80.02.01.014","80.02.01.015","80.02.01.016","80.02.01.017","80.02.01.018","80.02.01.019","80.02.01.020","80.02.01.021","80.02.01.022","80.02.01.023","80.02.01.024","80.02.01.025","80.02.01.026","80.02.01.027","80.02.01.028","80.02.01.029","80.02.01.030","80.02.01.031","80.02.01.032","80.02.01.033","80.02.01.034","80.02.01.035","80.02.01.036","80.02.01.037","80.02.01.038","80.02.01.039","80.02.01.040","80.02.01.041","80.02.02.001","80.02.02.002","80.02.02.003","80.02.02.004","80.02.02.005","80.02.02.006","80.02.02.007","80.02.02.008","80.02.02.009","80.02.02.010","80.02.02.011","80.02.02.012","80.02.02.013","80.02.02.014","80.02.02.015","80.02.02.016","80.02.02.017","80.02.02.018","80.02.02.019","80.02.02.020","80.02.02.021","80.02.02.022","80.02.02.023","80.02.02.024","80.02.02.025","80.02.02.026","80.02.02.027","80.02.02.028","80.02.02.029","80.02.02.030","80.02.02.031","80.02.02.032","80.02.02.033","80.02.02.034","80.02.02.035","80.02.02.036","80.02.02.037","80.02.02.038","80.02.02.039","80.02.02.040","80.02.03.025","80.02.03.026","80.02.03.027","80.02.03.028","80.02.03.029","80.02.03.030","80.02.03.031","80.02.03.032","80.02.03.033","80.02.03.034","80.02.03.035","80.02.03.036","80.02.03.037","80.02.03.038","80.02.03.039","80.02.03.040","80.02.03.041","80.02.03.042","80.02.03.043","80.02.03.044","80.02.03.045","80.02.03.046","80.02.03.047","80.02.03.048","80.02.03.049","80.02.03.050","80.02.03.051","80.02.03.052","80.02.03.053","80.02.03.054","80.02.03.055","80.02.03.056","80.02.03.057","80.02.03.058","80.02.03.059","80.02.03.060","80.02.03.061","80.02.03.062","80.02.03.063","80.02.03.064","80.02.03.065","80.02.03.066","80.02.03.067","80.02.03.068","80.02.03.069","80.02.03.070","80.02.03.071","80.02.03.072","80.02.04.007","80.02.04.008","80.02.04.009","80.02.04.010","80.02.04.011","80.02.04.012","80.02.04.013","80.02.04.014","80.02.04.015","80.02.04.016","80.02.04.017","80.02.04.018","80.02.04.019","80.02.04.020","80.02.04.021","80.02.04.022","80.02.04.023","80.02.04.030","80.02.04.031","80.02.04.032","80.02.04.033","80.02.04.034","80.02.04.035","80.02.04.036","80.02.04.037","80.02.04.038","80.02.04.039","80.02.04.040","80.02.04.041","80.02.04.047","80.02.04.048","80.02.04.049","80.02.04.050","80.02.04.051","80.02.04.052","80.02.04.053","80.02.04.054","80.02.04.055","80.02.04.056","80.02.04.057","80.02.04.058","80.02.04.059","80.02.04.060","80.02.04.061","80.02.04.068","80.02.04.069","80.02.04.070","80.02.04.071","80.02.04.072","80.02.04.073","80.02.04.074","80.02.04.075","80.02.04.076","80.02.04.077","80.02.04.078","80.02.04.079","80.02.04.086","80.02.04.087","80.02.04.088","80.02.04.089","80.02.04.090","80.02.04.091","80.02.04.092","80.02.04.093","80.02.04.094","80.02.04.095","80.02.04.096","80.02.04.097","80.02.04.104","80.02.04.105","80.02.04.106","80.02.04.107","80.02.04.108","80.02.04.109","80.02.04.110","80.02.04.111","80.02.04.112","80.02.04.113","80.02.04.114","80.02.04.115","80.02.04.124","80.02.04.125","80.02.04.126","80.02.04.127","80.02.04.129","80.02.04.130","80.02.04.131","80.02.04.132","80.02.04.133","80.02.04.134","80.02.04.135","80.02.04.137","80.02.04.138","80.02.04.139","80.02.04.152","80.02.04.153","80.02.04.154","80.02.04.155","80.02.04.156","80.02.04.157","80.02.04.158","80.02.04.159","80.02.04.160","80.02.04.161","80.02.04.162","80.02.04.163","80.02.04.164","80.02.04.165","80.02.04.166","80.02.04.167","80.02.04.168","80.02.04.169","80.02.04.170","80.02.04.171","80.02.04.172","80.02.04.173","80.02.04.174","80.02.04.175","80.02.04.188","80.02.04.189","80.02.04.190","80.02.04.191","80.02.04.192","80.02.04.193","80.02.04.194","80.02.04.195","80.02.04.196","80.02.04.197","80.02.04.198","80.02.04.199","80.02.04.200","80.02.04.201","80.02.04.202","80.02.04.203","80.02.04.204","80.02.04.205","80.02.04.206","80.02.04.207","80.02.04.208","80.02.04.209","80.02.04.210","80.02.04.211","80.02.04.221","80.02.04.222","80.02.04.223","80.02.04.224","80.02.04.225","80.02.04.226","80.02.04.227","80.02.04.228","80.02.04.229","80.02.04.230","80.02.04.231","80.02.04.232","80.02.04.233","80.02.04.234","80.02.04.235","80.02.04.236","80.02.04.237","80.02.04.238","80.02.04.248","80.02.04.249","80.02.04.250","80.02.04.251","80.02.04.252","80.02.04.253","80.02.04.254","80.02.04.255","80.02.04.256","80.02.04.257","80.02.04.258","80.02.04.259","80.02.04.260","80.02.04.261","80.02.04.262","80.02.04.263","80.02.04.264","80.02.04.265","80.02.05.006","80.02.05.007","80.02.05.008","80.02.05.009","80.02.05.010","80.02.05.011","80.02.05.012","80.02.05.013","80.02.05.014","80.02.05.015","80.02.06.001","80.02.06.002","80.02.06.003","80.02.06.004","80.02.06.005","80.02.06.006","80.02.07.001","80.02.07.002","80.02.07.003","80.02.07.004","80.02.07.005","80.02.08.001","80.02.08.002","80.02.08.005","80.02.08.006","80.02.08.007","80.02.08.008","80.02.08.009","80.02.08.010","80.02.08.011","80.02.08.012","80.02.09.030","80.02.10.001","80.02.10.002","80.02.10.006","80.02.10.008","80.02.11.001","80.02.11.005","80.02.11.009","80.02.11.020","80.02.11.021","80.02.11.022","80.02.11.023","80.02.11.024","80.02.11.025","80.02.11.026","80.02.11.027","80.02.11.028","80.02.11.029","80.02.11.030","80.02.11.040","80.02.11.041","80.02.11.042","80.02.11.043","80.02.11.044","80.02.11.045","80.02.11.046","80.02.11.047","80.02.11.048","80.02.11.060","80.02.11.061","80.02.11.062","80.02.11.063","80.02.11.064","80.02.11.065","80.02.11.066","80.02.11.067","80.02.11.068","80.02.11.080","80.02.11.081","80.02.11.082","80.02.11.083","80.02.11.084","80.02.11.085","80.02.11.090","80.02.11.091","80.02.11.092","80.02.11.100","80.02.11.101","80.02.11.102","80.02.11.110","80.02.11.120","80.03.03.001","80.03.03.002","80.03.03.003","80.03.03.049","80.03.03.050","80.03.03.051","80.03.03.052","80.03.03.053","80.03.03.054","80.03.03.055","80.03.03.056","80.03.03.057","80.03.03.058","80.03.03.059","80.03.03.060","80.03.03.061","80.03.03.062","80.03.03.063","80.03.03.064","80.03.03.065","80.03.03.066","80.03.03.067","80.03.03.068","80.03.03.069","80.03.03.070","80.03.03.071","80.03.03.072","80.03.03.073","80.03.03.074","80.03.03.075","80.03.03.076","80.03.03.077","80.03.03.078","80.03.03.079","80.03.03.080","80.03.03.081","80.03.03.082","80.03.03.083","80.03.03.084","80.03.03.085","80.03.03.086","80.03.03.087","80.03.03.088","80.03.03.089","80.03.03.090","80.03.03.091","80.03.03.092","80.03.03.093","80.03.03.094","80.03.03.095","80.03.03.096","80.03.03.097","80.03.03.098","80.03.03.099","80.03.03.100","80.03.03.101","80.03.03.102","80.03.03.103","80.03.03.104","80.03.03.105","80.03.03.106","80.03.03.107","80.03.03.108","80.03.03.109","80.03.03.110","80.03.03.111","80.03.03.112","80.03.03.113","80.03.03.114","80.03.03.115","80.03.03.116","80.03.03.117","80.03.03.118","80.03.03.119","80.03.03.120","80.03.03.121","80.03.03.122","80.03.03.123","80.03.03.124","80.03.03.125","80.03.03.126","80.03.03.127","80.03.03.128","80.03.03.129","80.03.03.130","80.03.03.131","80.03.03.132","80.03.03.133","80.03.03.134","80.03.03.135","80.03.03.136","80.03.03.137","80.03.03.138","80.03.03.139","80.03.03.140","80.03.03.141","80.03.05.001","80.03.06.001","80.03.06.010","80.03.06.012","80.03.07.001","80.03.07.011","80.03.07.012","80.03.07.020","80.03.07.021","80.04.01.002","80.04.01.004","80.04.01.005","80.04.01.007","80.04.01.008","80.04.01.009","80.04.01.010","80.04.01.011","80.04.01.013","80.04.01.014","80.04.01.015","80.04.01.016"];

		var stavke = ["woma","crp","kop","mas","odgusenja","finalizacija","zamene"];

		var meseci = [
				{
					mesec: "07.2025",
					mesecIme: "Jul 2025"
				},
				{
					mesec: "08.2025",
					mesecIme: "Avgust 2025"
				},
				{
					mesec: "09.2025",
					mesecIme: "Septembar 2025"
				},
				{
					mesec: "10.2025",
					mesecIme: "Oktobar 2025"
				},
				{
					mesec: "11.2025",
					mesecIme: "Novembar 2025"
				},
				{
					mesec: "12.2025",
					mesecIme: "Decembar 2025"
				},
				{
					mesec: "01.2026",
					mesecIme: "Januar 2025"
				}
		];
		for(var i=0;i<meseci.length;i++){
			meseci[i].stavke = [];
			for(var j=0;j<stavke.length;j++){
				var json = {};
				json.naziv = stavke[j];
				json.iznos = 0;
				json.nalozi = 0;
				meseci[i].stavke.push(json);
			}
		}

		for(var i=0;i<nalozi.length;i++){
			
			for(var j=0;j<nalozi[i].stavke.length;j++){
				
			}
		}*/



		/*var opstine = ["STARI GRAD","SAVSKI VENAC","VRAČAR"];
		var nalozi = await naloziDB.find({statusNaloga:"Fakturisan",radnaJedinica:{$in:opstine}}).toArray();
		var woma	= ["80.02.09.003","80.02.09.004","80.02.09.020","80.02.09.021","80.02.09.022","80.02.09.023","80.02.09.024","80.02.09.025","80.02.09.026","80.02.09.027","80.02.09.028","80.02.09.029","80.04.01.006","80.02.09.031"];
		var crp   = ["80.02.09.007","80.02.09.008","80.02.09.009","80.02.09.010","80.02.09.011","80.02.09.012","80.02.09.013","80.02.09.014","80.02.09.015","80.02.09.016","80.02.09.017","80.02.09.018","80.04.01.012"];
		var kop 	= ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.004","80.03.01.005","80.03.01.006","80.03.01.007","80.03.01.008","80.03.01.009","80.03.01.010","80.03.01.011","80.03.01.012","80.03.01.013","80.03.01.014","80.03.01.015","80.03.01.016","80.03.01.017","80.03.01.018","80.03.01.025","80.03.01.028","80.03.04.001","80.03.04.002","80.03.04.003","80.03.04.004","80.03.04.005","80.03.04.006","80.03.04.007","80.03.04.008","80.03.04.009","80.03.04.010","80.03.04.011","80.03.04.012","80.03.04.013","80.03.08.001","80.03.08.005","80.03.08.006","80.03.08.008","80.03.08.011"];
		var mas 	= ["80.03.01.019","80.03.01.020","80.03.01.021","80.03.01.022","80.03.01.023","80.03.01.024","80.03.01.026","80.03.01.027","80.03.01.029","80.03.01.030","80.03.04.014","80.03.04.015","80.03.04.023","80.03.04.024","80.03.04.028","80.03.04.030","80.03.04.032","80.03.04.037","80.03.04.038"];
		var odgusenja = ["80.02.09.001","80.02.09.002","80.02.09.005","80.02.09.006","80.02.10.003","80.02.10.004","80.02.10.005","80.02.10.007"];
		var finalizacija = ["80.03.02.001","80.03.02.002","80.03.02.003","80.03.02.004","80.03.02.005","80.03.02.006","80.03.02.007","80.03.02.008","80.03.02.009","80.03.02.010","80.03.02.011","80.03.02.012","80.03.02.013","80.03.02.014","80.03.02.015","80.03.02.016","80.03.03.004","80.03.03.005","80.03.03.006","80.03.03.007","80.03.03.008","80.03.03.009","80.03.03.010","80.03.03.011","80.03.03.012","80.03.03.013","80.03.03.014","80.03.03.015","80.03.03.016","80.03.03.017","80.03.03.018","80.03.03.019","80.03.03.020","80.03.03.021","80.03.03.022","80.03.03.023","80.03.03.024","80.03.03.025","80.03.03.026","80.03.03.027","80.03.03.028","80.03.03.029","80.03.03.030","80.03.03.031","80.03.03.032","80.03.03.033","80.03.03.034","80.03.03.035","80.03.03.036","80.03.03.037","80.03.03.038","80.03.03.039","80.03.03.040","80.03.03.041","80.03.03.042","80.03.03.043","80.03.03.044","80.03.03.045","80.03.03.046","80.03.03.047","80.03.03.048","80.03.03.142","80.03.04.016","80.03.04.017","80.03.04.018","80.03.04.019","80.03.04.020","80.03.04.021","80.03.04.022","80.03.04.025","80.03.04.026","80.03.04.027","80.03.04.029","80.03.04.031","80.03.04.033","80.03.04.034","80.03.04.035","80.03.04.036","80.03.05.002","80.03.05.003","80.03.05.004","80.03.05.005","80.03.05.006","80.03.05.007","80.03.05.008","80.03.05.009","80.03.05.010","80.03.05.011","80.03.05.012","80.03.05.013","80.03.06.002","80.03.06.003","80.03.06.004","80.03.06.005","80.03.06.006","80.03.06.007","80.03.06.011","80.03.06.013","80.03.06.014","80.03.07.002","80.03.07.003","80.03.07.004","80.03.07.005","80.03.07.006","80.03.07.007","80.03.07.008","80.03.07.009","80.03.07.010","80.03.07.013","80.03.07.014","80.03.07.015","80.03.07.016","80.03.07.017","80.03.07.018","80.03.07.019","80.03.07.022","80.03.07.023","80.03.08.002","80.03.08.003","80.03.08.004","80.03.08.007","80.03.08.009","80.03.08.010","80.03.08.012","80.03.08.013","80.03.09.001","80.03.09.002","80.03.09.003","80.03.09.004","80.03.09.005","80.03.09.006","80.03.09.007","80.03.09.008","80.03.09.009","80.04.01.001","80.04.01.003"];
		var zamene = ["80.01.01.017","80.01.01.018","80.01.01.019","80.01.01.020","80.01.01.021","80.01.01.022","80.01.01.023","80.01.01.024","80.01.01.025","80.01.01.026","80.01.01.027","80.01.01.028","80.01.01.029","80.01.01.030","80.01.01.031","80.01.01.032","80.01.01.033","80.01.01.034","80.01.01.035","80.01.01.036","80.01.01.037","80.01.01.038","80.01.01.039","80.01.01.040","80.01.01.041","80.01.01.042","80.01.01.043","80.01.01.044","80.01.01.045","80.01.01.046","80.01.01.047","80.01.01.048","80.01.02.009","80.01.02.010","80.01.02.011","80.01.02.012","80.01.02.013","80.01.02.014","80.01.02.015","80.01.02.016","80.01.02.017","80.01.02.018","80.01.02.019","80.01.02.020","80.01.02.021","80.01.02.022","80.01.02.023","80.01.02.024","80.01.02.036","80.01.02.037","80.01.02.038","80.01.02.039","80.01.02.040","80.01.02.041","80.01.02.042","80.01.02.043","80.01.02.044","80.01.02.045","80.01.02.046","80.01.02.047","80.01.02.048","80.01.02.049","80.01.02.050","80.01.02.051","80.01.02.064","80.01.02.065","80.01.02.066","80.01.02.067","80.01.02.068","80.01.02.069","80.01.02.070","80.01.02.071","80.01.02.072","80.01.02.073","80.01.02.074","80.01.02.075","80.01.02.076","80.01.02.077","80.01.02.078","80.01.02.079","80.01.02.093","80.01.02.094","80.01.02.095","80.01.02.096","80.01.02.097","80.01.02.098","80.01.02.099","80.01.02.100","80.01.02.101","80.01.02.102","80.01.02.103","80.01.02.104","80.01.02.105","80.01.02.106","80.01.02.107","80.01.02.108","80.01.02.139","80.01.02.140","80.01.02.141","80.01.02.142","80.01.02.143","80.01.02.144","80.01.02.145","80.01.02.146","80.01.02.147","80.01.02.148","80.01.02.149","80.01.02.150","80.01.02.151","80.01.02.152","80.01.02.153","80.01.02.154","80.01.02.155","80.01.02.156","80.01.02.157","80.01.02.158","80.01.02.159","80.01.02.160","80.01.02.161","80.01.02.162","80.01.02.163","80.01.02.164","80.01.02.165","80.01.02.166","80.01.02.167","80.01.02.168","80.01.02.169","80.01.02.170","80.01.02.171","80.01.02.172","80.01.02.173","80.01.02.174","80.01.02.175","80.01.02.176","80.01.02.177","80.01.02.178","80.01.02.179","80.01.02.180","80.01.02.181","80.01.02.182","80.01.02.183","80.01.02.184","80.01.02.185","80.01.02.186","80.01.02.187","80.01.02.188","80.01.02.202","80.01.02.203","80.01.02.204","80.01.02.205","80.01.02.206","80.01.02.207","80.01.02.208","80.01.02.209","80.01.02.210","80.01.02.211","80.01.02.212","80.01.02.213","80.01.02.214","80.01.02.215","80.01.02.216","80.01.02.217","80.01.03.001","80.01.03.002","80.01.03.003","80.01.03.004","80.01.03.005","80.01.03.006","80.01.03.007","80.01.03.008","80.01.03.009","80.01.03.010","80.01.03.011","80.01.03.012","80.01.03.013","80.01.03.014","80.01.03.015","80.01.03.016","80.01.04.001","80.01.04.002","80.01.04.003","80.01.04.004","80.01.04.005","80.01.04.006","80.01.04.007","80.01.04.008","80.01.04.009","80.01.05.009","80.01.05.010","80.01.05.011","80.01.05.012","80.01.05.013","80.01.05.014","80.01.05.015","80.01.05.016","80.01.05.017","80.01.05.018","80.01.05.019","80.01.05.020","80.01.05.021","80.01.05.022","80.01.05.023","80.01.05.024","80.01.05.033","80.01.05.034","80.01.05.035","80.01.05.036","80.01.05.037","80.01.05.038","80.01.05.039","80.01.05.040","80.01.05.041","80.01.05.042","80.01.05.043","80.01.05.044","80.01.05.045","80.01.05.046","80.01.05.047","80.01.05.048","80.01.05.065","80.01.05.066","80.01.05.067","80.01.05.068","80.01.05.069","80.01.05.070","80.01.05.071","80.01.05.072","80.01.05.073","80.01.05.074","80.01.05.075","80.01.05.076","80.01.05.077","80.01.05.078","80.01.05.079","80.01.05.080","80.01.05.081","80.01.05.082","80.01.05.083","80.01.05.084","80.01.05.085","80.01.05.086","80.01.05.087","80.01.05.088","80.01.05.089","80.01.05.090","80.01.05.091","80.01.05.092","80.01.05.093","80.01.05.094","80.01.05.095","80.01.05.096","80.01.06.009","80.01.06.010","80.01.06.011","80.01.06.012","80.01.06.013","80.01.06.014","80.01.06.015","80.01.06.016","80.01.06.017","80.01.06.018","80.01.06.019","80.01.06.020","80.01.06.021","80.01.06.022","80.01.06.023","80.01.06.024","80.01.06.041","80.01.06.042","80.01.06.043","80.01.06.044","80.01.06.045","80.01.06.046","80.01.06.047","80.01.06.048","80.01.06.049","80.01.06.050","80.01.06.051","80.01.06.052","80.01.06.053","80.01.06.054","80.01.06.055","80.01.06.056","80.01.07.009","80.01.07.010","80.01.07.011","80.01.07.012","80.01.07.013","80.01.07.014","80.01.07.015","80.01.07.016","80.01.07.017","80.01.07.018","80.01.07.019","80.01.07.020","80.01.07.021","80.01.07.022","80.01.07.023","80.01.07.024","80.01.08.009","80.01.08.010","80.01.08.011","80.01.08.012","80.01.08.013","80.01.08.014","80.01.08.015","80.01.08.016","80.01.08.017","80.01.08.018","80.01.08.019","80.01.08.020","80.01.08.021","80.01.08.022","80.01.08.023","80.01.08.024","80.01.08.033","80.01.08.034","80.01.08.035","80.01.08.036","80.01.08.037","80.01.08.038","80.01.08.039","80.01.08.040","80.01.08.041","80.01.08.042","80.01.08.043","80.01.08.044","80.01.08.045","80.01.08.046","80.01.08.047","80.01.08.048","80.01.08.057","80.01.08.058","80.01.08.059","80.01.08.065","80.01.08.066","80.01.08.067","80.01.08.081","80.01.08.082","80.01.08.083","80.01.08.084","80.01.08.085","80.01.08.086","80.01.08.087","80.01.08.088","80.01.08.089","80.01.08.090","80.01.08.091","80.01.08.092","80.01.08.093","80.01.08.094","80.01.08.095","80.01.08.096","80.01.08.105","80.01.08.106","80.01.08.107","80.01.08.108","80.01.08.109","80.01.08.110","80.01.08.111","80.01.08.112","80.01.08.113","80.01.08.114","80.01.08.115","80.01.08.116","80.01.08.117","80.01.08.118","80.01.08.119","80.01.08.120","80.01.08.129","80.01.08.130","80.01.08.131","80.01.08.132","80.01.08.133","80.01.08.134","80.01.08.135","80.01.08.136","80.01.08.137","80.01.08.138","80.01.08.139","80.01.08.140","80.01.08.141","80.01.08.142","80.01.08.143","80.01.08.144","80.01.08.153","80.01.08.154","80.01.08.155","80.01.08.161","80.01.08.162","80.01.08.163","80.01.08.178","80.01.08.179","80.01.08.180","80.01.08.181","80.01.08.182","80.01.08.183","80.01.08.184","80.01.08.186","80.01.08.187","80.01.08.188","80.01.08.189","80.01.08.190","80.01.08.191","80.01.08.192","80.01.08.201","80.01.08.202","80.01.08.203","80.01.08.204","80.01.08.205","80.01.08.206","80.01.08.207","80.01.08.208","80.01.08.209","80.01.08.210","80.01.08.211","80.01.08.212","80.01.08.213","80.01.08.214","80.01.08.215","80.01.08.216","80.01.09.009","80.01.09.010","80.01.09.011","80.01.09.012","80.01.09.013","80.01.09.014","80.01.09.015","80.01.09.016","80.01.09.017","80.01.09.018","80.01.09.019","80.01.09.020","80.01.09.021","80.01.09.022","80.01.09.023","80.01.09.024","80.01.10.009","80.01.10.010","80.01.10.011","80.01.10.012","80.01.10.013","80.01.10.014","80.01.10.015","80.01.10.016","80.01.10.017","80.01.10.018","80.01.10.019","80.01.10.020","80.01.10.021","80.01.10.022","80.01.10.023","80.01.10.024","80.01.11.001","80.01.11.002","80.01.11.003","80.01.11.004","80.01.11.005","80.01.11.006","80.01.11.007","80.01.11.008","80.01.11.009","80.01.11.010","80.01.11.011","80.01.11.012","80.01.11.013","80.01.11.014","80.01.11.015","80.01.11.016","80.01.11.017","80.01.11.018","80.01.11.019","80.01.11.020","80.01.11.021","80.01.11.022","80.01.11.023","80.01.11.024","80.01.12.001","80.01.12.002","80.01.12.003","80.01.12.004","80.01.12.005","80.01.12.006","80.01.12.007","80.01.12.008","80.01.13.009","80.01.13.010","80.01.13.011","80.01.13.012","80.01.13.013","80.01.13.014","80.01.13.015","80.01.13.016","80.01.13.017","80.01.13.018","80.01.13.019","80.01.13.020","80.01.13.021","80.01.13.022","80.01.13.023","80.01.13.024","80.01.14.009","80.01.14.010","80.01.14.011","80.01.14.012","80.01.14.013","80.01.14.014","80.01.14.015","80.01.14.016","80.01.14.017","80.01.14.018","80.01.14.019","80.01.14.020","80.01.14.021","80.01.14.022","80.01.14.023","80.01.14.024","80.01.14.033","80.01.14.034","80.01.14.035","80.01.14.036","80.01.14.037","80.01.14.038","80.01.14.039","80.01.14.040","80.01.14.041","80.01.14.042","80.01.14.043","80.01.14.044","80.01.14.045","80.01.14.046","80.01.14.047","80.01.14.048","80.01.15.001","80.01.15.002","80.01.15.003","80.01.15.004","80.01.15.005","80.01.15.006","80.01.15.007","80.01.15.008","80.01.15.009","80.01.15.010","80.01.15.011","80.01.15.012","80.01.15.013","80.01.15.014","80.01.15.015","80.01.15.016","80.01.16.001","80.01.16.002","80.01.16.003","80.01.16.004","80.01.16.005","80.01.16.006","80.02.01.001","80.02.01.002","80.02.01.003","80.02.01.004","80.02.01.005","80.02.01.006","80.02.01.007","80.02.01.008","80.02.01.009","80.02.01.010","80.02.01.011","80.02.01.012","80.02.01.013","80.02.01.014","80.02.01.015","80.02.01.016","80.02.01.017","80.02.01.018","80.02.01.019","80.02.01.020","80.02.01.021","80.02.01.022","80.02.01.023","80.02.01.024","80.02.01.025","80.02.01.026","80.02.01.027","80.02.01.028","80.02.01.029","80.02.01.030","80.02.01.031","80.02.01.032","80.02.01.033","80.02.01.034","80.02.01.035","80.02.01.036","80.02.01.037","80.02.01.038","80.02.01.039","80.02.01.040","80.02.01.041","80.02.02.001","80.02.02.002","80.02.02.003","80.02.02.004","80.02.02.005","80.02.02.006","80.02.02.007","80.02.02.008","80.02.02.009","80.02.02.010","80.02.02.011","80.02.02.012","80.02.02.013","80.02.02.014","80.02.02.015","80.02.02.016","80.02.02.017","80.02.02.018","80.02.02.019","80.02.02.020","80.02.02.021","80.02.02.022","80.02.02.023","80.02.02.024","80.02.02.025","80.02.02.026","80.02.02.027","80.02.02.028","80.02.02.029","80.02.02.030","80.02.02.031","80.02.02.032","80.02.02.033","80.02.02.034","80.02.02.035","80.02.02.036","80.02.02.037","80.02.02.038","80.02.02.039","80.02.02.040","80.02.03.025","80.02.03.026","80.02.03.027","80.02.03.028","80.02.03.029","80.02.03.030","80.02.03.031","80.02.03.032","80.02.03.033","80.02.03.034","80.02.03.035","80.02.03.036","80.02.03.037","80.02.03.038","80.02.03.039","80.02.03.040","80.02.03.041","80.02.03.042","80.02.03.043","80.02.03.044","80.02.03.045","80.02.03.046","80.02.03.047","80.02.03.048","80.02.03.049","80.02.03.050","80.02.03.051","80.02.03.052","80.02.03.053","80.02.03.054","80.02.03.055","80.02.03.056","80.02.03.057","80.02.03.058","80.02.03.059","80.02.03.060","80.02.03.061","80.02.03.062","80.02.03.063","80.02.03.064","80.02.03.065","80.02.03.066","80.02.03.067","80.02.03.068","80.02.03.069","80.02.03.070","80.02.03.071","80.02.03.072","80.02.04.007","80.02.04.008","80.02.04.009","80.02.04.010","80.02.04.011","80.02.04.012","80.02.04.013","80.02.04.014","80.02.04.015","80.02.04.016","80.02.04.017","80.02.04.018","80.02.04.019","80.02.04.020","80.02.04.021","80.02.04.022","80.02.04.023","80.02.04.030","80.02.04.031","80.02.04.032","80.02.04.033","80.02.04.034","80.02.04.035","80.02.04.036","80.02.04.037","80.02.04.038","80.02.04.039","80.02.04.040","80.02.04.041","80.02.04.047","80.02.04.048","80.02.04.049","80.02.04.050","80.02.04.051","80.02.04.052","80.02.04.053","80.02.04.054","80.02.04.055","80.02.04.056","80.02.04.057","80.02.04.058","80.02.04.059","80.02.04.060","80.02.04.061","80.02.04.068","80.02.04.069","80.02.04.070","80.02.04.071","80.02.04.072","80.02.04.073","80.02.04.074","80.02.04.075","80.02.04.076","80.02.04.077","80.02.04.078","80.02.04.079","80.02.04.086","80.02.04.087","80.02.04.088","80.02.04.089","80.02.04.090","80.02.04.091","80.02.04.092","80.02.04.093","80.02.04.094","80.02.04.095","80.02.04.096","80.02.04.097","80.02.04.104","80.02.04.105","80.02.04.106","80.02.04.107","80.02.04.108","80.02.04.109","80.02.04.110","80.02.04.111","80.02.04.112","80.02.04.113","80.02.04.114","80.02.04.115","80.02.04.124","80.02.04.125","80.02.04.126","80.02.04.127","80.02.04.129","80.02.04.130","80.02.04.131","80.02.04.132","80.02.04.133","80.02.04.134","80.02.04.135","80.02.04.137","80.02.04.138","80.02.04.139","80.02.04.152","80.02.04.153","80.02.04.154","80.02.04.155","80.02.04.156","80.02.04.157","80.02.04.158","80.02.04.159","80.02.04.160","80.02.04.161","80.02.04.162","80.02.04.163","80.02.04.164","80.02.04.165","80.02.04.166","80.02.04.167","80.02.04.168","80.02.04.169","80.02.04.170","80.02.04.171","80.02.04.172","80.02.04.173","80.02.04.174","80.02.04.175","80.02.04.188","80.02.04.189","80.02.04.190","80.02.04.191","80.02.04.192","80.02.04.193","80.02.04.194","80.02.04.195","80.02.04.196","80.02.04.197","80.02.04.198","80.02.04.199","80.02.04.200","80.02.04.201","80.02.04.202","80.02.04.203","80.02.04.204","80.02.04.205","80.02.04.206","80.02.04.207","80.02.04.208","80.02.04.209","80.02.04.210","80.02.04.211","80.02.04.221","80.02.04.222","80.02.04.223","80.02.04.224","80.02.04.225","80.02.04.226","80.02.04.227","80.02.04.228","80.02.04.229","80.02.04.230","80.02.04.231","80.02.04.232","80.02.04.233","80.02.04.234","80.02.04.235","80.02.04.236","80.02.04.237","80.02.04.238","80.02.04.248","80.02.04.249","80.02.04.250","80.02.04.251","80.02.04.252","80.02.04.253","80.02.04.254","80.02.04.255","80.02.04.256","80.02.04.257","80.02.04.258","80.02.04.259","80.02.04.260","80.02.04.261","80.02.04.262","80.02.04.263","80.02.04.264","80.02.04.265","80.02.05.006","80.02.05.007","80.02.05.008","80.02.05.009","80.02.05.010","80.02.05.011","80.02.05.012","80.02.05.013","80.02.05.014","80.02.05.015","80.02.06.001","80.02.06.002","80.02.06.003","80.02.06.004","80.02.06.005","80.02.06.006","80.02.07.001","80.02.07.002","80.02.07.003","80.02.07.004","80.02.07.005","80.02.08.001","80.02.08.002","80.02.08.005","80.02.08.006","80.02.08.007","80.02.08.008","80.02.08.009","80.02.08.010","80.02.08.011","80.02.08.012","80.02.09.030","80.02.10.001","80.02.10.002","80.02.10.006","80.02.10.008","80.02.11.001","80.02.11.005","80.02.11.009","80.02.11.020","80.02.11.021","80.02.11.022","80.02.11.023","80.02.11.024","80.02.11.025","80.02.11.026","80.02.11.027","80.02.11.028","80.02.11.029","80.02.11.030","80.02.11.040","80.02.11.041","80.02.11.042","80.02.11.043","80.02.11.044","80.02.11.045","80.02.11.046","80.02.11.047","80.02.11.048","80.02.11.060","80.02.11.061","80.02.11.062","80.02.11.063","80.02.11.064","80.02.11.065","80.02.11.066","80.02.11.067","80.02.11.068","80.02.11.080","80.02.11.081","80.02.11.082","80.02.11.083","80.02.11.084","80.02.11.085","80.02.11.090","80.02.11.091","80.02.11.092","80.02.11.100","80.02.11.101","80.02.11.102","80.02.11.110","80.02.11.120","80.03.03.001","80.03.03.002","80.03.03.003","80.03.03.049","80.03.03.050","80.03.03.051","80.03.03.052","80.03.03.053","80.03.03.054","80.03.03.055","80.03.03.056","80.03.03.057","80.03.03.058","80.03.03.059","80.03.03.060","80.03.03.061","80.03.03.062","80.03.03.063","80.03.03.064","80.03.03.065","80.03.03.066","80.03.03.067","80.03.03.068","80.03.03.069","80.03.03.070","80.03.03.071","80.03.03.072","80.03.03.073","80.03.03.074","80.03.03.075","80.03.03.076","80.03.03.077","80.03.03.078","80.03.03.079","80.03.03.080","80.03.03.081","80.03.03.082","80.03.03.083","80.03.03.084","80.03.03.085","80.03.03.086","80.03.03.087","80.03.03.088","80.03.03.089","80.03.03.090","80.03.03.091","80.03.03.092","80.03.03.093","80.03.03.094","80.03.03.095","80.03.03.096","80.03.03.097","80.03.03.098","80.03.03.099","80.03.03.100","80.03.03.101","80.03.03.102","80.03.03.103","80.03.03.104","80.03.03.105","80.03.03.106","80.03.03.107","80.03.03.108","80.03.03.109","80.03.03.110","80.03.03.111","80.03.03.112","80.03.03.113","80.03.03.114","80.03.03.115","80.03.03.116","80.03.03.117","80.03.03.118","80.03.03.119","80.03.03.120","80.03.03.121","80.03.03.122","80.03.03.123","80.03.03.124","80.03.03.125","80.03.03.126","80.03.03.127","80.03.03.128","80.03.03.129","80.03.03.130","80.03.03.131","80.03.03.132","80.03.03.133","80.03.03.134","80.03.03.135","80.03.03.136","80.03.03.137","80.03.03.138","80.03.03.139","80.03.03.140","80.03.03.141","80.03.05.001","80.03.06.001","80.03.06.010","80.03.06.012","80.03.07.001","80.03.07.011","80.03.07.012","80.03.07.020","80.03.07.021","80.04.01.002","80.04.01.004","80.04.01.005","80.04.01.007","80.04.01.008","80.04.01.009","80.04.01.010","80.04.01.011","80.04.01.013","80.04.01.014","80.04.01.015","80.04.01.016"];

		var stavke = ["woma","crp","kop","mas","odgusenja","finalizacija","zamene"];

		var meseci = [
				{
					mesec: "07.2025",
					mesecIme: "Jul 2025"
				},
				{
					mesec: "08.2025",
					mesecIme: "Avgust 2025"
				},
				{
					mesec: "09.2025",
					mesecIme: "Septembar 2025"
				},
				{
					mesec: "10.2025",
					mesecIme: "Oktobar 2025"
				},
				{
					mesec: "11.2025",
					mesecIme: "Novembar 2025"
				},
				{
					mesec: "12.2025",
					mesecIme: "Decembar 2025"
				},
				{
					mesec: "01.2026",
					mesecIme: "Januar 2025"
				}
		];
		for(var i=0;i<meseci.length;i++){
			meseci[i].stavke = [];
			for(var j=0;j<stavke.length;j++){
				var json = {};
				json.naziv = stavke[j];
				json.iznos = 0;
				json.nalozi = 0;
				meseci[i].stavke.push(json);
			}
		}
		// map mesec -> index (da ne vrtis svaki put)
		var meseciMap = {};
		for(var i=0;i<meseci.length;i++){
		  meseciMap[meseci[i].mesec] = i;
		}

		// map kategorija -> set kodova (mnogo brze od indexOf nad ogromnim nizovima)
		var kategorije = {
		  woma: new Set(woma),
		  crp: new Set(crp),
		  kop: new Set(kop),
		  mas: new Set(mas),
		  odgusenja: new Set(odgusenja),
		  finalizacija: new Set(finalizacija),
		  zamene: new Set(zamene),
		};

		function getKategorijaByCode(code){
		  if(woma.indexOf(code) >= 0) return "woma";
		  if(crp.indexOf(code) >= 0) return "crp";
		  if(kop.indexOf(code) >= 0) return "kop";
		  if(mas.indexOf(code) >= 0) return "mas";
		  if(odgusenja.indexOf(code) >= 0) return "odgusenja";
		  if(finalizacija.indexOf(code) >= 0) return "finalizacija";
		  if(zamene.indexOf(code) >= 0) return "zamene";
		  return null;
		}

		function getMesecKey(d){
		  if(!d) return null; // očekuje "DD.MM.YYYY"

		  var parts = d.split(".");
		  if(parts.length !== 3) return null;

		  var dd = parts[0];
		  var mm = parts[1];
		  var yyyy = parts[2];

		  return mm + "." + yyyy; // "MM.YYYY"
		}

		for(var i=0;i<nalozi.length;i++){

		  if(!nalozi[i].obracun || nalozi[i].obracun.length == 0) continue;
		  if(!nalozi[i].prijemnica || !nalozi[i].prijemnica.datum || !nalozi[i].prijemnica.datum.datum) continue;

		  var mesecKey = getMesecKey(nalozi[i].prijemnica.datum.datum);
		  var mesecIndex = meseciMap[mesecKey];
		  if(mesecIndex === undefined) continue;

		  // prati samo da nalog ne bude brojcan vise puta po kategoriji
		  var seenKategorije = {};

		  for(var j=0;j<nalozi[i].obracun.length;j++){

		    var code = nalozi[i].obracun[j].code;
		    if(!code) continue;

		    var kat = getKategorijaByCode(code);
		    if(kat == null) continue;

		    // parse price string
		    var price = 0;
		    if(nalozi[i].obracun[j].price != null){
		      price = parseFloat(String(nalozi[i].obracun[j].price).replace(",", ".")) || 0;
		    }

		    for(var k=0;k<meseci[mesecIndex].stavke.length;k++){
		      if(meseci[mesecIndex].stavke[k].naziv == kat){

		        // iznos SABIRAS UVEK (svaka stavka ima svoj price)
		        meseci[mesecIndex].stavke[k].iznos += price;

		        // nalozi brojis samo jednom po nalogu po kategoriji
		        if(seenKategorije[kat] !== true){
		          meseci[mesecIndex].stavke[k].nalozi += 1;
		          seenKategorije[kat] = true;
		        }

		        break;
		      }
		    }
		  }
		}



		for(var i=0;i<meseci.length;i++){
		  meseci[i].ukupanIznos = 0;
		  meseci[i].ukupnoNaloga = 0;

		  for(var j=0;j<meseci[i].stavke.length;j++){
		    meseci[i].ukupanIznos += parseFloat(meseci[i].stavke[j].iznos) || 0;
		    meseci[i].ukupnoNaloga += parseInt(meseci[i].stavke[j].nalozi) || 0;
		  }

		  console.log(meseci[i].mesecIme);
		  console.log("UKUPNO IZNOS:", brojSaRazmacima(meseci[i].ukupanIznos));
		  console.log("UKUPNO NALOGA:", meseci[i].ukupnoNaloga);
		  console.log(meseci[i].stavke);
		}*/

		//maj 2024 stari ugovor i ceo novi
		/*var nalozi = await nalozi2024DB.find({majstor:{$in:podizvodjaci}}).toArray();//datum.datetime
		var cutOff = new Date("2024-05-01").getTime();
		var ukupanIznos = 0;
		var ukupnoNaloga = 0;

		for(var i=0;i<nalozi.length;i++){
			nalozi[i].iznosPodizvodjaca = 0;
			for(var j=0;j<nalozi[i].obracun.length;j++){
				for(var k=0;k<cenovnikHigh2024.length;k++){
					if(nalozi[i].obracun[j].code==cenovnikHigh2024[k].code){
						nalozi[i].iznosPodizvodjaca = nalozi[i].iznosPodizvodjaca + parseFloat(cenovnikHigh2024[k].price)*parseFloat(nalozi[i].obracun[j].quantity);
						break
					}
				}	
			}
			
		}

		for(var i=0;i<nalozi.length;i++){
			if(nalozi[i].datum.datetime>cutOff){
				if(!isNaN(parseFloat(nalozi[i].iznosPodizvodjaca))){
					ukupanIznos = ukupanIznos + parseFloat(nalozi[i].iznosPodizvodjaca);
					ukupnoNaloga++;
				}else{
					console.log(nalozi[i].iznosPodizvodjaca)
				}
			}
		}
		console.log("STARI UGOVOR PODIZVODJACI:")
		console.log("Iznos: "+brojSaRazmacima(ukupanIznos))
		console.log("Naloga: "+ukupnoNaloga)

		var nalozi = await naloziDB.find({majstor:{$in:podizvodjaci}}).toArray();//datum.datetime
		var ukupanIznos = 0;
		var ukupnoNaloga = 0;
		for(var i=0;i<nalozi.length;i++){
			nalozi[i].iznosPodizvodjaca = 0;
			for(var j=0;j<nalozi[i].obracun.length;j++){
				for(var k=0;k<cenovnikHigh.length;k++){
					if(nalozi[i].obracun[j].code==cenovnikHigh[k].code){
						nalozi[i].iznosPodizvodjaca = nalozi[i].iznosPodizvodjaca + parseFloat(cenovnikHigh[k].price)*parseFloat(nalozi[i].obracun[j].quantity);
						break
					}
				}	
			}
			
		}
		for(var i=0;i<nalozi.length;i++){
			if(!isNaN(parseFloat(nalozi[i].iznosPodizvodjaca))){
				ukupanIznos = ukupanIznos + parseFloat(nalozi[i].iznosPodizvodjaca);
				ukupnoNaloga++;
			}else{
				console.log(nalozi[i].ukupanIznosPodizvodjaca)
			}
		}
		console.log("-------------------------")
		console.log("NOVI UGOVOR PODIZVODJACI:")
		console.log("Iznos: "+brojSaRazmacima(ukupanIznos))
		console.log("Naloga: "+ukupnoNaloga)*/

		/*function getPreviousWeekDates() {
		  const today = new Date();

		  // get current day (0=Sun, 1=Mon...)
		  const day = today.getDay();

		  // calculate last Monday
		  const diffToMonday = day === 0 ? -6 : 1 - day;
		  const lastMonday = new Date(today);
		  lastMonday.setDate(today.getDate() + diffToMonday - 7);

		  const dates = [];

		  for (let i = 0; i < 7; i++) {
		    const d = new Date(lastMonday);
		    d.setDate(lastMonday.getDate() + i);

		    dates.push(reshuffleDate(d.toISOString().split("T")[0])); // YYYY-MM-DD, ali DD.MM.YYYY zbog reshuffleDate
		  }

		  return dates;
		}

		var datesInPreviousWeek = getPreviousWeekDates();
		var dodeljivaniNalozi = await dodeljivaniNaloziDB.find({"datum.datum":{$in:datesInPreviousWeek}}).toArray();
		
		/*const seen = new Set();

		dodeljivaniNalozi = dodeljivaniNalozi.filter(item => {
		  if (seen.has(item.nalog)) return false;
		  seen.add(item.nalog);
		  return true;
		});

		const seen = new Set();

		dodeljivaniNalozi = dodeljivaniNalozi.map(item => {
		  const isDuplicate = seen.has(item.nalog);
		  seen.add(item.nalog);

		  return {
		    ...item,
		    isDuplicate
		  };
		});

		var users = [];
		for(var i=0;i<dodeljivaniNalozi.length;i++){
			var userExists = false;
			for(var j=0;j<users.length;j++){
				if(dodeljivaniNalozi[i].user.name==users[j].user.name){
					userExists = true; 
				}
			}
			if(!userExists){
				var json = {};
				json.user = dodeljivaniNalozi[i].user;
				json.nalozi = 0;
				json.dupliraniNalozi = 0;
				users.push(json)
			}
		}

		for(var i=0;i<dodeljivaniNalozi.length;i++){
			for(var j=0;j<users.length;j++){
				if(users[j].user.email==dodeljivaniNalozi[i].user.email){
					if(dodeljivaniNalozi[i].isDuplicate){
						users[j].dupliraniNalozi++;
					}else{
						users[j].nalozi++;
					}
				}
			}
		}

		for(var i=0;i<users.length;i++){
			console.log(users[i].user.name)
			console.log(" Nalozi: "+users[i].nalozi)
			console.log(" Duplirano: "+users[i].dupliraniNalozi)
			console.log("----------------------------------------")
		}
		

		var brojeviNaloga = [];
		for(var i=0;i<dodeljivaniNalozi.length;i++){
			brojeviNaloga.push(dodeljivaniNalozi[i].nalog)
		}
		var nalozi = await naloziDB.find({broj:{$in:brojeviNaloga}}).toArray();
		for(var i=0;i<dodeljivaniNalozi.length;i++){
			dodeljivaniNalozi[i].nalogJson = {};
			for(var j=0;j<nalozi.length;j++){
				if(nalozi[j].broj==dodeljivaniNalozi[i].nalog){
					dodeljivaniNalozi[i].nalogJson = nalozi[j];
				}	
			}
		}
		var sifraKonstatacija 	=	["80.04.01.002","80.04.01.005"];
		var sifraWoma						= ["80.02.09.003","80.02.09.004","80.02.09.020","80.02.09.021","80.02.09.022","80.02.09.023","80.02.09.024","80.02.09.025","80.02.09.026","80.02.09.027","80.02.09.028","80.02.09.029","80.04.01.006","80.02.09.031"];
		var sifraCrpljenje   		= ["80.02.09.007","80.02.09.008","80.02.09.009","80.02.09.010","80.02.09.011","80.02.09.012","80.02.09.013","80.02.09.014","80.02.09.015","80.02.09.016","80.02.09.017","80.02.09.018","80.04.01.012"];
		var sifraKopanje 				= ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.004","80.03.01.005","80.03.01.006","80.03.01.007","80.03.01.008","80.03.01.009","80.03.01.010","80.03.01.011","80.03.01.012","80.03.01.013","80.03.01.014","80.03.01.015","80.03.01.016","80.03.01.017","80.03.01.018","80.03.01.025","80.03.01.028","80.03.04.001","80.03.04.002","80.03.04.003","80.03.04.004","80.03.04.005","80.03.04.006","80.03.04.007","80.03.04.008","80.03.04.009","80.03.04.010","80.03.04.011","80.03.04.012","80.03.04.013","80.03.08.001","80.03.08.005","80.03.08.006","80.03.08.008","80.03.08.011"];
		var sifraBager 					= ["80.03.01.019","80.03.01.020","80.03.01.021","80.03.01.022","80.03.01.023","80.03.01.024","80.03.01.026","80.03.01.027","80.03.01.029","80.03.01.030","80.03.04.014","80.03.04.015","80.03.04.023","80.03.04.024","80.03.04.028","80.03.04.030","80.03.04.032","80.03.04.037","80.03.04.038"];
		var sifraOdgusenja 			= ["80.02.09.001","80.02.09.002","80.02.09.005","80.02.09.006","80.02.10.003","80.02.10.004","80.02.10.005","80.02.10.007"];
		var sifraFinalizacija 	= ["80.03.02.001","80.03.02.002","80.03.02.003","80.03.02.004","80.03.02.005","80.03.02.006","80.03.02.007","80.03.02.008","80.03.02.009","80.03.02.010","80.03.02.011","80.03.02.012","80.03.02.013","80.03.02.014","80.03.02.015","80.03.02.016","80.03.03.004","80.03.03.005","80.03.03.006","80.03.03.007","80.03.03.008","80.03.03.009","80.03.03.010","80.03.03.011","80.03.03.012","80.03.03.013","80.03.03.014","80.03.03.015","80.03.03.016","80.03.03.017","80.03.03.018","80.03.03.019","80.03.03.020","80.03.03.021","80.03.03.022","80.03.03.023","80.03.03.024","80.03.03.025","80.03.03.026","80.03.03.027","80.03.03.028","80.03.03.029","80.03.03.030","80.03.03.031","80.03.03.032","80.03.03.033","80.03.03.034","80.03.03.035","80.03.03.036","80.03.03.037","80.03.03.038","80.03.03.039","80.03.03.040","80.03.03.041","80.03.03.042","80.03.03.043","80.03.03.044","80.03.03.045","80.03.03.046","80.03.03.047","80.03.03.048","80.03.03.142","80.03.04.016","80.03.04.017","80.03.04.018","80.03.04.019","80.03.04.020","80.03.04.021","80.03.04.022","80.03.04.025","80.03.04.026","80.03.04.027","80.03.04.029","80.03.04.031","80.03.04.033","80.03.04.034","80.03.04.035","80.03.04.036","80.03.05.002","80.03.05.003","80.03.05.004","80.03.05.005","80.03.05.006","80.03.05.007","80.03.05.008","80.03.05.009","80.03.05.010","80.03.05.011","80.03.05.012","80.03.05.013","80.03.06.002","80.03.06.003","80.03.06.004","80.03.06.005","80.03.06.006","80.03.06.007","80.03.06.011","80.03.06.013","80.03.06.014","80.03.07.002","80.03.07.003","80.03.07.004","80.03.07.005","80.03.07.006","80.03.07.007","80.03.07.008","80.03.07.009","80.03.07.010","80.03.07.013","80.03.07.014","80.03.07.015","80.03.07.016","80.03.07.017","80.03.07.018","80.03.07.019","80.03.07.022","80.03.07.023","80.03.08.002","80.03.08.003","80.03.08.004","80.03.08.007","80.03.08.009","80.03.08.010","80.03.08.012","80.03.08.013","80.03.09.001","80.03.09.002","80.03.09.003","80.03.09.004","80.03.09.005","80.03.09.006","80.03.09.007","80.03.09.008","80.03.09.009","80.04.01.001","80.04.01.003"];
		var sifraZamene 				= ["80.01.01.017","80.01.01.018","80.01.01.019","80.01.01.020","80.01.01.021","80.01.01.022","80.01.01.023","80.01.01.024","80.01.01.025","80.01.01.026","80.01.01.027","80.01.01.028","80.01.01.029","80.01.01.030","80.01.01.031","80.01.01.032","80.01.01.033","80.01.01.034","80.01.01.035","80.01.01.036","80.01.01.037","80.01.01.038","80.01.01.039","80.01.01.040","80.01.01.041","80.01.01.042","80.01.01.043","80.01.01.044","80.01.01.045","80.01.01.046","80.01.01.047","80.01.01.048","80.01.02.009","80.01.02.010","80.01.02.011","80.01.02.012","80.01.02.013","80.01.02.014","80.01.02.015","80.01.02.016","80.01.02.017","80.01.02.018","80.01.02.019","80.01.02.020","80.01.02.021","80.01.02.022","80.01.02.023","80.01.02.024","80.01.02.036","80.01.02.037","80.01.02.038","80.01.02.039","80.01.02.040","80.01.02.041","80.01.02.042","80.01.02.043","80.01.02.044","80.01.02.045","80.01.02.046","80.01.02.047","80.01.02.048","80.01.02.049","80.01.02.050","80.01.02.051","80.01.02.064","80.01.02.065","80.01.02.066","80.01.02.067","80.01.02.068","80.01.02.069","80.01.02.070","80.01.02.071","80.01.02.072","80.01.02.073","80.01.02.074","80.01.02.075","80.01.02.076","80.01.02.077","80.01.02.078","80.01.02.079","80.01.02.093","80.01.02.094","80.01.02.095","80.01.02.096","80.01.02.097","80.01.02.098","80.01.02.099","80.01.02.100","80.01.02.101","80.01.02.102","80.01.02.103","80.01.02.104","80.01.02.105","80.01.02.106","80.01.02.107","80.01.02.108","80.01.02.139","80.01.02.140","80.01.02.141","80.01.02.142","80.01.02.143","80.01.02.144","80.01.02.145","80.01.02.146","80.01.02.147","80.01.02.148","80.01.02.149","80.01.02.150","80.01.02.151","80.01.02.152","80.01.02.153","80.01.02.154","80.01.02.155","80.01.02.156","80.01.02.157","80.01.02.158","80.01.02.159","80.01.02.160","80.01.02.161","80.01.02.162","80.01.02.163","80.01.02.164","80.01.02.165","80.01.02.166","80.01.02.167","80.01.02.168","80.01.02.169","80.01.02.170","80.01.02.171","80.01.02.172","80.01.02.173","80.01.02.174","80.01.02.175","80.01.02.176","80.01.02.177","80.01.02.178","80.01.02.179","80.01.02.180","80.01.02.181","80.01.02.182","80.01.02.183","80.01.02.184","80.01.02.185","80.01.02.186","80.01.02.187","80.01.02.188","80.01.02.202","80.01.02.203","80.01.02.204","80.01.02.205","80.01.02.206","80.01.02.207","80.01.02.208","80.01.02.209","80.01.02.210","80.01.02.211","80.01.02.212","80.01.02.213","80.01.02.214","80.01.02.215","80.01.02.216","80.01.02.217","80.01.03.001","80.01.03.002","80.01.03.003","80.01.03.004","80.01.03.005","80.01.03.006","80.01.03.007","80.01.03.008","80.01.03.009","80.01.03.010","80.01.03.011","80.01.03.012","80.01.03.013","80.01.03.014","80.01.03.015","80.01.03.016","80.01.04.001","80.01.04.002","80.01.04.003","80.01.04.004","80.01.04.005","80.01.04.006","80.01.04.007","80.01.04.008","80.01.04.009","80.01.05.009","80.01.05.010","80.01.05.011","80.01.05.012","80.01.05.013","80.01.05.014","80.01.05.015","80.01.05.016","80.01.05.017","80.01.05.018","80.01.05.019","80.01.05.020","80.01.05.021","80.01.05.022","80.01.05.023","80.01.05.024","80.01.05.033","80.01.05.034","80.01.05.035","80.01.05.036","80.01.05.037","80.01.05.038","80.01.05.039","80.01.05.040","80.01.05.041","80.01.05.042","80.01.05.043","80.01.05.044","80.01.05.045","80.01.05.046","80.01.05.047","80.01.05.048","80.01.05.065","80.01.05.066","80.01.05.067","80.01.05.068","80.01.05.069","80.01.05.070","80.01.05.071","80.01.05.072","80.01.05.073","80.01.05.074","80.01.05.075","80.01.05.076","80.01.05.077","80.01.05.078","80.01.05.079","80.01.05.080","80.01.05.081","80.01.05.082","80.01.05.083","80.01.05.084","80.01.05.085","80.01.05.086","80.01.05.087","80.01.05.088","80.01.05.089","80.01.05.090","80.01.05.091","80.01.05.092","80.01.05.093","80.01.05.094","80.01.05.095","80.01.05.096","80.01.06.009","80.01.06.010","80.01.06.011","80.01.06.012","80.01.06.013","80.01.06.014","80.01.06.015","80.01.06.016","80.01.06.017","80.01.06.018","80.01.06.019","80.01.06.020","80.01.06.021","80.01.06.022","80.01.06.023","80.01.06.024","80.01.06.041","80.01.06.042","80.01.06.043","80.01.06.044","80.01.06.045","80.01.06.046","80.01.06.047","80.01.06.048","80.01.06.049","80.01.06.050","80.01.06.051","80.01.06.052","80.01.06.053","80.01.06.054","80.01.06.055","80.01.06.056","80.01.07.009","80.01.07.010","80.01.07.011","80.01.07.012","80.01.07.013","80.01.07.014","80.01.07.015","80.01.07.016","80.01.07.017","80.01.07.018","80.01.07.019","80.01.07.020","80.01.07.021","80.01.07.022","80.01.07.023","80.01.07.024","80.01.08.009","80.01.08.010","80.01.08.011","80.01.08.012","80.01.08.013","80.01.08.014","80.01.08.015","80.01.08.016","80.01.08.017","80.01.08.018","80.01.08.019","80.01.08.020","80.01.08.021","80.01.08.022","80.01.08.023","80.01.08.024","80.01.08.033","80.01.08.034","80.01.08.035","80.01.08.036","80.01.08.037","80.01.08.038","80.01.08.039","80.01.08.040","80.01.08.041","80.01.08.042","80.01.08.043","80.01.08.044","80.01.08.045","80.01.08.046","80.01.08.047","80.01.08.048","80.01.08.057","80.01.08.058","80.01.08.059","80.01.08.065","80.01.08.066","80.01.08.067","80.01.08.081","80.01.08.082","80.01.08.083","80.01.08.084","80.01.08.085","80.01.08.086","80.01.08.087","80.01.08.088","80.01.08.089","80.01.08.090","80.01.08.091","80.01.08.092","80.01.08.093","80.01.08.094","80.01.08.095","80.01.08.096","80.01.08.105","80.01.08.106","80.01.08.107","80.01.08.108","80.01.08.109","80.01.08.110","80.01.08.111","80.01.08.112","80.01.08.113","80.01.08.114","80.01.08.115","80.01.08.116","80.01.08.117","80.01.08.118","80.01.08.119","80.01.08.120","80.01.08.129","80.01.08.130","80.01.08.131","80.01.08.132","80.01.08.133","80.01.08.134","80.01.08.135","80.01.08.136","80.01.08.137","80.01.08.138","80.01.08.139","80.01.08.140","80.01.08.141","80.01.08.142","80.01.08.143","80.01.08.144","80.01.08.153","80.01.08.154","80.01.08.155","80.01.08.161","80.01.08.162","80.01.08.163","80.01.08.178","80.01.08.179","80.01.08.180","80.01.08.181","80.01.08.182","80.01.08.183","80.01.08.184","80.01.08.186","80.01.08.187","80.01.08.188","80.01.08.189","80.01.08.190","80.01.08.191","80.01.08.192","80.01.08.201","80.01.08.202","80.01.08.203","80.01.08.204","80.01.08.205","80.01.08.206","80.01.08.207","80.01.08.208","80.01.08.209","80.01.08.210","80.01.08.211","80.01.08.212","80.01.08.213","80.01.08.214","80.01.08.215","80.01.08.216","80.01.09.009","80.01.09.010","80.01.09.011","80.01.09.012","80.01.09.013","80.01.09.014","80.01.09.015","80.01.09.016","80.01.09.017","80.01.09.018","80.01.09.019","80.01.09.020","80.01.09.021","80.01.09.022","80.01.09.023","80.01.09.024","80.01.10.009","80.01.10.010","80.01.10.011","80.01.10.012","80.01.10.013","80.01.10.014","80.01.10.015","80.01.10.016","80.01.10.017","80.01.10.018","80.01.10.019","80.01.10.020","80.01.10.021","80.01.10.022","80.01.10.023","80.01.10.024","80.01.11.001","80.01.11.002","80.01.11.003","80.01.11.004","80.01.11.005","80.01.11.006","80.01.11.007","80.01.11.008","80.01.11.009","80.01.11.010","80.01.11.011","80.01.11.012","80.01.11.013","80.01.11.014","80.01.11.015","80.01.11.016","80.01.11.017","80.01.11.018","80.01.11.019","80.01.11.020","80.01.11.021","80.01.11.022","80.01.11.023","80.01.11.024","80.01.12.001","80.01.12.002","80.01.12.003","80.01.12.004","80.01.12.005","80.01.12.006","80.01.12.007","80.01.12.008","80.01.13.009","80.01.13.010","80.01.13.011","80.01.13.012","80.01.13.013","80.01.13.014","80.01.13.015","80.01.13.016","80.01.13.017","80.01.13.018","80.01.13.019","80.01.13.020","80.01.13.021","80.01.13.022","80.01.13.023","80.01.13.024","80.01.14.009","80.01.14.010","80.01.14.011","80.01.14.012","80.01.14.013","80.01.14.014","80.01.14.015","80.01.14.016","80.01.14.017","80.01.14.018","80.01.14.019","80.01.14.020","80.01.14.021","80.01.14.022","80.01.14.023","80.01.14.024","80.01.14.033","80.01.14.034","80.01.14.035","80.01.14.036","80.01.14.037","80.01.14.038","80.01.14.039","80.01.14.040","80.01.14.041","80.01.14.042","80.01.14.043","80.01.14.044","80.01.14.045","80.01.14.046","80.01.14.047","80.01.14.048","80.01.15.001","80.01.15.002","80.01.15.003","80.01.15.004","80.01.15.005","80.01.15.006","80.01.15.007","80.01.15.008","80.01.15.009","80.01.15.010","80.01.15.011","80.01.15.012","80.01.15.013","80.01.15.014","80.01.15.015","80.01.15.016","80.01.16.001","80.01.16.002","80.01.16.003","80.01.16.004","80.01.16.005","80.01.16.006","80.02.01.001","80.02.01.002","80.02.01.003","80.02.01.004","80.02.01.005","80.02.01.006","80.02.01.007","80.02.01.008","80.02.01.009","80.02.01.010","80.02.01.011","80.02.01.012","80.02.01.013","80.02.01.014","80.02.01.015","80.02.01.016","80.02.01.017","80.02.01.018","80.02.01.019","80.02.01.020","80.02.01.021","80.02.01.022","80.02.01.023","80.02.01.024","80.02.01.025","80.02.01.026","80.02.01.027","80.02.01.028","80.02.01.029","80.02.01.030","80.02.01.031","80.02.01.032","80.02.01.033","80.02.01.034","80.02.01.035","80.02.01.036","80.02.01.037","80.02.01.038","80.02.01.039","80.02.01.040","80.02.01.041","80.02.02.001","80.02.02.002","80.02.02.003","80.02.02.004","80.02.02.005","80.02.02.006","80.02.02.007","80.02.02.008","80.02.02.009","80.02.02.010","80.02.02.011","80.02.02.012","80.02.02.013","80.02.02.014","80.02.02.015","80.02.02.016","80.02.02.017","80.02.02.018","80.02.02.019","80.02.02.020","80.02.02.021","80.02.02.022","80.02.02.023","80.02.02.024","80.02.02.025","80.02.02.026","80.02.02.027","80.02.02.028","80.02.02.029","80.02.02.030","80.02.02.031","80.02.02.032","80.02.02.033","80.02.02.034","80.02.02.035","80.02.02.036","80.02.02.037","80.02.02.038","80.02.02.039","80.02.02.040","80.02.03.025","80.02.03.026","80.02.03.027","80.02.03.028","80.02.03.029","80.02.03.030","80.02.03.031","80.02.03.032","80.02.03.033","80.02.03.034","80.02.03.035","80.02.03.036","80.02.03.037","80.02.03.038","80.02.03.039","80.02.03.040","80.02.03.041","80.02.03.042","80.02.03.043","80.02.03.044","80.02.03.045","80.02.03.046","80.02.03.047","80.02.03.048","80.02.03.049","80.02.03.050","80.02.03.051","80.02.03.052","80.02.03.053","80.02.03.054","80.02.03.055","80.02.03.056","80.02.03.057","80.02.03.058","80.02.03.059","80.02.03.060","80.02.03.061","80.02.03.062","80.02.03.063","80.02.03.064","80.02.03.065","80.02.03.066","80.02.03.067","80.02.03.068","80.02.03.069","80.02.03.070","80.02.03.071","80.02.03.072","80.02.04.007","80.02.04.008","80.02.04.009","80.02.04.010","80.02.04.011","80.02.04.012","80.02.04.013","80.02.04.014","80.02.04.015","80.02.04.016","80.02.04.017","80.02.04.018","80.02.04.019","80.02.04.020","80.02.04.021","80.02.04.022","80.02.04.023","80.02.04.030","80.02.04.031","80.02.04.032","80.02.04.033","80.02.04.034","80.02.04.035","80.02.04.036","80.02.04.037","80.02.04.038","80.02.04.039","80.02.04.040","80.02.04.041","80.02.04.047","80.02.04.048","80.02.04.049","80.02.04.050","80.02.04.051","80.02.04.052","80.02.04.053","80.02.04.054","80.02.04.055","80.02.04.056","80.02.04.057","80.02.04.058","80.02.04.059","80.02.04.060","80.02.04.061","80.02.04.068","80.02.04.069","80.02.04.070","80.02.04.071","80.02.04.072","80.02.04.073","80.02.04.074","80.02.04.075","80.02.04.076","80.02.04.077","80.02.04.078","80.02.04.079","80.02.04.086","80.02.04.087","80.02.04.088","80.02.04.089","80.02.04.090","80.02.04.091","80.02.04.092","80.02.04.093","80.02.04.094","80.02.04.095","80.02.04.096","80.02.04.097","80.02.04.104","80.02.04.105","80.02.04.106","80.02.04.107","80.02.04.108","80.02.04.109","80.02.04.110","80.02.04.111","80.02.04.112","80.02.04.113","80.02.04.114","80.02.04.115","80.02.04.124","80.02.04.125","80.02.04.126","80.02.04.127","80.02.04.129","80.02.04.130","80.02.04.131","80.02.04.132","80.02.04.133","80.02.04.134","80.02.04.135","80.02.04.137","80.02.04.138","80.02.04.139","80.02.04.152","80.02.04.153","80.02.04.154","80.02.04.155","80.02.04.156","80.02.04.157","80.02.04.158","80.02.04.159","80.02.04.160","80.02.04.161","80.02.04.162","80.02.04.163","80.02.04.164","80.02.04.165","80.02.04.166","80.02.04.167","80.02.04.168","80.02.04.169","80.02.04.170","80.02.04.171","80.02.04.172","80.02.04.173","80.02.04.174","80.02.04.175","80.02.04.188","80.02.04.189","80.02.04.190","80.02.04.191","80.02.04.192","80.02.04.193","80.02.04.194","80.02.04.195","80.02.04.196","80.02.04.197","80.02.04.198","80.02.04.199","80.02.04.200","80.02.04.201","80.02.04.202","80.02.04.203","80.02.04.204","80.02.04.205","80.02.04.206","80.02.04.207","80.02.04.208","80.02.04.209","80.02.04.210","80.02.04.211","80.02.04.221","80.02.04.222","80.02.04.223","80.02.04.224","80.02.04.225","80.02.04.226","80.02.04.227","80.02.04.228","80.02.04.229","80.02.04.230","80.02.04.231","80.02.04.232","80.02.04.233","80.02.04.234","80.02.04.235","80.02.04.236","80.02.04.237","80.02.04.238","80.02.04.248","80.02.04.249","80.02.04.250","80.02.04.251","80.02.04.252","80.02.04.253","80.02.04.254","80.02.04.255","80.02.04.256","80.02.04.257","80.02.04.258","80.02.04.259","80.02.04.260","80.02.04.261","80.02.04.262","80.02.04.263","80.02.04.264","80.02.04.265","80.02.05.006","80.02.05.007","80.02.05.008","80.02.05.009","80.02.05.010","80.02.05.011","80.02.05.012","80.02.05.013","80.02.05.014","80.02.05.015","80.02.06.001","80.02.06.002","80.02.06.003","80.02.06.004","80.02.06.005","80.02.06.006","80.02.07.001","80.02.07.002","80.02.07.003","80.02.07.004","80.02.07.005","80.02.08.001","80.02.08.002","80.02.08.005","80.02.08.006","80.02.08.007","80.02.08.008","80.02.08.009","80.02.08.010","80.02.08.011","80.02.08.012","80.02.09.030","80.02.10.001","80.02.10.002","80.02.10.006","80.02.10.008","80.02.11.001","80.02.11.005","80.02.11.009","80.02.11.020","80.02.11.021","80.02.11.022","80.02.11.023","80.02.11.024","80.02.11.025","80.02.11.026","80.02.11.027","80.02.11.028","80.02.11.029","80.02.11.030","80.02.11.040","80.02.11.041","80.02.11.042","80.02.11.043","80.02.11.044","80.02.11.045","80.02.11.046","80.02.11.047","80.02.11.048","80.02.11.060","80.02.11.061","80.02.11.062","80.02.11.063","80.02.11.064","80.02.11.065","80.02.11.066","80.02.11.067","80.02.11.068","80.02.11.080","80.02.11.081","80.02.11.082","80.02.11.083","80.02.11.084","80.02.11.085","80.02.11.090","80.02.11.091","80.02.11.092","80.02.11.100","80.02.11.101","80.02.11.102","80.02.11.110","80.02.11.120","80.03.03.001","80.03.03.002","80.03.03.003","80.03.03.049","80.03.03.050","80.03.03.051","80.03.03.052","80.03.03.053","80.03.03.054","80.03.03.055","80.03.03.056","80.03.03.057","80.03.03.058","80.03.03.059","80.03.03.060","80.03.03.061","80.03.03.062","80.03.03.063","80.03.03.064","80.03.03.065","80.03.03.066","80.03.03.067","80.03.03.068","80.03.03.069","80.03.03.070","80.03.03.071","80.03.03.072","80.03.03.073","80.03.03.074","80.03.03.075","80.03.03.076","80.03.03.077","80.03.03.078","80.03.03.079","80.03.03.080","80.03.03.081","80.03.03.082","80.03.03.083","80.03.03.084","80.03.03.085","80.03.03.086","80.03.03.087","80.03.03.088","80.03.03.089","80.03.03.090","80.03.03.091","80.03.03.092","80.03.03.093","80.03.03.094","80.03.03.095","80.03.03.096","80.03.03.097","80.03.03.098","80.03.03.099","80.03.03.100","80.03.03.101","80.03.03.102","80.03.03.103","80.03.03.104","80.03.03.105","80.03.03.106","80.03.03.107","80.03.03.108","80.03.03.109","80.03.03.110","80.03.03.111","80.03.03.112","80.03.03.113","80.03.03.114","80.03.03.115","80.03.03.116","80.03.03.117","80.03.03.118","80.03.03.119","80.03.03.120","80.03.03.121","80.03.03.122","80.03.03.123","80.03.03.124","80.03.03.125","80.03.03.126","80.03.03.127","80.03.03.128","80.03.03.129","80.03.03.130","80.03.03.131","80.03.03.132","80.03.03.133","80.03.03.134","80.03.03.135","80.03.03.136","80.03.03.137","80.03.03.138","80.03.03.139","80.03.03.140","80.03.03.141","80.03.05.001","80.03.06.001","80.03.06.010","80.03.06.012","80.03.07.001","80.03.07.011","80.03.07.012","80.03.07.020","80.03.07.021","80.04.01.004","80.04.01.007","80.04.01.008","80.04.01.009","80.04.01.010","80.04.01.011","80.04.01.013","80.04.01.014","80.04.01.015","80.04.01.016"];

		var zamene = 0;
		var lokalci = 0;
		var wome = 0;
		var crpljenje = 0;
		var kopanje = 0;
		var bager = 0;
		var odgusenje = 0;
		var finalizacije = 0;
		var nezavrseno = 0;
		var zavrseno = 0;

		for(var i=0;i<dodeljivaniNalozi.length;i++){
			var nalog = dodeljivaniNalozi[i].nalogJson;
			if(nalog.statusNaloga=="Spreman za fakturisanje" || nalog.statusNaloga=="Fakturisan"){
				zavrseno++;
				if(parseFloat(nalog.ukupanIznos) == 4600){
					lokalci++;
				}else{
					for(var j=0;j<nalog.obracun.length;j++){
						var cena = 0;
						for(var k=0;k<cenovnik.length;k++){
							if(cenovnik[k].code==nalog.obracun[j].code){
								cena = parseFloat(cenovnik[k].price);
								break;
							}
						}
						var iznos = nalog.obracun[j].quantity * cena;
						if(sifraWoma.indexOf(nalog.obracun[j].code)>=0){
							wome = wome + iznos;
						}else if(sifraCrpljenje.indexOf(nalog.obracun[j].code)>=0){
							crpljenje = crpljenje + iznos;
						}else if(sifraKopanje.indexOf(nalog.obracun[j].code)>=0){
							kopanje = kopanje + iznos
						}else if(sifraBager.indexOf(nalog.obracun[j].code)>=0){
							bager = bager + iznos
						}else if(sifraOdgusenja.indexOf(nalog.obracun[j].code)>=0){
							odgusenje = odgusenje + iznos
						}else if(sifraFinalizacija.indexOf(nalog.obracun[j].code)>=0){
							finalizacije = finalizacije + iznos
						}else if(sifraZamene.indexOf(nalog.obracun[j].code)>=0){
							zamene = zamene + iznos
						}
					}
				}
			}else{
				nezavrseno++;
			}
		}

		console.log("Ukupno naloga: " +dodeljivaniNalozi.length)
		console.log("Zavrseno: " +zavrseno)
		console.log("Nezavrseno: " +nezavrseno)
		console.log("Lokalni kvarovi: " +lokalci)
		console.log("------------------------------")
		console.log("Zamene: "+ brojSaRazmacima(zamene)+" RSD")
		console.log("Odgusenja: "+ brojSaRazmacima(odgusenje)+" RSD")
		console.log("Kopanje: "+ brojSaRazmacima(kopanje)+" RSD")
		console.log("Bager: "+ brojSaRazmacima(bager)+" RSD")
		console.log("Woma: "+ brojSaRazmacima(wome)+" RSD")
		console.log("Crpljenje i dezinfekcija: "+ brojSaRazmacima(crpljenje)+" RSD")
		console.log("Finalizacije: "+ brojSaRazmacima(finalizacije)+" RSD")
		console.log("----------------------------------")
		console.log("Ukupno: "+brojSaRazmacima(zamene+odgusenje+kopanje+bager+wome+crpljenje+finalizacije) + " RSD");*/


		//var sifraWoma						= ["80.02.09.003","80.02.09.004","80.02.09.020","80.02.09.021","80.02.09.022","80.02.09.023","80.02.09.024","80.02.09.025","80.02.09.026","80.02.09.027","80.02.09.028","80.02.09.029","80.04.01.006","80.02.09.031"];
		//var sifraOdgusenja 			= ["80.02.09.001","80.02.09.002","80.02.09.005","80.02.09.006","80.02.10.003","80.02.10.004","80.02.10.005","80.02.10.007"];
		//var sifraWoma2024				= ["80.02.09.020","80.02.09.021","80.02.09.022"];
		//var sifraOdgusenja2024 = ["80.02.09.001","80.02.09.002","80.02.09.003","80.02.09.004","80.02.09.005"];


		/*var nalozi =	await naloziDB.find({}).toArray();
		var naloziOdgusenja = [];
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			nalog.brojOdgusenja = 0;
			nalog.naloziOdgusenja = [];
			for(var j=0;j<nalog.obracun.length;j++){
				if(sifraOdgusenja.indexOf(nalog.obracun[j].code)>=0){
					nalog.brojOdgusenja++;
					var nalogExists = false;
					for(var k=0;k<naloziOdgusenja.length;k++){
						if(naloziOdgusenja[k].adresa==nalog.adresa){
							nalogExists = true;
							naloziOdgusenja[k].brojOdgusenja++;
							naloziOdgusenja[k].naloziOdgusenja.push({nalog:nalog.broj,datum:nalog.datum.datum})
							break;
						}
					}
					if(!nalogExists){
						naloziOdgusenja.push(nalog);
					}
					break;
				}
			}
		}*/

		/*var nalozi = await naloziDB.find({}).toArray();
		var nalozi2024 = await nalozi2024DB.find({}).toArray();
		nalozi = [...nalozi, ...nalozi2024];

		var naloziOdgusenja = [];
		var filterCodes = [...sifraWoma, ...sifraWoma2024];

		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];

			var imaOdgusenje = false;

			if(nalog.obracun && nalog.obracun.length>0){
				for(var j=0;j<nalog.obracun.length;j++){
					if(filterCodes.indexOf(nalog.obracun[j].code)>=0){
						imaOdgusenje = true;
						break; // nalog ima bar jedno odgusenje
					}
				}
			}

			if(imaOdgusenje){
				var nalogExists = false;

				for(var k=0;k<naloziOdgusenja.length;k++){
					if(naloziOdgusenja[k].adresa==nalog.adresa){
						nalogExists = true;

						// broj naloga na toj adresi koji imaju odgusenje
						naloziOdgusenja[k].brojOdgusenja++;

						// upisi nalog u listu
						naloziOdgusenja[k].naloziOdgusenja.push({
							broj: nalog.broj,
							datum: nalog.datum && nalog.datum.datum ? nalog.datum.datum : ""
						});

						break;
					}
				}

				if(!nalogExists){
					var json = {};
					json.adresa = nalog.adresa;
					json.brojOdgusenja = 1; // prvi nalog za tu adresu
					json.broj = nalog.broj;
					json.datum = nalog.datum;
					json.radnaJedinica = nalog.radnaJedinica;
					json.naloziOdgusenja = [];

					// OBAVEZNO: ubaci i prvi nalog odmah
					json.naloziOdgusenja.push({
						broj: nalog.broj,
						datum: nalog.datum && nalog.datum.datum ? nalog.datum.datum : ""
					});

					naloziOdgusenja.push(json);
				}
			}
		}

		console.log(naloziOdgusenja)

		async function exportOdgusenjaHorizontal(naloziOdgusenja, outPath = "./wome.xlsx") {
		  const workbook = new ExcelJS.Workbook();
		  const sheet = workbook.addWorksheet("Odgusenja");

		  // 1) Find max number of sub-nalozi (excluding the main nalog itself)
		  var maxPods = 0;
		  for (var i = 0; i < naloziOdgusenja.length; i++) {
		    var item = naloziOdgusenja[i];
		    if (!item.naloziOdgusenja) continue;

		    var podsCount = 0;
		    for (var j = 0; j < item.naloziOdgusenja.length; j++) {
		      if (item.naloziOdgusenja[j].broj != item.broj) {
		        podsCount++;
		      }
		    }
		    if (podsCount > maxPods) maxPods = podsCount;
		  }

		  // 2) Build columns dynamically
		  var columns = [
			  { header: "Radna jedinica", key: "radnaJedinica", width: 20 }, // 👈 NEW
			  { header: "Adresa", key: "adresa", width: 35 },
			  { header: "Broj odgusenja", key: "brojOdgusenja", width: 15 },
			  { header: "Glavni broj", key: "glavniBroj", width: 15 },
			  { header: "Glavni datum", key: "glavniDatum", width: 15 },
			];

		  for (var p = 1; p <= maxPods; p++) {
		    columns.push({ header: "Nalog " + p, key: "podBroj" + p, width: 15 });
		    columns.push({ header: "Datum " + p, key: "podDatum" + p, width: 15 });
		  }

		  sheet.columns = columns;
		  sheet.getRow(1).font = { bold: true };

		  // 3) Add one row per address/group
		  for (var i = 0; i < naloziOdgusenja.length; i++) {
		    var item = naloziOdgusenja[i];

		    if ((item.brojOdgusenja ?? 0) <= 1) continue;

		    var row = {};

				row.radnaJedinica = item.radnaJedinica || ""; // 👈 NEW
				row.adresa = item.adresa || "";
				row.brojOdgusenja = item.brojOdgusenja ?? "";
				row.glavniBroj = item.broj ?? "";
				row.glavniDatum = (item.datum && item.datum.datum) ? item.datum.datum : "";

		    var podsIndex = 1;

		    if (item.naloziOdgusenja && item.naloziOdgusenja.length > 0) {
		      for (var j = 0; j < item.naloziOdgusenja.length; j++) {
		        var s = item.naloziOdgusenja[j];

		        // skip the "main == sub" entry
		        if (s.broj == item.broj) continue;

		        row["podBroj" + podsIndex] = s.broj ?? "";
		        row["podDatum" + podsIndex] = s.datum ?? "";
		        podsIndex++;
		      }
		    }

		    sheet.addRow(row);
		  }

		  await workbook.xlsx.writeFile(outPath);
		  return outPath;
		}

		exportOdgusenjaHorizontal(naloziOdgusenja)*/

		/*for(var i=0;i<naloziOdgusenja.length;i++){
			if(naloziOdgusenja[i].brojOdgusenja>1){
				console.log(naloziOdgusenja[i].adresa + " ("+naloziOdgusenja[i].brojOdgusenja.length+")")//new line
				console.log(naloziOdgusenja[i].broj,naloziOdgusenja[i].datum.datum)
				for(var j=0;j<naloziOdgusenja[i].naloziOdgusenja.length;j++){
					console.log(naloziOdgusenja[i].naloziOdgusenja[j].broj,naloziOdgusenja[i].naloziOdgusenja[j].datum.datum)
				}
			}
		}*/

		

		/*var datesInPreviousWeek = getPreviousWeekDates();
		var dodeljivaniNalozi = await dodeljivaniNaloziDB.find({"datum.datum":{$in:datesInPreviousWeek}}).toArray();
		
		/*const seen = new Set();

		dodeljivaniNalozi = dodeljivaniNalozi.filter(item => {
		  if (seen.has(item.nalog)) return false;
		  seen.add(item.nalog);
		  return true;
		});*/

		/*const seen = new Set();

		dodeljivaniNalozi = dodeljivaniNalozi.map(item => {
		  const isDuplicate = seen.has(item.nalog);
		  seen.add(item.nalog);

		  return {
		    ...item,
		    isDuplicate
		  };
		});

		var users = [];
		for(var i=0;i<dodeljivaniNalozi.length;i++){
			var userExists = false;
			for(var j=0;j<users.length;j++){
				if(dodeljivaniNalozi[i].user.name==users[j].user.name){
					userExists = true; 
				}
			}
			if(!userExists){
				var json = {};
				json.user = dodeljivaniNalozi[i].user;
				json.nalozi = [];
				for(var j=0;j<datesInPreviousWeek.length;j++){
					var json2 = {};
					json2.datum = datesInPreviousWeek[j];
					json2.nalozi = [];
					json.nalozi.push(json2)
				}
				users.push(json)
			}
		}



		for(var i=0;i<dodeljivaniNalozi.length;i++){
			for(var j=0;j<users.length;j++){
				if(users[j].user.email==dodeljivaniNalozi[i].user.email){
					for(var k=0;k<users[j].nalozi.length;k++){
						if(users[j].nalozi[k].datum==reshuffleDate(dodeljivaniNalozi[i].datumRadova)){
							users[j].nalozi[k].nalozi.push(dodeljivaniNalozi[i]);
						}
					}
				}
			}
		}

		var majstori = await majstoriDB.find({}).toArray();

		for(var i=0;i<users.length;i++){
			for(var j=0;j<users[i].nalozi.length;j++){
				users[i].nalozi[j].poEkipama = [];
				for(var k=0;k<users[i].nalozi[j].nalozi.length;k++){
					var ekipaExists = false;
					for(var l=0;l<users[i].nalozi[j].poEkipama.length;l++){
						if(users[i].nalozi[j].poEkipama[l].majstor==users[i].nalozi[j].nalozi[k].majstor){
							users[i].nalozi[j].poEkipama[l].nalozi.push(users[i].nalozi[j].nalozi[k]);
							ekipaExists = true;
							break;
						}
					}
					if(!ekipaExists){
						var json = {};
						json.majstor = users[i].nalozi[j].nalozi[k].majstor;
						json.nalozi = [users[i].nalozi[j].nalozi[k]];
						users[i].nalozi[j].poEkipama.push(json);
					}
				}
			}
		}

		//console.log(JSON.stringify(users))
		var naziviUNedelji = ["Ponedeljak","Utorak","Sreda","Cetvrtak","Petak","Subota","Nedelja"]
		for(var i=0;i<users.length;i++){
			console.log(users[i].user.name)
			for(var j=0;j<users[i].nalozi.length;j++){
				console.log("  "+naziviUNedelji[j]+" " +users[i].nalozi[j].datum)
				for(var k=0;k<users[i].nalozi[j].poEkipama.length;k++){
					var imeMajstora = "???";
					for(var l=0;l<majstori.length;l++){
						if(majstori[l].uniqueId==users[i].nalozi[j].poEkipama[k].majstor){
							imeMajstora = majstori[l].ime;
						}
					}
					console.log("    Ekipa "+eval(k+1)+": "+imeMajstora)//ovde mozes da nadjes majstora ime
					for(var l=0;l<users[i].nalozi[j].poEkipama[k].nalozi.length;l++){
						console.log("     "+eval(l+1)+". | "+users[i].nalozi[j].poEkipama[k].nalozi[l].nalog + " | "+users[i].nalozi[j].poEkipama[k].nalozi[l].adresa+" | "+users[i].nalozi[j].poEkipama[k].nalozi[l].tipRada);
					}
				}
			}
			console.log("-------------------------")
		}

		fs.writeFileSync("nalozi.json",JSON.stringify(users))
		fs.writeFileSync("majstori.json",JSON.stringify(majstori))*/

		/*var stopovi = await stopoviDB.find({date:"2026-03-02"}).toArray();
		var ukupnoKilometara = 0;
		for(var i=0;i<stopovi[0].vozila.Data.length;i++){
			ukupnoKilometara = ukupnoKilometara + stopovi[0].vozila.Data[i].dailySummary.DailyDistance;
		}
		console.log(ukupnoKilometara)*/

		//nda, reversi,

		/*var setObj = {$set:{
			datumPopisaistok: "09.03.2026",
			datetimePopisaistok : 1773014400000,
			stanjeistok: 0
		}}
		var response = await proizvodiDB.updateMany({},setObj)
		console.log(response)*/



		//ZA MARINU
		/*var mesec = 6;
		var nalozi = await naloziDB.find({"datum.datum":{$regex:"0"+mesec+".2026"},statusNaloga:{$in:["Fakturisan","Spreman za fakturisanje","Nalog u Stambenom"]}}).toArray();
		var nalozi2 = await client.db("Hausmajstor").collection('Nalozi').find({"datum.datum":{$regex:"0"+mesec+".2026"},statusNaloga:{$in:["Fakturisan","Spreman za fakturisanje","Nalog u Stambenom"]}}).toArray();
		for(var i=0;i<nalozi.length;i++){
			nalozi[i].TIP = "VIK";
		}
		for(var i=0;i<nalozi2.length;i++){
			nalozi2[i].TIP = "HM";
			nalozi.push(nalozi2[i])
		}
		const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Nalozi');
    sheet.columns = [
      { header: 'Nalog', key: 'nalog', width: 20 },
      { header: 'Tip', key: 'tip', width: 20 },
      { header: 'Adresa', key: 'adresa', width: 30 },
      { header: 'Datum', key: 'datum', width: 30 },
      { header: 'Zahtevalac', key: 'zahtevalac', width: 20 },
      { header: 'Opis', key: 'opis', width: 20 }
    ];

    for(var i=0;i<nalozi.length;i++){
    	const row = sheet.addRow({
	      nalog: nalozi[i].broj,
	      tip: nalozi[i].TIP,
	      adresa: nalozi[i].adresa+" , "+nalozi[i].radnaJedinica,
	      datum: nalozi[i].datum.datum,
	      zahtevalac: nalozi[i].zahtevalac,
	      opis: nalozi[i].opis
	    });
    }

    await workbook.xlsx.writeFile("./marina.xlsx");
    console.log('✅ Excel file written');*/



		/*var mesec = "05";
		var godina = "2026";
   	var nalozi = await naloziDB.find({statusNaloga:"Fakturisan","prijemnica.datum.datum":{$regex:mesec+"."+godina}}).toArray()
   	
   	var ukupno = 0;
   	var ukupnoPodizvodjaci = 0;
   	var ukupnoPG = 0;
   	for(var i=0;i<nalozi.length;i++){
   		ukupno = ukupno + parseFloat(nalozi[i].ukupanIznos)
   		if(podizvodjaci.indexOf(nalozi[i].majstor)>=0){
   			ukupnoPodizvodjaci = ukupnoPodizvodjaci + parseFloat(nalozi[i].ukupanIznos)
   		}else{
   			ukupnoPG = ukupnoPG + parseFloat(nalozi[i].ukupanIznos)
   		}
   	}
   	console.log(mesec+"/"+godina)
   	console.log("Ukupno  "+ brojSaRazmacima(ukupno))
   	console.log("Ukupno Podizvodjaci  "+ brojSaRazmacima(ukupnoPodizvodjaci))
   	console.log("Ukupno PG  "+ brojSaRazmacima(ukupnoPG))


   	for(var w=0;w<radneJedinice.length;w++){
			var opseg = [radneJedinice[w]];
			var json = {};
			json.konstatacija = 0;
			json.woma = 0;
			json.crpljenje = 0;
			json.rucnokopanje = 0;
			json.bager = 0;
			json.odgusenja = 0;
			json.finalizacija = 0;
			json.zamene = 0;
			json.nalog010 = 0;
			json.nalog1030 = 0;
			json.nalog3060 = 0;
			json.nalog60100=0;
			json.nalog100150 = 0;
			json.nalog150250 = 0;
			json.nalog250 = 0;
			json.ukupno = 0;
			json.ukupnoNaloga = 0;
			for(var i=0;i<nalozi.length;i++){
				var nalog = nalozi[i];
				if(opseg.indexOf(nalog.radnaJedinica)>=0){
					json.ukupno = json.ukupno + parseFloat(nalozi[i].ukupanIznos);
					json.ukupnoNaloga++;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						var cenaPoCenovniku = 0;
						for(var k=0;k<cenovnik.length;k++){
							if(cenovnik[k].code==nalozi[i].obracun[j].code){
								cenaPoCenovniku = cenovnik[k].price
							}
						}
						var iznos = parseFloat(nalozi[i].obracun[j].quantity)*cenaPoCenovniku;
						if(isNaN(iznos)){
							console.log("Ne valja iznos stavke za nalog: " + nalog.broj);
							console.log(cenaPoCenovniku)
							console.log(nalozi[i].obracun[j].quantity)
						}
						if(sifraKonstatacija.indexOf(nalozi[i].obracun[j].code)>=0){
							json.konstatacija = json.konstatacija + iznos;
						}else if(sifraWoma.indexOf(nalozi[i].obracun[j].code)>=0){
							json.woma = json.woma + iznos;
						}else if(sifraCrpljenje.indexOf(nalozi[i].obracun[j].code)>=0){
							json.crpljenje = json.crpljenje + iznos;
						}else if(sifraKopanje.indexOf(nalozi[i].obracun[j].code)>=0){
							json.rucnokopanje = json.rucnokopanje + iznos;
						}else if(sifraBager.indexOf(nalozi[i].obracun[j].code)>=0){
							json.bager = json.bager + iznos;
						}else if(sifraOdgusenja.indexOf(nalozi[i].obracun[j].code)>=0){
							json.odgusenja = json.odgusenja + iznos;
						}else if(sifraFinalizacija.indexOf(nalozi[i].obracun[j].code)>=0){
							json.finalizacija = json.finalizacija + iznos;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
							json.zamene = json.zamene + iznos;
						}


					}
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)<10000){
							json.nalog010++;
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=10000 && parseFloat(nalozi[i].ukupanIznos)<=30000){
							json.nalog1030++;
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=30000 && parseFloat(nalozi[i].ukupanIznos)<=60000){
							json.nalog3060++;
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=30000 && parseFloat(nalozi[i].ukupanIznos)<60000){
							json.nalog3060++;
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=60000 && parseFloat(nalozi[i].ukupanIznos)<100000){
							json.nalog60100++;
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=100000 && parseFloat(nalozi[i].ukupanIznos)<150000){
							json.nalog100150++;
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=150000 && parseFloat(nalozi[i].ukupanIznos)<250000){
							json.nalog150250++;
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=250000){
							json.nalog250++;
						}
					}
				}
			}
			console.log(opseg[0] + " "+mesec+"/"+godina)
			console.log("  Ukupno: "+brojSaRazmacima(json.ukupno))
			console.log("  Naloga: "+json.ukupnoNaloga)
			console.log("  Zamena 0-10: "+json.nalog010)
			console.log("  Zamena 10-30: "+json.nalog1030)
			console.log("  Zamena 30-60: "+json.nalog3060)
			console.log("  Zamena 60-100: "+json.nalog60100)
			console.log("  Zamena 100-150: "+json.nalog100150)
			console.log("  Zamena 150-250: "+json.nalog150250)
			console.log("  Zamena 250-: "+json.nalog250)
			console.log("  Zagusenja: "+brojSaRazmacima(json.odgusenja)+" rsd")
			console.log("  Crpljenje: "+brojSaRazmacima(json.crpljenje)+" rsd")
			console.log("  Vome: "+brojSaRazmacima(json.woma)+" rsd")
			console.log("  Rovovi: "+brojSaRazmacima(json.bager)+" rsd")
			console.log("  Kopanje: "+brojSaRazmacima(json.rucnokopanje)+" rsd")
			console.log("  Finalizacija: "+brojSaRazmacima(json.finalizacija)+" rsd")
			console.log("  Zamene: "+brojSaRazmacima(json.zamene)+" rsd")

			console.log("--------------------------------------")
			console.log("--------------------------------------")
			console.log("--------------------------------------")
		}*/

		//OVAMO IZNAD TI JE ZA PO RADNIM JEDINICAMA


		/*var mesec = "05";
		var godina = "2026";
   	var nalozi = await naloziDB.find({statusNaloga:{$in:["Fakturisan","Spreman za fakturisanje"]},"prijemnica.datum.datum":{$regex:mesec+"."+godina},majstor:{$in:podizvodjaci}}).toArray()

    var sifraKonstatacija 	=	["80.04.01.002","80.04.01.005"];
		var sifraWoma						= ["80.02.09.003","80.02.09.004","80.02.09.020","80.02.09.021","80.02.09.022","80.02.09.023","80.02.09.024","80.02.09.025","80.02.09.026","80.02.09.027","80.02.09.028","80.02.09.029","80.04.01.006","80.02.09.031"];
		var sifraCrpljenje   		= ["80.02.09.007","80.02.09.008","80.02.09.009","80.02.09.010","80.02.09.011","80.02.09.012","80.02.09.013","80.02.09.014","80.02.09.015","80.02.09.016","80.02.09.017","80.02.09.018","80.04.01.012"];
		var sifraKopanje 				= ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.004","80.03.01.005","80.03.01.006","80.03.01.007","80.03.01.008","80.03.01.009","80.03.01.010","80.03.01.011","80.03.01.012","80.03.01.013","80.03.01.014","80.03.01.015","80.03.01.016","80.03.01.017","80.03.01.018","80.03.01.025","80.03.01.028","80.03.04.001","80.03.04.002","80.03.04.003","80.03.04.004","80.03.04.005","80.03.04.006","80.03.04.007","80.03.04.008","80.03.04.009","80.03.04.010","80.03.04.011","80.03.04.012","80.03.04.013","80.03.08.001","80.03.08.005","80.03.08.006","80.03.08.008","80.03.08.011"];
		var sifraBager 					= ["80.03.01.019","80.03.01.020","80.03.01.021","80.03.01.022","80.03.01.023","80.03.01.024","80.03.01.026","80.03.01.027","80.03.01.029","80.03.01.030","80.03.04.014","80.03.04.015","80.03.04.023","80.03.04.024","80.03.04.028","80.03.04.030","80.03.04.032","80.03.04.037","80.03.04.038"];
		var sifraOdgusenja 			= ["80.02.09.001","80.02.09.002","80.02.09.005","80.02.09.006","80.02.10.003","80.02.10.004","80.02.10.005","80.02.10.007"];
		var sifraFinalizacija 	= ["80.03.02.001","80.03.02.002","80.03.02.003","80.03.02.004","80.03.02.005","80.03.02.006","80.03.02.007","80.03.02.008","80.03.02.009","80.03.02.010","80.03.02.011","80.03.02.012","80.03.02.013","80.03.02.014","80.03.02.015","80.03.02.016","80.03.03.004","80.03.03.005","80.03.03.006","80.03.03.007","80.03.03.008","80.03.03.009","80.03.03.010","80.03.03.011","80.03.03.012","80.03.03.013","80.03.03.014","80.03.03.015","80.03.03.016","80.03.03.017","80.03.03.018","80.03.03.019","80.03.03.020","80.03.03.021","80.03.03.022","80.03.03.023","80.03.03.024","80.03.03.025","80.03.03.026","80.03.03.027","80.03.03.028","80.03.03.029","80.03.03.030","80.03.03.031","80.03.03.032","80.03.03.033","80.03.03.034","80.03.03.035","80.03.03.036","80.03.03.037","80.03.03.038","80.03.03.039","80.03.03.040","80.03.03.041","80.03.03.042","80.03.03.043","80.03.03.044","80.03.03.045","80.03.03.046","80.03.03.047","80.03.03.048","80.03.03.142","80.03.04.016","80.03.04.017","80.03.04.018","80.03.04.019","80.03.04.020","80.03.04.021","80.03.04.022","80.03.04.025","80.03.04.026","80.03.04.027","80.03.04.029","80.03.04.031","80.03.04.033","80.03.04.034","80.03.04.035","80.03.04.036","80.03.05.002","80.03.05.003","80.03.05.004","80.03.05.005","80.03.05.006","80.03.05.007","80.03.05.008","80.03.05.009","80.03.05.010","80.03.05.011","80.03.05.012","80.03.05.013","80.03.06.002","80.03.06.003","80.03.06.004","80.03.06.005","80.03.06.006","80.03.06.007","80.03.06.011","80.03.06.013","80.03.06.014","80.03.07.002","80.03.07.003","80.03.07.004","80.03.07.005","80.03.07.006","80.03.07.007","80.03.07.008","80.03.07.009","80.03.07.010","80.03.07.013","80.03.07.014","80.03.07.015","80.03.07.016","80.03.07.017","80.03.07.018","80.03.07.019","80.03.07.022","80.03.07.023","80.03.08.002","80.03.08.003","80.03.08.004","80.03.08.007","80.03.08.009","80.03.08.010","80.03.08.012","80.03.08.013","80.03.09.001","80.03.09.002","80.03.09.003","80.03.09.004","80.03.09.005","80.03.09.006","80.03.09.007","80.03.09.008","80.03.09.009","80.04.01.001","80.04.01.003"];
		var sifraZamene 				= ["80.01.01.017","80.01.01.018","80.01.01.019","80.01.01.020","80.01.01.021","80.01.01.022","80.01.01.023","80.01.01.024","80.01.01.025","80.01.01.026","80.01.01.027","80.01.01.028","80.01.01.029","80.01.01.030","80.01.01.031","80.01.01.032","80.01.01.033","80.01.01.034","80.01.01.035","80.01.01.036","80.01.01.037","80.01.01.038","80.01.01.039","80.01.01.040","80.01.01.041","80.01.01.042","80.01.01.043","80.01.01.044","80.01.01.045","80.01.01.046","80.01.01.047","80.01.01.048","80.01.02.009","80.01.02.010","80.01.02.011","80.01.02.012","80.01.02.013","80.01.02.014","80.01.02.015","80.01.02.016","80.01.02.017","80.01.02.018","80.01.02.019","80.01.02.020","80.01.02.021","80.01.02.022","80.01.02.023","80.01.02.024","80.01.02.036","80.01.02.037","80.01.02.038","80.01.02.039","80.01.02.040","80.01.02.041","80.01.02.042","80.01.02.043","80.01.02.044","80.01.02.045","80.01.02.046","80.01.02.047","80.01.02.048","80.01.02.049","80.01.02.050","80.01.02.051","80.01.02.064","80.01.02.065","80.01.02.066","80.01.02.067","80.01.02.068","80.01.02.069","80.01.02.070","80.01.02.071","80.01.02.072","80.01.02.073","80.01.02.074","80.01.02.075","80.01.02.076","80.01.02.077","80.01.02.078","80.01.02.079","80.01.02.093","80.01.02.094","80.01.02.095","80.01.02.096","80.01.02.097","80.01.02.098","80.01.02.099","80.01.02.100","80.01.02.101","80.01.02.102","80.01.02.103","80.01.02.104","80.01.02.105","80.01.02.106","80.01.02.107","80.01.02.108","80.01.02.139","80.01.02.140","80.01.02.141","80.01.02.142","80.01.02.143","80.01.02.144","80.01.02.145","80.01.02.146","80.01.02.147","80.01.02.148","80.01.02.149","80.01.02.150","80.01.02.151","80.01.02.152","80.01.02.153","80.01.02.154","80.01.02.155","80.01.02.156","80.01.02.157","80.01.02.158","80.01.02.159","80.01.02.160","80.01.02.161","80.01.02.162","80.01.02.163","80.01.02.164","80.01.02.165","80.01.02.166","80.01.02.167","80.01.02.168","80.01.02.169","80.01.02.170","80.01.02.171","80.01.02.172","80.01.02.173","80.01.02.174","80.01.02.175","80.01.02.176","80.01.02.177","80.01.02.178","80.01.02.179","80.01.02.180","80.01.02.181","80.01.02.182","80.01.02.183","80.01.02.184","80.01.02.185","80.01.02.186","80.01.02.187","80.01.02.188","80.01.02.202","80.01.02.203","80.01.02.204","80.01.02.205","80.01.02.206","80.01.02.207","80.01.02.208","80.01.02.209","80.01.02.210","80.01.02.211","80.01.02.212","80.01.02.213","80.01.02.214","80.01.02.215","80.01.02.216","80.01.02.217","80.01.03.001","80.01.03.002","80.01.03.003","80.01.03.004","80.01.03.005","80.01.03.006","80.01.03.007","80.01.03.008","80.01.03.009","80.01.03.010","80.01.03.011","80.01.03.012","80.01.03.013","80.01.03.014","80.01.03.015","80.01.03.016","80.01.04.001","80.01.04.002","80.01.04.003","80.01.04.004","80.01.04.005","80.01.04.006","80.01.04.007","80.01.04.008","80.01.04.009","80.01.05.009","80.01.05.010","80.01.05.011","80.01.05.012","80.01.05.013","80.01.05.014","80.01.05.015","80.01.05.016","80.01.05.017","80.01.05.018","80.01.05.019","80.01.05.020","80.01.05.021","80.01.05.022","80.01.05.023","80.01.05.024","80.01.05.033","80.01.05.034","80.01.05.035","80.01.05.036","80.01.05.037","80.01.05.038","80.01.05.039","80.01.05.040","80.01.05.041","80.01.05.042","80.01.05.043","80.01.05.044","80.01.05.045","80.01.05.046","80.01.05.047","80.01.05.048","80.01.05.065","80.01.05.066","80.01.05.067","80.01.05.068","80.01.05.069","80.01.05.070","80.01.05.071","80.01.05.072","80.01.05.073","80.01.05.074","80.01.05.075","80.01.05.076","80.01.05.077","80.01.05.078","80.01.05.079","80.01.05.080","80.01.05.081","80.01.05.082","80.01.05.083","80.01.05.084","80.01.05.085","80.01.05.086","80.01.05.087","80.01.05.088","80.01.05.089","80.01.05.090","80.01.05.091","80.01.05.092","80.01.05.093","80.01.05.094","80.01.05.095","80.01.05.096","80.01.06.009","80.01.06.010","80.01.06.011","80.01.06.012","80.01.06.013","80.01.06.014","80.01.06.015","80.01.06.016","80.01.06.017","80.01.06.018","80.01.06.019","80.01.06.020","80.01.06.021","80.01.06.022","80.01.06.023","80.01.06.024","80.01.06.041","80.01.06.042","80.01.06.043","80.01.06.044","80.01.06.045","80.01.06.046","80.01.06.047","80.01.06.048","80.01.06.049","80.01.06.050","80.01.06.051","80.01.06.052","80.01.06.053","80.01.06.054","80.01.06.055","80.01.06.056","80.01.07.009","80.01.07.010","80.01.07.011","80.01.07.012","80.01.07.013","80.01.07.014","80.01.07.015","80.01.07.016","80.01.07.017","80.01.07.018","80.01.07.019","80.01.07.020","80.01.07.021","80.01.07.022","80.01.07.023","80.01.07.024","80.01.08.009","80.01.08.010","80.01.08.011","80.01.08.012","80.01.08.013","80.01.08.014","80.01.08.015","80.01.08.016","80.01.08.017","80.01.08.018","80.01.08.019","80.01.08.020","80.01.08.021","80.01.08.022","80.01.08.023","80.01.08.024","80.01.08.033","80.01.08.034","80.01.08.035","80.01.08.036","80.01.08.037","80.01.08.038","80.01.08.039","80.01.08.040","80.01.08.041","80.01.08.042","80.01.08.043","80.01.08.044","80.01.08.045","80.01.08.046","80.01.08.047","80.01.08.048","80.01.08.057","80.01.08.058","80.01.08.059","80.01.08.065","80.01.08.066","80.01.08.067","80.01.08.081","80.01.08.082","80.01.08.083","80.01.08.084","80.01.08.085","80.01.08.086","80.01.08.087","80.01.08.088","80.01.08.089","80.01.08.090","80.01.08.091","80.01.08.092","80.01.08.093","80.01.08.094","80.01.08.095","80.01.08.096","80.01.08.105","80.01.08.106","80.01.08.107","80.01.08.108","80.01.08.109","80.01.08.110","80.01.08.111","80.01.08.112","80.01.08.113","80.01.08.114","80.01.08.115","80.01.08.116","80.01.08.117","80.01.08.118","80.01.08.119","80.01.08.120","80.01.08.129","80.01.08.130","80.01.08.131","80.01.08.132","80.01.08.133","80.01.08.134","80.01.08.135","80.01.08.136","80.01.08.137","80.01.08.138","80.01.08.139","80.01.08.140","80.01.08.141","80.01.08.142","80.01.08.143","80.01.08.144","80.01.08.153","80.01.08.154","80.01.08.155","80.01.08.161","80.01.08.162","80.01.08.163","80.01.08.178","80.01.08.179","80.01.08.180","80.01.08.181","80.01.08.182","80.01.08.183","80.01.08.184","80.01.08.186","80.01.08.187","80.01.08.188","80.01.08.189","80.01.08.190","80.01.08.191","80.01.08.192","80.01.08.201","80.01.08.202","80.01.08.203","80.01.08.204","80.01.08.205","80.01.08.206","80.01.08.207","80.01.08.208","80.01.08.209","80.01.08.210","80.01.08.211","80.01.08.212","80.01.08.213","80.01.08.214","80.01.08.215","80.01.08.216","80.01.09.009","80.01.09.010","80.01.09.011","80.01.09.012","80.01.09.013","80.01.09.014","80.01.09.015","80.01.09.016","80.01.09.017","80.01.09.018","80.01.09.019","80.01.09.020","80.01.09.021","80.01.09.022","80.01.09.023","80.01.09.024","80.01.10.009","80.01.10.010","80.01.10.011","80.01.10.012","80.01.10.013","80.01.10.014","80.01.10.015","80.01.10.016","80.01.10.017","80.01.10.018","80.01.10.019","80.01.10.020","80.01.10.021","80.01.10.022","80.01.10.023","80.01.10.024","80.01.11.001","80.01.11.002","80.01.11.003","80.01.11.004","80.01.11.005","80.01.11.006","80.01.11.007","80.01.11.008","80.01.11.009","80.01.11.010","80.01.11.011","80.01.11.012","80.01.11.013","80.01.11.014","80.01.11.015","80.01.11.016","80.01.11.017","80.01.11.018","80.01.11.019","80.01.11.020","80.01.11.021","80.01.11.022","80.01.11.023","80.01.11.024","80.01.12.001","80.01.12.002","80.01.12.003","80.01.12.004","80.01.12.005","80.01.12.006","80.01.12.007","80.01.12.008","80.01.13.009","80.01.13.010","80.01.13.011","80.01.13.012","80.01.13.013","80.01.13.014","80.01.13.015","80.01.13.016","80.01.13.017","80.01.13.018","80.01.13.019","80.01.13.020","80.01.13.021","80.01.13.022","80.01.13.023","80.01.13.024","80.01.14.009","80.01.14.010","80.01.14.011","80.01.14.012","80.01.14.013","80.01.14.014","80.01.14.015","80.01.14.016","80.01.14.017","80.01.14.018","80.01.14.019","80.01.14.020","80.01.14.021","80.01.14.022","80.01.14.023","80.01.14.024","80.01.14.033","80.01.14.034","80.01.14.035","80.01.14.036","80.01.14.037","80.01.14.038","80.01.14.039","80.01.14.040","80.01.14.041","80.01.14.042","80.01.14.043","80.01.14.044","80.01.14.045","80.01.14.046","80.01.14.047","80.01.14.048","80.01.15.001","80.01.15.002","80.01.15.003","80.01.15.004","80.01.15.005","80.01.15.006","80.01.15.007","80.01.15.008","80.01.15.009","80.01.15.010","80.01.15.011","80.01.15.012","80.01.15.013","80.01.15.014","80.01.15.015","80.01.15.016","80.01.16.001","80.01.16.002","80.01.16.003","80.01.16.004","80.01.16.005","80.01.16.006","80.02.01.001","80.02.01.002","80.02.01.003","80.02.01.004","80.02.01.005","80.02.01.006","80.02.01.007","80.02.01.008","80.02.01.009","80.02.01.010","80.02.01.011","80.02.01.012","80.02.01.013","80.02.01.014","80.02.01.015","80.02.01.016","80.02.01.017","80.02.01.018","80.02.01.019","80.02.01.020","80.02.01.021","80.02.01.022","80.02.01.023","80.02.01.024","80.02.01.025","80.02.01.026","80.02.01.027","80.02.01.028","80.02.01.029","80.02.01.030","80.02.01.031","80.02.01.032","80.02.01.033","80.02.01.034","80.02.01.035","80.02.01.036","80.02.01.037","80.02.01.038","80.02.01.039","80.02.01.040","80.02.01.041","80.02.02.001","80.02.02.002","80.02.02.003","80.02.02.004","80.02.02.005","80.02.02.006","80.02.02.007","80.02.02.008","80.02.02.009","80.02.02.010","80.02.02.011","80.02.02.012","80.02.02.013","80.02.02.014","80.02.02.015","80.02.02.016","80.02.02.017","80.02.02.018","80.02.02.019","80.02.02.020","80.02.02.021","80.02.02.022","80.02.02.023","80.02.02.024","80.02.02.025","80.02.02.026","80.02.02.027","80.02.02.028","80.02.02.029","80.02.02.030","80.02.02.031","80.02.02.032","80.02.02.033","80.02.02.034","80.02.02.035","80.02.02.036","80.02.02.037","80.02.02.038","80.02.02.039","80.02.02.040","80.02.03.025","80.02.03.026","80.02.03.027","80.02.03.028","80.02.03.029","80.02.03.030","80.02.03.031","80.02.03.032","80.02.03.033","80.02.03.034","80.02.03.035","80.02.03.036","80.02.03.037","80.02.03.038","80.02.03.039","80.02.03.040","80.02.03.041","80.02.03.042","80.02.03.043","80.02.03.044","80.02.03.045","80.02.03.046","80.02.03.047","80.02.03.048","80.02.03.049","80.02.03.050","80.02.03.051","80.02.03.052","80.02.03.053","80.02.03.054","80.02.03.055","80.02.03.056","80.02.03.057","80.02.03.058","80.02.03.059","80.02.03.060","80.02.03.061","80.02.03.062","80.02.03.063","80.02.03.064","80.02.03.065","80.02.03.066","80.02.03.067","80.02.03.068","80.02.03.069","80.02.03.070","80.02.03.071","80.02.03.072","80.02.04.007","80.02.04.008","80.02.04.009","80.02.04.010","80.02.04.011","80.02.04.012","80.02.04.013","80.02.04.014","80.02.04.015","80.02.04.016","80.02.04.017","80.02.04.018","80.02.04.019","80.02.04.020","80.02.04.021","80.02.04.022","80.02.04.023","80.02.04.030","80.02.04.031","80.02.04.032","80.02.04.033","80.02.04.034","80.02.04.035","80.02.04.036","80.02.04.037","80.02.04.038","80.02.04.039","80.02.04.040","80.02.04.041","80.02.04.047","80.02.04.048","80.02.04.049","80.02.04.050","80.02.04.051","80.02.04.052","80.02.04.053","80.02.04.054","80.02.04.055","80.02.04.056","80.02.04.057","80.02.04.058","80.02.04.059","80.02.04.060","80.02.04.061","80.02.04.068","80.02.04.069","80.02.04.070","80.02.04.071","80.02.04.072","80.02.04.073","80.02.04.074","80.02.04.075","80.02.04.076","80.02.04.077","80.02.04.078","80.02.04.079","80.02.04.086","80.02.04.087","80.02.04.088","80.02.04.089","80.02.04.090","80.02.04.091","80.02.04.092","80.02.04.093","80.02.04.094","80.02.04.095","80.02.04.096","80.02.04.097","80.02.04.104","80.02.04.105","80.02.04.106","80.02.04.107","80.02.04.108","80.02.04.109","80.02.04.110","80.02.04.111","80.02.04.112","80.02.04.113","80.02.04.114","80.02.04.115","80.02.04.124","80.02.04.125","80.02.04.126","80.02.04.127","80.02.04.129","80.02.04.130","80.02.04.131","80.02.04.132","80.02.04.133","80.02.04.134","80.02.04.135","80.02.04.137","80.02.04.138","80.02.04.139","80.02.04.152","80.02.04.153","80.02.04.154","80.02.04.155","80.02.04.156","80.02.04.157","80.02.04.158","80.02.04.159","80.02.04.160","80.02.04.161","80.02.04.162","80.02.04.163","80.02.04.164","80.02.04.165","80.02.04.166","80.02.04.167","80.02.04.168","80.02.04.169","80.02.04.170","80.02.04.171","80.02.04.172","80.02.04.173","80.02.04.174","80.02.04.175","80.02.04.188","80.02.04.189","80.02.04.190","80.02.04.191","80.02.04.192","80.02.04.193","80.02.04.194","80.02.04.195","80.02.04.196","80.02.04.197","80.02.04.198","80.02.04.199","80.02.04.200","80.02.04.201","80.02.04.202","80.02.04.203","80.02.04.204","80.02.04.205","80.02.04.206","80.02.04.207","80.02.04.208","80.02.04.209","80.02.04.210","80.02.04.211","80.02.04.221","80.02.04.222","80.02.04.223","80.02.04.224","80.02.04.225","80.02.04.226","80.02.04.227","80.02.04.228","80.02.04.229","80.02.04.230","80.02.04.231","80.02.04.232","80.02.04.233","80.02.04.234","80.02.04.235","80.02.04.236","80.02.04.237","80.02.04.238","80.02.04.248","80.02.04.249","80.02.04.250","80.02.04.251","80.02.04.252","80.02.04.253","80.02.04.254","80.02.04.255","80.02.04.256","80.02.04.257","80.02.04.258","80.02.04.259","80.02.04.260","80.02.04.261","80.02.04.262","80.02.04.263","80.02.04.264","80.02.04.265","80.02.05.006","80.02.05.007","80.02.05.008","80.02.05.009","80.02.05.010","80.02.05.011","80.02.05.012","80.02.05.013","80.02.05.014","80.02.05.015","80.02.06.001","80.02.06.002","80.02.06.003","80.02.06.004","80.02.06.005","80.02.06.006","80.02.07.001","80.02.07.002","80.02.07.003","80.02.07.004","80.02.07.005","80.02.08.001","80.02.08.002","80.02.08.005","80.02.08.006","80.02.08.007","80.02.08.008","80.02.08.009","80.02.08.010","80.02.08.011","80.02.08.012","80.02.09.030","80.02.10.001","80.02.10.002","80.02.10.006","80.02.10.008","80.02.11.001","80.02.11.005","80.02.11.009","80.02.11.020","80.02.11.021","80.02.11.022","80.02.11.023","80.02.11.024","80.02.11.025","80.02.11.026","80.02.11.027","80.02.11.028","80.02.11.029","80.02.11.030","80.02.11.040","80.02.11.041","80.02.11.042","80.02.11.043","80.02.11.044","80.02.11.045","80.02.11.046","80.02.11.047","80.02.11.048","80.02.11.060","80.02.11.061","80.02.11.062","80.02.11.063","80.02.11.064","80.02.11.065","80.02.11.066","80.02.11.067","80.02.11.068","80.02.11.080","80.02.11.081","80.02.11.082","80.02.11.083","80.02.11.084","80.02.11.085","80.02.11.090","80.02.11.091","80.02.11.092","80.02.11.100","80.02.11.101","80.02.11.102","80.02.11.110","80.02.11.120","80.03.03.001","80.03.03.002","80.03.03.003","80.03.03.049","80.03.03.050","80.03.03.051","80.03.03.052","80.03.03.053","80.03.03.054","80.03.03.055","80.03.03.056","80.03.03.057","80.03.03.058","80.03.03.059","80.03.03.060","80.03.03.061","80.03.03.062","80.03.03.063","80.03.03.064","80.03.03.065","80.03.03.066","80.03.03.067","80.03.03.068","80.03.03.069","80.03.03.070","80.03.03.071","80.03.03.072","80.03.03.073","80.03.03.074","80.03.03.075","80.03.03.076","80.03.03.077","80.03.03.078","80.03.03.079","80.03.03.080","80.03.03.081","80.03.03.082","80.03.03.083","80.03.03.084","80.03.03.085","80.03.03.086","80.03.03.087","80.03.03.088","80.03.03.089","80.03.03.090","80.03.03.091","80.03.03.092","80.03.03.093","80.03.03.094","80.03.03.095","80.03.03.096","80.03.03.097","80.03.03.098","80.03.03.099","80.03.03.100","80.03.03.101","80.03.03.102","80.03.03.103","80.03.03.104","80.03.03.105","80.03.03.106","80.03.03.107","80.03.03.108","80.03.03.109","80.03.03.110","80.03.03.111","80.03.03.112","80.03.03.113","80.03.03.114","80.03.03.115","80.03.03.116","80.03.03.117","80.03.03.118","80.03.03.119","80.03.03.120","80.03.03.121","80.03.03.122","80.03.03.123","80.03.03.124","80.03.03.125","80.03.03.126","80.03.03.127","80.03.03.128","80.03.03.129","80.03.03.130","80.03.03.131","80.03.03.132","80.03.03.133","80.03.03.134","80.03.03.135","80.03.03.136","80.03.03.137","80.03.03.138","80.03.03.139","80.03.03.140","80.03.03.141","80.03.05.001","80.03.06.001","80.03.06.010","80.03.06.012","80.03.07.001","80.03.07.011","80.03.07.012","80.03.07.020","80.03.07.021","80.04.01.004","80.04.01.007","80.04.01.008","80.04.01.009","80.04.01.010","80.04.01.011","80.04.01.013","80.04.01.014","80.04.01.015","80.04.01.016"];


		var opseg = radneJedinice;
		var json = {};
		json.podizvodjaci = 0;
		json.konstatacija = 0;
		json.podizvodjaciNalozi = 0;
		json.woma = 0;
		json.crpljenje = 0;
		json.rucnokopanje = 0;
		json.bager = 0;
		json.odgusenja = 0;
		json.finalizacija = 0;
		json.zamene = 0;
		json.nalog010 = 0;
		json.nalog1030 = 0;
		json.nalog3060 = 0;
		json.nalog60100=0;
		json.nalog100150 = 0;
		json.nalog150250 = 0;
		json.nalog250 = 0;
		json.ukupno = 0;
		json.ukupnoNaloga = 0;
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			if(opseg.indexOf(nalog.radnaJedinica)>=0){
				if(podizvodjaci.indexOf(nalog.majstor)>=0){
					json.podizvodjaci = json.podizvodjaci + parseFloat(nalozi[i].ukupanIznos)
					json.podizvodjaciNalozi++;
				}
				json.ukupno = json.ukupno + parseFloat(nalozi[i].ukupanIznos);
				json.ukupnoNaloga++;
				for(var j=0;j<nalozi[i].obracun.length;j++){
					var cenaPoCenovniku = 0;
					for(var k=0;k<cenovnik.length;k++){
						if(cenovnik[k].code==nalozi[i].obracun[j].code){
							cenaPoCenovniku = cenovnik[k].price
						}
					}
					var iznos = parseFloat(nalozi[i].obracun[j].quantity)*cenaPoCenovniku;
					if(isNaN(iznos)){
						console.log("Ne valja iznos stavke za nalog: " + nalog.broj);
						console.log(cenaPoCenovniku)
						console.log(nalozi[i].obracun[j].quantity)
					}
					if(sifraKonstatacija.indexOf(nalozi[i].obracun[j].code)>=0){
						json.konstatacija = json.konstatacija + iznos;
					}else if(sifraWoma.indexOf(nalozi[i].obracun[j].code)>=0){
						json.woma = json.woma + iznos;
					}else if(sifraCrpljenje.indexOf(nalozi[i].obracun[j].code)>=0){
						json.crpljenje = json.crpljenje + iznos;
					}else if(sifraKopanje.indexOf(nalozi[i].obracun[j].code)>=0){
						json.rucnokopanje = json.rucnokopanje + iznos;
					}else if(sifraBager.indexOf(nalozi[i].obracun[j].code)>=0){
						json.bager = json.bager + iznos;
					}else if(sifraOdgusenja.indexOf(nalozi[i].obracun[j].code)>=0){
						json.odgusenja = json.odgusenja + iznos;
					}else if(sifraFinalizacija.indexOf(nalozi[i].obracun[j].code)>=0){
						json.finalizacija = json.finalizacija + iznos;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
						json.zamene = json.zamene + iznos;
					}


				}
				for(var j=0;j<nalozi[i].obracun.length;j++){
					if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)<10000){
						json.nalog010++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=10000 && parseFloat(nalozi[i].ukupanIznos)<=30000){
						json.nalog1030++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=30000 && parseFloat(nalozi[i].ukupanIznos)<=60000){
						json.nalog3060++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=30000 && parseFloat(nalozi[i].ukupanIznos)<60000){
						json.nalog3060++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=60000 && parseFloat(nalozi[i].ukupanIznos)<100000){
						json.nalog60100++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=100000 && parseFloat(nalozi[i].ukupanIznos)<150000){
						json.nalog100150++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=150000 && parseFloat(nalozi[i].ukupanIznos)<250000){
						json.nalog150250++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=250000){
						json.nalog250++;
						//console.log("ISTOK VELIKI ("+nalozi[i].vrstaRada+"): "+brojSaRazmacima(parseFloat(nalozi[i].ukupanIznos)))
						break;
					}
				}
			}
		}


		console.log("UKUPNO")
		console.log("  Ukupno: "+brojSaRazmacima(json.ukupno))
		console.log("  Naloga: "+json.ukupnoNaloga)
		console.log("  Ukupan broj ekipa: "+95)
		console.log("  Zamena 0-10: "+json.nalog010)
		console.log("  Zamena 10-30: "+json.nalog1030)
		console.log("  Zamena 30-60: "+json.nalog3060)
		console.log("  Zamena 60-100: "+json.nalog60100)
		console.log("  Zamena 100-150: "+json.nalog100150)
		console.log("  Zamena 150-250: "+json.nalog150250)
		console.log("  Zamena 250-: "+json.nalog250)
		console.log("  Zagusenja: "+brojSaRazmacima(json.odgusenja)+" rsd")
		console.log("  Crpljenje: "+brojSaRazmacima(json.crpljenje)+" rsd")
		console.log("  Vome: "+brojSaRazmacima(json.woma)+" rsd")
		console.log("  Rovovi: "+brojSaRazmacima(json.bager)+" rsd")
		console.log("  Kopanje: "+brojSaRazmacima(json.rucnokopanje)+" rsd")
		console.log("  Finalizacija: "+brojSaRazmacima(json.finalizacija)+" rsd")
		console.log("  Zamene: "+brojSaRazmacima(json.zamene)+" rsd")
		console.log("  Podizvodjaci: "+brojSaRazmacima(json.podizvodjaci)+" rsd")
		console.log("  Podizvodjaci: "+json.podizvodjaciNalozi+" naloga")


		console.log("--------------------------------------")
		console.log("--------------------------------------")
		console.log("--------------------------------------")

		
		


		
		var opseg = istok;
		var json = {};
		json.podizvodjaci = 0;
		json.podizvodjaciNalozi = 0;
		json.konstatacija = 0;
		json.woma = 0;
		json.crpljenje = 0;
		json.rucnokopanje = 0;
		json.bager = 0;
		json.odgusenja = 0;
		json.finalizacija = 0;
		json.zamene = 0;
		json.nalog010 = 0;
		json.nalog1030 = 0;
		json.nalog3060 = 0;
		json.nalog60100=0;
		json.nalog100150 = 0;
		json.nalog150250 = 0;
		json.nalog250 = 0;
		json.ukupno = 0;
		json.ukupnoNaloga = 0;
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			if(opseg.indexOf(nalog.radnaJedinica)>=0){
				if(podizvodjaci.indexOf(nalog.majstor)>=0){
					json.podizvodjaci = json.podizvodjaci + parseFloat(nalozi[i].ukupanIznos)
					json.podizvodjaciNalozi++;
				}
				json.ukupno = json.ukupno + parseFloat(nalozi[i].ukupanIznos);
				json.ukupnoNaloga++;
				for(var j=0;j<nalozi[i].obracun.length;j++){
					var cenaPoCenovniku = 0;
					for(var k=0;k<cenovnik.length;k++){
						if(cenovnik[k].code==nalozi[i].obracun[j].code){
							cenaPoCenovniku = cenovnik[k].price
						}
					}
					var iznos = parseFloat(nalozi[i].obracun[j].quantity)*cenaPoCenovniku;
					if(isNaN(iznos)){
						console.log("Ne valja iznos stavke za nalog: " + nalog.broj);
						console.log(cenaPoCenovniku)
						console.log(nalozi[i].obracun[j].quantity)
					}
					if(sifraKonstatacija.indexOf(nalozi[i].obracun[j].code)>=0){
						json.konstatacija = json.konstatacija + iznos;
					}else if(sifraWoma.indexOf(nalozi[i].obracun[j].code)>=0){
						json.woma = json.woma + iznos;
					}else if(sifraCrpljenje.indexOf(nalozi[i].obracun[j].code)>=0){
						json.crpljenje = json.crpljenje + iznos;
					}else if(sifraKopanje.indexOf(nalozi[i].obracun[j].code)>=0){
						json.rucnokopanje = json.rucnokopanje + iznos;
					}else if(sifraBager.indexOf(nalozi[i].obracun[j].code)>=0){
						json.bager = json.bager + iznos;
					}else if(sifraOdgusenja.indexOf(nalozi[i].obracun[j].code)>=0){
						json.odgusenja = json.odgusenja + iznos;
					}else if(sifraFinalizacija.indexOf(nalozi[i].obracun[j].code)>=0){
						json.finalizacija = json.finalizacija + iznos;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
						json.zamene = json.zamene + iznos;
					}


				}
				for(var j=0;j<nalozi[i].obracun.length;j++){
					if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)<10000){
						json.nalog010++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=10000 && parseFloat(nalozi[i].ukupanIznos)<=30000){
						json.nalog1030++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=30000 && parseFloat(nalozi[i].ukupanIznos)<=60000){
						json.nalog3060++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=30000 && parseFloat(nalozi[i].ukupanIznos)<60000){
						json.nalog3060++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=60000 && parseFloat(nalozi[i].ukupanIznos)<100000){
						json.nalog60100++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=100000 && parseFloat(nalozi[i].ukupanIznos)<150000){
						json.nalog100150++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=150000 && parseFloat(nalozi[i].ukupanIznos)<250000){
						json.nalog150250++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=250000){
						json.nalog250++;
						//console.log("ISTOK VELIKI ("+nalozi[i].vrstaRada+"): "+brojSaRazmacima(parseFloat(nalozi[i].ukupanIznos)))
						break;
					}
				}
			}
		}


		console.log("ISTOK")
		console.log("  Ukupno: "+brojSaRazmacima(json.ukupno))
		console.log("  Naloga: "+json.ukupnoNaloga)
		console.log("  Ukupan broj ekipa: "+95)
		console.log("  Zamena 0-10: "+json.nalog010)
		console.log("  Zamena 10-30: "+json.nalog1030)
		console.log("  Zamena 30-60: "+json.nalog3060)
		console.log("  Zamena 60-100: "+json.nalog60100)
		console.log("  Zamena 100-150: "+json.nalog100150)
		console.log("  Zamena 150-250: "+json.nalog150250)
		console.log("  Zamena 250-: "+json.nalog250)
		console.log("  Zagusenja: "+brojSaRazmacima(json.odgusenja)+" rsd")
		console.log("  Crpljenje: "+brojSaRazmacima(json.crpljenje)+" rsd")
		console.log("  Vome: "+brojSaRazmacima(json.woma)+" rsd")
		console.log("  Rovovi: "+brojSaRazmacima(json.bager)+" rsd")
		console.log("  Kopanje: "+brojSaRazmacima(json.rucnokopanje)+" rsd")
		console.log("  Finalizacija: "+brojSaRazmacima(json.finalizacija)+" rsd")
		console.log("  Zamene: "+brojSaRazmacima(json.zamene)+" rsd")
		console.log("  Podizvodjaci: "+brojSaRazmacima(json.podizvodjaci)+" rsd")
		console.log("  Podizvodjaci: "+json.podizvodjaciNalozi+" naloga")



		console.log("--------------------------------------")
		console.log("--------------------------------------")
		console.log("--------------------------------------")


		var opseg = zapad;
		var json = {};
		json.podizvodjaci = 0;
		json.podizvodjaciNalozi = 0;
		json.konstatacija = 0;
		json.woma = 0;
		json.crpljenje = 0;
		json.rucnokopanje = 0;
		json.bager = 0;
		json.odgusenja = 0;
		json.finalizacija = 0;
		json.zamene = 0;
		json.nalog010 = 0;
		json.nalog1030 = 0;
		json.nalog3060 = 0;
		json.nalog60100=0;
		json.nalog100150 = 0;
		json.nalog150250 = 0;
		json.nalog250 = 0;
		json.ukupno = 0;
		json.ukupnoNaloga = 0;
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			if(opseg.indexOf(nalog.radnaJedinica)>=0){
				if(podizvodjaci.indexOf(nalog.majstor)>=0){
					json.podizvodjaci = json.podizvodjaci + parseFloat(nalozi[i].ukupanIznos);
					json.podizvodjaciNalozi++;
				}
				json.ukupno = json.ukupno + parseFloat(nalozi[i].ukupanIznos);
				json.ukupnoNaloga++;
				for(var j=0;j<nalozi[i].obracun.length;j++){
					var cenaPoCenovniku = 0;
					for(var k=0;k<cenovnik.length;k++){
						if(cenovnik[k].code==nalozi[i].obracun[j].code){
							cenaPoCenovniku = cenovnik[k].price
						}
					}
					var iznos = parseFloat(nalozi[i].obracun[j].quantity)*cenaPoCenovniku;
					if(isNaN(iznos)){
						console.log("Ne valja iznos stavke za nalog: " + nalog.broj);
						console.log(cenaPoCenovniku)
						console.log(nalozi[i].obracun[j].quantity)
					}
					if(sifraKonstatacija.indexOf(nalozi[i].obracun[j].code)>=0){
						json.konstatacija = json.konstatacija + iznos;
					}else if(sifraWoma.indexOf(nalozi[i].obracun[j].code)>=0){
						json.woma = json.woma + iznos;
					}else if(sifraCrpljenje.indexOf(nalozi[i].obracun[j].code)>=0){
						json.crpljenje = json.crpljenje + iznos;
					}else if(sifraKopanje.indexOf(nalozi[i].obracun[j].code)>=0){
						json.rucnokopanje = json.rucnokopanje + iznos;
					}else if(sifraBager.indexOf(nalozi[i].obracun[j].code)>=0){
						json.bager = json.bager + iznos;
					}else if(sifraOdgusenja.indexOf(nalozi[i].obracun[j].code)>=0){
						json.odgusenja = json.odgusenja + iznos;
					}else if(sifraFinalizacija.indexOf(nalozi[i].obracun[j].code)>=0){
						json.finalizacija = json.finalizacija + iznos;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
						json.zamene = json.zamene + iznos;
					}


				}
				for(var j=0;j<nalozi[i].obracun.length;j++){
					if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)<10000){
						json.nalog010++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=10000 && parseFloat(nalozi[i].ukupanIznos)<=30000){
						json.nalog1030++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=30000 && parseFloat(nalozi[i].ukupanIznos)<=60000){
						json.nalog3060++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=30000 && parseFloat(nalozi[i].ukupanIznos)<60000){
						json.nalog3060++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=60000 && parseFloat(nalozi[i].ukupanIznos)<100000){
						json.nalog60100++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=100000 && parseFloat(nalozi[i].ukupanIznos)<150000){
						json.nalog100150++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=150000 && parseFloat(nalozi[i].ukupanIznos)<250000){
						json.nalog150250++;
						break;
					}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=250000){
						json.nalog250++;
						//console.log("ZAPAD VELIKI ("+nalozi[i].vrstaRada+"): "+brojSaRazmacima(parseFloat(nalozi[i].ukupanIznos)))
						break;
					}
				}
			}
		}
		console.log("ZAPAD")
		console.log("  Ukupno: "+brojSaRazmacima(json.ukupno))
		console.log("  Naloga: "+json.ukupnoNaloga);
		console.log("  Ukupan broj ekipa: "+90)
		console.log("  Zamena 0-10: "+json.nalog010)
		console.log("  Zamena 10-30: "+json.nalog1030)
		console.log("  Zamena 30-60: "+json.nalog3060)
		console.log("  Zamena 60-100: "+json.nalog60100)
		console.log("  Zamena 100-150: "+json.nalog100150)
		console.log("  Zamena 150-250: "+json.nalog150250)
		console.log("  Zamena 250-: "+json.nalog250)
		console.log("  Zagusenja: "+brojSaRazmacima(json.odgusenja)+" rsd")
		console.log("  Crpljenje: "+brojSaRazmacima(json.crpljenje)+" rsd")
		console.log("  Vome: "+brojSaRazmacima(json.woma)+" rsd")
		console.log("  Rovovi: "+brojSaRazmacima(json.bager)+" rsd")
		console.log("  Kopanje: "+brojSaRazmacima(json.rucnokopanje)+" rsd")
		console.log("  Finalizacija: "+brojSaRazmacima(json.finalizacija)+" rsd")
		console.log("  Zamene: "+brojSaRazmacima(json.zamene)+" rsd")
		console.log("  Podizvodjaci: "+brojSaRazmacima(json.podizvodjaci)+" rsd")
		console.log("  Podizvodjaci: "+json.podizvodjaciNalozi+" naloga")



		console.log("--------------------------------------")
		console.log("--------------------------------------")
		console.log("--------------------------------------")

		var trecaLica = await naloziTrecihLicaDB.find({"datumRadova":{$regex:"2026-05"}}).toArray();
		var majstori = await majstoriDB.find({}).toArray();
		var istok = 0;
		var zapad = 0;
		for(var i=0;i<trecaLica.length;i++){
			for(var j=0;j<majstori.length;j++){
				if(majstori[j].uniqueId==trecaLica[i].majstor){
					if(majstori[j]?.region?.toLowerCase()=="istok"){
						istok++;
					}else{
						zapad++;
					}
					if(podizvodjaci.indexOf(majstori[j].uniqueId)>=0){
						console.log("PODIZVODJAC NA TRECEM LCIU")
					}
				}
			}
		}

		console.log("Istok: "+istok)
		console.log("Zapad: "+zapad)*/

		/*var checkIns = await checkInMajstoraDB.find({month:"05",year:2026}).toArray();
		var majstori = await majstoriDB.find({}).toArray();
		var majstoriIds = [];
		for(var i=0;i<majstori.length;i++){
			majstoriIds.push(majstori[i].uniqueId)
		}

		for(var i=0;i<checkIns.length;i++){
			if(majstoriIds.indexOf(checkIns[i].uniqueId)<0){
				checkIns.splice(i,1);
				i--;
			}
		}

		for(var i=0;i<checkIns.length;i++){
			checkIns[i].majstor = {};
			for(var j=0;j<majstori.length;j++){
				if(majstori[j].uniqueId==checkIns[i].uniqueId){
					checkIns[i].majstor = majstori[j];
				}
			}
		}

		var istok = [];
		var zapad = [];
		for(var i=0;i<checkIns.length;i++){
			if(checkIns[i].majstor?.region?.toLowerCase()=="istok"){
				istok.push(checkIns[i]);
			}else if(checkIns[i].majstor?.region?.toLowerCase()=="zapad"){
				zapad.push(checkIns[i]);
			}
		}

		const uniquePerDayCount = new Set(
		  istok.map(item => `${item.uniqueId}-${item.year}-${item.month}-${item.date}`)
		).size;

		console.log("Istok: "+uniquePerDayCount)
		console.log(istok.length)

		const uniquePerDayCount2 = new Set(
		  zapad.map(item => `${item.uniqueId}-${item.year}-${item.month}-${item.date}`)
		).size;
		console.log("Zapad: "+uniquePerDayCount2)
		console.log(zapad.length)*/


		/*var checkIns = await checkInMajstoraDB.find({
		  month: "05",
		  year: 2026
		}).toArray();

		var majstori = await majstoriDB.find({}).toArray();

		var majstoriMap = {};

		for (var i = 0; i < majstori.length; i++) {
		  majstoriMap[majstori[i].uniqueId] = majstori[i];
		}

		var result = {
		  istok: {},
		  zapad: {}
		};

		const tipoviMajstora = [
		  "Nijedan",
		  "Мајстор",
		  "Одгушивач",
		  "Вомаш",
		  "Багериста",
		  "Копач",
		  "Финализер",
		  "Хаусмајстор"
		];

		// Prepare Sets
		for (var i = 0; i < tipoviMajstora.length; i++) {
		  result.istok[tipoviMajstora[i]] = new Set();
		  result.zapad[tipoviMajstora[i]] = new Set();
		}

		for (var i = 0; i < checkIns.length; i++) {
		  var checkIn = checkIns[i];
		  var majstor = majstoriMap[checkIn.uniqueId];

		  if (!majstor) continue;

		  var region = majstor.region?.toLowerCase();

		  if (region !== "istok" && region !== "zapad") continue;

		  var tip = majstor.tipMajstora || "Nijedan";

		  if (!tipoviMajstora.includes(tip)) {
		    tip = "Nijedan";
		  }

		  var key = `${checkIn.uniqueId}-${checkIn.year}-${checkIn.month}-${checkIn.date}`;

		  result[region][tip].add(key);
		}

		// Convert Sets to numbers
		var finalResult = {
		  istok: {},
		  zapad: {}
		};

		for (var region in result) {
		  for (var tip in result[region]) {
		    finalResult[region][tip] = result[region][tip].size;
		  }
		}

		console.log(finalResult);*/









		/*const betonaze = ["80.03.02.001","80.03.02.002","80.03.02.003","80.03.02.004","80.03.02.005","80.03.02.006","80.03.02.007","80.03.02.008","80.03.02.009","80.03.02.010","80.03.02.011","80.03.02.012","80.03.02.013","80.03.02.014","80.03.02.016","80.03.03.009","80.03.03.014","80.03.04.016","80.03.04.017","80.03.04.018","80.03.04.019","80.03.04.020","80.03.04.021","80.03.04.022","80.03.04.024","80.03.04.025","80.03.04.026","80.03.04.029","80.03.04.031","80.03.04.033","80.03.04.034","80.03.04.035","80.03.04.036","80.03.08.008","80.03.08.009","80.03.08.010","80.03.08.011","80.03.08.012","80.03.08.013"];
		const sifraFinalizacija 	= ["80.03.02.001","80.03.02.002","80.03.02.003","80.03.02.004","80.03.02.005","80.03.02.006","80.03.02.007","80.03.02.008","80.03.02.009","80.03.02.010","80.03.02.011","80.03.02.012","80.03.02.013","80.03.02.014","80.03.02.015","80.03.02.016","80.03.03.004","80.03.03.005","80.03.03.006","80.03.03.007","80.03.03.008","80.03.03.009","80.03.03.010","80.03.03.011","80.03.03.012","80.03.03.013","80.03.03.014","80.03.03.015","80.03.03.016","80.03.03.017","80.03.03.018","80.03.03.019","80.03.03.020","80.03.03.021","80.03.03.022","80.03.03.023","80.03.03.024","80.03.03.025","80.03.03.026","80.03.03.027","80.03.03.028","80.03.03.029","80.03.03.030","80.03.03.031","80.03.03.032","80.03.03.033","80.03.03.034","80.03.03.035","80.03.03.036","80.03.03.037","80.03.03.038","80.03.03.039","80.03.03.040","80.03.03.041","80.03.03.042","80.03.03.043","80.03.03.044","80.03.03.045","80.03.03.046","80.03.03.047","80.03.03.048","80.03.03.142","80.03.04.016","80.03.04.017","80.03.04.018","80.03.04.019","80.03.04.020","80.03.04.021","80.03.04.022","80.03.04.025","80.03.04.026","80.03.04.027","80.03.04.029","80.03.04.031","80.03.04.033","80.03.04.034","80.03.04.035","80.03.04.036","80.03.05.002","80.03.05.003","80.03.05.004","80.03.05.005","80.03.05.006","80.03.05.007","80.03.05.008","80.03.05.009","80.03.05.010","80.03.05.011","80.03.05.012","80.03.05.013","80.03.06.002","80.03.06.003","80.03.06.004","80.03.06.005","80.03.06.006","80.03.06.007","80.03.06.011","80.03.06.013","80.03.06.014","80.03.07.002","80.03.07.003","80.03.07.004","80.03.07.005","80.03.07.006","80.03.07.007","80.03.07.008","80.03.07.009","80.03.07.010","80.03.07.013","80.03.07.014","80.03.07.015","80.03.07.016","80.03.07.017","80.03.07.018","80.03.07.019","80.03.07.022","80.03.07.023","80.03.08.002","80.03.08.003","80.03.08.004","80.03.08.007","80.03.08.009","80.03.08.010","80.03.08.012","80.03.08.013","80.03.09.001","80.03.09.002","80.03.09.003","80.03.09.004","80.03.09.005","80.03.09.006","80.03.09.007","80.03.09.008","80.03.09.009","80.04.01.001","80.04.01.003"];

		var nalozi = await naloziDB.find({statusNaloga:"Fakturisan","prijemnica.datum.datum":{$regex:"03.2026"}}).toArray();
		var brojeviNaloga = [];
		for(var i=0;i<nalozi.length;i++){
			brojeviNaloga.push(nalozi[i].broj)
		}
		var betonazeIznos = 0;
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				var cenaPoCenovniku = 0;
				for(var k=0;k<cenovnik.length;k++){
					if(cenovnik[k].code==nalozi[i].obracun[j].code){
						cenaPoCenovniku = cenovnik[k].price
					}
				}
				var iznos = parseFloat(nalozi[i].obracun[j].quantity)*cenaPoCenovniku;
				if(isNaN(iznos)){
					console.log("Ne valja iznos stavke za nalog: " + nalog.broj);
					console.log(cenaPoCenovniku)
					console.log(nalozi[i].obracun[j].quantity)
				}
				if(betonaze.indexOf(nalozi[i].obracun[j].code)>=0){
					betonazeIznos = betonazeIznos + iznos;
				}
			}
		}

		console.log("Iznos betonaza za Mart: "+brojSaRazmacima(betonazeIznos) +" rsd");

		var majstori = await majstoriDB.find({}).toArray();
		var finalizeri = [];
		for(var i=0;i<majstori.length;i++){
			if(majstori[i].tipRada){
				if(majstori[i].tipRada.indexOf("Finalizacija")>=0){
					finalizeri.push(majstori[i])
				}
			}
		}

		for(var i=0;i<finalizeri.length;i++){
			var finalizer = finalizeri[i];
			finalizer.nalozi = [];
			for(var j=0;j<nalozi.length;j++){
				if(nalozi[j].majstor==finalizer.uniqueId){
					finalizer.nalozi.push(nalozi[j])
				}
			}
		}

		var dodeljivaniNalozi = await dodeljivaniNaloziDB.find({nalog:{$in:brojeviNaloga}}).toArray();
		for(var i=0;i<finalizeri.length;i++){
			var finalizer = finalizeri[i];
			for(var j=0;j<dodeljivaniNalozi.length;j++){
				var dodeljenNalog = dodeljivaniNalozi[j];
				if(dodeljenNalog.majstor==finalizer.uniqueId){
					//proveri da li vec postoji nalog

					var nalogIndex = -1;
					for(var k=0;k<finalizer.nalozi.length;k++){
						if(finalizer.nalozi[k].broj==dodeljenNalog.nalog){
							nalogIndex = k;
							break;
						}
					}

					if(nalogIndex==-1){
						for(var k=0;k<nalozi.length;k++){
							if(nalozi[k].broj==dodeljenNalog.nalog){
								finalizer.nalozi.push(nalozi[k])
							}
						}
					}

				}
			}
		}

		for(var i=0;i<finalizeri.length;i++){
			var finalizer = finalizeri[i];
			finalizer.ucinak = 0;
			for(var j=0;j<finalizer.nalozi.length;j++){
				var nalog = finalizer.nalozi[j];
				for(var k=0;k<nalog.obracun.length;k++){
					var cenaPoCenovniku = 0;
					for(var l=0;l<cenovnik.length;l++){
						if(cenovnik[l].code==nalog.obracun[k].code){
							cenaPoCenovniku = cenovnik[l].price
						}
					}
					var iznos = parseFloat(nalog.obracun[k].quantity)*cenaPoCenovniku;
					if(sifraFinalizacija.indexOf(nalog.obracun[k].code)>=0 && betonaze.indexOf(nalog.obracun[k].code)<0){
						finalizer.ucinak = finalizer.ucinak + iznos;
					}
				}
			}
		}


		for(var i=0;i<finalizeri.length;i++){
			var finalizer = finalizeri[i];
			if(finalizer.nalozi.length>0){
				console.log(finalizer.ime)
				console.log("  Naloga: "+finalizer.nalozi.length);
				console.log("  Ucinak: "+brojSaRazmacima(finalizer.ucinak)+" rsd");
			}
		}*/		

		/*var proizvodi = await proizvodiDB.find({}).toArray();
		for(var i=0;i<proizvodi.length;i++){
			proizvodi[i].kolicina2026 = 0;
			proizvodi[i].kolicina2025 = 0;
		}

		var reversi = await magacinReversiDB.find({datum:{$regex:".2025"}}).toArray();
		for(var j=0;j<reversi.length;j++){
			for(var k=0;k<reversi[j].zaduzenje.length;k++){
				for(var i=0;i<proizvodi.length;i++){
					if(reversi[j].zaduzenje[k].uniqueId==proizvodi[i].uniqueId){
						var uzeto = isNaN(parseFloat(reversi[j].zaduzenje[k].quantity)) ? 0 : parseFloat(reversi[j].zaduzenje[k].quantity);
						var vraceno = isNaN(parseFloat(reversi[j].zaduzenje[k].quantity2)) ? 0 : parseFloat(reversi[j].zaduzenje[k].quantity2)
						proizvodi[i].kolicina2025 = proizvodi[i].kolicina2025 + uzeto - vraceno;
						break;
					}
				}
				
			}
		}

		var reversi = await magacinReversiDB.find({datum:{$regex:".2026"}}).toArray();
		for(var j=0;j<reversi.length;j++){
			for(var k=0;k<reversi[j].zaduzenje.length;k++){
				for(var i=0;i<proizvodi.length;i++){
					if(reversi[j].zaduzenje[k].uniqueId==proizvodi[i].uniqueId){
						var uzeto = isNaN(parseFloat(reversi[j].zaduzenje[k].quantity)) ? 0 : parseFloat(reversi[j].zaduzenje[k].quantity);
						var vraceno = isNaN(parseFloat(reversi[j].zaduzenje[k].quantity2)) ? 0 : parseFloat(reversi[j].zaduzenje[k].quantity2)
						proizvodi[i].kolicina2026 = proizvodi[i].kolicina2026 + uzeto - vraceno;
						break;
					}
				}
			}
		}

		proizvodi.sort((a, b) => b.kolicina2025 - a.kolicina2025);


		var csvString = "Naziv;2025;2026;Ukupno;Jedinica mere;Cena\r\n";
		for(var i=0;i<proizvodi.length;i++){
			var total = proizvodi[i].kolicina2026 + proizvodi[i].kolicina2025;
			csvString += proizvodi[i].name +";"+proizvodi[i].kolicina2025+";"+proizvodi[i].kolicina2026+";"+total+";"+proizvodi[i].unit+";"+brojSaRazmacima(proizvodi[i].price)+"\r\n";
		}
		fs.writeFileSync("proizvodi.csv",csvString,{encoding:"utf8"});
		console.log("Done")*/


		//ZA IVANA
		/*function getPreviousWeekDates(date = new Date()) {
		  const d = new Date(date);

		  // Monday = 0, Tuesday = 1, ..., Sunday = 6
		  const day = (d.getDay() + 6) % 7;

		  // Start of current week: Monday
		  const currentMonday = new Date(d);
		  currentMonday.setDate(d.getDate() - day);
		  currentMonday.setHours(0, 0, 0, 0);

		  // Previous week Monday
		  const previousMonday = new Date(currentMonday);
		  previousMonday.setDate(currentMonday.getDate() - 7);

		  const dates = [];

		  for (let i = 0; i < 7; i++) {
		    const nextDate = new Date(previousMonday);
		    nextDate.setDate(previousMonday.getDate() + i);
		    dates.push(nextDate);
		  }

		  return dates;
		}
		function getDatesBetween(startDate, endDate) {
		  const dates = [];
		  const current = new Date(startDate);
		  const end = new Date(endDate);

		  // Normalize time to avoid timezone/hour issues
		  current.setHours(0, 0, 0, 0);
		  end.setHours(0, 0, 0, 0);

		  while (current <= end) {
		    dates.push(new Date(current));
		    current.setDate(current.getDate() + 1);
		  }

		  return dates;
		}

		function getDateRangeQuery(startDate, endDate) {
		  const start = new Date(startDate);
		  const end = new Date(endDate);

		  start.setHours(0, 0, 0, 0);
		  end.setHours(23, 59, 59, 999);

		  return {
		    datetime: {
		      $gte: start.getTime(),
		      $lte: end.getTime()
		    }
		  };
		}

		function logResults(region,json){
			console.log(region)
			console.log("  Ukupno: "+brojSaRazmacima(json.ukupno) + " ("+json.ukupnoNaloga+")")
			console.log("  Ukupan broj ekipa: "+json.ekipe)
			console.log("  Reversi: "+brojSaRazmacima(json.reversi) + " ("+json.reversiBroj+")")
			console.log("  Zamene: "+brojSaRazmacima(json.zamene)+" ("+json.zameneBroj+")")
			console.log("  Zamena 0-10: " + brojSaRazmacima(json.nalog010Iznos) + " (" + json.nalog010 + ")");
			console.log("  Zamena 10-30: " + brojSaRazmacima(json.nalog1030Iznos) + " (" + json.nalog1030 + ")");
			console.log("  Zamena 30-60: " + brojSaRazmacima(json.nalog3060Iznos) + " (" + json.nalog3060 + ")");
			console.log("  Zamena 60-100: " + brojSaRazmacima(json.nalog60100Iznos) + " (" + json.nalog60100 + ")");
			console.log("  Zamena 100-150: " + brojSaRazmacima(json.nalog100150Iznos) + " (" + json.nalog100150 + ")");
			console.log("  Zamena 150-250: " + brojSaRazmacima(json.nalog150250Iznos) + " (" + json.nalog150250 + ")");
			console.log("  Zamena 250+: " + brojSaRazmacima(json.nalog250Iznos) + " (" + json.nalog250 + ")");
			console.log("  Zagusenja: "+brojSaRazmacima(json.odgusenja)+" ("+json.odgusenjaBroj+")")
			console.log("  Crpljenje: "+brojSaRazmacima(json.crpljenje)+" ("+json.crpljenjeBroj+")")
			console.log("  Vome: "+brojSaRazmacima(json.woma)+" ("+json.womaBroj+")")
			console.log("  Rovovi: "+brojSaRazmacima(json.bager)+" ("+json.bagerBroj+")")
			console.log("  Kopanje: "+brojSaRazmacima(json.rucnokopanje)+" ("+json.rucnokopanjeBroj+")")
			console.log("  Finalizacija: "+brojSaRazmacima(json.finalizacija)+" ("+json.finalizacijaBroj+")")
			console.log("  Konstatacija: "+brojSaRazmacima(json.konstatacija)+" ("+json.konstatacijaBroj+")")
			console.log("  Treca lica: "+brojSaRazmacima(json.trecaLica)+" ("+json.trecaLicaBroj+")")


			console.log("--------------------------------------")
			console.log("--------------------------------------")
			console.log("--------------------------------------")
		}

		function handleData(opseg,json,regionName){
			json.reversi = 0;
			json.reversiBroj = 0;
			json.ekipe = 0;
			json.konstatacija = 0;
			json.konstatacijaBroj = 0;
			json.woma = 0;
			json.womaBroj = 0;
			json.crpljenje = 0;
			json.crpljenjeBroj = 0;
			json.rucnokopanje = 0;
			json.rucnokopanjeBroj = 0;
			json.bager = 0;
			json.bagerBroj = 0;
			json.odgusenja = 0;
			json.odgusenjaBroj = 0;
			json.finalizacija = 0;
			json.finalizacijaBroj = 0;
			json.zamene = 0;
			json.zameneBroj = 0;
			json.nalog010 = 0;
			json.nalog010Iznos = 0;
			json.nalog1030 = 0;
			json.nalog1030Iznos = 0;
			json.nalog3060 = 0;
			json.nalog3060Iznos = 0;
			json.nalog60100=0;
			json.nalog60100Iznos=0;
			json.nalog100150 = 0;
			json.nalog100150Iznos = 0;
			json.nalog150250 = 0;
			json.nalog150250Iznos = 0;
			json.nalog250 = 0;
			json.nalog250Iznos = 0;
			json.ukupno = 0;
			json.ukupnoNaloga = 0;
			json.trecaLica = 0;
			json.trecaLicaBroj = 0;

			for (var i = 0; i < naloziTrecihLica.length; i++) {
			  var iznos = parseFloat(naloziTrecihLica[i].ukupanIznos) || 0;
			  var region = String(naloziTrecihLica[i].region || "").toUpperCase();

			  if (regionName === "BEOGRAD" || region === regionName) {
			    json.trecaLica += iznos;
			    json.trecaLicaBroj++;
			  }
			}

			if(regionName=="BEOGRAD"){
				for(var i=0;i<majstori.length;i++){
					json.ekipe = json.ekipe + majstori[i].cekiranja;
				}

				for(var i=0;i<reversi.length;i++){
					json.reversi = json.reversi + reversi[i].iznosReversa;
					json.reversiBroj++;
				}
			}else{
				for(var i=0;i<majstori.length;i++){
					if(majstori[i].region==regionName){
						json.ekipe = json.ekipe + majstori[i].cekiranja;
					}
					
				}

				for(var i=0;i<reversi.length;i++){
					if(opseg.indexOf(reversi[i].radnaJedinica)>=0){
						json.reversi = json.reversi + reversi[i].iznosReversa;
						json.reversiBroj++;
					}
					
				}
			}

			for(var i=0;i<nalozi.length;i++){
				var nalog = nalozi[i];
				if(opseg.indexOf(nalog.radnaJedinica)>=0){
					json.ukupno = json.ukupno + parseFloat(nalozi[i].ukupanIznos);
					json.ukupnoNaloga++;
					var iznosNaloga = 0;

					for(var j=0;j<nalozi[i].obracun.length;j++){
						var cenaPoCenovniku = 0;
						for(var k=0;k<cenovnik.length;k++){
							if(cenovnik[k].code==nalozi[i].obracun[j].code){
								cenaPoCenovniku = cenovnik[k].price
							}
						}
						var iznos = parseFloat(nalozi[i].obracun[j].quantity)*cenaPoCenovniku;
						iznosNaloga = iznosNaloga + iznos;
						if(isNaN(iznos)){
							console.log("Ne valja iznos stavke za nalog: " + nalog.broj);
							console.log(cenaPoCenovniku)
							console.log(nalozi[i].obracun[j].quantity)
						}
						if(sifraKonstatacija.indexOf(nalozi[i].obracun[j].code)>=0){
							//json.konstatacija = json.konstatacija + iznos; //ovo racunas dole drugacije
						}else if(sifraWoma.indexOf(nalozi[i].obracun[j].code)>=0){
							json.woma = json.woma + iznos;
						}else if(sifraCrpljenje.indexOf(nalozi[i].obracun[j].code)>=0){
							json.crpljenje = json.crpljenje + iznos;
						}else if(sifraKopanje.indexOf(nalozi[i].obracun[j].code)>=0){
							//json.rucnokopanje = json.rucnokopanje + iznos; //ovo racunas dole drugacije
						}else if(sifraBager.indexOf(nalozi[i].obracun[j].code)>=0){
							//json.bager = json.bager + iznos; //ovo racunas dole drugacije
						}else if(sifraOdgusenja.indexOf(nalozi[i].obracun[j].code)>=0){
							json.odgusenja = json.odgusenja + iznos;
						}else if(sifraFinalizacija.indexOf(nalozi[i].obracun[j].code)>=0){
							json.finalizacija = json.finalizacija + iznos;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
							json.zamene = json.zamene + iznos;
						}
					}

					//Konstatacija
					var imaNestoDrugo = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraKonstatacija.indexOf(nalozi[i].obracun[j].code)<0){
							imaNestoDrugo = true
						}
					}
					if(imaNestoDrugo==false){
						json.konstatacija = json.konstatacija + iznosNaloga;
						json.konstatacijaBroj++;
					}

					//zagusenje
					var imaZagusenje = false;
					var imaZamenu = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraOdgusenja.indexOf(nalozi[i].obracun[j].code)>=0){
							imaZagusenje = true;
						}

						if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
							imaZamenu = true
						}
					}
					if(imaZagusenje==true && imaZamenu==false){
						json.odgusenjaBroj++;
					}

					//crpljenje
					var imaCrpljenje = false;
					var imaZamenu = false;
					var imaWomu = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraCrpljenje.indexOf(nalozi[i].obracun[j].code)>=0){
							imaCrpljenje = true;
						}

						if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
							imaZamenu = true
						}

						if(sifraWoma.indexOf(nalozi[i].obracun[j].code)>=0){
							imaWomu = true
						}
					}
					if(imaCrpljenje==true && imaZamenu==false && imaWomu==false){
						json.crpljenjeBroj++;
					}

					//woma
					var imaWomu = false;
					var imaZamenu = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraWoma.indexOf(nalozi[i].obracun[j].code)>=0){
							imaWomu = true;
						}

						if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
							imaZamenu = true
						}
					}
					if(imaWomu==true && imaZamenu==false){
						json.womaBroj++;
					}

					//rovovi
					var imaRov = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraBager.indexOf(nalozi[i].obracun[j].code)>=0){
							imaRov = true;
							break;
						}
					}
					if(imaRov==true){
						json.bagerBroj++;
						json.bager = json.bager + iznosNaloga;
					}

					//kopanje
					var imaKopanje = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraKopanje.indexOf(nalozi[i].obracun[j].code)>=0){
							imaKopanje = true;
							break;
						}
					}
					if(imaKopanje==true){
						json.rucnokopanjeBroj++;
						json.rucnokopanje = json.rucnokopanje + iznosNaloga;
					}

					//zamena
					var imaZamenu = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
							imaZamenu = true
						}
					}
					if(imaZamenu==true){
						json.zameneBroj++;
					}

					//Finalizacija
					var imaFinalizaciju = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraFinalizacija.indexOf(nalozi[i].obracun[j].code)>=0){
							imaFinalizaciju = true
						}
					}
					if(imaFinalizaciju==true){
						json.finalizacijaBroj++;
					}

					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)<10000){
							json.nalog010++;
							json.nalog010Iznos = json.nalog010Iznos + parseFloat(nalozi[i].ukupanIznos);
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=10000 && parseFloat(nalozi[i].ukupanIznos)<=30000){
							json.nalog1030++;
							json.nalog1030Iznos = json.nalog1030Iznos + parseFloat(nalozi[i].ukupanIznos);
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=30000 && parseFloat(nalozi[i].ukupanIznos)<=60000){
							json.nalog3060++;
							json.nalog3060Iznos = json.nalog3060Iznos + parseFloat(nalozi[i].ukupanIznos);
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>60000 && parseFloat(nalozi[i].ukupanIznos)<100000){
							json.nalog60100++;
							json.nalog60100Iznos = json.nalog60100Iznos + parseFloat(nalozi[i].ukupanIznos);
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=100000 && parseFloat(nalozi[i].ukupanIznos)<150000){
							json.nalog100150++;
							json.nalog100150Iznos = json.nalog100150Iznos + parseFloat(nalozi[i].ukupanIznos);
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=150000 && parseFloat(nalozi[i].ukupanIznos)<250000){
							json.nalog150250++;
							json.nalog150250Iznos = json.nalog150250Iznos + parseFloat(nalozi[i].ukupanIznos);
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=250000){
							json.nalog250++;
							json.nalog250Iznos = json.nalog250Iznos + parseFloat(nalozi[i].ukupanIznos);
							//console.log("ISTOK VELIKI ("+nalozi[i].vrstaRada+"): "+brojSaRazmacima(parseFloat(nalozi[i].ukupanIznos)))
							break;
						}
					}
				}
			}
			//OVERRIDE ZAMENE HERE SO IT ADDS UP posebne zamene izdeljene na delice
			json.zamene =
				json.nalog010Iznos +
				json.nalog1030Iznos +
				json.nalog3060Iznos +
				json.nalog60100Iznos +
				json.nalog100150Iznos +
				json.nalog150250Iznos +
				json.nalog250Iznos;


		}

		var sifraKonstatacija 	=	["80.04.01.002","80.04.01.005"];
		var sifraWoma						= ["80.02.09.003","80.02.09.004","80.02.09.020","80.02.09.021","80.02.09.022","80.02.09.023","80.02.09.024","80.02.09.025","80.02.09.026","80.02.09.027","80.02.09.028","80.02.09.029","80.04.01.006","80.02.09.031"];
		var sifraCrpljenje   		= ["80.02.09.007","80.02.09.008","80.02.09.009","80.02.09.010","80.02.09.011","80.02.09.012","80.02.09.013","80.02.09.014","80.02.09.015","80.02.09.016","80.02.09.017","80.02.09.018","80.04.01.012"];
		var sifraKopanje 				= ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.004","80.03.01.005","80.03.01.006","80.03.01.007","80.03.01.008","80.03.01.009","80.03.01.010","80.03.01.011","80.03.01.012","80.03.01.013","80.03.01.014","80.03.01.015","80.03.01.016","80.03.01.017","80.03.01.018","80.03.01.025","80.03.01.028","80.03.04.001","80.03.04.002","80.03.04.003","80.03.04.004","80.03.04.005","80.03.04.006","80.03.04.007","80.03.04.008","80.03.04.009","80.03.04.010","80.03.04.011","80.03.04.012","80.03.04.013","80.03.08.001","80.03.08.005","80.03.08.006","80.03.08.008","80.03.08.011"];
		var sifraBager 					= ["80.03.01.019","80.03.01.020","80.03.01.021","80.03.01.022","80.03.01.023","80.03.01.024","80.03.01.026","80.03.01.027","80.03.01.029","80.03.01.030","80.03.04.014","80.03.04.015","80.03.04.023","80.03.04.024","80.03.04.028","80.03.04.030","80.03.04.032","80.03.04.037","80.03.04.038"];
		var sifraOdgusenja 			= ["80.02.09.001","80.02.09.002","80.02.09.005","80.02.09.006","80.02.10.003","80.02.10.004","80.02.10.005","80.02.10.007"];
		var sifraFinalizacija 	= ["80.03.02.001","80.03.02.002","80.03.02.003","80.03.02.004","80.03.02.005","80.03.02.006","80.03.02.007","80.03.02.008","80.03.02.009","80.03.02.010","80.03.02.011","80.03.02.012","80.03.02.013","80.03.02.014","80.03.02.015","80.03.02.016","80.03.03.004","80.03.03.005","80.03.03.006","80.03.03.007","80.03.03.008","80.03.03.009","80.03.03.010","80.03.03.011","80.03.03.012","80.03.03.013","80.03.03.014","80.03.03.015","80.03.03.016","80.03.03.017","80.03.03.018","80.03.03.019","80.03.03.020","80.03.03.021","80.03.03.022","80.03.03.023","80.03.03.024","80.03.03.025","80.03.03.026","80.03.03.027","80.03.03.028","80.03.03.029","80.03.03.030","80.03.03.031","80.03.03.032","80.03.03.033","80.03.03.034","80.03.03.035","80.03.03.036","80.03.03.037","80.03.03.038","80.03.03.039","80.03.03.040","80.03.03.041","80.03.03.042","80.03.03.043","80.03.03.044","80.03.03.045","80.03.03.046","80.03.03.047","80.03.03.048","80.03.03.142","80.03.04.016","80.03.04.017","80.03.04.018","80.03.04.019","80.03.04.020","80.03.04.021","80.03.04.022","80.03.04.025","80.03.04.026","80.03.04.027","80.03.04.029","80.03.04.031","80.03.04.033","80.03.04.034","80.03.04.035","80.03.04.036","80.03.05.002","80.03.05.003","80.03.05.004","80.03.05.005","80.03.05.006","80.03.05.007","80.03.05.008","80.03.05.009","80.03.05.010","80.03.05.011","80.03.05.012","80.03.05.013","80.03.06.002","80.03.06.003","80.03.06.004","80.03.06.005","80.03.06.006","80.03.06.007","80.03.06.011","80.03.06.013","80.03.06.014","80.03.07.002","80.03.07.003","80.03.07.004","80.03.07.005","80.03.07.006","80.03.07.007","80.03.07.008","80.03.07.009","80.03.07.010","80.03.07.013","80.03.07.014","80.03.07.015","80.03.07.016","80.03.07.017","80.03.07.018","80.03.07.019","80.03.07.022","80.03.07.023","80.03.08.002","80.03.08.003","80.03.08.004","80.03.08.007","80.03.08.009","80.03.08.010","80.03.08.012","80.03.08.013","80.03.09.001","80.03.09.002","80.03.09.003","80.03.09.004","80.03.09.005","80.03.09.006","80.03.09.007","80.03.09.008","80.03.09.009","80.04.01.001","80.04.01.003"];
		var sifraZamene 				= ["80.01.01.017","80.01.01.018","80.01.01.019","80.01.01.020","80.01.01.021","80.01.01.022","80.01.01.023","80.01.01.024","80.01.01.025","80.01.01.026","80.01.01.027","80.01.01.028","80.01.01.029","80.01.01.030","80.01.01.031","80.01.01.032","80.01.01.033","80.01.01.034","80.01.01.035","80.01.01.036","80.01.01.037","80.01.01.038","80.01.01.039","80.01.01.040","80.01.01.041","80.01.01.042","80.01.01.043","80.01.01.044","80.01.01.045","80.01.01.046","80.01.01.047","80.01.01.048","80.01.02.009","80.01.02.010","80.01.02.011","80.01.02.012","80.01.02.013","80.01.02.014","80.01.02.015","80.01.02.016","80.01.02.017","80.01.02.018","80.01.02.019","80.01.02.020","80.01.02.021","80.01.02.022","80.01.02.023","80.01.02.024","80.01.02.036","80.01.02.037","80.01.02.038","80.01.02.039","80.01.02.040","80.01.02.041","80.01.02.042","80.01.02.043","80.01.02.044","80.01.02.045","80.01.02.046","80.01.02.047","80.01.02.048","80.01.02.049","80.01.02.050","80.01.02.051","80.01.02.064","80.01.02.065","80.01.02.066","80.01.02.067","80.01.02.068","80.01.02.069","80.01.02.070","80.01.02.071","80.01.02.072","80.01.02.073","80.01.02.074","80.01.02.075","80.01.02.076","80.01.02.077","80.01.02.078","80.01.02.079","80.01.02.093","80.01.02.094","80.01.02.095","80.01.02.096","80.01.02.097","80.01.02.098","80.01.02.099","80.01.02.100","80.01.02.101","80.01.02.102","80.01.02.103","80.01.02.104","80.01.02.105","80.01.02.106","80.01.02.107","80.01.02.108","80.01.02.139","80.01.02.140","80.01.02.141","80.01.02.142","80.01.02.143","80.01.02.144","80.01.02.145","80.01.02.146","80.01.02.147","80.01.02.148","80.01.02.149","80.01.02.150","80.01.02.151","80.01.02.152","80.01.02.153","80.01.02.154","80.01.02.155","80.01.02.156","80.01.02.157","80.01.02.158","80.01.02.159","80.01.02.160","80.01.02.161","80.01.02.162","80.01.02.163","80.01.02.164","80.01.02.165","80.01.02.166","80.01.02.167","80.01.02.168","80.01.02.169","80.01.02.170","80.01.02.171","80.01.02.172","80.01.02.173","80.01.02.174","80.01.02.175","80.01.02.176","80.01.02.177","80.01.02.178","80.01.02.179","80.01.02.180","80.01.02.181","80.01.02.182","80.01.02.183","80.01.02.184","80.01.02.185","80.01.02.186","80.01.02.187","80.01.02.188","80.01.02.202","80.01.02.203","80.01.02.204","80.01.02.205","80.01.02.206","80.01.02.207","80.01.02.208","80.01.02.209","80.01.02.210","80.01.02.211","80.01.02.212","80.01.02.213","80.01.02.214","80.01.02.215","80.01.02.216","80.01.02.217","80.01.03.001","80.01.03.002","80.01.03.003","80.01.03.004","80.01.03.005","80.01.03.006","80.01.03.007","80.01.03.008","80.01.03.009","80.01.03.010","80.01.03.011","80.01.03.012","80.01.03.013","80.01.03.014","80.01.03.015","80.01.03.016","80.01.04.001","80.01.04.002","80.01.04.003","80.01.04.004","80.01.04.005","80.01.04.006","80.01.04.007","80.01.04.008","80.01.04.009","80.01.05.009","80.01.05.010","80.01.05.011","80.01.05.012","80.01.05.013","80.01.05.014","80.01.05.015","80.01.05.016","80.01.05.017","80.01.05.018","80.01.05.019","80.01.05.020","80.01.05.021","80.01.05.022","80.01.05.023","80.01.05.024","80.01.05.033","80.01.05.034","80.01.05.035","80.01.05.036","80.01.05.037","80.01.05.038","80.01.05.039","80.01.05.040","80.01.05.041","80.01.05.042","80.01.05.043","80.01.05.044","80.01.05.045","80.01.05.046","80.01.05.047","80.01.05.048","80.01.05.065","80.01.05.066","80.01.05.067","80.01.05.068","80.01.05.069","80.01.05.070","80.01.05.071","80.01.05.072","80.01.05.073","80.01.05.074","80.01.05.075","80.01.05.076","80.01.05.077","80.01.05.078","80.01.05.079","80.01.05.080","80.01.05.081","80.01.05.082","80.01.05.083","80.01.05.084","80.01.05.085","80.01.05.086","80.01.05.087","80.01.05.088","80.01.05.089","80.01.05.090","80.01.05.091","80.01.05.092","80.01.05.093","80.01.05.094","80.01.05.095","80.01.05.096","80.01.06.009","80.01.06.010","80.01.06.011","80.01.06.012","80.01.06.013","80.01.06.014","80.01.06.015","80.01.06.016","80.01.06.017","80.01.06.018","80.01.06.019","80.01.06.020","80.01.06.021","80.01.06.022","80.01.06.023","80.01.06.024","80.01.06.041","80.01.06.042","80.01.06.043","80.01.06.044","80.01.06.045","80.01.06.046","80.01.06.047","80.01.06.048","80.01.06.049","80.01.06.050","80.01.06.051","80.01.06.052","80.01.06.053","80.01.06.054","80.01.06.055","80.01.06.056","80.01.07.009","80.01.07.010","80.01.07.011","80.01.07.012","80.01.07.013","80.01.07.014","80.01.07.015","80.01.07.016","80.01.07.017","80.01.07.018","80.01.07.019","80.01.07.020","80.01.07.021","80.01.07.022","80.01.07.023","80.01.07.024","80.01.08.009","80.01.08.010","80.01.08.011","80.01.08.012","80.01.08.013","80.01.08.014","80.01.08.015","80.01.08.016","80.01.08.017","80.01.08.018","80.01.08.019","80.01.08.020","80.01.08.021","80.01.08.022","80.01.08.023","80.01.08.024","80.01.08.033","80.01.08.034","80.01.08.035","80.01.08.036","80.01.08.037","80.01.08.038","80.01.08.039","80.01.08.040","80.01.08.041","80.01.08.042","80.01.08.043","80.01.08.044","80.01.08.045","80.01.08.046","80.01.08.047","80.01.08.048","80.01.08.057","80.01.08.058","80.01.08.059","80.01.08.065","80.01.08.066","80.01.08.067","80.01.08.081","80.01.08.082","80.01.08.083","80.01.08.084","80.01.08.085","80.01.08.086","80.01.08.087","80.01.08.088","80.01.08.089","80.01.08.090","80.01.08.091","80.01.08.092","80.01.08.093","80.01.08.094","80.01.08.095","80.01.08.096","80.01.08.105","80.01.08.106","80.01.08.107","80.01.08.108","80.01.08.109","80.01.08.110","80.01.08.111","80.01.08.112","80.01.08.113","80.01.08.114","80.01.08.115","80.01.08.116","80.01.08.117","80.01.08.118","80.01.08.119","80.01.08.120","80.01.08.129","80.01.08.130","80.01.08.131","80.01.08.132","80.01.08.133","80.01.08.134","80.01.08.135","80.01.08.136","80.01.08.137","80.01.08.138","80.01.08.139","80.01.08.140","80.01.08.141","80.01.08.142","80.01.08.143","80.01.08.144","80.01.08.153","80.01.08.154","80.01.08.155","80.01.08.161","80.01.08.162","80.01.08.163","80.01.08.178","80.01.08.179","80.01.08.180","80.01.08.181","80.01.08.182","80.01.08.183","80.01.08.184","80.01.08.186","80.01.08.187","80.01.08.188","80.01.08.189","80.01.08.190","80.01.08.191","80.01.08.192","80.01.08.201","80.01.08.202","80.01.08.203","80.01.08.204","80.01.08.205","80.01.08.206","80.01.08.207","80.01.08.208","80.01.08.209","80.01.08.210","80.01.08.211","80.01.08.212","80.01.08.213","80.01.08.214","80.01.08.215","80.01.08.216","80.01.09.009","80.01.09.010","80.01.09.011","80.01.09.012","80.01.09.013","80.01.09.014","80.01.09.015","80.01.09.016","80.01.09.017","80.01.09.018","80.01.09.019","80.01.09.020","80.01.09.021","80.01.09.022","80.01.09.023","80.01.09.024","80.01.10.009","80.01.10.010","80.01.10.011","80.01.10.012","80.01.10.013","80.01.10.014","80.01.10.015","80.01.10.016","80.01.10.017","80.01.10.018","80.01.10.019","80.01.10.020","80.01.10.021","80.01.10.022","80.01.10.023","80.01.10.024","80.01.11.001","80.01.11.002","80.01.11.003","80.01.11.004","80.01.11.005","80.01.11.006","80.01.11.007","80.01.11.008","80.01.11.009","80.01.11.010","80.01.11.011","80.01.11.012","80.01.11.013","80.01.11.014","80.01.11.015","80.01.11.016","80.01.11.017","80.01.11.018","80.01.11.019","80.01.11.020","80.01.11.021","80.01.11.022","80.01.11.023","80.01.11.024","80.01.12.001","80.01.12.002","80.01.12.003","80.01.12.004","80.01.12.005","80.01.12.006","80.01.12.007","80.01.12.008","80.01.13.009","80.01.13.010","80.01.13.011","80.01.13.012","80.01.13.013","80.01.13.014","80.01.13.015","80.01.13.016","80.01.13.017","80.01.13.018","80.01.13.019","80.01.13.020","80.01.13.021","80.01.13.022","80.01.13.023","80.01.13.024","80.01.14.009","80.01.14.010","80.01.14.011","80.01.14.012","80.01.14.013","80.01.14.014","80.01.14.015","80.01.14.016","80.01.14.017","80.01.14.018","80.01.14.019","80.01.14.020","80.01.14.021","80.01.14.022","80.01.14.023","80.01.14.024","80.01.14.033","80.01.14.034","80.01.14.035","80.01.14.036","80.01.14.037","80.01.14.038","80.01.14.039","80.01.14.040","80.01.14.041","80.01.14.042","80.01.14.043","80.01.14.044","80.01.14.045","80.01.14.046","80.01.14.047","80.01.14.048","80.01.15.001","80.01.15.002","80.01.15.003","80.01.15.004","80.01.15.005","80.01.15.006","80.01.15.007","80.01.15.008","80.01.15.009","80.01.15.010","80.01.15.011","80.01.15.012","80.01.15.013","80.01.15.014","80.01.15.015","80.01.15.016","80.01.16.001","80.01.16.002","80.01.16.003","80.01.16.004","80.01.16.005","80.01.16.006","80.02.01.001","80.02.01.002","80.02.01.003","80.02.01.004","80.02.01.005","80.02.01.006","80.02.01.007","80.02.01.008","80.02.01.009","80.02.01.010","80.02.01.011","80.02.01.012","80.02.01.013","80.02.01.014","80.02.01.015","80.02.01.016","80.02.01.017","80.02.01.018","80.02.01.019","80.02.01.020","80.02.01.021","80.02.01.022","80.02.01.023","80.02.01.024","80.02.01.025","80.02.01.026","80.02.01.027","80.02.01.028","80.02.01.029","80.02.01.030","80.02.01.031","80.02.01.032","80.02.01.033","80.02.01.034","80.02.01.035","80.02.01.036","80.02.01.037","80.02.01.038","80.02.01.039","80.02.01.040","80.02.01.041","80.02.02.001","80.02.02.002","80.02.02.003","80.02.02.004","80.02.02.005","80.02.02.006","80.02.02.007","80.02.02.008","80.02.02.009","80.02.02.010","80.02.02.011","80.02.02.012","80.02.02.013","80.02.02.014","80.02.02.015","80.02.02.016","80.02.02.017","80.02.02.018","80.02.02.019","80.02.02.020","80.02.02.021","80.02.02.022","80.02.02.023","80.02.02.024","80.02.02.025","80.02.02.026","80.02.02.027","80.02.02.028","80.02.02.029","80.02.02.030","80.02.02.031","80.02.02.032","80.02.02.033","80.02.02.034","80.02.02.035","80.02.02.036","80.02.02.037","80.02.02.038","80.02.02.039","80.02.02.040","80.02.03.025","80.02.03.026","80.02.03.027","80.02.03.028","80.02.03.029","80.02.03.030","80.02.03.031","80.02.03.032","80.02.03.033","80.02.03.034","80.02.03.035","80.02.03.036","80.02.03.037","80.02.03.038","80.02.03.039","80.02.03.040","80.02.03.041","80.02.03.042","80.02.03.043","80.02.03.044","80.02.03.045","80.02.03.046","80.02.03.047","80.02.03.048","80.02.03.049","80.02.03.050","80.02.03.051","80.02.03.052","80.02.03.053","80.02.03.054","80.02.03.055","80.02.03.056","80.02.03.057","80.02.03.058","80.02.03.059","80.02.03.060","80.02.03.061","80.02.03.062","80.02.03.063","80.02.03.064","80.02.03.065","80.02.03.066","80.02.03.067","80.02.03.068","80.02.03.069","80.02.03.070","80.02.03.071","80.02.03.072","80.02.04.007","80.02.04.008","80.02.04.009","80.02.04.010","80.02.04.011","80.02.04.012","80.02.04.013","80.02.04.014","80.02.04.015","80.02.04.016","80.02.04.017","80.02.04.018","80.02.04.019","80.02.04.020","80.02.04.021","80.02.04.022","80.02.04.023","80.02.04.030","80.02.04.031","80.02.04.032","80.02.04.033","80.02.04.034","80.02.04.035","80.02.04.036","80.02.04.037","80.02.04.038","80.02.04.039","80.02.04.040","80.02.04.041","80.02.04.047","80.02.04.048","80.02.04.049","80.02.04.050","80.02.04.051","80.02.04.052","80.02.04.053","80.02.04.054","80.02.04.055","80.02.04.056","80.02.04.057","80.02.04.058","80.02.04.059","80.02.04.060","80.02.04.061","80.02.04.068","80.02.04.069","80.02.04.070","80.02.04.071","80.02.04.072","80.02.04.073","80.02.04.074","80.02.04.075","80.02.04.076","80.02.04.077","80.02.04.078","80.02.04.079","80.02.04.086","80.02.04.087","80.02.04.088","80.02.04.089","80.02.04.090","80.02.04.091","80.02.04.092","80.02.04.093","80.02.04.094","80.02.04.095","80.02.04.096","80.02.04.097","80.02.04.104","80.02.04.105","80.02.04.106","80.02.04.107","80.02.04.108","80.02.04.109","80.02.04.110","80.02.04.111","80.02.04.112","80.02.04.113","80.02.04.114","80.02.04.115","80.02.04.124","80.02.04.125","80.02.04.126","80.02.04.127","80.02.04.129","80.02.04.130","80.02.04.131","80.02.04.132","80.02.04.133","80.02.04.134","80.02.04.135","80.02.04.137","80.02.04.138","80.02.04.139","80.02.04.152","80.02.04.153","80.02.04.154","80.02.04.155","80.02.04.156","80.02.04.157","80.02.04.158","80.02.04.159","80.02.04.160","80.02.04.161","80.02.04.162","80.02.04.163","80.02.04.164","80.02.04.165","80.02.04.166","80.02.04.167","80.02.04.168","80.02.04.169","80.02.04.170","80.02.04.171","80.02.04.172","80.02.04.173","80.02.04.174","80.02.04.175","80.02.04.188","80.02.04.189","80.02.04.190","80.02.04.191","80.02.04.192","80.02.04.193","80.02.04.194","80.02.04.195","80.02.04.196","80.02.04.197","80.02.04.198","80.02.04.199","80.02.04.200","80.02.04.201","80.02.04.202","80.02.04.203","80.02.04.204","80.02.04.205","80.02.04.206","80.02.04.207","80.02.04.208","80.02.04.209","80.02.04.210","80.02.04.211","80.02.04.221","80.02.04.222","80.02.04.223","80.02.04.224","80.02.04.225","80.02.04.226","80.02.04.227","80.02.04.228","80.02.04.229","80.02.04.230","80.02.04.231","80.02.04.232","80.02.04.233","80.02.04.234","80.02.04.235","80.02.04.236","80.02.04.237","80.02.04.238","80.02.04.248","80.02.04.249","80.02.04.250","80.02.04.251","80.02.04.252","80.02.04.253","80.02.04.254","80.02.04.255","80.02.04.256","80.02.04.257","80.02.04.258","80.02.04.259","80.02.04.260","80.02.04.261","80.02.04.262","80.02.04.263","80.02.04.264","80.02.04.265","80.02.05.006","80.02.05.007","80.02.05.008","80.02.05.009","80.02.05.010","80.02.05.011","80.02.05.012","80.02.05.013","80.02.05.014","80.02.05.015","80.02.06.001","80.02.06.002","80.02.06.003","80.02.06.004","80.02.06.005","80.02.06.006","80.02.07.001","80.02.07.002","80.02.07.003","80.02.07.004","80.02.07.005","80.02.08.001","80.02.08.002","80.02.08.005","80.02.08.006","80.02.08.007","80.02.08.008","80.02.08.009","80.02.08.010","80.02.08.011","80.02.08.012","80.02.09.030","80.02.10.001","80.02.10.002","80.02.10.006","80.02.10.008","80.02.11.001","80.02.11.005","80.02.11.009","80.02.11.020","80.02.11.021","80.02.11.022","80.02.11.023","80.02.11.024","80.02.11.025","80.02.11.026","80.02.11.027","80.02.11.028","80.02.11.029","80.02.11.030","80.02.11.040","80.02.11.041","80.02.11.042","80.02.11.043","80.02.11.044","80.02.11.045","80.02.11.046","80.02.11.047","80.02.11.048","80.02.11.060","80.02.11.061","80.02.11.062","80.02.11.063","80.02.11.064","80.02.11.065","80.02.11.066","80.02.11.067","80.02.11.068","80.02.11.080","80.02.11.081","80.02.11.082","80.02.11.083","80.02.11.084","80.02.11.085","80.02.11.090","80.02.11.091","80.02.11.092","80.02.11.100","80.02.11.101","80.02.11.102","80.02.11.110","80.02.11.120","80.03.03.001","80.03.03.002","80.03.03.003","80.03.03.049","80.03.03.050","80.03.03.051","80.03.03.052","80.03.03.053","80.03.03.054","80.03.03.055","80.03.03.056","80.03.03.057","80.03.03.058","80.03.03.059","80.03.03.060","80.03.03.061","80.03.03.062","80.03.03.063","80.03.03.064","80.03.03.065","80.03.03.066","80.03.03.067","80.03.03.068","80.03.03.069","80.03.03.070","80.03.03.071","80.03.03.072","80.03.03.073","80.03.03.074","80.03.03.075","80.03.03.076","80.03.03.077","80.03.03.078","80.03.03.079","80.03.03.080","80.03.03.081","80.03.03.082","80.03.03.083","80.03.03.084","80.03.03.085","80.03.03.086","80.03.03.087","80.03.03.088","80.03.03.089","80.03.03.090","80.03.03.091","80.03.03.092","80.03.03.093","80.03.03.094","80.03.03.095","80.03.03.096","80.03.03.097","80.03.03.098","80.03.03.099","80.03.03.100","80.03.03.101","80.03.03.102","80.03.03.103","80.03.03.104","80.03.03.105","80.03.03.106","80.03.03.107","80.03.03.108","80.03.03.109","80.03.03.110","80.03.03.111","80.03.03.112","80.03.03.113","80.03.03.114","80.03.03.115","80.03.03.116","80.03.03.117","80.03.03.118","80.03.03.119","80.03.03.120","80.03.03.121","80.03.03.122","80.03.03.123","80.03.03.124","80.03.03.125","80.03.03.126","80.03.03.127","80.03.03.128","80.03.03.129","80.03.03.130","80.03.03.131","80.03.03.132","80.03.03.133","80.03.03.134","80.03.03.135","80.03.03.136","80.03.03.137","80.03.03.138","80.03.03.139","80.03.03.140","80.03.03.141","80.03.05.001","80.03.06.001","80.03.06.010","80.03.06.012","80.03.07.001","80.03.07.011","80.03.07.012","80.03.07.020","80.03.07.021","80.04.01.004","80.04.01.007","80.04.01.008","80.04.01.009","80.04.01.010","80.04.01.011","80.04.01.013","80.04.01.014","80.04.01.015","80.04.01.016"];

		var previousDates = getDatesBetween("2026-09-01", "2026-09-30");
		var previousDates2 = getDatesBetween("2026-09-01", "2026-09-30");
   	var query = getDateRangeQuery("2026-09-01", "2026-09-30");

		for(var i=0;i<previousDates.length;i++){
			previousDates[i] = getDateAsStringForDisplay(new Date(previousDates[i]));
		}
		for(var i=0;i<previousDates2.length;i++){
			previousDates2[i] = getDateAsStringForInputObject(new Date(previousDates2[i]));
		}
		//
   	//var nalozi = await naloziDB.find({majstor:{$in:podizvodjaci},statusNaloga:{$in:["Fakturisan","Spreman za fakturisanje","Nalog u Stambenom"]},"prijemnica.datum.datum":{$in:previousDates}}).toArray();
   	var nalozi = await naloziDB.find({majstor:"eupy8--1676039178890",statusNaloga:{$in:["Fakturisan","Spreman za fakturisanje","Nalog u Stambenom"]},"prijemnica.datum.datum":{$in:previousDates}}).toArray();
   	var nalogIds = [];
   	for(var i=0;i<nalozi.length;i++){
   		nalogIds.push(nalozi[i].broj)
   	}
   	var reversi = await magacinReversiDB.find({nalog:{$in:nalogIds}}).toArray();
   	var proizvodi = await proizvodiDB.find({}).toArray();
   	for(var i=0;i<reversi.length;i++){
   		for(var j=0;j<nalozi.length;j++){
   			if(nalozi[j].broj==reversi[i].nalog){
   				reversi[i].radnaJedinica = nalozi[j].radnaJedinica;
   			}
   		}
   	}
   	for(var i=0;i<reversi.length;i++){
   		reversi[i].iznosReversa = 0;
   		for(var j=0;j<reversi[i].zaduzenje.length;j++){
   			//reversi[i].zaduzenje[j].cenaProizvoda = 0;
   			for(var k=0;k<proizvodi.length;k++){
   				if(proizvodi[k].uniqueId==reversi[i].zaduzenje[j].uniqueId){
   					var cena = isNaN(parseFloat(proizvodi[k].price)) ? 0 : parseFloat(proizvodi[k].price);
   					reversi[i].zaduzenje[j].cenaProizvoda = cena;
   				}
   			}
   			var quantity = parseFloat(reversi[i].zaduzenje[j].quantity) || 0;
				var quantity2 = parseFloat(reversi[i].zaduzenje[j].quantity2) || 0;
   			var kolicina = quantity - quantity2;
   			reversi[i].zaduzenje[j].cena = kolicina * cena;
   			reversi[i].iznosReversa = reversi[i].iznosReversa + kolicina*cena;
   		}
   	}

		const cekiranja = await checkInMajstoraDB.find(query).toArray();
		//console.log(cekiranja)
   	var majstori = await majstoriDB.find({}).toArray();
   	for (var i = 0; i < majstori.length; i++) {
		  majstori[i].cekiranja = 0;

		  var countedDays = new Set();

		  for (var j = 0; j < cekiranja.length; j++) {
		    if (cekiranja[j].brojKartice == majstori[i].brojKartice) {
		      var dayKey = cekiranja[j].year + "-" + cekiranja[j].month + "-" + cekiranja[j].date;

		      if (!countedDays.has(dayKey)) {
		        countedDays.add(dayKey);
		        majstori[i].cekiranja++;
		      }
		    }
		  }
		}

   	var naloziTrecihLica = await naloziTrecihLicaDB.find({datumRadova:{$in:previousDates2}}).toArray();
   	var trecaLica = await trecaLicaDB.find({}).toArray();
   	for(var i=0;i<naloziTrecihLica.length;i++){
   		for(var j=0;j<trecaLica.length;j++){
   			if(naloziTrecihLica[i].treceLice==trecaLica[j].uniqueId){
   				naloziTrecihLica[i].treceLiceNaziv = trecaLica[j].naziv;
   			}
   		}
   	}

   	naloziTrecihLica.sort((a, b) => {
		  const treceA = (a.treceLiceNaziv || "").localeCompare(b.treceLiceNaziv || "", "sr");
		  if (treceA !== 0) return treceA;

		  return (a.statusNaloga || "").localeCompare(b.statusNaloga || "", "sr");
		});
   	for(var i=0;i<naloziTrecihLica.length;i++){
   		naloziTrecihLica[i].region = "BEOGRAD";
   		var nalog = naloziTrecihLica[i];
   		console.log(nalog.treceLiceNaziv);
   		console.log(nalog.datumRadova);
   		console.log(nalog.opisNaloga);
   		console.log(brojSaRazmacima(nalog.ukupanIznos))
   		console.log(nalog.statusNaloga)
   		console.log("------------")
   		for(var j=0;j<majstori.length;j++){
   			if(naloziTrecihLica[i].majstor==majstori[j].uniqueId){
   				naloziTrecihLica[i].region=majstori[j].region;
   			}
   		}
   	}

		var opseg = radneJedinice;
		var json = {};
		json.trecaLica = 0;
		json.trecaLicaBroj = 0;
		json.ekipe = 0;
		json.konstatacija = 0;
		json.konstatacijaBroj = 0;
		json.woma = 0;
		json.womaBroj = 0;
		json.crpljenje = 0;
		json.crpljenjeBroj = 0;
		json.rucnokopanje = 0;
		json.rucnokopanjeBroj = 0;
		json.bager = 0;
		json.bagerBroj = 0;
		json.odgusenja = 0;
		json.odgusenjaBroj = 0;
		json.finalizacija = 0;
		json.finalizacijaBroj = 0;
		json.zamene = 0;
		json.zameneBroj = 0;
		json.nalog010 = 0;
		json.nalog010Iznos = 0;
		json.nalog1030 = 0;
		json.nalog1030Iznos = 0;
		json.nalog3060 = 0;
		json.nalog3060Iznos = 0;
		json.nalog60100 = 0;
		json.nalog60100Iznos = 0;
		json.nalog100150 = 0;
		json.nalog100150Iznos = 0;
		json.nalog150250 = 0;
		json.nalog150250Iznos = 0;
		json.nalog250 = 0;
		json.nalog250Iznos = 0;
		json.ukupno = 0;
		json.ukupnoNaloga = 0;

		handleData(opseg,json,"BEOGRAD");
   	fs.writeFileSync("merso.json",JSON.stringify(json),{encoding:"utf8"})
		logResults("BEOGRAD",json)
		
		/*handleData(zapad,json,"ZAPAD")
   	fs.writeFileSync("zapad.json",JSON.stringify(json),{encoding:"utf8"})
		
		logResults("ZAPAD",json)
		handleData(istok,json,"ISTOK");

   	fs.writeFileSync("istok.json",JSON.stringify(json),{encoding:"utf8"})
		logResults("ISTOK",json)*/


		//STATISTIKA ZA PODCAST
		/*var godina = "2025";
   	var nalozi = await naloziDB.find({statusNaloga:"Fakturisan","prijemnica.datum.datum":{$regex:"."+godina}}).toArray()

    var sifraKonstatacija 	=	["80.04.01.002","80.04.01.005"];
		var sifraWoma						= ["80.02.09.003","80.02.09.004","80.02.09.020","80.02.09.021","80.02.09.022","80.02.09.023","80.02.09.024","80.02.09.025","80.02.09.026","80.02.09.027","80.02.09.028","80.02.09.029","80.04.01.006","80.02.09.031"];
		var sifraCrpljenje   		= ["80.02.09.007","80.02.09.008","80.02.09.009","80.02.09.010","80.02.09.011","80.02.09.012","80.02.09.013","80.02.09.014","80.02.09.015","80.02.09.016","80.02.09.017","80.02.09.018","80.04.01.012"];
		var sifraKopanje 				= ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.004","80.03.01.005","80.03.01.006","80.03.01.007","80.03.01.008","80.03.01.009","80.03.01.010","80.03.01.011","80.03.01.012","80.03.01.013","80.03.01.014","80.03.01.015","80.03.01.016","80.03.01.017","80.03.01.018","80.03.01.025","80.03.01.028","80.03.04.001","80.03.04.002","80.03.04.003","80.03.04.004","80.03.04.005","80.03.04.006","80.03.04.007","80.03.04.008","80.03.04.009","80.03.04.010","80.03.04.011","80.03.04.012","80.03.04.013","80.03.08.001","80.03.08.005","80.03.08.006","80.03.08.008","80.03.08.011"];
		var sifraBager 					= ["80.03.01.019","80.03.01.020","80.03.01.021","80.03.01.022","80.03.01.023","80.03.01.024","80.03.01.026","80.03.01.027","80.03.01.029","80.03.01.030","80.03.04.014","80.03.04.015","80.03.04.023","80.03.04.024","80.03.04.028","80.03.04.030","80.03.04.032","80.03.04.037","80.03.04.038"];
		var sifraOdgusenja 			= ["80.02.09.001","80.02.09.002","80.02.09.005","80.02.09.006","80.02.10.003","80.02.10.004","80.02.10.005","80.02.10.007"];
		var sifraFinalizacija 	= ["80.03.02.001","80.03.02.002","80.03.02.003","80.03.02.004","80.03.02.005","80.03.02.006","80.03.02.007","80.03.02.008","80.03.02.009","80.03.02.010","80.03.02.011","80.03.02.012","80.03.02.013","80.03.02.014","80.03.02.015","80.03.02.016","80.03.03.004","80.03.03.005","80.03.03.006","80.03.03.007","80.03.03.008","80.03.03.009","80.03.03.010","80.03.03.011","80.03.03.012","80.03.03.013","80.03.03.014","80.03.03.015","80.03.03.016","80.03.03.017","80.03.03.018","80.03.03.019","80.03.03.020","80.03.03.021","80.03.03.022","80.03.03.023","80.03.03.024","80.03.03.025","80.03.03.026","80.03.03.027","80.03.03.028","80.03.03.029","80.03.03.030","80.03.03.031","80.03.03.032","80.03.03.033","80.03.03.034","80.03.03.035","80.03.03.036","80.03.03.037","80.03.03.038","80.03.03.039","80.03.03.040","80.03.03.041","80.03.03.042","80.03.03.043","80.03.03.044","80.03.03.045","80.03.03.046","80.03.03.047","80.03.03.048","80.03.03.142","80.03.04.016","80.03.04.017","80.03.04.018","80.03.04.019","80.03.04.020","80.03.04.021","80.03.04.022","80.03.04.025","80.03.04.026","80.03.04.027","80.03.04.029","80.03.04.031","80.03.04.033","80.03.04.034","80.03.04.035","80.03.04.036","80.03.05.002","80.03.05.003","80.03.05.004","80.03.05.005","80.03.05.006","80.03.05.007","80.03.05.008","80.03.05.009","80.03.05.010","80.03.05.011","80.03.05.012","80.03.05.013","80.03.06.002","80.03.06.003","80.03.06.004","80.03.06.005","80.03.06.006","80.03.06.007","80.03.06.011","80.03.06.013","80.03.06.014","80.03.07.002","80.03.07.003","80.03.07.004","80.03.07.005","80.03.07.006","80.03.07.007","80.03.07.008","80.03.07.009","80.03.07.010","80.03.07.013","80.03.07.014","80.03.07.015","80.03.07.016","80.03.07.017","80.03.07.018","80.03.07.019","80.03.07.022","80.03.07.023","80.03.08.002","80.03.08.003","80.03.08.004","80.03.08.007","80.03.08.009","80.03.08.010","80.03.08.012","80.03.08.013","80.03.09.001","80.03.09.002","80.03.09.003","80.03.09.004","80.03.09.005","80.03.09.006","80.03.09.007","80.03.09.008","80.03.09.009","80.04.01.001","80.04.01.003"];
		var sifraZamene 				= ["80.01.01.017","80.01.01.018","80.01.01.019","80.01.01.020","80.01.01.021","80.01.01.022","80.01.01.023","80.01.01.024","80.01.01.025","80.01.01.026","80.01.01.027","80.01.01.028","80.01.01.029","80.01.01.030","80.01.01.031","80.01.01.032","80.01.01.033","80.01.01.034","80.01.01.035","80.01.01.036","80.01.01.037","80.01.01.038","80.01.01.039","80.01.01.040","80.01.01.041","80.01.01.042","80.01.01.043","80.01.01.044","80.01.01.045","80.01.01.046","80.01.01.047","80.01.01.048","80.01.02.009","80.01.02.010","80.01.02.011","80.01.02.012","80.01.02.013","80.01.02.014","80.01.02.015","80.01.02.016","80.01.02.017","80.01.02.018","80.01.02.019","80.01.02.020","80.01.02.021","80.01.02.022","80.01.02.023","80.01.02.024","80.01.02.036","80.01.02.037","80.01.02.038","80.01.02.039","80.01.02.040","80.01.02.041","80.01.02.042","80.01.02.043","80.01.02.044","80.01.02.045","80.01.02.046","80.01.02.047","80.01.02.048","80.01.02.049","80.01.02.050","80.01.02.051","80.01.02.064","80.01.02.065","80.01.02.066","80.01.02.067","80.01.02.068","80.01.02.069","80.01.02.070","80.01.02.071","80.01.02.072","80.01.02.073","80.01.02.074","80.01.02.075","80.01.02.076","80.01.02.077","80.01.02.078","80.01.02.079","80.01.02.093","80.01.02.094","80.01.02.095","80.01.02.096","80.01.02.097","80.01.02.098","80.01.02.099","80.01.02.100","80.01.02.101","80.01.02.102","80.01.02.103","80.01.02.104","80.01.02.105","80.01.02.106","80.01.02.107","80.01.02.108","80.01.02.139","80.01.02.140","80.01.02.141","80.01.02.142","80.01.02.143","80.01.02.144","80.01.02.145","80.01.02.146","80.01.02.147","80.01.02.148","80.01.02.149","80.01.02.150","80.01.02.151","80.01.02.152","80.01.02.153","80.01.02.154","80.01.02.155","80.01.02.156","80.01.02.157","80.01.02.158","80.01.02.159","80.01.02.160","80.01.02.161","80.01.02.162","80.01.02.163","80.01.02.164","80.01.02.165","80.01.02.166","80.01.02.167","80.01.02.168","80.01.02.169","80.01.02.170","80.01.02.171","80.01.02.172","80.01.02.173","80.01.02.174","80.01.02.175","80.01.02.176","80.01.02.177","80.01.02.178","80.01.02.179","80.01.02.180","80.01.02.181","80.01.02.182","80.01.02.183","80.01.02.184","80.01.02.185","80.01.02.186","80.01.02.187","80.01.02.188","80.01.02.202","80.01.02.203","80.01.02.204","80.01.02.205","80.01.02.206","80.01.02.207","80.01.02.208","80.01.02.209","80.01.02.210","80.01.02.211","80.01.02.212","80.01.02.213","80.01.02.214","80.01.02.215","80.01.02.216","80.01.02.217","80.01.03.001","80.01.03.002","80.01.03.003","80.01.03.004","80.01.03.005","80.01.03.006","80.01.03.007","80.01.03.008","80.01.03.009","80.01.03.010","80.01.03.011","80.01.03.012","80.01.03.013","80.01.03.014","80.01.03.015","80.01.03.016","80.01.04.001","80.01.04.002","80.01.04.003","80.01.04.004","80.01.04.005","80.01.04.006","80.01.04.007","80.01.04.008","80.01.04.009","80.01.05.009","80.01.05.010","80.01.05.011","80.01.05.012","80.01.05.013","80.01.05.014","80.01.05.015","80.01.05.016","80.01.05.017","80.01.05.018","80.01.05.019","80.01.05.020","80.01.05.021","80.01.05.022","80.01.05.023","80.01.05.024","80.01.05.033","80.01.05.034","80.01.05.035","80.01.05.036","80.01.05.037","80.01.05.038","80.01.05.039","80.01.05.040","80.01.05.041","80.01.05.042","80.01.05.043","80.01.05.044","80.01.05.045","80.01.05.046","80.01.05.047","80.01.05.048","80.01.05.065","80.01.05.066","80.01.05.067","80.01.05.068","80.01.05.069","80.01.05.070","80.01.05.071","80.01.05.072","80.01.05.073","80.01.05.074","80.01.05.075","80.01.05.076","80.01.05.077","80.01.05.078","80.01.05.079","80.01.05.080","80.01.05.081","80.01.05.082","80.01.05.083","80.01.05.084","80.01.05.085","80.01.05.086","80.01.05.087","80.01.05.088","80.01.05.089","80.01.05.090","80.01.05.091","80.01.05.092","80.01.05.093","80.01.05.094","80.01.05.095","80.01.05.096","80.01.06.009","80.01.06.010","80.01.06.011","80.01.06.012","80.01.06.013","80.01.06.014","80.01.06.015","80.01.06.016","80.01.06.017","80.01.06.018","80.01.06.019","80.01.06.020","80.01.06.021","80.01.06.022","80.01.06.023","80.01.06.024","80.01.06.041","80.01.06.042","80.01.06.043","80.01.06.044","80.01.06.045","80.01.06.046","80.01.06.047","80.01.06.048","80.01.06.049","80.01.06.050","80.01.06.051","80.01.06.052","80.01.06.053","80.01.06.054","80.01.06.055","80.01.06.056","80.01.07.009","80.01.07.010","80.01.07.011","80.01.07.012","80.01.07.013","80.01.07.014","80.01.07.015","80.01.07.016","80.01.07.017","80.01.07.018","80.01.07.019","80.01.07.020","80.01.07.021","80.01.07.022","80.01.07.023","80.01.07.024","80.01.08.009","80.01.08.010","80.01.08.011","80.01.08.012","80.01.08.013","80.01.08.014","80.01.08.015","80.01.08.016","80.01.08.017","80.01.08.018","80.01.08.019","80.01.08.020","80.01.08.021","80.01.08.022","80.01.08.023","80.01.08.024","80.01.08.033","80.01.08.034","80.01.08.035","80.01.08.036","80.01.08.037","80.01.08.038","80.01.08.039","80.01.08.040","80.01.08.041","80.01.08.042","80.01.08.043","80.01.08.044","80.01.08.045","80.01.08.046","80.01.08.047","80.01.08.048","80.01.08.057","80.01.08.058","80.01.08.059","80.01.08.065","80.01.08.066","80.01.08.067","80.01.08.081","80.01.08.082","80.01.08.083","80.01.08.084","80.01.08.085","80.01.08.086","80.01.08.087","80.01.08.088","80.01.08.089","80.01.08.090","80.01.08.091","80.01.08.092","80.01.08.093","80.01.08.094","80.01.08.095","80.01.08.096","80.01.08.105","80.01.08.106","80.01.08.107","80.01.08.108","80.01.08.109","80.01.08.110","80.01.08.111","80.01.08.112","80.01.08.113","80.01.08.114","80.01.08.115","80.01.08.116","80.01.08.117","80.01.08.118","80.01.08.119","80.01.08.120","80.01.08.129","80.01.08.130","80.01.08.131","80.01.08.132","80.01.08.133","80.01.08.134","80.01.08.135","80.01.08.136","80.01.08.137","80.01.08.138","80.01.08.139","80.01.08.140","80.01.08.141","80.01.08.142","80.01.08.143","80.01.08.144","80.01.08.153","80.01.08.154","80.01.08.155","80.01.08.161","80.01.08.162","80.01.08.163","80.01.08.178","80.01.08.179","80.01.08.180","80.01.08.181","80.01.08.182","80.01.08.183","80.01.08.184","80.01.08.186","80.01.08.187","80.01.08.188","80.01.08.189","80.01.08.190","80.01.08.191","80.01.08.192","80.01.08.201","80.01.08.202","80.01.08.203","80.01.08.204","80.01.08.205","80.01.08.206","80.01.08.207","80.01.08.208","80.01.08.209","80.01.08.210","80.01.08.211","80.01.08.212","80.01.08.213","80.01.08.214","80.01.08.215","80.01.08.216","80.01.09.009","80.01.09.010","80.01.09.011","80.01.09.012","80.01.09.013","80.01.09.014","80.01.09.015","80.01.09.016","80.01.09.017","80.01.09.018","80.01.09.019","80.01.09.020","80.01.09.021","80.01.09.022","80.01.09.023","80.01.09.024","80.01.10.009","80.01.10.010","80.01.10.011","80.01.10.012","80.01.10.013","80.01.10.014","80.01.10.015","80.01.10.016","80.01.10.017","80.01.10.018","80.01.10.019","80.01.10.020","80.01.10.021","80.01.10.022","80.01.10.023","80.01.10.024","80.01.11.001","80.01.11.002","80.01.11.003","80.01.11.004","80.01.11.005","80.01.11.006","80.01.11.007","80.01.11.008","80.01.11.009","80.01.11.010","80.01.11.011","80.01.11.012","80.01.11.013","80.01.11.014","80.01.11.015","80.01.11.016","80.01.11.017","80.01.11.018","80.01.11.019","80.01.11.020","80.01.11.021","80.01.11.022","80.01.11.023","80.01.11.024","80.01.12.001","80.01.12.002","80.01.12.003","80.01.12.004","80.01.12.005","80.01.12.006","80.01.12.007","80.01.12.008","80.01.13.009","80.01.13.010","80.01.13.011","80.01.13.012","80.01.13.013","80.01.13.014","80.01.13.015","80.01.13.016","80.01.13.017","80.01.13.018","80.01.13.019","80.01.13.020","80.01.13.021","80.01.13.022","80.01.13.023","80.01.13.024","80.01.14.009","80.01.14.010","80.01.14.011","80.01.14.012","80.01.14.013","80.01.14.014","80.01.14.015","80.01.14.016","80.01.14.017","80.01.14.018","80.01.14.019","80.01.14.020","80.01.14.021","80.01.14.022","80.01.14.023","80.01.14.024","80.01.14.033","80.01.14.034","80.01.14.035","80.01.14.036","80.01.14.037","80.01.14.038","80.01.14.039","80.01.14.040","80.01.14.041","80.01.14.042","80.01.14.043","80.01.14.044","80.01.14.045","80.01.14.046","80.01.14.047","80.01.14.048","80.01.15.001","80.01.15.002","80.01.15.003","80.01.15.004","80.01.15.005","80.01.15.006","80.01.15.007","80.01.15.008","80.01.15.009","80.01.15.010","80.01.15.011","80.01.15.012","80.01.15.013","80.01.15.014","80.01.15.015","80.01.15.016","80.01.16.001","80.01.16.002","80.01.16.003","80.01.16.004","80.01.16.005","80.01.16.006","80.02.01.001","80.02.01.002","80.02.01.003","80.02.01.004","80.02.01.005","80.02.01.006","80.02.01.007","80.02.01.008","80.02.01.009","80.02.01.010","80.02.01.011","80.02.01.012","80.02.01.013","80.02.01.014","80.02.01.015","80.02.01.016","80.02.01.017","80.02.01.018","80.02.01.019","80.02.01.020","80.02.01.021","80.02.01.022","80.02.01.023","80.02.01.024","80.02.01.025","80.02.01.026","80.02.01.027","80.02.01.028","80.02.01.029","80.02.01.030","80.02.01.031","80.02.01.032","80.02.01.033","80.02.01.034","80.02.01.035","80.02.01.036","80.02.01.037","80.02.01.038","80.02.01.039","80.02.01.040","80.02.01.041","80.02.02.001","80.02.02.002","80.02.02.003","80.02.02.004","80.02.02.005","80.02.02.006","80.02.02.007","80.02.02.008","80.02.02.009","80.02.02.010","80.02.02.011","80.02.02.012","80.02.02.013","80.02.02.014","80.02.02.015","80.02.02.016","80.02.02.017","80.02.02.018","80.02.02.019","80.02.02.020","80.02.02.021","80.02.02.022","80.02.02.023","80.02.02.024","80.02.02.025","80.02.02.026","80.02.02.027","80.02.02.028","80.02.02.029","80.02.02.030","80.02.02.031","80.02.02.032","80.02.02.033","80.02.02.034","80.02.02.035","80.02.02.036","80.02.02.037","80.02.02.038","80.02.02.039","80.02.02.040","80.02.03.025","80.02.03.026","80.02.03.027","80.02.03.028","80.02.03.029","80.02.03.030","80.02.03.031","80.02.03.032","80.02.03.033","80.02.03.034","80.02.03.035","80.02.03.036","80.02.03.037","80.02.03.038","80.02.03.039","80.02.03.040","80.02.03.041","80.02.03.042","80.02.03.043","80.02.03.044","80.02.03.045","80.02.03.046","80.02.03.047","80.02.03.048","80.02.03.049","80.02.03.050","80.02.03.051","80.02.03.052","80.02.03.053","80.02.03.054","80.02.03.055","80.02.03.056","80.02.03.057","80.02.03.058","80.02.03.059","80.02.03.060","80.02.03.061","80.02.03.062","80.02.03.063","80.02.03.064","80.02.03.065","80.02.03.066","80.02.03.067","80.02.03.068","80.02.03.069","80.02.03.070","80.02.03.071","80.02.03.072","80.02.04.007","80.02.04.008","80.02.04.009","80.02.04.010","80.02.04.011","80.02.04.012","80.02.04.013","80.02.04.014","80.02.04.015","80.02.04.016","80.02.04.017","80.02.04.018","80.02.04.019","80.02.04.020","80.02.04.021","80.02.04.022","80.02.04.023","80.02.04.030","80.02.04.031","80.02.04.032","80.02.04.033","80.02.04.034","80.02.04.035","80.02.04.036","80.02.04.037","80.02.04.038","80.02.04.039","80.02.04.040","80.02.04.041","80.02.04.047","80.02.04.048","80.02.04.049","80.02.04.050","80.02.04.051","80.02.04.052","80.02.04.053","80.02.04.054","80.02.04.055","80.02.04.056","80.02.04.057","80.02.04.058","80.02.04.059","80.02.04.060","80.02.04.061","80.02.04.068","80.02.04.069","80.02.04.070","80.02.04.071","80.02.04.072","80.02.04.073","80.02.04.074","80.02.04.075","80.02.04.076","80.02.04.077","80.02.04.078","80.02.04.079","80.02.04.086","80.02.04.087","80.02.04.088","80.02.04.089","80.02.04.090","80.02.04.091","80.02.04.092","80.02.04.093","80.02.04.094","80.02.04.095","80.02.04.096","80.02.04.097","80.02.04.104","80.02.04.105","80.02.04.106","80.02.04.107","80.02.04.108","80.02.04.109","80.02.04.110","80.02.04.111","80.02.04.112","80.02.04.113","80.02.04.114","80.02.04.115","80.02.04.124","80.02.04.125","80.02.04.126","80.02.04.127","80.02.04.129","80.02.04.130","80.02.04.131","80.02.04.132","80.02.04.133","80.02.04.134","80.02.04.135","80.02.04.137","80.02.04.138","80.02.04.139","80.02.04.152","80.02.04.153","80.02.04.154","80.02.04.155","80.02.04.156","80.02.04.157","80.02.04.158","80.02.04.159","80.02.04.160","80.02.04.161","80.02.04.162","80.02.04.163","80.02.04.164","80.02.04.165","80.02.04.166","80.02.04.167","80.02.04.168","80.02.04.169","80.02.04.170","80.02.04.171","80.02.04.172","80.02.04.173","80.02.04.174","80.02.04.175","80.02.04.188","80.02.04.189","80.02.04.190","80.02.04.191","80.02.04.192","80.02.04.193","80.02.04.194","80.02.04.195","80.02.04.196","80.02.04.197","80.02.04.198","80.02.04.199","80.02.04.200","80.02.04.201","80.02.04.202","80.02.04.203","80.02.04.204","80.02.04.205","80.02.04.206","80.02.04.207","80.02.04.208","80.02.04.209","80.02.04.210","80.02.04.211","80.02.04.221","80.02.04.222","80.02.04.223","80.02.04.224","80.02.04.225","80.02.04.226","80.02.04.227","80.02.04.228","80.02.04.229","80.02.04.230","80.02.04.231","80.02.04.232","80.02.04.233","80.02.04.234","80.02.04.235","80.02.04.236","80.02.04.237","80.02.04.238","80.02.04.248","80.02.04.249","80.02.04.250","80.02.04.251","80.02.04.252","80.02.04.253","80.02.04.254","80.02.04.255","80.02.04.256","80.02.04.257","80.02.04.258","80.02.04.259","80.02.04.260","80.02.04.261","80.02.04.262","80.02.04.263","80.02.04.264","80.02.04.265","80.02.05.006","80.02.05.007","80.02.05.008","80.02.05.009","80.02.05.010","80.02.05.011","80.02.05.012","80.02.05.013","80.02.05.014","80.02.05.015","80.02.06.001","80.02.06.002","80.02.06.003","80.02.06.004","80.02.06.005","80.02.06.006","80.02.07.001","80.02.07.002","80.02.07.003","80.02.07.004","80.02.07.005","80.02.08.001","80.02.08.002","80.02.08.005","80.02.08.006","80.02.08.007","80.02.08.008","80.02.08.009","80.02.08.010","80.02.08.011","80.02.08.012","80.02.09.030","80.02.10.001","80.02.10.002","80.02.10.006","80.02.10.008","80.02.11.001","80.02.11.005","80.02.11.009","80.02.11.020","80.02.11.021","80.02.11.022","80.02.11.023","80.02.11.024","80.02.11.025","80.02.11.026","80.02.11.027","80.02.11.028","80.02.11.029","80.02.11.030","80.02.11.040","80.02.11.041","80.02.11.042","80.02.11.043","80.02.11.044","80.02.11.045","80.02.11.046","80.02.11.047","80.02.11.048","80.02.11.060","80.02.11.061","80.02.11.062","80.02.11.063","80.02.11.064","80.02.11.065","80.02.11.066","80.02.11.067","80.02.11.068","80.02.11.080","80.02.11.081","80.02.11.082","80.02.11.083","80.02.11.084","80.02.11.085","80.02.11.090","80.02.11.091","80.02.11.092","80.02.11.100","80.02.11.101","80.02.11.102","80.02.11.110","80.02.11.120","80.03.03.001","80.03.03.002","80.03.03.003","80.03.03.049","80.03.03.050","80.03.03.051","80.03.03.052","80.03.03.053","80.03.03.054","80.03.03.055","80.03.03.056","80.03.03.057","80.03.03.058","80.03.03.059","80.03.03.060","80.03.03.061","80.03.03.062","80.03.03.063","80.03.03.064","80.03.03.065","80.03.03.066","80.03.03.067","80.03.03.068","80.03.03.069","80.03.03.070","80.03.03.071","80.03.03.072","80.03.03.073","80.03.03.074","80.03.03.075","80.03.03.076","80.03.03.077","80.03.03.078","80.03.03.079","80.03.03.080","80.03.03.081","80.03.03.082","80.03.03.083","80.03.03.084","80.03.03.085","80.03.03.086","80.03.03.087","80.03.03.088","80.03.03.089","80.03.03.090","80.03.03.091","80.03.03.092","80.03.03.093","80.03.03.094","80.03.03.095","80.03.03.096","80.03.03.097","80.03.03.098","80.03.03.099","80.03.03.100","80.03.03.101","80.03.03.102","80.03.03.103","80.03.03.104","80.03.03.105","80.03.03.106","80.03.03.107","80.03.03.108","80.03.03.109","80.03.03.110","80.03.03.111","80.03.03.112","80.03.03.113","80.03.03.114","80.03.03.115","80.03.03.116","80.03.03.117","80.03.03.118","80.03.03.119","80.03.03.120","80.03.03.121","80.03.03.122","80.03.03.123","80.03.03.124","80.03.03.125","80.03.03.126","80.03.03.127","80.03.03.128","80.03.03.129","80.03.03.130","80.03.03.131","80.03.03.132","80.03.03.133","80.03.03.134","80.03.03.135","80.03.03.136","80.03.03.137","80.03.03.138","80.03.03.139","80.03.03.140","80.03.03.141","80.03.05.001","80.03.06.001","80.03.06.010","80.03.06.012","80.03.07.001","80.03.07.011","80.03.07.012","80.03.07.020","80.03.07.021","80.04.01.004","80.04.01.007","80.04.01.008","80.04.01.009","80.04.01.010","80.04.01.011","80.04.01.013","80.04.01.014","80.04.01.015","80.04.01.016"];


		var opseg = radneJedinice;
		var json = {};
		json.konstatacijaBroj = 0;
		json.womaBroj = 0;
		json.crpljenjeBroj = 0;
		json.rucnokopanjeBroj = 0;
		json.bagerBroj = 0;
		json.odgusenjaBroj = 0;
		json.finalizacijaBroj = 0;
		json.zameneBroj = 0;
		json.ukupnoNaloga = nalozi.length;
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraKonstatacija.indexOf(nalozi[i].obracun[j].code)>=0){
					json.konstatacijaBroj++;
					break;
				}
			}
		}
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraWoma.indexOf(nalozi[i].obracun[j].code)>=0){
					json.womaBroj++;
					break;
				}
			}
		}
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraCrpljenje.indexOf(nalozi[i].obracun[j].code)>=0){
					json.crpljenjeBroj++;
					break;
				}
			}
		}
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraKopanje.indexOf(nalozi[i].obracun[j].code)>=0){
					json.rucnokopanjeBroj++;
					break;
				}
			}
		}
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraBager.indexOf(nalozi[i].obracun[j].code)>=0){
					json.bagerBroj++;
					break;
				}
			}
		}
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraOdgusenja.indexOf(nalozi[i].obracun[j].code)>=0){
					json.odgusenjaBroj++;
					break;
				}
			}
		}
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraFinalizacija.indexOf(nalozi[i].obracun[j].code)>=0){
					json.finalizacijaBroj++;
					break;
				}
			}
		}
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
					json.zameneBroj++;
					break;
				}
			}
		}


		console.log("UKUPNO")
		console.log("  Naloga: "+json.ukupnoNaloga)
		console.log("  Zagusenja: "+json.odgusenjaBroj)
		console.log("  Crpljenje: "+json.crpljenjeBroj)
		console.log("  Vome: "+json.womaBroj)
		console.log("  Rovovi: "+json.bagerBroj)
		console.log("  Kopanje: "+json.rucnokopanjeBroj)
		console.log("  Finalizacija: "+json.finalizacijaBroj)
		console.log("  Zamene: "+json.zameneBroj)*/

		/*var godina = "2024";
   	var nalozi = await nalozi2024DB.find({statusNaloga:"Fakturisan","prijemnica.datum.datum":{$regex:"."+godina}}).toArray()

    var sifraKonstatacija 	=	["80.04.01.002","80.04.01.004","80.04.01.005","80.04.01.006"];
		var sifraWoma						= ["80.02.09.020","80.02.09.021","80.02.09.022","80.02.09.023","80.02.09.024"];;
		var sifraCrpljenje 			= ["80.02.09.007", "80.02.09.008", "80.02.09.009", "80.02.09.010", "80.02.09.011", "80.02.09.012", "80.02.09.013", "80.02.09.014", "80.02.09.015", "80.02.09.016", "80.02.09.017", "80.02.09.018", "80.02.09.019", "80.02.09.025", "80.02.09.026", "80.02.09.027", "80.02.09.028", "80.02.09.029"];
		var sifraKopanje 				= ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.004","80.03.01.005","80.03.01.006","80.03.01.007","80.03.01.008","80.03.01.009","80.03.01.010","80.03.01.011","80.03.01.012","80.03.01.013","80.03.01.014","80.03.01.015","80.03.01.016","80.03.01.017","80.03.01.018","80.03.01.028"];
		var sifraBager					= ["80.03.01.019", "80.03.01.020", "80.03.01.021", "80.03.01.022", "80.03.01.023", "80.03.01.024"];
		var sifraOdgusenja 			= ["80.02.09.001","80.02.09.002","80.02.09.003","80.02.09.004","80.02.09.005"];
		var sifraFinalizacija 	= ["80.03.01.025","80.03.01.026","80.03.01.027","80.03.02.001","80.03.02.002","80.03.02.003","80.03.02.004","80.03.02.005","80.03.02.006","80.03.02.007","80.03.02.008","80.03.02.009","80.03.02.010","80.03.02.011","80.03.02.012","80.03.02.013","80.03.02.014","80.03.02.015","80.03.02.016","80.03.03.001","80.03.03.002","80.03.03.003","80.03.03.004","80.03.03.005","80.03.03.006","80.03.03.007","80.03.03.008","80.03.03.009","80.03.03.014","80.03.03.015","80.03.03.016","80.03.03.017","80.03.03.018","80.03.03.019","80.03.03.020","80.03.03.021","80.03.03.022","80.03.03.023","80.03.03.024","80.03.03.025","80.03.03.026","80.03.03.027","80.03.03.028","80.03.03.029","80.03.03.030","80.03.03.031","80.03.03.032","80.03.03.033","80.03.03.034","80.03.03.035","80.03.03.036","80.03.03.037","80.03.03.038","80.03.03.039","80.03.03.040","80.03.03.041","80.03.03.042","80.03.03.043","80.03.03.044","80.03.03.045","80.03.03.046","80.03.03.047","80.03.03.048","80.03.03.049","80.03.03.050","80.03.03.051","80.03.03.052","80.03.03.053","80.03.03.054","80.03.03.055","80.03.03.056","80.03.03.057","80.03.03.058","80.03.03.059","80.03.03.060","80.03.03.061","80.03.03.062","80.03.03.063","80.03.03.064","80.03.03.065","80.03.03.066","80.03.03.067","80.03.03.068","80.03.03.069","80.03.03.070","80.03.03.071","80.03.03.072","80.03.03.073","80.03.03.074","80.03.03.075","80.03.03.076","80.03.03.077","80.03.03.078","80.03.03.079","80.03.03.080","80.03.03.081","80.03.03.082","80.03.03.083","80.03.03.084","80.03.03.085","80.03.03.086","80.03.03.087","80.03.03.088","80.03.03.089","80.03.03.090","80.03.03.091","80.03.03.092","80.03.03.093","80.03.03.094","80.03.03.095","80.03.03.096","80.03.03.097","80.03.03.098","80.03.03.099","80.03.03.100","80.03.03.101","80.03.03.102","80.03.03.103","80.03.03.104","80.03.03.105","80.03.03.106","80.03.03.107","80.03.03.108","80.03.03.109","80.03.03.110","80.03.03.111","80.03.03.112","80.03.03.113","80.03.03.114","80.03.03.115","80.03.03.116","80.03.03.117","80.03.03.118","80.03.03.119","80.03.03.120","80.03.03.121","80.03.03.122","80.03.03.123","80.03.03.124","80.03.03.125","80.03.03.126","80.03.03.127","80.03.03.128","80.03.03.129","80.03.03.130","80.03.03.131","80.03.03.132","80.03.03.133","80.03.03.134","80.03.03.135","80.03.03.136","80.03.03.137","80.03.03.138","80.03.04.001","80.03.04.002","80.03.04.003","80.03.04.004","80.03.04.005","80.03.04.006","80.03.04.007","80.03.04.008","80.03.04.009","80.03.04.010","80.03.04.011","80.03.04.012","80.03.04.013","80.03.04.014","80.03.04.015","80.03.04.016","80.03.04.017","80.03.04.018","80.03.04.019","80.03.04.020","80.03.04.021","80.03.04.022","80.03.04.023","80.03.04.024","80.03.04.025","80.03.04.026","80.03.04.027","80.03.04.028","80.03.04.029","80.03.04.030","80.03.04.031","80.03.04.032","80.03.04.033","80.03.04.034","80.03.04.035","80.03.05.001","80.03.05.002","80.03.05.003","80.03.05.004","80.03.05.005","80.03.05.006","80.03.05.007","80.03.05.008","80.03.05.009","80.03.05.010","80.03.05.011","80.03.05.012","80.03.05.013","80.03.06.001","80.03.06.002","80.03.06.003","80.03.06.004","80.03.06.005","80.03.06.006","80.03.06.007","80.03.06.008","80.03.06.009","80.03.06.010","80.03.06.011","80.03.06.012","80.03.06.013","80.03.06.014","80.03.07.001","80.03.07.002","80.03.07.003","80.03.07.004","80.03.07.005","80.03.07.006","80.03.07.007","80.03.07.008","80.03.07.009","80.03.07.010","80.03.07.011","80.03.07.012","80.03.07.013","80.03.07.014","80.03.07.015","80.03.07.016","80.03.07.017","80.03.07.018","80.03.07.019","80.03.07.020","80.03.07.021","80.03.07.022","80.03.07.023","80.03.08.001","80.03.08.002","80.03.08.003","80.03.08.004","80.03.08.005","80.03.08.006","80.03.08.007","80.03.08.008","80.03.08.009","80.03.08.010","80.03.08.011","80.03.08.012","80.03.08.013","80.03.09.001","80.03.09.002","80.03.09.003","80.03.09.004","80.03.09.005","80.03.09.006","80.03.09.007","80.03.09.008","80.03.09.009","80.04.01.001","80.04.01.003","80.04.01.007"];
		var sifraZamene 				= ["80.01.01.001","80.01.01.002","80.01.01.003","80.01.01.004","80.01.01.005","80.01.01.006","80.01.01.007","80.01.01.008","80.01.01.009","80.01.01.010","80.01.01.011","80.01.01.012","80.01.01.013","80.01.01.014","80.01.01.015","80.01.01.016","80.01.02.001","80.01.02.002","80.01.02.003","80.01.02.004","80.01.02.005","80.01.02.006","80.01.02.007","80.01.02.008","80.01.02.029","80.01.02.030","80.01.02.031","80.01.02.032","80.01.02.033","80.01.02.034","80.01.02.035","80.01.02.036","80.01.02.056","80.01.02.057","80.01.02.058","80.01.02.059","80.01.02.060","80.01.02.061","80.01.02.062","80.01.02.063","80.01.02.085","80.01.02.086","80.01.02.087","80.01.02.088","80.01.02.089","80.01.02.090","80.01.02.091","80.01.02.092","80.01.02.114","80.01.02.115","80.01.02.116","80.01.02.117","80.01.02.118","80.01.02.119","80.01.02.120","80.01.02.121","80.01.02.122","80.01.02.123","80.01.02.124","80.01.02.125","80.01.02.126","80.01.02.127","80.01.02.128","80.01.02.129","80.01.02.130","80.01.02.131","80.01.02.132","80.01.02.133","80.01.02.134","80.01.02.135","80.01.02.136","80.01.02.137","80.01.02.138","80.01.02.194","80.01.02.195","80.01.02.196","80.01.02.197","80.01.02.198","80.01.02.199","80.01.02.200","80.01.02.201","80.01.03.001","80.01.03.002","80.01.03.003","80.01.03.004","80.01.03.005","80.01.03.006","80.01.03.007","80.01.03.008","80.01.03.009","80.01.03.010","80.01.03.011","80.01.03.012","80.01.03.013","80.01.03.014","80.01.03.015","80.01.03.016","80.01.04.001","80.01.04.002","80.01.04.003","80.01.04.004","80.01.04.005","80.01.04.006","80.01.04.007","80.01.04.008","80.01.04.009","80.01.05.001","80.01.05.002","80.01.05.003","80.01.05.004","80.01.05.005","80.01.05.006","80.01.05.007","80.01.05.008","80.01.05.009","80.01.05.010","80.01.05.011","80.01.05.012","80.01.05.013","80.01.05.014","80.01.05.015","80.01.05.016","80.01.05.017","80.01.05.018","80.01.05.019","80.01.05.020","80.01.05.021","80.01.05.022","80.01.05.023","80.01.05.024","80.01.05.025","80.01.05.026","80.01.05.027","80.01.05.028","80.01.05.029","80.01.05.030","80.01.05.031","80.01.05.032","80.01.05.033","80.01.05.034","80.01.05.035","80.01.05.036","80.01.05.037","80.01.05.038","80.01.05.039","80.01.05.040","80.01.05.041","80.01.05.042","80.01.05.043","80.01.05.044","80.01.05.045","80.01.05.046","80.01.05.047","80.01.05.048","80.01.05.049","80.01.05.050","80.01.05.051","80.01.05.052","80.01.05.053","80.01.05.054","80.01.05.055","80.01.05.056","80.01.05.057","80.01.05.058","80.01.05.059","80.01.05.060","80.01.05.061","80.01.05.062","80.01.05.063","80.01.05.064","80.01.05.065","80.01.05.066","80.01.05.067","80.01.05.068","80.01.05.069","80.01.05.070","80.01.05.071","80.01.05.072","80.01.05.073","80.01.05.074","80.01.05.075","80.01.05.076","80.01.05.077","80.01.05.078","80.01.05.079","80.01.05.080","80.01.05.081","80.01.05.082","80.01.05.083","80.01.05.084","80.01.05.085","80.01.05.086","80.01.05.087","80.01.05.088","80.01.05.089","80.01.05.090","80.01.05.091","80.01.05.092","80.01.05.093","80.01.05.094","80.01.05.095","80.01.05.096","80.01.06.001","80.01.06.002","80.01.06.003","80.01.06.004","80.01.06.005","80.01.06.006","80.01.06.007","80.01.06.008","80.01.06.009","80.01.06.010","80.01.06.011","80.01.06.012","80.01.06.013","80.01.06.014","80.01.06.015","80.01.06.016","80.01.06.017","80.01.06.018","80.01.06.019","80.01.06.020","80.01.06.021","80.01.06.022","80.01.06.023","80.01.06.024","80.01.06.025","80.01.06.026","80.01.06.027","80.01.06.028","80.01.06.029","80.01.06.030","80.01.06.031","80.01.06.032","80.01.06.033","80.01.06.034","80.01.06.035","80.01.06.036","80.01.06.037","80.01.06.038","80.01.06.039","80.01.06.040","80.01.06.041","80.01.06.042","80.01.06.043","80.01.06.044","80.01.06.045","80.01.06.046","80.01.06.047","80.01.06.048","80.01.06.049","80.01.06.050","80.01.06.051","80.01.06.052","80.01.06.053","80.01.06.054","80.01.06.055","80.01.06.056","80.01.07.001","80.01.07.002","80.01.07.003","80.01.07.004","80.01.07.005","80.01.07.006","80.01.07.007","80.01.07.008","80.01.07.009","80.01.07.010","80.01.07.011","80.01.07.012","80.01.07.013","80.01.07.014","80.01.07.015","80.01.07.016","80.01.07.017","80.01.07.018","80.01.07.019","80.01.07.020","80.01.07.021","80.01.07.022","80.01.07.023","80.01.07.024","80.01.08.001","80.01.08.002","80.01.08.003","80.01.08.004","80.01.08.005","80.01.08.006","80.01.08.007","80.01.08.008","80.01.08.009","80.01.08.010","80.01.08.011","80.01.08.012","80.01.08.013","80.01.08.014","80.01.08.015","80.01.08.016","80.01.08.017","80.01.08.018","80.01.08.019","80.01.08.020","80.01.08.021","80.01.08.022","80.01.08.023","80.01.08.024","80.01.08.025","80.01.08.026","80.01.08.027","80.01.08.028","80.01.08.029","80.01.08.030","80.01.08.031","80.01.08.032","80.01.08.033","80.01.08.034","80.01.08.035","80.01.08.036","80.01.08.037","80.01.08.038","80.01.08.039","80.01.08.040","80.01.08.041","80.01.08.042","80.01.08.043","80.01.08.044","80.01.08.045","80.01.08.046","80.01.08.047","80.01.08.048","80.01.08.049","80.01.08.050","80.01.08.051","80.01.08.057","80.01.08.058","80.01.08.059","80.01.08.065","80.01.08.066","80.01.08.067","80.01.08.073","80.01.08.074","80.01.08.075","80.01.08.076","80.01.08.077","80.01.08.078","80.01.08.079","80.01.08.080","80.01.08.081","80.01.08.082","80.01.08.083","80.01.08.084","80.01.08.085","80.01.08.086","80.01.08.087","80.01.08.088","80.01.08.089","80.01.08.090","80.01.08.091","80.01.08.092","80.01.08.093","80.01.08.094","80.01.08.095","80.01.08.096","80.01.08.097","80.01.08.098","80.01.08.099","80.01.08.100","80.01.08.101","80.01.08.102","80.01.08.103","80.01.08.104","80.01.08.105","80.01.08.106","80.01.08.107","80.01.08.108","80.01.08.109","80.01.08.110","80.01.08.111","80.01.08.112","80.01.08.113","80.01.08.114","80.01.08.115","80.01.08.116","80.01.08.117","80.01.08.118","80.01.08.119","80.01.08.120","80.01.08.121","80.01.08.122","80.01.08.123","80.01.08.124","80.01.08.125","80.01.08.126","80.01.08.127","80.01.08.128","80.01.08.129","80.01.08.130","80.01.08.131","80.01.08.132","80.01.08.133","80.01.08.134","80.01.08.135","80.01.08.136","80.01.08.137","80.01.08.138","80.01.08.139","80.01.08.140","80.01.08.141","80.01.08.142","80.01.08.143","80.01.08.144","80.01.08.145","80.01.08.146","80.01.08.147","80.01.08.153","80.01.08.154","80.01.08.155","80.01.08.161","80.01.08.162","80.01.08.163","80.01.08.170","80.01.08.171","80.01.08.172","80.01.08.173","80.01.08.174","80.01.08.175","80.01.08.176","80.01.08.178","80.01.08.179","80.01.08.180","80.01.08.181","80.01.08.182","80.01.08.183","80.01.08.184","80.01.08.186","80.01.08.187","80.01.08.188","80.01.08.189","80.01.08.190","80.01.08.191","80.01.08.192","80.01.08.193","80.01.08.194","80.01.08.195","80.01.08.196","80.01.08.197","80.01.08.198","80.01.08.199","80.01.08.200","80.01.08.201","80.01.08.202","80.01.08.203","80.01.08.204","80.01.08.205","80.01.08.206","80.01.08.207","80.01.08.208","80.01.08.209","80.01.08.210","80.01.08.211","80.01.08.212","80.01.08.213","80.01.08.214","80.01.08.215","80.01.08.216","80.01.09.001","80.01.09.002","80.01.09.003","80.01.09.004","80.01.09.005","80.01.09.006","80.01.09.007","80.01.09.008","80.01.09.009","80.01.09.010","80.01.09.011","80.01.09.012","80.01.09.013","80.01.09.014","80.01.09.015","80.01.09.016","80.01.09.017","80.01.09.018","80.01.09.019","80.01.09.020","80.01.09.021","80.01.09.022","80.01.09.023","80.01.09.024","80.01.10.001","80.01.10.002","80.01.10.003","80.01.10.004","80.01.10.005","80.01.10.006","80.01.10.007","80.01.10.008","80.01.10.009","80.01.10.010","80.01.10.011","80.01.10.012","80.01.10.013","80.01.10.014","80.01.10.015","80.01.10.016","80.01.10.017","80.01.10.018","80.01.10.019","80.01.10.020","80.01.10.021","80.01.10.022","80.01.10.023","80.01.10.024","80.01.11.001","80.01.11.002","80.01.11.003","80.01.11.004","80.01.11.005","80.01.11.006","80.01.11.007","80.01.11.008","80.01.11.009","80.01.11.010","80.01.11.011","80.01.11.012","80.01.11.013","80.01.11.014","80.01.11.015","80.01.11.016","80.01.11.017","80.01.11.018","80.01.11.019","80.01.11.020","80.01.11.021","80.01.11.022","80.01.11.023","80.01.11.024","80.01.12.001","80.01.12.002","80.01.12.003","80.01.12.004","80.01.12.005","80.01.12.006","80.01.12.007","80.01.12.008","80.01.13.001","80.01.13.002","80.01.13.003","80.01.13.004","80.01.13.005","80.01.13.006","80.01.13.007","80.01.13.008","80.01.13.009","80.01.13.010","80.01.13.011","80.01.13.012","80.01.13.013","80.01.13.014","80.01.13.015","80.01.13.016","80.01.13.017","80.01.13.018","80.01.13.019","80.01.13.020","80.01.13.021","80.01.13.022","80.01.13.023","80.01.13.024","80.01.14.001","80.01.14.002","80.01.14.003","80.01.14.004","80.01.14.005","80.01.14.006","80.01.14.007","80.01.14.008","80.01.14.009","80.01.14.010","80.01.14.011","80.01.14.012","80.01.14.013","80.01.14.014","80.01.14.015","80.01.14.016","80.01.14.017","80.01.14.018","80.01.14.019","80.01.14.020","80.01.14.021","80.01.14.022","80.01.14.023","80.01.14.024","80.01.14.025","80.01.14.026","80.01.14.027","80.01.14.028","80.01.14.029","80.01.14.030","80.01.14.031","80.01.14.032","80.01.14.033","80.01.14.034","80.01.14.035","80.01.14.036","80.01.14.037","80.01.14.038","80.01.14.039","80.01.14.040","80.01.14.041","80.01.14.042","80.01.14.043","80.01.14.044","80.01.14.045","80.01.14.046","80.01.14.047","80.01.14.048","80.01.15.001","80.01.15.002","80.01.15.003","80.01.15.004","80.01.15.005","80.01.15.006","80.01.15.007","80.01.15.008","80.01.15.009","80.01.15.010","80.01.15.011","80.01.15.012","80.01.16.001","80.01.16.002","80.01.16.003","80.01.16.004","80.01.16.005","80.02.01.001","80.02.01.002","80.02.01.003","80.02.01.004","80.02.01.005","80.02.01.006","80.02.01.007","80.02.01.008","80.02.01.009","80.02.01.010","80.02.01.011","80.02.01.012","80.02.01.013","80.02.01.014","80.02.01.015","80.02.01.016","80.02.01.017","80.02.01.018","80.02.01.019","80.02.01.020","80.02.01.021","80.02.01.022","80.02.01.023","80.02.01.024","80.02.01.025","80.02.01.026","80.02.01.027","80.02.01.028","80.02.01.029","80.02.01.030","80.02.01.031","80.02.01.032","80.02.01.033","80.02.01.034","80.02.01.035","80.02.01.036","80.02.01.037","80.02.01.038","80.02.01.039","80.02.01.040","80.02.02.001","80.02.02.002","80.02.02.003","80.02.02.004","80.02.02.005","80.02.02.006","80.02.02.007","80.02.02.008","80.02.02.009","80.02.02.010","80.02.02.011","80.02.02.012","80.02.02.013","80.02.02.014","80.02.02.015","80.02.02.016","80.02.02.017","80.02.02.018","80.02.02.019","80.02.02.020","80.02.02.021","80.02.02.022","80.02.02.023","80.02.02.024","80.02.02.025","80.02.02.026","80.02.02.027","80.02.02.028","80.02.02.029","80.02.02.030","80.02.02.031","80.02.02.032","80.02.02.033","80.02.02.034","80.02.02.035","80.02.02.036","80.02.02.037","80.02.02.038","80.02.02.039","80.02.02.040","80.02.03.001","80.02.03.002","80.02.03.003","80.02.03.004","80.02.03.005","80.02.03.006","80.02.03.007","80.02.03.008","80.02.03.009","80.02.03.010","80.02.03.011","80.02.03.012","80.02.03.013","80.02.03.014","80.02.03.015","80.02.03.016","80.02.03.017","80.02.03.018","80.02.03.019","80.02.03.020","80.02.03.021","80.02.03.022","80.02.03.023","80.02.03.024","80.02.03.025","80.02.03.026","80.02.03.027","80.02.03.028","80.02.03.029","80.02.03.030","80.02.03.031","80.02.03.032","80.02.03.033","80.02.03.034","80.02.03.035","80.02.03.036","80.02.03.037","80.02.03.038","80.02.03.039","80.02.03.040","80.02.03.041","80.02.03.042","80.02.03.043","80.02.03.044","80.02.03.045","80.02.03.046","80.02.03.047","80.02.03.048","80.02.03.049","80.02.03.050","80.02.03.051","80.02.03.052","80.02.03.053","80.02.03.054","80.02.03.055","80.02.03.056","80.02.03.057","80.02.03.058","80.02.03.059","80.02.03.060","80.02.03.061","80.02.03.062","80.02.03.063","80.02.03.064","80.02.03.065","80.02.03.066","80.02.03.067","80.02.03.068","80.02.03.069","80.02.03.070","80.02.03.071","80.02.03.072","80.02.04.001","80.02.04.002","80.02.04.003","80.02.04.004","80.02.04.005","80.02.04.006","80.02.04.007","80.02.04.008","80.02.04.009","80.02.04.010","80.02.04.011","80.02.04.012","80.02.04.013","80.02.04.014","80.02.04.015","80.02.04.016","80.02.04.017","80.02.04.018","80.02.04.019","80.02.04.020","80.02.04.021","80.02.04.022","80.02.04.023","80.02.04.024","80.02.04.025","80.02.04.026","80.02.04.027","80.02.04.028","80.02.04.029","80.02.04.030","80.02.04.031","80.02.04.032","80.02.04.033","80.02.04.034","80.02.04.035","80.02.04.036","80.02.04.037","80.02.04.038","80.02.04.039","80.02.04.040","80.02.04.041","80.02.04.042","80.02.04.043","80.02.04.044","80.02.04.045","80.02.04.046","80.02.04.047","80.02.04.048","80.02.04.049","80.02.04.050","80.02.04.051","80.02.04.052","80.02.04.053","80.02.04.054","80.02.04.055","80.02.04.056","80.02.04.057","80.02.04.058","80.02.04.059","80.02.04.060","80.02.04.061","80.02.04.062","80.02.04.063","80.02.04.064","80.02.04.065","80.02.04.066","80.02.04.067","80.02.04.068","80.02.04.069","80.02.04.070","80.02.04.071","80.02.04.072","80.02.04.073","80.02.04.074","80.02.04.075","80.02.04.076","80.02.04.077","80.02.04.078","80.02.04.079","80.02.04.080","80.02.04.081","80.02.04.082","80.02.04.083","80.02.04.084","80.02.04.085","80.02.04.086","80.02.04.087","80.02.04.088","80.02.04.089","80.02.04.090","80.02.04.091","80.02.04.092","80.02.04.093","80.02.04.094","80.02.04.095","80.02.04.096","80.02.04.097","80.02.04.098","80.02.04.099","80.02.04.100","80.02.04.101","80.02.04.102","80.02.04.103","80.02.04.104","80.02.04.105","80.02.04.106","80.02.04.107","80.02.04.108","80.02.04.109","80.02.04.110","80.02.04.111","80.02.04.112","80.02.04.113","80.02.04.114","80.02.04.115","80.02.04.116","80.02.04.117","80.02.04.118","80.02.04.119","80.02.04.121","80.02.04.122","80.02.04.123","80.02.04.124","80.02.04.125","80.02.04.126","80.02.04.127","80.02.04.129","80.02.04.130","80.02.04.131","80.02.04.132","80.02.04.133","80.02.04.134","80.02.04.135","80.02.04.137","80.02.04.138","80.02.04.139","80.02.04.140","80.02.04.141","80.02.04.142","80.02.04.143","80.02.04.144","80.02.04.145","80.02.04.146","80.02.04.147","80.02.04.148","80.02.04.149","80.02.04.150","80.02.04.151","80.02.04.152","80.02.04.153","80.02.04.154","80.02.04.155","80.02.04.156","80.02.04.157","80.02.04.158","80.02.04.159","80.02.04.160","80.02.04.161","80.02.04.162","80.02.04.163","80.02.04.164","80.02.04.165","80.02.04.166","80.02.04.167","80.02.04.168","80.02.04.169","80.02.04.170","80.02.04.171","80.02.04.172","80.02.04.173","80.02.04.174","80.02.04.175","80.02.04.176","80.02.04.177","80.02.04.178","80.02.04.179","80.02.04.180","80.02.04.181","80.02.04.182","80.02.04.183","80.02.04.184","80.02.04.185","80.02.04.186","80.02.04.187","80.02.04.188","80.02.04.189","80.02.04.190","80.02.04.191","80.02.04.192","80.02.04.193","80.02.04.194","80.02.04.195","80.02.04.196","80.02.04.197","80.02.04.198","80.02.04.199","80.02.04.200","80.02.04.201","80.02.04.202","80.02.04.203","80.02.04.204","80.02.04.205","80.02.04.206","80.02.04.207","80.02.04.208","80.02.04.209","80.02.04.210","80.02.04.211","80.02.04.212","80.02.04.213","80.02.04.214","80.02.04.215","80.02.04.216","80.02.04.217","80.02.04.218","80.02.04.219","80.02.04.220","80.02.04.221","80.02.04.222","80.02.04.223","80.02.04.224","80.02.04.225","80.02.04.226","80.02.04.227","80.02.04.228","80.02.04.229","80.02.04.230","80.02.04.231","80.02.04.232","80.02.04.233","80.02.04.234","80.02.04.235","80.02.04.236","80.02.04.237","80.02.04.238","80.02.04.239","80.02.04.240","80.02.04.241","80.02.04.242","80.02.04.243","80.02.04.244","80.02.04.245","80.02.04.246","80.02.04.247","80.02.04.248","80.02.04.249","80.02.04.250","80.02.04.251","80.02.04.252","80.02.04.253","80.02.04.254","80.02.04.255","80.02.04.256","80.02.04.257","80.02.04.258","80.02.04.259","80.02.04.260","80.02.04.261","80.02.04.262","80.02.04.263","80.02.04.264","80.02.04.265","80.02.05.001","80.02.05.002","80.02.05.003","80.02.05.004","80.02.05.005","80.02.05.006","80.02.05.007","80.02.05.008","80.02.05.009","80.02.05.010","80.02.05.011","80.02.05.012","80.02.05.013","80.02.05.014","80.02.05.015","80.02.06.001","80.02.06.002","80.02.06.003","80.02.06.004","80.02.06.005","80.02.06.006","80.02.07.001","80.02.07.002","80.02.07.003","80.02.07.004","80.02.07.005","80.02.08.001","80.02.08.002","80.02.08.003","80.02.08.004","80.02.08.005","80.02.08.006","80.02.08.007","80.02.08.008","80.02.08.009","80.02.08.010","80.02.08.011","80.02.08.012","80.02.09.030","80.02.10.001","80.02.10.002","80.02.10.003","80.02.10.004","80.02.10.005","80.02.10.006","80.02.10.007","80.02.10.008","80.02.11.001","80.02.11.005","80.02.11.009","80.02.11.020","80.02.11.021","80.02.11.022","80.02.11.023","80.02.11.024","80.02.11.025","80.02.11.026","80.02.11.027","80.02.11.028","80.02.11.029","80.02.11.030","80.02.11.040","80.02.11.041","80.02.11.042","80.02.11.043","80.02.11.044","80.02.11.045","80.02.11.046","80.02.11.047","80.02.11.048","80.02.11.060","80.02.11.061","80.02.11.062","80.02.11.063","80.02.11.064","80.02.11.065","80.02.11.066","80.02.11.067","80.02.11.068","80.02.11.080","80.02.11.081","80.02.11.082","80.02.11.083","80.02.11.084","80.02.11.085","80.02.11.090","80.02.11.091","80.02.11.092","80.02.11.100","80.02.11.101","80.02.11.102","80.02.11.110","80.02.11.120","80.03.03.010","80.03.03.011","80.03.03.012","80.03.03.013","80.04.01.008"];


		var opseg = radneJedinice;
		var json = {};
		json.konstatacijaBroj = 0;
		json.womaBroj = 0;
		json.crpljenjeBroj = 0;
		json.rucnokopanjeBroj = 0;
		json.bagerBroj = 0;
		json.odgusenjaBroj = 0;
		json.finalizacijaBroj = 0;
		json.zameneBroj = 0;
		json.ukupnoNaloga = nalozi.length;
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraKonstatacija.indexOf(nalozi[i].obracun[j].code)>=0){
					json.konstatacijaBroj++;
					break;
				}
			}
		}
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraWoma.indexOf(nalozi[i].obracun[j].code)>=0){
					json.womaBroj++;
					break;
				}
			}
		}
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraCrpljenje.indexOf(nalozi[i].obracun[j].code)>=0){
					json.crpljenjeBroj++;
					break;
				}
			}
		}
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraKopanje.indexOf(nalozi[i].obracun[j].code)>=0){
					json.rucnokopanjeBroj++;
					break;
				}
			}
		}
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraBager.indexOf(nalozi[i].obracun[j].code)>=0){
					json.bagerBroj++;
					break;
				}
			}
		}
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraOdgusenja.indexOf(nalozi[i].obracun[j].code)>=0){
					json.odgusenjaBroj++;
					break;
				}
			}
		}
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraFinalizacija.indexOf(nalozi[i].obracun[j].code)>=0){
					json.finalizacijaBroj++;
					break;
				}
			}
		}
		for(var i=0;i<nalozi.length;i++){
			var nalog = nalozi[i];
			for(var j=0;j<nalozi[i].obracun.length;j++){
				if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
					json.zameneBroj++;
					break;
				}
			}
		}


		console.log("UKUPNO")
		console.log("  Naloga: "+json.ukupnoNaloga)
		console.log("  Zagusenja: "+json.odgusenjaBroj)
		console.log("  Crpljenje: "+json.crpljenjeBroj)
		console.log("  Vome: "+json.womaBroj)
		console.log("  Rovovi: "+json.bagerBroj)
		console.log("  Kopanje: "+json.rucnokopanjeBroj)
		console.log("  Finalizacija: "+json.finalizacijaBroj)
		console.log("  Zamene: "+json.zameneBroj)*/

		/*var ucinak = await dnevniIzvestajiDB.find({date:{$regex:"2026-"}}).toArray();
		//console.log(ucinak)

		//Dalibor iutrjGH--1671396783060, Goran stoiljkovic yrBvvde--1738667377791, Goran stojnovic ZeIPtKT--1778054384098, Igor bakic hG888mw--1771937088671, ivan janjicijevic EjBkaSU--1780384970602
		//Mahendra gdsadsat--16713932e82060, Milos Dekanj Ykmt2tx--1768979009214, Sasa Jovanoski pXex0--1695972399077, Sinisa zivancic 2UGO4Wj--1776751949948
		//Tomislav Maksimovic PS9fh--1692263743552, 
		var majstori = await majstoriDB.find({tipMajstora:"Мајстор"}).toArray();
		//console.log(majstori)
		for(var i=0;i<majstori.length;i++){
			majstori[i].ucinak = [];
			for(var j=0;j<5;j++){
				var json = {};
				json.mesec = "0"+eval(j+1);
				json.ucinci = [];
				majstori[i].ucinak.push(json)
			}

			for(var j=0;j<majstori[i].ucinak.length;j++){
				for(var k=0;k<ucinak.length;k++){
					if(ucinak[k].date.includes("2026-"+majstori[i].ucinak[j].mesec) && majstori[i].uniqueId==ucinak[k].majstor){
						majstori[i].ucinak[j].ucinci.push(ucinak[k])
					}
				}
			}
		}
		fs.writeFileSync("output.json", JSON.stringify(majstori, null, 2), "utf8");

		for(var i=0;i<majstori.length;i++){
			for(var j=0;j<majstori[i].ucinak.length;j++){
				majstori[i].ucinak[j].zamene = 0;
				majstori[i].ucinak[j].zameneBroj = 0;
				majstori[i].ucinak[j].zamene010 = 0;
				majstori[i].ucinak[j].zamene010Broj = 0;
				majstori[i].ucinak[j].zamene1030 = 0;
				majstori[i].ucinak[j].zamene1030Broj = 0;
				majstori[i].ucinak[j].zamene3060 = 0;
				majstori[i].ucinak[j].zamene3060Broj = 0;
				majstori[i].ucinak[j].zamene60100 = 0;
				majstori[i].ucinak[j].zamene60100Broj = 0;
				majstori[i].ucinak[j].zamene100150 = 0;
				majstori[i].ucinak[j].zamene100150Broj = 0;
				majstori[i].ucinak[j].zamene150250 = 0;
				majstori[i].ucinak[j].zamene150250Broj = 0;
				majstori[i].ucinak[j].zamene250 = 0;
				majstori[i].ucinak[j].zamene250Broj = 0;
				majstori[i].ucinak[j].popis = 0;
				majstori[i].ucinak[j].popisBroj = 0;
				majstori[i].ucinak[j].konstatacija = 0;
				majstori[i].ucinak[j].konstatacijaBroj = 0;
				majstori[i].ucinak[j].odgusenje = 0;
				majstori[i].ucinak[j].odgusenjeBroj = 0;
				majstori[i].ucinak[j].radniDani = 0;
				majstori[i].ucinak[j].ukupanUcinak = 0;
				majstori[i].ucinak[j].naloga = 0;

				for(var k=0;k<majstori[i].ucinak[j].ucinci.length;k++){
					//if(majstori[i].ucinak[j].ucinci[k].tipoviRada)
					if(majstori[i].ucinak[j].ucinci[k].odsustvo=="Присутан"){
						majstori[i].ucinak[j].radniDani++;
					}
					for(var l=0;l<majstori[i].ucinak[j].ucinci[k].nalozi.length;l++){
						var nalog = majstori[i].ucinak[j].ucinci[k].nalozi[l]
						var iznosNaloga = isNaN(parseFloat(nalog.ucinak.trim().replace(/,/g, "."))) ? 0 : parseFloat(nalog.ucinak.trim().replace(/,/g, "."));
						majstori[i].ucinak[j].ukupanUcinak  = majstori[i].ucinak[j].ukupanUcinak + iznosNaloga;
						majstori[i].ucinak[j].naloga++;

						if(majstori[i].ucinak[j].ucinci[k].nalozi[l].tipoviRada?.indexOf("Замена")>=0){
							majstori[i].ucinak[j].zamene = majstori[i].ucinak[j].zamene + iznosNaloga;
							majstori[i].ucinak[j].zameneBroj++;

							if(iznosNaloga>0 && iznosNaloga<10000){
								majstori[i].ucinak[j].zamene010 = majstori[i].ucinak[j].zamene010 + iznosNaloga;
								majstori[i].ucinak[j].zamene010Broj++;
							}else if(iznosNaloga>10000 && iznosNaloga<30000){
								majstori[i].ucinak[j].zamene1030 = majstori[i].ucinak[j].zamene1030 + iznosNaloga;
								majstori[i].ucinak[j].zamene1030Broj++;
							}else if(iznosNaloga>30000 && iznosNaloga<60000){
								majstori[i].ucinak[j].zamene3060 = majstori[i].ucinak[j].zamene3060 + iznosNaloga;
								majstori[i].ucinak[j].zamene3060Broj++;
							}else if(iznosNaloga>60000 && iznosNaloga<100000){
								majstori[i].ucinak[j].zamene60100 = majstori[i].ucinak[j].zamene60100 + iznosNaloga;
								majstori[i].ucinak[j].zamene60100Broj++;
							}else if(iznosNaloga>100000 && iznosNaloga<150000){
								majstori[i].ucinak[j].zamene100150 = majstori[i].ucinak[j].zamene100150 + iznosNaloga;
								majstori[i].ucinak[j].zamene100150Broj++;
							}else if(iznosNaloga>150000 && iznosNaloga<250000){
								majstori[i].ucinak[j].zamene150250 = majstori[i].ucinak[j].zamene150250 + iznosNaloga;
								majstori[i].ucinak[j].zamene150250Broj++;
							}else if(iznosNaloga>250000){
								majstori[i].ucinak[j].zamene250 = majstori[i].ucinak[j].zamene250 + iznosNaloga;
								majstori[i].ucinak[j].zamene250Broj++;
							}
						}else if(majstori[i].ucinak[j].ucinci[k].nalozi[l].tipoviRada?.indexOf("Одгушење")>=0){
							majstori[i].ucinak[j].odgusenje = majstori[i].ucinak[j].odgusenje + iznosNaloga;
							majstori[i].ucinak[j].odgusenjeBroj++;
						}else if(majstori[i].ucinak[j].ucinci[k].nalozi[l].tipoviRada?.indexOf("Констатација")>=0){
							majstori[i].ucinak[j].konstatacija = majstori[i].ucinak[j].konstatacija + iznosNaloga;
							majstori[i].ucinak[j].konstatacijaBroj++;
						}else if(majstori[i].ucinak[j].ucinci[k].nalozi[l].tipoviRada?.indexOf("Попис")>=0){
							majstori[i].ucinak[j].popis = majstori[i].ucinak[j].popis+ iznosNaloga;
							majstori[i].ucinak[j].popisBroj++;
						}
					}
					
				}
			}
		}

		for(var i=0;i<majstori.length;i++){
			console.log(majstori[i].ime)
			for(var j=0;j<majstori[i].ucinak.length;j++){
				console.log(majstori[i].ucinak[j].mesec+".2026")
				console.log(majstori[i].ucinak[j])
				console.log("------")
			}
			console.log("----------------------------------------------------------------")
			console.log("----------------------------------------------------------------")
		}*/

		/*const workbook = new ExcelJS.Workbook();
		const sheet = workbook.addWorksheet("Učinak 2026");

		sheet.columns = [
		  { header: "Majstor", key: "majstor", width: 25 },
		  { header: "Mesec", key: "mesec", width: 12 },
		  { header: "Radni dani", key: "radniDani", width: 12 },
		  { header: "Naloga", key: "naloga", width: 10 },
		  { header: "Ukupan učinak", key: "ukupanUcinak", width: 16 },

		  { header: "Zamene", key: "zamene", width: 14 },
		  { header: "Zamene broj", key: "zameneBroj", width: 14 },

		  { header: "Zamene 0-10k", key: "zamene010", width: 14 },
		  { header: "Broj 0-10k", key: "zamene010Broj", width: 14 },

		  { header: "Zamene 10-30k", key: "zamene1030", width: 16 },
		  { header: "Broj 10-30k", key: "zamene1030Broj", width: 14 },

		  { header: "Zamene 30-60k", key: "zamene3060", width: 16 },
		  { header: "Broj 30-60k", key: "zamene3060Broj", width: 14 },

		  { header: "Zamene 60-100k", key: "zamene60100", width: 16 },
		  { header: "Broj 60-100k", key: "zamene60100Broj", width: 14 },

		  { header: "Zamene 100-150k", key: "zamene100150", width: 18 },
		  { header: "Broj 100-150k", key: "zamene100150Broj", width: 16 },

		  { header: "Zamene 150-250k", key: "zamene150250", width: 18 },
		  { header: "Broj 150-250k", key: "zamene150250Broj", width: 16 },

		  { header: "Zamene 250k+", key: "zamene250", width: 16 },
		  { header: "Broj 250k+", key: "zamene250Broj", width: 14 },

		  { header: "Odgušenje", key: "odgusenje", width: 14 },
		  { header: "Odgušenje broj", key: "odgusenjeBroj", width: 16 },

		  { header: "Konstatacija", key: "konstatacija", width: 16 },
		  { header: "Konstatacija broj", key: "konstatacijaBroj", width: 18 },

		  { header: "Popis", key: "popis", width: 14 },
		  { header: "Popis broj", key: "popisBroj", width: 14 }
		];

		for (var i = 0; i < majstori.length; i++) {
		  for (var j = 0; j < majstori[i].ucinak.length; j++) {
		    var mesec = majstori[i].ucinak[j];

		    sheet.addRow({
		      majstor: majstori[i].ime,
		      mesec: mesec.mesec + ".2026",
		      radniDani: mesec.radniDani,
		      naloga: mesec.naloga,
		      ukupanUcinak: mesec.ukupanUcinak,

		      zamene: mesec.zamene,
		      zameneBroj: mesec.zameneBroj,

		      zamene010: mesec.zamene010,
		      zamene010Broj: mesec.zamene010Broj,

		      zamene1030: mesec.zamene1030,
		      zamene1030Broj: mesec.zamene1030Broj,

		      zamene3060: mesec.zamene3060,
		      zamene3060Broj: mesec.zamene3060Broj,

		      zamene60100: mesec.zamene60100,
		      zamene60100Broj: mesec.zamene60100Broj,

		      zamene100150: mesec.zamene100150,
		      zamene100150Broj: mesec.zamene100150Broj,

		      zamene150250: mesec.zamene150250,
		      zamene150250Broj: mesec.zamene150250Broj,

		      zamene250: mesec.zamene250,
		      zamene250Broj: mesec.zamene250Broj,

		      odgusenje: mesec.odgusenje,
		      odgusenjeBroj: mesec.odgusenjeBroj,

		      konstatacija: mesec.konstatacija,
		      konstatacijaBroj: mesec.konstatacijaBroj,

		      popis: mesec.popis,
		      popisBroj: mesec.popisBroj
		    });
		  }
		}
		await workbook.xlsx.writeFile("ucinak-majstora-2026.xlsx");*/
		/*const workbook = new ExcelJS.Workbook();

		function safeSheetName(name) {
		  return String(name || "Majstor")
		    .replace(/[\\/*?:[\]]/g, "")
		    .substring(0, 31);
		}

		function formatNumber(value) {
		  return Number(value || 0).toLocaleString("en-US");
		}

		const rows = [
		  { label: "Radni dani", key: "radniDani" },
		  { label: "Naloga", key: "naloga" },
		  { label: "Ukupan učinak", key: "ukupanUcinak" },

		  { label: "Zamene - ukupno", key: "zamene", countKey: "zameneBroj" },

		  { label: "Odgušenje", key: "odgusenje", countKey: "odgusenjeBroj" },

		  { label: "Konstatacija", key: "konstatacija", countKey: "konstatacijaBroj" },

		  { label: "Popis", key: "popis", countKey: "popisBroj" },

		  { label: "Zamene 0-10k", key: "zamene010", countKey: "zamene010Broj" },
		  { label: "Zamene 10-30k", key: "zamene1030", countKey: "zamene1030Broj" },
		  { label: "Zamene 30-60k", key: "zamene3060", countKey: "zamene3060Broj" },
		  { label: "Zamene 60-100k", key: "zamene60100", countKey: "zamene60100Broj" },
		  { label: "Zamene 100-150k", key: "zamene100150", countKey: "zamene100150Broj" },
		  { label: "Zamene 150-250k", key: "zamene150250", countKey: "zamene150250Broj" },
		  { label: "Zamene 250k+", key: "zamene250", countKey: "zamene250Broj" }
		];

		for (var i = 0; i < majstori.length; i++) {
		  const majstor = majstori[i];

		  const sheet = workbook.addWorksheet(safeSheetName(majstor.ime));

		  sheet.pageSetup = {
		    paperSize: 9, // A4
		    orientation: "portrait",
		    fitToPage: true,
		    fitToWidth: 1,
		    fitToHeight: 1,
		    margins: {
		      left: 0.25,
		      right: 0.25,
		      top: 0.35,
		      bottom: 0.35,
		      header: 0.1,
		      footer: 0.1
		    }
		  };

		  sheet.views = [
		    { state: "frozen", ySplit: 3 }
		  ];

		  sheet.mergeCells("A1:F1");
		  sheet.getCell("A1").value = "Učinak majstora 2026";
		  sheet.getCell("A1").font = { bold: true, size: 16 };
		  sheet.getCell("A1").alignment = { horizontal: "center" };

		  sheet.mergeCells("A2:F2");
		  sheet.getCell("A2").value = majstor.ime || "";
		  sheet.getCell("A2").font = { bold: true, size: 13 };
		  sheet.getCell("A2").alignment = { horizontal: "center" };

		  sheet.getCell("A4").value = "Stavka";

		  for (var j = 0; j < majstor.ucinak.length; j++) {
		    const col = j + 2;
		    sheet.getRow(4).getCell(col).value = majstor.ucinak[j].mesec + ".2026";
		  }

		  for (var r = 0; r < rows.length; r++) {
		  const rowNumber = r + 5;

		  sheet.getRow(rowNumber).getCell(1).value = rows[r].label;

		  for (var m = 0; m < majstor.ucinak.length; m++) {
		    const monthData = majstor.ucinak[m];
		    const col = m + 2;

		    const value = monthData[rows[r].key] || 0;

		    const cell = sheet.getRow(rowNumber).getCell(col);

				if (rows[r].countKey) {
				  const count = monthData[rows[r].countKey] || 0;
				  cell.value = `${formatNumber(value)} (${count})`;
				} else {
				  cell.value = value;

				  if (rows[r].key === "ukupanUcinak") {
				    cell.numFmt = "#,##0";
				  }
				}
		  }
		}

		  sheet.columns = [
		    { width: 15 },
		    { width: 16 },
		    { width: 16 },
		    { width: 16 },
		    { width: 16 },
		    { width: 16 }
		  ];

		  sheet.getRow(4).font = { bold: true };
		  sheet.getRow(4).alignment = { horizontal: "center" };

		  sheet.getRow(4).eachCell(function(cell) {
		    cell.fill = {
		      type: "pattern",
		      pattern: "solid",
		      fgColor: { argb: "FFD9EAF7" }
		    };
		  });

		  sheet.eachRow(function(row, rowNumber) {
		    row.eachCell(function(cell, colNumber) {
		      cell.border = {
		        top: { style: "thin" },
		        left: { style: "thin" },
		        bottom: { style: "thin" },
		        right: { style: "thin" }
		      };

		      cell.alignment = {
		        vertical: "middle",
		        horizontal: colNumber === 1 ? "left" : "center"
		      };
		    });
		  });

		  // Make important rows bold
		  const importantLabels = [
		    "Radni dani",
		    "Naloga",
		    "Ukupan učinak",
		    "Zamene - ukupno",
		    "Odgušenje",
		    "Konstatacija",
		    "Popis"
		  ];

		  for (var r = 0; r < rows.length; r++) {
		    if (importantLabels.includes(rows[r].label)) {
		      const rowNumber = r + 5;
		      sheet.getRow(rowNumber).font = { bold: true };
		    }
		  }

		  // Optional: print area
		  sheet.pageSetup.printArea = "A1:F" + (rows.length + 4);
		}

		await workbook.xlsx.writeFile("ucinak-majstora-2026-4.xlsx");

		console.log("Excel fajl je napravljen.");
		console.log("DONE")*/

		/*var vozila = await vozilaDB.find({}).toArray();
		for(var i=0;i<vozila.length;i++){
			console.log(vozila[i].Name)
			console.log("https://vik2024.poslovigrada.rs/vozilo/"+encodeURIComponent(vozila[i].Name));
			console.log("-------------------------")
		}*/

		/*var nalozi = await naloziDB.find({statusNaloga:"Fakturisan"}).toArray()
		var ukupanIznos = 0;
		for(var i=0;i<nalozi.length;i++){
			if(parseFloat(nalozi[i].ukupanIznos)==0){
				console.log("Nalog ima nulu: "+nalozi[i].broj)
			}
			ukupanIznos = ukupanIznos + parseFloat(nalozi[i].ukupanIznos)
		}
		console.log(brojSaRazmacima(ukupanIznos))*/

		/*var setObj = {
			$set:{
				deleted:true,
				cane:1
			}
		}
		var response = await cuprijaMaterijalDB.updateMany({"datumPopisa":"06.03.2026","stanje":0},setObj)
		console.log(response)*/

		/*var nalozi = await naloziDB.find({statusNaloga:"Fakturisan"}).toArray();
		for(var i=0;i<nalozi.length;i++){
			delete nalozi[i].digitalizacija;
			delete nalozi[i].izmenio;
			delete nalozi[i].coordinates;
			delete nalozi[i].prijemnica;
			delete nalozi[i].faktura;
			delete nalozi[i].izmenio;
			delete nalozi[i].uniqueId;
			var nalog = nalozi[i];
			for(var j=0;j<nalog.obracun.length;j++){
				var stavka = nalog.obracun[j];
				stavka.name = "??";
				stavka.unit = "???"
				for(var k=0;k<cenovnik.length;k++){
					if(stavka.code==cenovnik[k].code){
						stavka.name = cenovnik[k].name;
						stavka.unit = cenovnik[k].unit;
					}
				}
			}
		}
		fs.writeFileSync("nalozi.json",JSON.stringify(nalozi),{encoding:"utf8"})

		var nalozi = await nalozi2024DB.find({"statusNaloga":"Fakturisan"}).toArray();
		for(var i=0;i<nalozi.length;i++){
			delete nalozi[i].digitalizacija;
			delete nalozi[i].izmenio;
			delete nalozi[i].coordinates;
			delete nalozi[i].prijemnica;
			delete nalozi[i].faktura;
			delete nalozi[i].izmenio;
			delete nalozi[i].uniqueId;
			var nalog = nalozi[i];
			for(var j=0;j<nalog.obracun.length;j++){
				var stavka = nalog.obracun[j];
				stavka.name = "??";
				stavka.unit = "???"
				for(var k=0;k<cenovnik2024.length;k++){
					if(stavka.code==cenovnik2024[k].code){
						stavka.name = cenovnik2024[k].name;
						stavka.unit = cenovnik2024[k].unit;
					}
				}
			}
		}
		fs.writeFileSync("nalozi2024.json",JSON.stringify(nalozi),{encoding:"utf8"})
		console.log("Done")*/


	})
	.catch(error => {
		logError(error);
		console.log('Failed to connect to database');
	});
});


function getPreviousWeekDates() {
  const today = new Date();

  // get current day (0=Sun, 1=Mon...)
  const day = today.getDay();

  // calculate last Monday
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const lastMonday = new Date(today);
  lastMonday.setDate(today.getDate() + diffToMonday - 7);

  const dates = [];

  for (let i = 0; i < 7; i++) {
    const d = new Date(lastMonday);
    d.setDate(lastMonday.getDate() + i);

    dates.push(reshuffleDate(d.toISOString().split("T")[0])); // YYYY-MM-DD, ali DD.MM.YYYY zbog reshuffleDate
  }

  return dates;
}

function s(v) { return v === undefined || v === null ? "" : String(v); }
function n(v) { const x = parseFloat(v); return Number.isFinite(x) ? x : 0; }

function borderNalog(ws, startRow, endRow) {
  const thick = { style: "thick" };
  const thin = { style: "thin" };

  for (let r = startRow; r <= endRow; r++) {
    for (let c = 1; c <= 5; c++) {
      const cell = ws.getRow(r).getCell(c);

      cell.border = {
        top:    r === startRow ? thick : cell.border?.top,
        bottom: r === endRow   ? thick : cell.border?.bottom,
        left:   c === 1        ? thick : thin,
        right:  c === 5        ? thick : thin,
      };
    }
  }
}

async function exportNaloziReportOneSheet(nalozi, outFile = "nalozi_report.xlsx") {
	const totalRadoviRows = [];     // E row numbers
const totalMaterijalRows = [];
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Izvestaj", {
    pageSetup: { orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  ws.columns = [
    { width: 34 }, // A
    { width: 14 }, // B
    { width: 14 }, // C
    { width: 14 }, // D
    { width: 18 }, // E
  ];

  function addRow5(values) {
    const row = ws.addRow(values);
    row.alignment = { vertical: "middle", wrapText: true };
    return row;
  }

  function fullWidth(text, opts = {}) {
    const r = addRow5([text, "", "", "", ""]);
    ws.mergeCells(`A${r.number}:E${r.number}`);
    r.getCell(1).font = opts.font ?? { bold: true };
    if (opts.fill) r.getCell(1).fill = opts.fill;
    return r;
  }

  function labelValue(label, value) {
    const r = addRow5([label, "", value, "", ""]);
    ws.mergeCells(`A${r.number}:B${r.number}`);
    ws.mergeCells(`C${r.number}:E${r.number}`);
    r.getCell(1).font = { bold: true };
    return r;
  }

  function labelValueAE(label, valueCellSetter) {
  // A:D merged label, E is value (number/formula)
	  const r = addRow5([label, "", "", "", ""]);
	  ws.mergeCells(`A${r.number}:D${r.number}`);
	  r.getCell(1).font = { bold: true };

	  // pass BOTH cell and rowNumber
	  valueCellSetter(r.getCell(5), r.number);

	  return r;
	}

  function thinBorderAll(row) {
    const border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" },
    };
    for (let c = 1; c <= 5; c++) row.getCell(c).border = border;
  }

  // Radovi (5 columns)
  function headerRadovi() {
    const r = addRow5(["Naziv", "Kolicina", "Jedinica", "Cena J/M", "Ukupno"]);
    r.font = { bold: true };
    thinBorderAll(r);
  }

  function rowRadovi(st) {
	  const r = ws.addRow([
	    s(st?.naziv),        // A
	    n(st?.quantity),     // B  (Kolicina)
	    s(st?.unit),         // C  (Jedinica)
	    n(st?.price),        // D  (Cena J/M)
	    null                 // E  (Ukupno – formula)
	  ]);

	  // Ukupno = Kolicina * Cena J/M
	  r.getCell(5).value = {
	    formula: `B${r.number}*D${r.number}`
	  };

	  r.getCell(4).numFmt = "#,##0.00";
	  r.getCell(5).numFmt = "#,##0.00";

	  thinBorderAll(r);
	  return r.number;
	}

  // Materijal (5 columns)
  function headerMaterijal() {
	  const r = addRow5(["Stavka", "Uzeto (neto)", "Jedinica mere", "Cena po JM", "Ukupna cena"]);
	  r.font = { bold: true };
	  thinBorderAll(r);
	}

	function rowMaterijal(z) {
	  const r = addRow5([
	    s(z?.naziv),        // A
	    null,               // B -> formula: quantity - quantity2
	    s(z?.unit),         // C
	    n(z?.price),        // D
	    null                // E -> formula: B * D
	  ]);

	  // B = Uzeto - Vraceno
	  r.getCell(2).value = { formula: `${n(z?.quantity)}-${n(z?.quantity2)}` };
	  r.getCell(2).numFmt = "0.00";

	  // E = B * D
	  r.getCell(5).value = { formula: `B${r.number}*D${r.number}` };
	  r.getCell(4).numFmt = "#,##0.00";
	  r.getCell(5).numFmt = "#,##0.00";

	  thinBorderAll(r);
	  return r.number; // important for SUM ranges
	}


  // Title
  const title = addRow5(["Struktura naloga aleksandar saric", "", "", "", ""]);
  ws.mergeCells(`A${title.number}:E${title.number}`);
  title.font = { bold: true, size: 14 };
  title.alignment = { horizontal: "center", vertical: "middle" };

  ws.addRow(["", "", "", "", ""]);

  for (const nalog of nalozi) {
  	const nalogStartRow = ws.lastRow.number + 1;
    fullWidth(`Broj naloga: ${s(nalog?.broj)}`, {
      font: { bold: true, size: 12 },
      fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FFEFEFEF" } },
    });

    labelValue("Radna jedinica", s(nalog?.radnaJedinica));
    labelValue("Adresa", s(nalog?.adresa));
    labelValue("Opis naloga", s(nalog?.opis));

    // ---------------- RADOVI ----------------
    fullWidth("Odradjene stavke", {
      fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FFF7F7F7" } },
    });

    headerRadovi();

    const obracun = Array.isArray(nalog?.obracun) ? nalog.obracun : [];
    let radoviStartRow = null;
    let radoviEndRow = null;

    if (obracun.length === 0) {
      const r = addRow5(["(nema stavki)", "", "", "", ""]);
      ws.mergeCells(`A${r.number}:E${r.number}`);
      r.font = { italic: true };
    } else {
      for (const st of obracun) {
        const rowNum = rowRadovi(st);
        if (radoviStartRow === null) radoviStartRow = rowNum;
        radoviEndRow = rowNum;
      }
    }

    // Total radova (formula SUM)
    labelValueAE("Ukupna cena radova", (cellE, rowNumber) => {
		  cellE.font = { bold: true };
		  cellE.numFmt = "#,##0.00";

		  if (radoviStartRow && radoviEndRow) {
		    cellE.value = { formula: `SUM(E${radoviStartRow}:E${radoviEndRow})` };
		  } else {
		    cellE.value = 0;
		  }

		  totalRadoviRows.push(rowNumber); // now works
		});

    // ---------------- MATERIJAL ----------------
    fullWidth("Zaduzen materijal", {
		  fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FFF7F7F7" } },
		});

    const reversi = Array.isArray(nalog?.reversi) ? nalog.reversi : [];
const reversSubtotalCells = []; // row numbers (NOT E values) where revers subtotal is placed


    if (reversi.length === 0) {
      const r = addRow5(["(nema reversa)", "", "", "", ""]);
		  ws.mergeCells(`A${r.number}:E${r.number}`);
		  r.font = { italic: true };
    } else {
      for (const rev of reversi) {
        fullWidth(`Broj reversa: ${s(rev?.broj)}`, { font: { bold: true } });

        headerMaterijal();

        const zaduzenje = Array.isArray(rev?.zaduzenje) ? rev.zaduzenje : [];
        let matStartRow = null;
        let matEndRow = null;

        if (zaduzenje.length === 0) {
          const r = addRow5(["(nema zaduženja)", "", "", "", ""]);
          ws.mergeCells(`A${r.number}:E${r.number}`);
          r.font = { italic: true };
        } else {
          for (const z of zaduzenje) {
		        const rowNum = rowMaterijal(z);     // E has formula, good
		        if (matStartRow === null) matStartRow = rowNum;
		        matEndRow = rowNum;
		      }
        }
        labelValueAE("Ukupna cena materijala (revers)", (cellE, rowNumber) => {
		      cellE.font = { bold: true };
		      cellE.numFmt = "#,##0.00";

		      if (matStartRow && matEndRow) {
		        cellE.value = { formula: `SUM(E${matStartRow}:E${matEndRow})` };
		      } else {
		        cellE.value = 0;
		      }

		      reversSubtotalCells.push(rowNumber); // remember where this subtotal is
		      totalMaterijalRows.push(rowNumber); // ✅ THIS feeds the grand total
		    });
        // (sub is not used further; rowNumber captured above)

      }

      // Optional: nalog-level material total (sum of revers subtotals)
      /*labelValueAE("Ukupna cena materijala (nalog)", (cellE) => {
        cellE.font = { bold: true };
        cellE.numFmt = "#,##0.00";
        if (reversSubtotalCells.length > 0) {
          const parts = reversSubtotalCells.map((r) => `E${r}`).join(",");
          cellE.value = { formula: `SUM(${parts})` };
        } else {
          cellE.value = 0;
        }
      });*/
    }

    ws.addRow(["", "", "", "", ""]); // spacer between nalogs
    const nalogEndRow = ws.lastRow.number;

	  // 🔥 APPLY BORDER AROUND THE WHOLE NALOG
	  borderNalog(ws, nalogStartRow, nalogEndRow);
  }
  ws.addRow(["", "", "", "", ""]); // spacer

		const gtTitle = ws.addRow(["UKUPNO – ZBIRNI IZVEŠTAJ", "", "", "", ""]);
		ws.mergeCells(`A${gtTitle.number}:E${gtTitle.number}`);
		gtTitle.font = { bold: true, size: 13 };
		gtTitle.alignment = { horizontal: "center", vertical: "middle" };

		ws.addRow(["", "", "", "", ""]); // spacer

		// ---- TOTAL RADOVI (all nalogs)
		const gtRadovi = ws.addRow(["Ukupno – svi nalozi (radovi)", "", "", "", ""]);
		ws.mergeCells(`A${gtRadovi.number}:D${gtRadovi.number}`);
		gtRadovi.getCell(1).font = { bold: true };

		gtRadovi.getCell(5).value = {
		  formula: totalRadoviRows.length
		    ? `SUM(${totalRadoviRows.map(r => `E${r}`).join(",")})`
		    : 0
		};
		gtRadovi.getCell(5).numFmt = "#,##0.00";
		gtRadovi.getCell(5).font = { bold: true };

		// ---- TOTAL MATERIJAL (all nalogs)
		const gtMat = ws.addRow(["Ukupno – sav materijal", "", "", "", ""]);
		ws.mergeCells(`A${gtMat.number}:D${gtMat.number}`);
		gtMat.getCell(1).font = { bold: true };

		gtMat.getCell(5).value = {
		  formula: totalMaterijalRows.length
		    ? `SUM(${totalMaterijalRows.map(r => `E${r}`).join(",")})`
		    : 0
		};
		gtMat.getCell(5).numFmt = "#,##0.00";
		gtMat.getCell(5).font = { bold: true };

		// Optional: thick border around grand totals
		borderNalog(ws, gtTitle.number, gtMat.number);

  await wb.xlsx.writeFile(outFile);
  console.log("Saved:", outFile);
}


function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

var daysInWeek = ["PONEDELJAK","UTORAK","SREDU","ČETVRTAK","PETAK","SUBOTU","NEDELJU"];


const sendEmail = () => {
		majstoriDB.find({uniqueId:{$nin:podizvodjaci},aktivan:true}).toArray()
		.then((majstori)=>{
			var idoviMajstora = [];
			for(var i=0;i<majstori.length;i++){
				idoviMajstora.push(majstori[i].uniqueId);
			}
			majstoriDB.find({uniqueId:{$in:podizvodjaci}}).toArray()
			.then((podizvodjaciIzvestaj)=>{
				naloziDB.find({"datum.datum":getDateAsStringForDisplay(new Date())}).toArray()
				.then((danasnjiNalozi)=>{
					var nalogaDanas = danasnjiNalozi.length;
					var idoviDanasnjihNaloga = [];
					for(var i=0;i<danasnjiNalozi.length;i++){
						idoviDanasnjihNaloga.push(danasnjiNalozi[i].broj)
					}
					var naloziPodizvodjaca = 0;
					for(var i=0;i<danasnjiNalozi.length;i++){
						if(podizvodjaci.indexOf(danasnjiNalozi[i].majstor)>=0){
							naloziPodizvodjaca++;
						}
					}
					checkInMajstoraDB.find({uniqueId:{$in:idoviMajstora},date:{$in:[new Date().getDate().toString().padStart("0",2),Number(new Date().getDate().toString().padStart("0",2))]},month:{$in:[eval(new Date().getMonth()+1).toString().padStart("0",2),Number(eval(new Date().getMonth()+1).toString().padStart("0",2))]},year:new Date().getFullYear()}).toArray()
					.then((checkInMajstora)=>{
						for(var i=0;i<majstori.length;i++){
							majstori[i].checkIn = [];
							for(var j=0;j<checkInMajstora.length;j++){
								if(majstori[i].uniqueId==checkInMajstora[j].uniqueId){
									majstori[i].checkIn.push(checkInMajstora[j]);
								}
							}
						}

						dodeljivaniNaloziDB.find({majstor:{$in:idoviMajstora},"datum.datum":getDateAsStringForDisplay(new Date())}).toArray()
						.then((dodele)=>{
							for(var i=0;i<majstori.length;i++){
								majstori[i].dodeljivaniNalozi = [];
								for(var j=0;j<dodele.length;j++){
									if(dodele[j].majstor==majstori[i].uniqueId && majstori[i].dodeljivaniNalozi.indexOf(dodele[j].nalog)<0){
										majstori[i].dodeljivaniNalozi.push(dodele[j].nalog)
									}
								}
							}

							naloziDB.find({}).toArray()
							.then((nalozi)=>{
								var fakturisanIznos = 0;
								var realizovanIznos = 0;
								for(var i=0;i<nalozi.length;i++){
									if(nalozi[i].statusNaloga=="Fakturisan"){
										fakturisanIznos = fakturisanIznos + parseFloat(nalozi[i].ukupanIznos);
									}
									realizovanIznos = realizovanIznos + parseFloat(nalozi[i].ukupanIznos);
								}
								var ukupnoDodeljenihMajstorima = [];
								var ukupnoDodeljenihMajstorimaDanas = [];
								for(var i=0;i<majstori.length;i++){
									for(var j=0;j<majstori[i].dodeljivaniNalozi.length;j++){
										if(ukupnoDodeljenihMajstorima.indexOf(majstori[i].dodeljivaniNalozi[j])<0){
											ukupnoDodeljenihMajstorima.push(majstori[i].dodeljivaniNalozi[j]);
										}
									}
								}
								for(var i=0;i<ukupnoDodeljenihMajstorima.length;i++){
									if(idoviDanasnjihNaloga.indexOf(ukupnoDodeljenihMajstorima[i])){
										ukupnoDodeljenihMajstorimaDanas.push(ukupnoDodeljenihMajstorima[i])
									}
								}
								var html = "<p style=\"font-size:20px;\"><b>DNEVNI IZVEŠTAJ ZA "+daysInWeek[(new Date().getDay() + 6) % 7]+" - "+getDateAsStringForDisplay(new Date())+"</b></p>";
								html += "<p><b>Ukupno fakturisano:</b> "+brojSaRazmacima(fakturisanIznos)+"</p>";
								html += "<p><b>Ukupno realizovano:</b> "+brojSaRazmacima(realizovanIznos)+"</p>";
								html += "<p><b>Danasnji broj naloga:</b> "+nalogaDanas+" / "+ukupnoDodeljenihMajstorimaDanas.length+"(dodeljenih)</p>";
								html += "<p><b>Dodeljeno podizvodjacima:</b> "+naloziPodizvodjaca+"</p>";
								html += "-----------------------------------------------------------------------"
								html += "<p style=\"font-size:20px;margin-bottom:10px\"><b>MAJSTORI:</b></p>"
								for(var i=0;i<majstori.length;i++){
									html += "<div style=\"margin-bottom:10px;font-size:16px\"><b>"+majstori[i].ime+"</b><br>";

									var vremeDolaska = majstori[i].checkIn.length>0 ? majstori[i].checkIn[0].timestamp : "/";
									var vremeOdlaska = majstori[i].checkIn.length>1 ? majstori[i].checkIn[majstori[i].checkIn.length-1].timestamp : "/";
									html += "<p style=\"padding-left:10px;margin:0;font-size:12px\"><b>Vreme dolaska: </b>"+vremeDolaska+"</p>"
									html += "<p style=\"padding-left:10px;margin:0;font-size:12px\"><b>Vreme odlaska: </b>"+vremeOdlaska+"</p>";
									var radnoVreme = "/";
									if(vremeDolaska!="/" && vremeOdlaska!="/"){
										var totalMiliseconds = majstori[i].checkIn[majstori[i].checkIn.length-1].datetime - majstori[i].checkIn[0].datetime;
										var totalMinutes =  Math.floor(totalMiliseconds / 60000);
										var hours = Math.floor(totalMinutes / 60);
										var minutes = totalMinutes % 60;
										radnoVreme = String(hours).padStart(2, '0') + ":" + String(minutes).padStart(2, '0');
									}
									html += "<p style=\"padding-left:10px;margin:0;font-size:12px\"><b>Radno vreme: </b>"+radnoVreme+"</p>"
									html += "<p style=\"padding-left:10px;margin:0;font-size:12px\"><b>Dodeljeno naloga: </b>"+majstori[i].dodeljivaniNalozi.length+"</p>"

	
								}
								html += "<p style=\"margin-top:20px;font-size:20px\"><b>KRAJ IZVEŠTAJA</b></p>"
								html += "</div>"
								
								const mailOptions = {
						        from: 'admin@poslovigrada.rs', // Sender address
						        to: 'miloscane@gmail.com',//,stefan.jankovic.ckp@gmail.com,marija.slijepcevic@poslovigrada.rs,doca051@gmail.com', // List of recipients
						        subject: 'Poslovi Grada - Dnevni izvestaj za '+daysInWeek[(new Date().getDay() + 6) % 7]+" - "+getDateAsStringForDisplay(new Date()),
						        html: html
						    };

						    transporter.sendMail(mailOptions, (error, info) => {
						        if (error) {
						            console.error('Error sending email:', error);
						        } else {
						            console.log('Email sent:', info.response);
						        }
						    });
							})
							.catch((error)=>{
								logError(error);
							})

							
						})
						.catch((error)=>{
							logError(error)
						})
					})
					.catch((error)=>{
						logError(error);
					})

					
				})
				.catch((error)=>{
					logError(error)
				})
			})
			.catch((error)=>{
				logError(error);
			})
		})
		.catch((error)=>{
			logError(error);
		})
    
};

const saveStops = async () => {
	console.log("Saving stops")
	var date = new Date();
	var vozila2 = JSON.parse(JSON.stringify(vozila));
	var startTime = date.toISOString().split('T')[0] + " 00:00:00";
	var endTime = date.toISOString().split('T')[0] + " 23:59:59";

	vozila2.date = getDateAsStringForInputObject(date);
	config = {
    url: baseUrl + '/api/DailySummary/GetDailySummary',
    method: 'POST', // If necessary
    headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    },
    data: { 
    	'ClientId': process.env.telematicsid, 
    	'TimeZone':'Central Standard Time',
    	'StartTime': startTime,
      'EndTime': endTime
    }
	};
	
	console.log("Waiting daily summary");

	var dailySummary = await axios(config);
	for(var i=0;i<dailySummary.data.length;i++){
		for(var j=0;j<vozila2.vozila.Data.length;j++){
			if(vozila2.vozila.Data[j].DeviceName==dailySummary.data[i].RegNo){
				vozila2.vozila.Data[j].dailySummary = dailySummary.data[i];
			}
		}
	}
	
	for(var i=0;i<vozila2.vozila.Data.length;i++){
		var config = {
      url: baseUrl + '/api/Trip/GetMileageSummary',
      method: 'POST',
      headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
      },
      data: {
          'ImeiNumber': Number(vozila2.vozila.Data[i].ImeiNumber),
          'StartTime': startTime,
          'EndTime': endTime,
          'TimeZone': 'Central European Standard Time'
      }
    };

    const response = await axios(config);
    vozila2.vozila.Data[i].mileageSummary = response.data;
    
		await new Promise(resolve => setTimeout(resolve, 2000));

	}

	

	

	

	var assetIds = [];
	for(var i=0;i<vozila2.vozila.Data.length;i++){
		//console.log(vozila2.vozila.Data[i])
		assetIds.push(vozila2.vozila.Data[i].dailySummary.VehicleId)
		//assetIds.push(vozila2.vozila.Data[i].ImeiNumber)
	}

	/*console.log("ClientId:")
	console.log(vozila2.clientInfo)
	console.log("AssetIds:")
	console.log(assetIds)

	for(var i=0;i<assetIds.length;i++){
		var config = {
      url: baseUrl + '/api/fuel/AssetFuelInfo',
      method: 'POST',
      headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
      },
      data: {
          'AssetId': assetIds[i],
          'StartDate': startTime,
          'EndDate': endTime,
          'TimeZoneID': 'Central European Standard Time'
      }
    };
    //console.log(config.data);
    const response = await axios(config);
    await new Promise(resolve => setTimeout(resolve, 2000));
    if(response.data.length>0){
    	console.log(response.data[0].refills);
    console.log("##########################REQUEST DONE##################################################")
    }
    
	}*/



	stopoviDB.insertOne(vozila2)
  .then((dbResponse)=>{
  	console.log("Wrote stops for "+date)
  })
  .catch((error)=>{
  	logError(error)
  })
};

//setTimeout(function(){saveStops();},11000)

schedule.scheduleJob('59 23 * * *', sendEmail);
schedule.scheduleJob('00 23 * * *', saveStops);


server.get('/',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==5){
			res.redirect("/stefan/naslovna");
		}else if(Number(req.session.user.role)==10){
			res.redirect("/administracija");
		}else if(Number(req.session.user.role)==20){
			res.redirect("/dispecer/otvoreniNalozi")
		}else if(Number(req.session.user.role)==25){
			res.redirect("/kontrola/naslovna")
		}else if(Number(req.session.user.role)==30){
			res.redirect("/podizvodjac/otvoreniNalozi")
		}else if(Number(req.session.user.role)==40){
			res.redirect("/spremniNalozi")
		}else if(Number(req.session.user.role)==50){
			res.redirect("/magacioner/stanje")
		}else if(Number(req.session.user.role)==60){
			res.redirect("/majstor/nalozi")
		}else if(Number(req.session.user.role)==70){
			res.redirect("/cuprija/stanje")
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>",
				user: req.session.user
			});
		}
	}else{
		res.redirect("/login");
	}
});


 
server.get('/administracija',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			naloziDB.find({}).toArray()
			.then((nalozi) => {
				var ukupnoNaloga = 0;
				var ukupnoObracunataVrednostNaloga = 0;
				var ukupnoFakturisanIznos = 0;
				var ukupnoFakturisanihNaloga = 0;
				var ukupnoNefakturisanIznos = 0;
				var ukupnoNefakturisanihNaloga = 0;
				var ukupnoNezavrsenihNaloga = 0;
				var ukupnoNeobracunatihNaloga = 0;
				var ukupnoSpremnihIznos = 0;
				var ukupnoSpremnihNaloga = 0;
				var ukupnoRealizovano = 0;
				for(var i=0;i<nalozi.length;i++){
					var nalog = nalozi[i];
					ukupnoNaloga++;
					if(!isNaN(parseFloat(nalog.ukupanIznos))){
						ukupnoObracunataVrednostNaloga = ukupnoObracunataVrednostNaloga +parseFloat(nalog.ukupanIznos);
					}
					if(nalog.statusNaloga=="Fakturisan"){
						ukupnoFakturisanihNaloga++;
						ukupnoFakturisanIznos = ukupnoFakturisanIznos + parseFloat(nalog.ukupanIznos);
					}else if(nalog.statusNaloga=="Završeno" || nalog.statusNaloga=="Spreman za fakturisanje" || nalog.statusNaloga=="Nalog u Stambenom"){
						ukupnoNefakturisanihNaloga++;
						if(!isNaN(parseFloat(nalog.ukupanIznos))){
							ukupnoNefakturisanIznos = ukupnoNefakturisanIznos + parseFloat(nalog.ukupanIznos);
						}
						
					}

					if(nalog.statusNaloga=="Spreman za fakturisanje"){
						if(!isNaN(parseFloat(nalog.ukupanIznos))){
							ukupnoSpremnihIznos = ukupnoSpremnihIznos + parseFloat(nalog.ukupanIznos);
						}
						ukupnoSpremnihNaloga++;
					}

					if(nalog.statusNaloga != "Završeno" && nalog.statusNaloga != "Fakturisan" && nalog.statusNaloga != "Spreman za fakturisanje"){
						ukupnoNezavrsenihNaloga++;
					}

					if(parseFloat(nalog.ukupanIznos)==0 || isNaN(parseFloat(nalog.ukupanIznos))){
						ukupnoNeobracunatihNaloga++;
					}
				}

				var informacijeJson = {};
				informacijeJson.ukupnoNaloga = ukupnoNaloga;
				informacijeJson.ukupnoObracunataVrednostNaloga = ukupnoObracunataVrednostNaloga;
				informacijeJson.ukupnoFakturisanIznos = ukupnoFakturisanIznos;
				informacijeJson.ukupnoFakturisanihNaloga = ukupnoFakturisanihNaloga;
				informacijeJson.ukupnoNefakturisanIznos = ukupnoNefakturisanIznos;
				informacijeJson.ukupnoNefakturisanihNaloga = ukupnoNefakturisanihNaloga;
				informacijeJson.ukupnoNezavrsenihNaloga = ukupnoNezavrsenihNaloga;
				informacijeJson.ukupnoNeobracunatihNaloga = ukupnoNeobracunatihNaloga;
				informacijeJson.ukupnoSpremnihIznos = ukupnoSpremnihIznos;
				informacijeJson.ukupnoSpremnihNaloga = ukupnoSpremnihNaloga;
				informacijeJson.ukupnoRealizovano = ukupnoSpremnihIznos + ukupnoFakturisanIznos;
				res.render("administracija/administracija",{
					pageTitle:"Насловна",
					user: req.session.user,
					informacije: informacijeJson
				})
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					message: "<div class=\"text\">Дошло је до грешке у бази податка 116.</div>"
				});
			});
		}else{
			res.render("message",{
				pageTitle: "Програмска грешка",
				message: "<div class=\"text\">Дошло је до грешке у бази податка 116.</div>"
			});
		}
	}else{

	}
});

server.get('/administracija2',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			res.render("administracija/administracija2",{
				pageTitle: "Статистика фирме",
				user:req.session.user
			});
		}else{
			res.render("message",{
				pageTitle: "Greska",
				user:req.session.user,
				message: "<div class=\"text\">Vas nalog nije ovlascen da vidi ovu stranicu.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});


/*server.get("/sastanak",async(req,res)=>{
	naloziDB.find({majstor:{$nin:podizvodjaci},"datum.datum":{$regex:"03.2025"}}).sort({ "datum.datetime": 1 }).toArray()
	.then((nalozi)=>{
		var nalogIds = [];
		for(var i=0;i<nalozi.length;i++){
			nalogIds.push(nalozi[i].broj);
		}
		dodeljivaniNaloziDB.find({"datum.datum":{$regex:"03.2025"},deleted:{$exists:false}}).toArray()
		.then((dodele)=>{
			majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray()
			.then((majstori)=>{
				istorijaNalogaDB.find({broj:{$in:nalogIds}}).sort({ datetime: 1 }).toArray()
				.then((istorijatNaloga)=>{
					for(var i=0;i<nalozi.length;i++){
						nalozi[i].istorija = [];
						for(var j=0;j<istorijatNaloga.length;j++){
							if(nalozi[i].broj==istorijatNaloga[j].broj){
								nalozi[i].istorija.push(istorijatNaloga[j]);
							}
						}
					}
					res.render("sastanak",{
						pageTitle: "Састанак",
						nalozi: nalozi,
						dodele: dodele,
						majstori: majstori
					})
				})
			})
			.catch((error)=>{
				console.log(error)
			})
		})
		.catch((error)=>{
			console.log(error)
		})
	})
	.catch((error)=>{
		console.log(error)
	})
})*/


server.post('/obrisiPotrebnaFinalizacija',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var setObj	=	{ $set: {
				statusFin: "Gotovo"
			}};
			izvestajiDB.updateOne({nalog:req.body.brojnaloga.toString(),izvestaj:{$regex:"POTREBNA FINALIZACIJA ILI"},statusFin:{$ne:"Gotovo"}},setObj)
			.then((dbResponse)=>{
				res.redirect("/administracija/potrebnaFinalizacija")
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1849.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Ваш налог није овлашћен да ради ово.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
})
 
server.get('/administracija/potrebnaFinalizacija',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			izvestajiDB.find({izvestaj:{$regex:"POTREBNA FINALIZACIJA ILI"},statusFin:{$ne:"Gotovo"}}).toArray()
			.then((izvestaji)=>{
				var brojeviNaloga = [];
				for(var i=0;i<izvestaji.length;i++){
					brojeviNaloga.push(izvestaji[i].nalog);
				}
				naloziDB.find({broj:{$in:brojeviNaloga}}).toArray()
				.then((nalozi)=>{
					res.render("administracija/potrebnaFinalizacija",{
						pageTitle:"За Финализацију или копање",
						nalozi: nalozi,
						user: req.session.user
					})
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						message: "<div class=\"text\">Дошло је до грешке у бази податка 1841.</div>"
					});
				})
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1849.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
})

server.get('/odobrenje',async (req,res)=>{
	res.redirect("/odobrenje/"+getDateAsStringForInputObject(new Date())+"/"+getDateAsStringForInputObject(new Date()))
})

server.get('/odobrenje/:datum1/:datum2',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				const odDatuma = req.params.datum1 + "T00:00:00Z";
				const doDatuma = req.params.datum2 + "T23:59:59Z";
				var stambenoInfo = await portalStambenoTestDB.find({vrsta_promene:"STATUS",status_code:"NA_ODOBRENJU",tip_partije:"VIK",datum_azuriranja:{$gte:odDatuma,$lte:doDatuma}}).toArray();
				//var stambenoInfo = await portalStambenoTestDB.find({vrsta_promene:"STATUS",status_code:"NA_ODOBRENJU",datum_azuriranja:{$regex:"2024-10-23"}}).toArray();
				

				const seen = new Set();
				stambenoInfo = stambenoInfo.filter(item => {
				    if (seen.has(item.broj_naloga)) {
				        return false;
				    }
				    seen.add(item.broj_naloga);
				    return true;
				});

				var brojeviNaloga = [];
				for(var i=0;i<stambenoInfo.length;i++){
					brojeviNaloga.push(stambenoInfo[i].broj_naloga.toString())
				}
				var nalozi = await naloziDB.find({broj:{$in:brojeviNaloga}}).toArray();
				for(var i=0;i<stambenoInfo.length;i++){
					stambenoInfo[i].nalogPortal = {};
					for(var j=0;j<nalozi.length;j++){
						if(stambenoInfo[i].broj_naloga.toString()==nalozi[j].broj){
							stambenoInfo[i].nalogPortal = nalozi[j];
						}
					}
				}

				for(var i=0;i<stambenoInfo.length;i++){
					if(podizvodjaci.indexOf(stambenoInfo[i].nalogPortal.majstor)>=0){
						stambenoInfo.splice(i,1);
						i--
					}
				}



				res.render("administracija/odobrenje",{
					pageTitle:"Poslato na odobrenje za period od "+reshuffleDate(req.params.datum1)+" do "+reshuffleDate(req.params.datum2),
					stambenoInfo: stambenoInfo,
					datum1: req.params.datum1,
					datum2: req.params.datum2,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1849.</div>"
				});
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
})


server.get('/odobrenjePodizvodjaci',async (req,res)=>{
	res.redirect("/odobrenjePodizvodjaci/"+getDateAsStringForInputObject(new Date())+"/"+getDateAsStringForInputObject(new Date()))
})

server.get('/odobrenjePodizvodjaci/:datum1/:datum2',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				const odDatuma = req.params.datum1 + "T00:00:00Z";
				const doDatuma = req.params.datum2 + "T23:59:59Z";
				var stambenoInfo = await portalStambenoTestDB.find({vrsta_promene:"STATUS",status_code:"NA_ODOBRENJU",tip_partije:"VIK",datum_azuriranja:{$gte:odDatuma,$lte:doDatuma}}).toArray();
				//var stambenoInfo = await portalStambenoTestDB.find({vrsta_promene:"STATUS",status_code:"NA_ODOBRENJU",datum_azuriranja:{$regex:"2024-10-23"}}).toArray();
				

				const seen = new Set();
				stambenoInfo = stambenoInfo.filter(item => {
				    if (seen.has(item.broj_naloga)) {
				        return false;
				    }
				    seen.add(item.broj_naloga);
				    return true;
				});

				var brojeviNaloga = [];
				for(var i=0;i<stambenoInfo.length;i++){
					brojeviNaloga.push(stambenoInfo[i].broj_naloga.toString())
				}
				var nalozi = await naloziDB.find({broj:{$in:brojeviNaloga}}).toArray();
				for(var i=0;i<stambenoInfo.length;i++){
					stambenoInfo[i].nalogPortal = {};
					for(var j=0;j<nalozi.length;j++){
						if(stambenoInfo[i].broj_naloga.toString()==nalozi[j].broj){
							stambenoInfo[i].nalogPortal = nalozi[j];
						}
					}
				}

				for(var i=0;i<stambenoInfo.length;i++){
					if(podizvodjaci.indexOf(stambenoInfo[i].nalogPortal.majstor)<0){
						stambenoInfo.splice(i,1);
						i--
					}
				}



				res.render("administracija/odobrenjePodizvodjaci",{
					pageTitle:"Poslato na odobrenje za podizvodjace za period od "+reshuffleDate(req.params.datum1)+" do "+reshuffleDate(req.params.datum2),
					stambenoInfo: stambenoInfo,
					datum1: req.params.datum1,
					datum2: req.params.datum2,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1849.</div>"
				});
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
})

server.get('/zaOcenu',async (req,res)=>{
	res.redirect("/zaOcenu/"+getDateAsStringForInputObject(new Date()))
})

server.get('/zaOcenu/:datum',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var nalozi = await naloziDB.find({"prijemnica.datum.datum":reshuffleDate(req.params.datum)}).toArray()
				res.render("administracija/zaOcenu",{
					pageTitle:"Za ocenu datum: "+reshuffleDate(req.params.datum),
					nalozi: nalozi,
					datum: req.params.datum,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1849.</div>"
				});
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
})

server.get('/login',async (req,res)=>{
	if(req.session.user){
		res.redirect("/")
	}else{
		if(req.query.url){
			res.render("login",{
				pageTitle: "Пријављивање",
				url:	decodeURIComponent(req.query.url)
			});
		}else{
			res.render("login",{
				pageTitle: "Пријављивање"
			});
		}
	}
});

server.post('/login',async (req,res)=>{
	if(req.session.user){
		res.redirect("/")
	}else{
		const loginJson = JSON.parse(req.body.json)
		const username = loginJson.username.toLowerCase();
		const password = hashString(loginJson.password);
		usersDB.find({email:username}).toArray()
		.then((korisnici) => {
			if(korisnici.length>0){
				if(korisnici[0].password==password){
					var sessionObject	=	JSON.parse(JSON.stringify(korisnici[0]));
					if(Number(sessionObject.role)==10){
						sessionObject.opstine = radneJedinice;
					}
					delete sessionObject.password;
					req.session.user	=	sessionObject;
					if(loginJson.url){
						res.redirect(loginJson.url);
					}else{
						res.redirect('/');
					}
				}else{
					res.render("messageNotLoggedIn",{
						pageTitle: "Грешка",
						message: "<div class=\"text\">Унели сте погрешну лозинку.</div><div class=\"button\"><a href=\"/login\" onclick=\"loadGif()\">Покушај поново</a></div>"
					});
				}
			}else{
				majstoriDB.find({username:username}).toArray()
				.then((majstori)=>{
					if(majstori.length>0){
						if(majstori[0].password==password){
							var sessionObject	=	JSON.parse(JSON.stringify(majstori[0]));
							delete sessionObject.password;
							req.session.user	=	sessionObject;
							req.session.user.role = 60;
							req.session.user.name = req.session.user.ime;
							if(loginJson.url){
								res.redirect(loginJson.url);
							}else{
								res.redirect('/');
							}
						}else{
							res.render("messageNotLoggedIn",{
								pageTitle: "Грешка",
								message: "<div class=\"text\">Унели сте погрешну лозинку.</div><div class=\"button\"><a href=\"/login\" onclick=\"loadGif()\">Покушај поново</a></div>"
							});
						}
					}else{
						res.render("messageNotLoggedIn",{
							pageTitle: "Грешка",
							message: "<div class=\"text\">Не постоји корисник са унетом електронском поштом.</div><div class=\"button\"><a href=\"/login\" onclick=\"loadGif()\">Покушај поново</a></div>"
						});
					}
				})
				.catch((error)=>{
					logError(error);
					res.render("messageNotLoggedIn",{
						pageTitle: "Програмска грешка",
						message: "<div class=\"text\">Дошло је до грешке у бази податка 2263.</div><div class=\"button\"><a href=\"/login\" onclick=\"loadGif()\">Покушај поново</a></div>"
					});
				})
			}
		})
		.catch(error => {
			logError(error)
			res.render("messageNotLoggedIn",{
				pageTitle: "Програмска грешка",
				message: "<div class=\"text\">Дошло је до грешке у бази податка 147.</div><div class=\"button\"><a href=\"/login\" onclick=\"loadGif()\">Покушај поново</a></div>"
			});
		})
	}
});

server.get('/logout',async (req,res)=>{
	if(req.session){
		req.session.destroy(function(){});
	}
	res.redirect('/login');
});

server.get('/zaboravljena-lozinka',async (req,res)=>{
	if(req.session.user){
		res.redirect("/")
	}else{
		res.render("zaboravljenaLozinka",{
			pageTitle: "Поновно постављање лозинке"
		});
	}
});

server.post('/zaboravljena-lozinka',async (req,res)=>{
	if(req.session.user){
		res.redirect("/")
	}else{
		const loginJson = JSON.parse(req.body.json)
		const username = loginJson.username;
		usersDB.find({email:username}).toArray()
		.then((korisnici) => {
			if(korisnici.length>0){
				var resetId = generateId(50);
				var date = getDateAsStringForInputObject(new Date());
				var datetime = new Date().getTime();
				var setObj	=	{ $set: {
					resetPassDate: date,
					resetPassTime: datetime,
					resetPassId: resetId
				}};
				usersDB.updateOne({email:username},setObj)
				.then((dbResponse) => {
					var mailOptions = {
						from: '"ВиК Портал Послова Града" <admin@poslovigrada.rs>',
						to: username,
						subject: 'Ресетовање лозинке за портал',
						html: 'Како бисте поставили нову лозинку отворите следећи линк <a href="'+process.env.siteurl+'/reset-lozinke/'+resetId+'">'+process.env.siteurl+'/reset-lozinke/'+resetId+'</a>.Линк је валидан само 30 минута.<br>&nbsp;<br>Уколико не препознајете ову активност игноришите ову поруку.'+mailPotpis
					};
						
					transporter.sendMail(mailOptions, (error, info) => {
						if (error) {
							logError(error);
							res.render("messageNotLoggedIn",{
								pageTitle: "Грешка",
								message: "<div class=\"text\">Дошло је до грешке приликом слања поруке.</div><div class=\"button\"><a href=\"/zaboravljena-lozinka\" onclick=\"loadGif()\">Покушај поново</a></div>"
							});
						}else{
							res.render("messageNotLoggedIn",{
								pageTitle: "Обавештење",
								message: "<div class=\"text\">Успешно послат линк за ресетовање лозинке на адресу "+username+", након промене лозинке покушајте да се улогујете. Линк је валидан само 30 минута.</div><div class=\"button\"><a href=\"/login\" onclick=\"loadGif()\">Улогуј се</a></div>"
							});
						}
					});
				})
				.catch(error=>{
					logError(error);
					res.render("messageNotLoggedIn",{
						pageTitle: "Програмска грешка",
						message: "<div class=\"text\">Дошло је до грешке у бази податка 194.</div><div class=\"button\"><a href=\"/zaboravljena-lozinka\" onclick=\"loadGif()\">Покушај поново</a></div>"
					});
				})
				
			}else{
				res.render("messageNotLoggedIn",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Не постоји корисник са унетом електронском поштом.</div><div class=\"button\"><a href=\"/zaboravljena-lozinka\" onclick=\"loadGif()\">Покушај поново</a></div>"
				});
			}
		})
		.catch(error => {
			logError(error)
			res.render("messageNotLoggedIn",{
				pageTitle: "Програмска грешка",
				message: "<div class=\"text\">Дошло је до грешке у бази податка 189.</div><div class=\"button\"><a href=\"/zaboravljena-lozinka\" onclick=\"loadGif()\">Покушај поново</a></div>"
			});
		})
	}
});

server.get('/reset-lozinke/:resetId',async (req,res)=>{
	if(req.session.user){
		res.redirect("/")
	}else{
		usersDB.find({resetPassId:req.params.resetId}).toArray()
		.then((korisnici) => {
			if(korisnici.length>0){
				var korisnikJson = JSON.parse(JSON.stringify(korisnici[0]));
				if(new Date().getTime()-Number(korisnikJson.resetPassTime)<=resetPassLimit){
					res.render("resetovanjeLozinke",{
						pageTitle: "Ресетовање лозинке",
						resetId: req.params.resetId
					});
				}else{
					res.render("messageNotLoggedIn",{
						pageTitle: "Грешка",
						message: "<div class=\"text\">Линк за ресетовање лозинке је истекао.</div><div class=\"button\"><a href=\"/zaboravljena-lozinka\" onclick=\"loadGif()\">Ресетуј лозинку поново</a></div>"
					});
				}
			}else{
				res.render("messageNotLoggedIn",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Неважећи линк за ресетовање лозинке</div><div class=\"button\"><a href=\"/zaboravljena-lozinka\" onclick=\"loadGif()\">Улогуј се</a></div>"
				});
			}
		})
		.catch(error => {
			logError(error);
			res.render("messageNotLoggedIn",{
				pageTitle: "Програмска грешка",
				message: "<div class=\"text\">Дошло је до грешке у бази податка 273.</div><div class=\"button\"><a href=\"/login\" onclick=\"loadGif()\">Покушај поново</a></div>"
			});
		})
	}
});

server.post('/reset-lozinke',async (req,res)=>{
	if(req.session.user){
		res.redirect("/")
	}else{
		var formJson = JSON.parse(req.body.json);
		usersDB.find({resetPassId:formJson.resetId}).toArray()
		.then((korisnici) => {
			if(korisnici.length>0){
				var korisnikJson = JSON.parse(JSON.stringify(korisnici[0]));
				if(new Date().getTime()-Number(korisnikJson.resetPassTime)<=resetPassLimit){
					if(formJson.password == formJson.password2){
						var newPassword = formJson.password;
						if(newPassword!=newPassword.toLowerCase() && newPassword.length<12 && /\d/.test(newPassword)){
							var setObj	=	{ $set: {
								resetPassDate: "",
								resetPassTime: "",
								resetPassId: "",
								password: hashString(newPassword)
							}};
							usersDB.updateOne({resetPassId:formJson.resetId},setObj)
							.then((korisnici) => {
								res.render("messageNotLoggedIn",{
									pageTitle: "Обавештење",
									message: "<div class=\"text\">Лозинка успешно промењена.</div><div class=\"button\"><a href=\"/login\" onclick=\"loadGif()\">Улогуј се</a></div>"
								});
							})
							.catch(error=>{
								logError(error);
								res.render("messageNotLoggedIn",{
									pageTitle: "Програмска грешка",
									message: "<div class=\"text\">Дошло је до грешке у бази податка 293.</div><div class=\"button\"><a href=\"/zaboravljena-lozinka\" onclick=\"loadGif()\">Покушај поново</a></div>"
								});
							})
						}else{
							//Nema veliko slovo i nije dovoljno dugacka i nema broj
							res.render("messageNotLoggedIn",{
								pageTitle: "Грешка",
								message: "<div class=\"text\">Лозинке није довољно сигурна.</div><div class=\"button\"><a href=\"/reset-lozinke/"+formJson.resetId+"\" onclick=\"loadGif()\">Ресетуј лозинку поново</a></div>"
							});
						}
					}else{
						res.render("messageNotLoggedIn",{
							pageTitle: "Грешка",
							message: "<div class=\"text\">Лозинке се не подударају.</div><div class=\"button\"><a href=\"/zaboravljena-lozinka\" onclick=\"loadGif()\">Ресетуј лозинку поново</a></div>"
						});
					}
				}else{
					res.render("messageNotLoggedIn",{
						pageTitle: "Грешка",
						message: "<div class=\"text\">Линк за ресетовање лозинке је истекао.</div><div class=\"button\"><a href=\"/zaboravljena-lozinka\" onclick=\"loadGif()\">Ресетуј лозинку поново</a></div>"
					});
				}
			}else{
				res.render("messageNotLoggedIn",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Неважећи линк за ресетовање лозинке</div><div class=\"button\"><a href=\"/zaboravljena-lozinka\" onclick=\"loadGif()\">Улогуј се</a></div>"
				});
			}
		})
		.catch(error => {
			logError(error);
			res.render("messageNotLoggedIn",{
				pageTitle: "Програмска грешка",
				message: "<div class=\"text\">Дошло је до грешке у бази податка 273.</div><div class=\"button\"><a href=\"/login\" onclick=\"loadGif()\">Покушај поново</a></div>"
			});
		})
	}
});

server.get('/stefan/naslovna',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==5){
			naloziDB.find({}).toArray()
			.then((nalozi)=>{
				var informacije = {};
				informacije.realizovano = 0;
				informacije.realizovaniNalozi = 0;
				informacije.neobracunato = 0;
				informacije.nezavrsxeno = 0;
				informacije.fakturisano = {};
				informacije.fakturisano.iznos = 0;
				informacije.fakturisano.nalozi = 0;
				informacije.cekanje = {};
				informacije.cekanje.iznos = 0;
				informacije.cekanje.nalozi = 0;
				informacije.trenutni = {};
				informacije.trenutni.mesec = "";
				informacije.trenutni.godina = "";
				informacije.trenutni.iznos = 0;
				informacije.trenutni.nalozi = 0;
				informacije.trenutni.oporezivo = 0;
				informacije.trenutni.neoporezivo = 0;
				informacije.trenutni.pdv = 0;
				informacije.trenutni.fakturisano = {};
				informacije.trenutni.fakturisano.iznos = 0;
				informacije.trenutni.fakturisano.nalozi = 0;
				informacije.prethodni = {};
				informacije.prethodni.mesec = "";
				informacije.prethodni.godina = "";
				informacije.prethodni.iznos = 0;
				informacije.prethodni.nalozi = 0;
				informacije.prethodni.oporezivo = 0;
				informacije.prethodni.neoporezivo = 0;
				informacije.prethodni.pdv = 0;
				informacije.prethodni.fakturisano = {};
				informacije.prethodni.fakturisano.iznos = 0;
				informacije.prethodni.fakturisano.nalozi = 0;
				for(var i=0;i<nalozi.length;i++){
					//Ukupna statistika
					var iznosNaloga = isNaN(parseFloat(nalozi[i].ukupanIznos)) ? 0 : parseFloat(nalozi[i].ukupanIznos);
					informacije.realizovano = informacije.realizovano + iznosNaloga;
					var zavrseniStatusi = ["Završeno","Nalog u Stambenom","Spreman za fakturisanje","Fakturisan","Storniran","Storniran na SEF-u"];
					
					if(iznosNaloga>0){
						informacije.realizovaniNalozi++;
					}else{
						if(zavrseniStatusi.indexOf(nalozi[i].statusNaloga)>=0){
							informacije.neobracunato++;
						}
					}

					if(zavrseniStatusi.indexOf(nalozi[i].statusNaloga)<0){
						informacije.nezavrseno++;
					}

					if(nalozi[i].statusNaloga == "Fakturisan"){
						informacije.fakturisano.iznos = informacije.fakturisano.iznos + iznosNaloga;
						informacije.fakturisano.nalozi++;
					}

					var cekanjeStatus = ["Završeno","Nalog u Stambenom","Spreman za fakturisanje"];
					if(cekanjeStatus.indexOf(nalozi[i].statusNaloga)>=0){
						informacije.cekanje.iznos = informacije.cekanje.iznos + iznosNaloga;
						informacije.cekanje.nalozi++;
					}

					//Ovomesecna
					var today = new Date();
					var currentMonth = today.getMonth()+1;
					var month = currentMonth.toString().length==1 ? "0"+currentMonth : currentMonth;
					var year = today.getFullYear();
					var monthString = month+"."+year;
					informacije.trenutni.mesec = month;
					informacije.trenutni.godina = year;

					if(nalozi[i].prijemnica.datum.datum.includes(monthString)){
						informacije.trenutni.iznos = informacije.trenutni.iznos + iznosNaloga;
						informacije.trenutni.nalozi++;
						if(iznosNaloga>=500000){
							informacije.trenutni.neoporezivo = informacije.trenutni.neoporezivo + iznosNaloga;
						}else{
							informacije.trenutni.oporezivo = informacije.trenutni.oporezivo + iznosNaloga;
						}

						if(nalozi[i].statusNaloga=="Fakturisan"){
							informacije.trenutni.fakturisano.iznos = informacije.trenutni.fakturisano.iznos + iznosNaloga;
							informacije.trenutni.fakturisano.nalozi++;
						}
					}

					//prosli mesecna
					today.setMonth(today.getMonth() - 1);
					var currentMonth = today.getMonth()+1;
					var month = currentMonth.toString().length==1 ? "0"+currentMonth : currentMonth;
					var year = today.getFullYear();
					var monthString = month+"."+year;
					informacije.prethodni.mesec = month;
					informacije.prethodni.godina = year;

					if(nalozi[i].prijemnica.datum.datum.includes(monthString)){
						informacije.prethodni.iznos = informacije.prethodni.iznos + iznosNaloga;
						informacije.prethodni.nalozi++;
						if(iznosNaloga>=500000){
							informacije.prethodni.neoporezivo = informacije.prethodni.neoporezivo + iznosNaloga;
						}else{
							informacije.prethodni.oporezivo = informacije.prethodni.oporezivo + iznosNaloga;
						}

						if(nalozi[i].statusNaloga=="Fakturisan"){
							informacije.prethodni.fakturisano.iznos = informacije.prethodni.fakturisano.iznos + iznosNaloga;
							informacije.prethodni.fakturisano.nalozi++;
						}
					}

				}
				informacije.trenutni.pdv = informacije.trenutni.oporezivo*0.2;
				informacije.prethodni.pdv = informacije.prethodni.oporezivo*0.2;
				res.render("stefan/naslovna",{
					pageTitle:"Насловна",
					informacije: informacije,
					user: req.session.user
				});
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази података 1484.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/stefan/kategorije',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==5){
			naloziDB.find({}).toArray()
			.then((nalozi)=>{
				var meseci = [{broj:"02.2024",ime:"Februar 2024",kategorije:[]},{broj:"03.2024",ime:"Mart 2024",kategorije:[]},{broj:"04.2024",ime:"April 2024",kategorije:[]},{broj:"05.2024",ime:"Maj 2024",kategorije:[]}]
				var kategorije = ["Zamena","Sajla","Woma","Cprljenje","Kopanje","Rov","Betoniranje","Nekategorisano"]
				var informacije = {};
				for(var i=0;i<kategorije.length;i++){
					for(var j=0;j<meseci.length;j++){
						meseci[j].kategorije.push({kategorija:kategorije[i],iznos:0,ukupnoNaloga:0});
					}
				}


				for(var i=0;i<nalozi.length;i++){
					var iznosNaloga = isNaN(parseFloat(nalozi[i].ukupanIznos)) ? 0 : parseFloat(nalozi[i].ukupanIznos);
					if(nalozi[i].prijemnica.datum.datum!=""){
						if(podizvodjaci.indexOf(nalozi[i].majstor)<0){
							var mesecIndex = -1;
							for(var j=0;j<meseci.length;j++){
								if(nalozi[i].prijemnica.datum.datum.includes(meseci[j].broj)){
									mesecIndex = j;
								}
							}

							if(nalozi[i].kategorijeRadova.length>0 && mesecIndex>=0){
								for(var j=0;j<nalozi[i].kategorijeRadova.length;j++){
									for(var k=0;k<meseci[mesecIndex].kategorije.length;k++){
										if(meseci[mesecIndex].kategorije[k].kategorija==nalozi[i].kategorijeRadova[j]){
											meseci[mesecIndex].kategorije[k].iznos = meseci[mesecIndex].kategorije[k].iznos + iznosNaloga;
											meseci[mesecIndex].kategorije[k].ukupnoNaloga++;
										}
									}
								}
							}else{
								//nekategorisan
								for(var k=0;k<meseci[mesecIndex].kategorije.length;k++){
									if(meseci[mesecIndex].kategorije[k].kategorija=="Nekategorisano"){
										meseci[mesecIndex].kategorije[k].iznos = meseci[mesecIndex].kategorije[k].iznos + iznosNaloga;
										meseci[mesecIndex].kategorije[k].ukupnoNaloga++;
									}
								}
							}
						}
					}
				}
				
				res.render("stefan/kategorije",{
					pageTitle:"Категорије радова",
					meseci: meseci,
					user: req.session.user
				});
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази података 1484.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/kontrola/naslovna',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==25){
			try{
				var today = new Date();
				var opstinaFilter = {};
				if(req.session.user.region=="istok" || req.session.user.region=="ISTOK"){
					opstinaFilter = {
						radnaJedinica:{$in:istok}
					}
				}else if(req.session.user.region=="zapad" || req.session.user.region=="ZAPAD"){
					opstinaFilter = {
						radnaJedinica:{$in:zapad}
					}
				}else{
					opstinaFilter = {
						radnaJedinica:{$in:radneJedinice}
					}
				}
				var nalozi = await naloziDB.find({statusNaloga:{$nin:["Nalog u Stambenom","Završeno","Storniran","Spreman za fakturisanje","Fakturisan","Vraćen"]},...opstinaFilter}).toArray();
				var obracunatiNalozi = await naloziDB.find({"prijemnica.datum.datum":{$regex:eval(today.getMonth()+1).toString().padStart(2,"0")+"."+today.getFullYear()},...opstinaFilter}).toArray();
				
				var prikazOpstina = radneJedinice;
				if(req.session.user.region=="istok" || req.session.user.region=="ISTOK"){
					prikazOpstina = istok
				}else if(req.session.user.region=="zapad" || req.session.user.region=="ZAPAD"){
					prikazOpstina = zapad
				}

				var brojeviNaloga = [];
				for(var i=0;i<nalozi.length;i++){
					brojeviNaloga.push(nalozi[i].broj)
				}

				var izvestaji = await izvestajiDB.find({nalog:{$in:brojeviNaloga},izvestaj:{$regex: "urg",$options: "i"},"user.email":{$regex:"stambeno.com",$options:"i"}}).toArray()
				for(var i=0;i<nalozi.length;i++){
					nalozi[i].izvestaji = [];
					for(var j=0;j<izvestaji.length;j++){
						if(nalozi[i].broj==izvestaji[j].nalog){
							nalozi[i].izvestaji.push(izvestaji[j])
						}
					}
				}
				res.render("kontrola/neizvrseniNalozi",{
					pageTitle:"Статистика на дан "+getDateAsStringForDisplay(today),
					nalozi: nalozi,
					obracunatiNalozi: obracunatiNalozi,
					prikazOpstina: prikazOpstina,
					user: req.session.user
				});
			}catch(error){
				logError(error)
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 2517.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/kontrola/radnici',async (req,res)=>{
	if(!req.session.user){
		return res.redirect("/login?url="+encodeURIComponent(req.url));
	}
	try{
		var today = getDateAsStringForDisplay(new Date());
		var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
		var izvestaji = await dnevniIzvestajiDB.find({date:{$regex:today.split(".")[2]+"-"+today.split(".")[1]}}).toArray();
		//var izvestaji = await dnevniIzvestajiDB.find({date: { $gt: "2025-10-14" }}).toArray();
		var brojeviNaloga = [];
		for(var i=0;i<izvestaji.length;i++){
			for(var j=0;j<izvestaji[i].nalozi.length;j++){
				brojeviNaloga.push(izvestaji[i].nalozi[j].broj)
			}
		}
		var nalozi = await naloziDB.find({broj:{$in:brojeviNaloga}}).toArray();
		for(var i=0;i<izvestaji.length;i++){
			for(var j=0;j<izvestaji[i].nalozi.length;j++){
				izvestaji[i].nalozi[j].iznosNaloga = 0;
				for(var k=0;k<nalozi.length;k++){
					if(nalozi[k].broj==izvestaji[i].nalozi[j].broj){
						izvestaji[i].nalozi[j].iznosNaloga = parseFloat(nalozi[k].ukupanIznos)
					}
				}
			}
		}
		res.render("kontrola/majstorMesec",{
			user: req.session.user,
			pageTitle: "Pregled za "+today.split(".")[1]+"."+today.split(".")[2],
			datum: today.split(".")[1]+"."+today.split(".")[2],
			majstori: majstori,
			izvestaji: izvestaji
		})
	}catch(err){
		logError(err);
		res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Грешка у бази података 5104.</div>"
		});
	}
});

server.get('/kontrola/radnici/:datumYYYYMMDD',async (req,res)=>{
	if(!req.session.user){
		return res.redirect("/login?url="+encodeURIComponent(req.url));
	}
	try{
		var today = getDateAsStringForDisplay(new Date(req.params.datumYYYYMMDD));
		var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
		var izvestaji = await dnevniIzvestajiDB.find({date:{$regex:today.split(".")[2]+"-"+today.split(".")[1]}}).toArray();
		//var izvestaji = await dnevniIzvestajiDB.find({date: { $gt: "2025-10-14" }}).toArray();
		var brojeviNaloga = [];
		for(var i=0;i<izvestaji.length;i++){
			for(var j=0;j<izvestaji[i].nalozi.length;j++){
				brojeviNaloga.push(izvestaji[i].nalozi[j].broj)
			}
		}
		var nalozi = await naloziDB.find({broj:{$in:brojeviNaloga}}).toArray();
		for(var i=0;i<izvestaji.length;i++){
			for(var j=0;j<izvestaji[i].nalozi.length;j++){
				izvestaji[i].nalozi[j].iznosNaloga = 0;
				for(var k=0;k<nalozi.length;k++){
					if(nalozi[k].broj==izvestaji[i].nalozi[j].broj){
						izvestaji[i].nalozi[j].iznosNaloga = parseFloat(nalozi[k].ukupanIznos)
					}
				}
			}
		}
		res.render("kontrola/majstorMesec",{
			user: req.session.user,
			pageTitle: "Pregled za "+today.split(".")[1]+"."+today.split(".")[2],
			datum: today.split(".")[1]+"."+today.split(".")[2],
			majstori: majstori,
			izvestaji: izvestaji
		})
	}catch(err){
		logError(err);
		res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Грешка у бази података 5104.</div>"
		});
	}
});

server.get('/kontrola/opomena/:id',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==25){
			majstoriDB.find({uniqueId:req.params.id}).toArray()
			.then((majstori)=>{
				pomocniciDB.find({uniqueId:req.params.id}).toArray()
				.then((pomocnici)=>{
					usersDB.find({email:req.params.id}).toArray()
					.then((users)=>{
						var radnik = majstori.length>0 ? majstori[0] : pomocnici.length>0 ? pomocnici[0] : users.length>0 ? users[0] : false;
						if(radnik!=false){
							opomeneDB.find({uniqueId:req.params.id,month:eval(new Date().getMonth()+1).toString().padStart(2,"0"),date:new Date().getDate().toString().padStart(2,"0"),year:new Date().getFullYear()}).toArray()
							.then((opomene)=>{
								checkInMajstoraDB.find({uniqueId:req.params.id,month:{$in:[eval(new Date().getMonth()+1).toString().padStart(2,"0"),eval(new Date().getMonth()+1)]},date:{$in:[new Date().getDate().toString().padStart(2,"0"),new Date().getDate()]},year:new Date().getFullYear()}).toArray()
								.then((checkIns)=>{
									res.render("kontrola/opomena",{
										pageTitle: "Напомена за дан: "+getDateAsStringForDisplay(new Date()) + " | "+ daniUNedelji[new Date().getDay()],
										user: req.session.user,
										radnik: radnik,
										opomene: opomene,
										checkIns: checkIns
									})
								})
								.catch((error)=>{
									logError(error);
									res.render("message",{
										pageTitle: "Грешка",
										user: req.session.user,
										message: "<div class=\"text\">Грешка у бази података 2515.</div>"
									});
								})
								
							})
							.catch((error)=>{
								logError(error);
								res.render("message",{
									pageTitle: "Грешка",
									user: req.session.user,
									message: "<div class=\"text\">Грешка у бази података 2515.</div>"
								});
							})
							
						}else{
							res.render("message",{
								pageTitle: "Грешка",
								user: req.session.user,
								message: "<div class=\"text\">Непостојећи радник.</div>"
							});
						}
						
					})
					.catch((error)=>{
						logError(error);
						res.render("message",{
							pageTitle: "Грешка",
							user: req.session.user,
							message: "<div class=\"text\">Грешка у бази података 2515.</div>"
						});
					})
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Грешка у бази података 2515.</div>"
					});
				})
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 2515.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/opomenaRadnika', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==25){
			var opomenaJson = {};
			opomenaJson.uniqueId = req.body.id;
			opomenaJson.opomena = req.body.opomena;
			opomenaJson.datetime = new Date().getTime();
			opomenaJson.month = eval(new Date().getMonth()+1).toString().padStart(2,"0");
			opomenaJson.date = new Date().getDate().toString().padStart(2,"0");
			opomenaJson.year = new Date().getFullYear();
			opomenaJson.user = req.session.user;
			opomenaJson.type = req.body.type;
			opomeneDB.insertOne(opomenaJson)
			.then((dbResponse)=>{
				res.render("message",{
					pageTitle: "Успешно записано",
					user: req.session.user,
					message: "<div class=\"text\">Само гас :)</div>"
				});
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке приликом уписивања у базу података.</div>"
				});
			})
		}else{
			res.send("Nije definisan nivo korisnika");
		}
	}else{
		res.redirect("/login");
	}
});

server.post('/obrisiOpomenu', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==25){
			opomeneDB.find({uniqueId:req.body.id}).toArray()
			.then((opomene)=>{
				if(opomene.length>0){
					if(opomene[0].user.email==req.session.user.email){
						opomeneDB.deleteOne({uniqueId:req.body.id})
						.then((dbResponse)=>{
							res.render("message",{
								pageTitle: "Успешно обрисано",
								user: req.session.user,
								message: "<div class=\"text\">Само гас :)</div>"
							});
						})
						.catch((error)=>{
							res.render("message",{
								pageTitle: "Програмска грешка",
								user: req.session.user,
								message: "<div class=\"text\">Дошло је до грешке приликом уписивања у базу података 2912.</div>"
							});
						})
					}else{
						res.render("message",{
							pageTitle: "Грешка",
							user: req.session.user,
							message: "<div class=\"text\">Не можете брисати туђе опомене.</div>"
						});
					}
				}else{
					res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Опомена није пронађена.</div>"
					});
				}
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке приликом уписивања у базу података 2901.</div>"
				});
			})
		}else{
			res.send("Nije definisan nivo korisnika");
		}
	}else{
		res.redirect("/login");
	}
})

server.get('/kontrola/lokacije',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==25){
			ekipeDB.find({}).sort({ _id: -1 }).limit(1).toArray()
			.then((ekipe)=>{
				navigacijaInfoDB.find({}).toArray()
		    .then((vozila)=>{
		    	majstoriDB.find({uniqueId:{$nin:podizvodjaci},aktivan:true}).toArray()
		    	.then((majstori)=>{
		    		res.render("kontrola/lokacije",{
							pageTitle: "Локације Мајстора",
							user: req.session.user,
							ekipe: ekipe[0],
							vozila: vozila,
							majstori: majstori
						});
		    	})
		    })
		    .catch((error)=>{
					logError(error)
					res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Грешка у бази података 2422.</div>"
					});
		    })
				//console.log(ekipeJuce)
				
			})
			.catch((error)=>{
				logError(error)
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 2517.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});


server.get('/kontrola/tv',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==25){
			majstoriDB.find({}).toArray()
			.then((majstori)=>{
				for(var i=0;i<majstori.length;i++){
					if(podizvodjaci.indexOf(majstori[i].uniqueId)>=0){
						majstori.splice(i,1);
						i--;
					}
				}
				var today = new Date();
				prisustvoDB.find({"datum.datum":getDateAsStringForDisplay(today)}).toArray()
				.then((prisustvo)=>{
					pomocniciDB.find({}).toArray()
					.then((pomocnici)=>{
						res.render("kontrola/tv",{
					    pageTitle: "ТВ",
					    prisustvo: prisustvo,
					    pomocnici: pomocnici,
					    user: req.session.user,
					    majstori: majstori
					  })
					})
					.catch((error)=>{
						logError(error);
						res.send("Greska 3")
					})
					
				})
				.catch((error)=>{
					logError(error);
					res.send("Greska 2")
				})
			})
			.catch((error)=>{
				logError(error);
				res.send("Greska")
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/prijemnice', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10){
				uploadPrijemnica(req, res, function (error) {
				    if (error) {
				      logError(error);
				      return res.render("message",{pageTitle: "Грешка",message: "<div class=\"text\">Дошло је до грешке приликом качења слика.</div>",user: req.session.user});
				    }
				    for(var i=0;i<req.files.length;i++){
				    	izvestajJson.photos.push(req.files[i].transforms[0].location)
				    }
				    res.send("OK");
				});
			
		}else{
			res.send("Nije definisan nivo korisnika");
		}
	}else{
		res.redirect("/login");
	}
});

server.get('/sviNalozi',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			res.render("administracija/listaNaloga",{
				pageTitle:"Сви налози",
				user: req.session.user
			});
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/spremniNalozi',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==40){
			try{
				var nalozi = await naloziDB.find({statusNaloga:"Spreman za fakturisanje"}).toArray();
				var nalozi2024 = await nalozi2024DB.find({statusNaloga:"Spreman za fakturisanje"}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				for(var i=0;i<nalozi.length;i++){
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					//delete nalozi[i].digitalizacija;
					delete nalozi[i].opis;
					delete nalozi[i].vrstaRada;
					delete nalozi[i].kategorijeRadova;
					delete nalozi[i].punaAdresa;
					delete nalozi[i].obracun;
					delete nalozi[i].prijemnica;
				}
				res.render("administracija/spremniNalozi",{
					pageTitle:Number(req.session.user.role)==10 ? "Спремни за фактурисање" : "Спремни налози",
					nalozi: nalozi,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1443.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/naloziUStambenom',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var nalozi = await naloziDB.find({statusNaloga:"Nalog u Stambenom"}).toArray();
				var brojeviNaloga = [];
				for(var i=0;i<nalozi.length;i++){
					brojeviNaloga.push(Number(nalozi[i].broj))
				}
				//console.log(brojeviNaloga)
				var stambenoInfo = await portalStambenoTestDB.find({"vrsta_promene":"STATUS","status_code":"NA_ODOBRENJU","broj_naloga":{$in:brojeviNaloga}}).toArray()//"reqBody.order_headers.vrsta_promene":"STATUS","reqBody.order_headers.status_code":"NA_ODOBRENJU"}).toArray();//,"reqBody.order_headers.broj_naloga":{$in:brojeviNaloga}
				//console.log(stambenoInfo)
				for(var i=0;i<nalozi.length;i++){
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					//delete nalozi[i].digitalizacija;
					delete nalozi[i].opis;
					delete nalozi[i].vrstaRada;
					delete nalozi[i].kategorijeRadova;
					delete nalozi[i].punaAdresa;
					delete nalozi[i].obracun;
					delete nalozi[i].prijemnica;
					nalozi[i].datumIzmene = null;
					for(var j=0;j<stambenoInfo.length;j++){
						if(stambenoInfo[j].broj_naloga.toString()==nalozi[i].broj){
							nalozi[i].datumIzmene = new Date(stambenoInfo[j].datum_azuriranja);
						}
					}
				}
				res.render("administracija/naloziUStambenom",{
					pageTitle: "Налози у стамбеном",
					nalozi: nalozi,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1443.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/storniraniNalozi',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==40){
			try{
				var nalozi = await naloziDB.find({statusNaloga:"Storniran"}).toArray();
				var nalozi2024 = await nalozi2024DB.find({statusNaloga:"Storniran"}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				for(var i=0;i<nalozi.length;i++){
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					//delete nalozi[i].digitalizacija;
					delete nalozi[i].opis;
					delete nalozi[i].vrstaRada;
					delete nalozi[i].kategorijeRadova;
					delete nalozi[i].punaAdresa;
					delete nalozi[i].obracun;
					delete nalozi[i].prijemnica;
				}
				res.render("administracija/spremniNalozi",{
					pageTitle:"Сторнирани налози",
					nalozi: nalozi,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1443.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/fakturisaniNalozi',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==40){
			res.render("administracija/fakturisaniNalozi",{
				pageTitle:"Фактурисани налози",
				user: req.session.user
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/cekajuValidaciju',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			naloziDB.find({statusNaloga:"Završeno"}).toArray()
			.then((nalozi) => {
				for(var i=0;i<nalozi.length;i++){
					if(nalozi[i].obracun.length==0 ){
						nalozi.splice(i,1);
						i--;
					}	
				}
				for(var i=0;i<nalozi.length;i++){
					if(nalozi[i].prijemnica.broj==""){
						nalozi.splice(i,1);
						i--;
					}
				}
				for(var i=0;i<nalozi.length;i++){
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					delete nalozi[i].digitalizacija;
					delete nalozi[i].opis;
					delete nalozi[i].vrstaRada;
					delete nalozi[i].kategorijeRadova;
					delete nalozi[i].punaAdresa;
					delete nalozi[i].obracun;
					delete nalozi[i].ukupanIznos;
					delete nalozi[i].faktura;
					delete nalozi[i].prijemnica;
				}
				res.render("administracija/cekajuValidaciju",{
					pageTitle:"Чекају валидацију",
					nalozi: nalozi,
					user: req.session.user
				})
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1443.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/neobracunatiNalozi',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			naloziDB.find({statusNaloga:"Završeno"}).toArray()
			.then((nalozi) => {
				for(var i=0;i<nalozi.length;i++){
					if(nalozi[i].obracun){
						if(nalozi[i].obracun.length>0){
							nalozi.splice(i,1);
							i--;
						}	
					}
				}
				for(var i=0;i<nalozi.length;i++){
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					delete nalozi[i].digitalizacija;
					delete nalozi[i].opis;
					delete nalozi[i].vrstaRada;
					delete nalozi[i].kategorijeRadova;
					delete nalozi[i].punaAdresa;
					delete nalozi[i].obracun;
					delete nalozi[i].ukupanIznos;
					delete nalozi[i].faktura;
					delete nalozi[i].prijemnica;
				}
				res.render("administracija/neobracunatiNalozi",{
					pageTitle:"Необрачунати налози",
					nalozi: nalozi,
					user: req.session.user
				})
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1443.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/digitalizacijaNaloga',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
			res.render("digitalizacijaNaloga",{
				pageTitle:"Дигитализација налога",
				user: req.session.user
			});
		}else{
			res.redirect("/");
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/digitalizacijaNaloga', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20 ){
				uploadNalozi(req, res, function (error) {
				    if (error) {
				      logError(error);
				      return res.render("message",{pageTitle: "Грешка",message: "<div class=\"text\">Дошло је до грешке приликом дигитализације налога.</div>",user: req.session.user});
				    }
				    const filename	=	new Date().getTime()+"--nalog";
				    const file = fs.createWriteStream("./processing/"+filename+".pdf");
						https.get(req.file.location, response => {
						  var stream = response.pipe(file);
						  stream.on("finish", function() {
						    var pdfFile = fs.readFileSync("./processing/"+filename+".pdf");
						    pdfParse(pdfFile)
						    .then(function(data) {
									var nalogJson = parseNalog(data.text,req.session.user,req.file.location);
									fs.unlinkSync("./processing/"+filename+".pdf");
									naloziDB.find({broj:nalogJson.broj}).toArray()
									.then((nalozi)=>{
										if(nalozi.length==0){
											var geoCodeHeader = {
											    'accept': 'text/plain',
											    'Content-Type': 'application/json'
											};

											var geoCodeOptions = {
											    url: 'https://maps.googleapis.com/maps/api/geocode/json?address='+encodeURIComponent(nalogJson.punaAdresa)+'&key='+process.env.googlegeocoding,
											    method: 'GET',
											    headers: geoCodeHeader
											};
											nalogJson.coordinates = {};

											request(geoCodeOptions, (error,response,body)=>{
												if(error){
													console.log(error)
												}else{
													var json = JSON.parse(response.body);
													if(json.hasOwnProperty("results")){
														if(json.results.length>0){
															if(json.results[0].hasOwnProperty("geometry")){
																//console.log(json.results[0].geometry.location);
																nalogJson.coordinates = json.results[0].geometry.location; 
															}else{
																console.log("No coordinates");
															}
														}else{
															console.log("No coordinates");
														}
													}else{
														console.log("No coordinates")
													}
												}
												naloziDB.insertOne(nalogJson)
												.then((dbResponse)=>{
													usersDB.find({}).toArray()
													.then((korisnici)=>{
														var emails = [];
														for(var i=0;i<korisnici.length;i++){
															if(korisnici[i].opstine){
																if(korisnici[i].opstine.indexOf(nalogJson.radnaJedinica)>=0){
																	if(korisnici[i].hasOwnProperty("kontakt")){
																		if(korisnici[i].kontakt instanceof Array){
																			if(korisnici[i].kontakt.length>0){
																				for(var j=0;j<korisnici[i].kontakt.length;j++){
																					emails.push(korisnici[i].kontakt[j]);
																				}
																			}else{
																				emails.push("radninalog@poslovigrada.rs")
																			}
																		}else{
																			emails.push("radninalog@poslovigrada.rs")
																		}
																	}else{
																		emails.push("radninalog@poslovigrada.rs")
																	}
																}
															}
														}

														var mailOptions = {
															from: '"ВиК Портал Послова Града" <admin@poslovigrada.rs>',
															to: emails.join(","),
															subject: 'Додељен вам је нови налог број '+nalogJson.broj,
															html: 'Поштовани,<br>Додељен вам је нови ВиК налог на порталу послова града.<br>Број налога: '+nalogJson.broj+'<br>Радна јединица: '+nalogJson.radnaJedinica+'<br>Адреса: <a href=\"https://www.google.com/maps/search/?api=1&query='+nalogJson.adresa.replace(/,/g, '%2C').replace(/ /g, '+')+'\">'+nalogJson.adresa+'</a><br>Захтевалац: '+ nalogJson.zahtevalac+'<br>Опис проблема: '+nalogJson.opis+'<br><a href=\"'+process.env.siteurl+'/nalog/'+nalogJson.broj+'\">Отвори налог на порталу</a>',
														};

														transporter.sendMail(mailOptions, (error, info) => {
															if (error) {
																logError(error);
																res.redirect("/nalog/"+nalogJson.broj+"?digital=1");
															}else{
																res.redirect("/nalog/"+nalogJson.broj+"?digital=1");
															}
														});
													})
													.catch((error)=>{
														logError(error);
														res.render("message",{
															pageTitle: "Програмска грешка",
															user: req.session.user,
															message: "<div class=\"text\">Дошло је до грешке у бази податка 2301.</div>"
														});
													})
													
												})
												.catch((error)=>{
													logError(error);
													res.render("message",{
														pageTitle: "Програмска грешка",
														user: req.session.user,
														message: "<div class=\"text\">Дошло је до грешке у бази податка 879.</div>"
													});
												})
											})
										}else{
											res.render("message",{
												pageTitle: "Грешка",
												user: req.session.user,
												message: "<div class=\"text\">Налог већ постоји <a href='/nalog/"+nalogJson.broj+"' target=\"_blank\">овде</a>.</div>"
											});
										}
									})
									.catch((error)=>{
										logError(error);
							    	res.render("message",{
											pageTitle: "Програмска грешка",
											user: req.session.user,
											message: "<div class=\"text\">Дошло је до грешке у бази података 876.</div>"
										});
									})
								})
								.catch(function(error){
							    	logError(error);
							    	res.render("message",{
											pageTitle: "Програмска грешка",
											user: req.session.user,
											message: "<div class=\"text\">Дошло је до грешке приликом обраде налога.</div>"
										});
								});
						  });
						});
				});
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>"
			});
		}
	}else{
		res.redirect("/login");
	}
});

server.get('/naloziPoKategorijama',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			naloziDB.find({}).toArray()
			.then((nalozi)=>{
				pricesDB.find({}).toArray()
				.then((prices)=>{
					var kategorije = [];
					for(var i=0;i<prices.length;i++){
						if(kategorije.indexOf(prices[i].kategorija)<0){
							if(prices[i].kategorija!=""){
								kategorije.push(prices[i].kategorija);
							}
						}
					}
					//console.log(kategorije)
					var informacije = [];
					var informacijePodizvodjaci = [];
					for(var i=0;i<meseciJson.length;i++){
						informacije.push({broj:meseciJson[i].string,ime:meseciJson[i].name,kategorije:[]});
						informacijePodizvodjaci.push({broj:meseciJson[i].string,ime:meseciJson[i].name,kategorije:[]});
					}
					for(var i=0;i<informacije.length;i++){
						for(var j=0;j<kategorije.length;j++){
							informacije[i].kategorije.push({ime:kategorije[j],iznos:0,brojNaloga:0})
						}
					}
					for(var i=0;i<informacijePodizvodjaci.length;i++){
						for(var j=0;j<kategorije.length;j++){
							informacijePodizvodjaci[i].kategorije.push({ime:kategorije[j],iznos:0,brojNaloga:0})
						}
					}

					//Izbaci naloge bez prijemnice
					for(var i=0;i<nalozi.length;i++){
						if(!nalozi[i].prijemnica.datum.datum){
							nalozi.splice(i,1);
							i--;
							//console.log("Izbacio sam nalog bez prijemnice");
						}
					}
						
					//Izbaci naloge koji su konstatacija
					var naloziKonstatacije = [];
					for(var i=0;i<nalozi.length;i++){
						if(nalozi[i].obracun.length==2 || nalozi[i].obracun.length==1){
							var kombinacije = [
									["80.04.01.002"],
									["80.04.01.004"],
									["80.04.01.005"],
									["80.04.01.002","80.04.01.004"],
									["80.04.01.004","80.04.01.002"],
									["80.04.01.002","80.04.01.005"],
									["80.04.01.005","80.04.01.002"],
									["80.04.01.004","80.04.01.005"],
									["80.04.01.005","80.04.01.004"]
								];
							var proveraArray = [];
							for(var j=0;j<nalozi[i].obracun.length;j++){
								proveraArray.push(nalozi[i].obracun[j].code);
							}
							var nalogKonstatacije = false;
							for(var j=0;j<kombinacije.length;j++){
								if(arraysEqual(kombinacije[j],proveraArray)){
									nalogKonstatacije = true;
									break;
								}
							}
							if(nalogKonstatacije){
								naloziKonstatacije.push(nalozi[i]);
								nalozi.splice(i,1);
								i--;
								//console.log("Nasao sam nalog gde je samo konstatacija");
							}
						}
					}

					

					for(var i=0;i<nalozi.length;i++){
						//nadji index u informacijama
						var informationIndex = -1;
						for(var j=0;j<informacije.length;j++){
							if(nalozi[i].prijemnica.datum.datum.includes(informacije[j].broj)){
								informationIndex = j;
								break;
							}
						}
						if(informationIndex>=0){
							if(podizvodjaci.indexOf(nalozi[i].majstor)<0){
								//Poslovi Grada
								for(var j=0;j<nalozi[i].obracun.length;j++){
									//Prepravi da sifre konstatacije budu kategorisane kao poslednja stavka
									var sifreZaKonstataciju = ["80.04.01.002","80.04.01.004","80.04.01.005"];
									if(sifreZaKonstataciju.indexOf(nalozi[i].obracun[j].code)<0){
										var nazivKategorije = "";
										var cenaKategorije = 0;
										for(var k=0;k<prices.length;k++){
											if(prices[k].code==nalozi[i].obracun[j].code){
												nazivKategorije = prices[k].kategorija;
												cenaKategorije = parseFloat(prices[k].price);
											}
										}	
									}else{
										var nazivKategorije = "";
										var cenaKategorije = 0;
										if(nalozi[i].obracun[j].code=="80.04.01.002"){
											cenaKategorije = 1150;
										}else if(nalozi[i].obracun[j].code=="80.04.01.004"){
											cenaKategorije = 4600;
										}else if(nalozi[i].obracun[j].code=="80.04.01.005"){
											cenaKategorije = 2300;
										}
										for(var k=0;k<prices.length;k++){
											if(prices[k].code==nalozi[i].obracun[nalozi[i].obracun.length-1].code){
												nazivKategorije = prices[k].kategorija;
											}
										}
									}
									
									if(nazivKategorije!=""){
										for(var k=0;k<informacije[informationIndex].kategorije.length;k++){
											if(nazivKategorije==informacije[informationIndex].kategorije[k].ime){
												informacije[informationIndex].kategorije[k].iznos = informacije[informationIndex].kategorije[k].iznos + parseFloat(nalozi[i].obracun[j].quantity)*cenaKategorije;
												informacije[informationIndex].kategorije[k].brojNaloga++;
											}
										}	
									}
									
								}
							}else{
								//Podizvodjac
								for(var j=0;j<nalozi[i].obracun.length;j++){
									//Prepravi da sifre konstatacije budu kategorisane kao poslednja stavka
									var sifreZaKonstataciju = ["80.04.01.002","80.04.01.004","80.04.01.005"];
									if(sifreZaKonstataciju.indexOf(nalozi[i].obracun[j].code)<0){
										var nazivKategorije = "";
										var cenaKategorije = 0;
										for(var k=0;k<prices.length;k++){
											if(prices[k].code==nalozi[i].obracun[j].code){
												nazivKategorije = prices[k].kategorija;
												cenaKategorije = parseFloat(prices[k].price);
											}
										}	
									}else{
										var nazivKategorije = "";
										var cenaKategorije = 0;
										if(nalozi[i].obracun[j].code=="80.04.01.002"){
											cenaKategorije = 1150;
										}else if(nalozi[i].obracun[j].code=="80.04.01.004"){
											cenaKategorije = 4600;
										}else if(nalozi[i].obracun[j].code=="80.04.01.005"){
											cenaKategorije = 2300;
										}
										for(var k=0;k<prices.length;k++){
											if(prices[k].code==nalozi[i].obracun[nalozi[i].obracun.length-1].code){
												nazivKategorije = prices[k].kategorija;
											}
										}
									}
									
									if(nazivKategorije!=""){
										for(var k=0;k<informacijePodizvodjaci[informationIndex].kategorije.length;k++){
											if(nazivKategorije==informacijePodizvodjaci[informationIndex].kategorije[k].ime){
												informacijePodizvodjaci[informationIndex].kategorije[k].iznos = informacijePodizvodjaci[informationIndex].kategorije[k].iznos + parseFloat(nalozi[i].obracun[j].quantity)*cenaKategorije;
												informacijePodizvodjaci[informationIndex].kategorije[k].brojNaloga++;
											}
										}	
									}
									
								}
							}	
						}
					}


					//Anuliraj konstatacije
					for(var i=0;i<informacije.length;i++){
						for(var j=0;j<informacije[i].kategorije.length;j++){
							if(informacije[i].kategorije[j].ime == "Konstatacija"){
								informacije[i].kategorije[j].brojNaloga = 0;
								informacije[i].kategorije[j].iznos = 0;
							}
						}
					}
					for(var i=0;i<naloziKonstatacije.length;i++){
						var informationIndex = -1;
						for(var j=0;j<informacije.length;j++){
							if(nalozi[i].prijemnica.datum.datum.includes(informacije[j].broj)){
								informationIndex = j;
								break;
							}
						}

						if(informationIndex>=0){
							if(podizvodjaci.indexOf(nalozi[i].majstor)<0){
								for(var j=0;j<informacije[informationIndex].kategorije.length;j++){
									if(informacije[informationIndex].kategorije[j].ime=="Konstatacija"){
										informacije[informationIndex].kategorije[j].iznos = informacije[informationIndex].kategorije[j].iznos + parseFloat(naloziKonstatacije[i].ukupanIznos);
										informacije[informationIndex].kategorije[j].brojNaloga;
									}
								}
							}else{
								for(var j=0;j<informacijePodizvodjaci[informationIndex].kategorije.length;j++){
									if(informacijePodizvodjaci[informationIndex].kategorije[j].ime=="Konstatacija"){
										informacijePodizvodjaci[informationIndex].kategorije[j].iznos = informacijePodizvodjaci[informationIndex].kategorije[j].iznos + parseFloat(naloziKonstatacije[i].ukupanIznos);
										informacijePodizvodjaci[informationIndex].kategorije[j].brojNaloga;
									}
								}	
							}
						}
					}


					

					res.render("administracija/naloziPoKategorijama",{
						pageTitle: "Категорије",
						user: req.session.user,
						informacije: informacije,
						informacijePodizvodjaci: informacijePodizvodjaci
					});
				})
				.catch((error)=>{
					logError(error)
					res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази података 2777.</div>"
					});		
				})

				
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази података 2771.</div>"
				});	
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});


server.get('/proveraLokacijeMajstora',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==25){
			majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray()
			.then((majstori)=>{
				res.render("administracija/proveraLokacijeMajstora",{
					pageTitle: "Провера локације мајстора",
					user: req.session.user,
					majstori: majstori
				});
			})
			.catch((error)=>{
				console.log(error);
			})
				
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/izvestajLokacijeMajstora/:majstorid/:date',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==25){
			var idMajstora = decodeURIComponent(req.params.majstorid);
			var date = decodeURIComponent(req.params.date);
			dodeljivaniNaloziDB.find({datumRadova:date}).toArray()
			.then((dodeljivaniNalozi)=>{
				majstoriDB.find({uniqueId:idMajstora}).toArray()
				.then((majstori)=>{
					ekipeDB.find({}).sort({_id: -1}).limit(1).toArray()
					.then((ekipe)=>{
						var ekipa = ekipe[0];
						var vozilo = "";
						for(var i=0;i<ekipa.prisustvo.ekipe.length;i++){
							if(ekipa.prisustvo.ekipe[i].idMajstora==idMajstora){
								vozilo = ekipa.prisustvo.ekipe[i].vozilo;
								break;
							}
						}
						vozilo = 50719;
						if(vozilo!="" && vozilo!=0 && vozilo!="0"){
							request(ntsOptions, (error,response,body)=>{
								if(error){
									logError(error)
									res.render("message",{
										pageTitle: "Грешка",
										user: req.session.user,
										message: "<div class=\"text\">Грешка у бази података 2921</div>"
									});
								}else{
									var cookie = response.headers['set-cookie'];
									var headers = {
										'accept': 'application/json',
								    'Cookie': cookie,
								    'Content-Type': 'application/json'
									}
									var plate = "";
									for(var i=0;i<navigacijaInfo.length;i++){
										if(navigacijaInfo[i].idNavigacije==Number(vozilo)){
											plate = navigacijaInfo[i].brojTablice;
											break;
										}
									}

									var yesterday = new Date(date);
									yesterday.setDate(yesterday.getDate()+1);
									var options = {
									    url: 'https://app.nts-international.net/ntsapi/stops?vehicle='+vozilo+'&from='+date+' 00:00:00&to='+date+' 23:59:00&timzeone=UTC&version=2.3',
									    method: 'GET',
									    headers: headers
									};
									request(options, (error,response3,body3)=>{
										if(error){
											logError(error)
										}else{
											var stops = JSON.parse(response3.body)
											res.render("administracija/izvestajLokacijeMajstora",{
												pageTitle: "Извештај локације за "+majstori[0].ime+" / "+plate+" за датум "+reshuffleDate(date),
												user: req.session.user,
												nalozi: dodeljivaniNalozi,
												vozilo: 50719,
												date: date,
												googlegeocoding: process.env.googlegeocoding,
												stops: stops
											});
										}
									});
									
									
								}
							});
						}else{
							res.render("message",{
								pageTitle: "Грешка",
								user: req.session.user,
								message: "<div class=\"text\">Мајсторово возило није у систему.</div>"
							});	
						}
					})
				})
				.catch((error)=>{
					res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Мајсторово возило није у систему.</div>"
					});	
				})


				
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 2904</div>"
				});	
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/administracija/strukturaJucerasnjihNaloga/:datum',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var date = req.params.datum;
			var datum = new Date(date);
			naloziDB.find({"digitalizacija.stambeno.datum":req.params.datum}).toArray()
			.then((nalozi)=>{
				res.render("administracija/strukturaJucerasnjihNaloga",{
					pageTitle: "Структура радних налога за " + getDateAsStringForDisplay(datum),
					user: req.session.user,
					date: date,
					nalozi: nalozi 
				})
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 4009</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/administracija/stanjePoOpstinama',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var nalozi = await naloziDB.find({statusNaloga:{$nin:["Fakturisan","Spreman za fakturisanje","Nalog u Stambenom","Storniran"]}}).toArray();
				var nalozi2024 = await nalozi2024DB.find({statusNaloga:{$nin:["Fakturisan","Spreman za fakturisanje","Nalog u Stambenom","Storniran"]}}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				};
				
				res.render("administracija/stanjePoOpstinama",{
					pageTitle: "Стање налога по општинама",
					user: req.session.user,
					nalozi: nalozi 
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 4582.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/administracija/stanjePoOpstinama2',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var nalozi = await naloziDB.find({statusNaloga:{$nin:["Završeno","Fakturisan","Spreman za fakturisanje","Nalog u Stambenom","Storniran"]}}).toArray();
				var brojeviNaloga = [];
				for(var i=0;i<nalozi.length;i++){
					brojeviNaloga.push(nalozi[i].broj)
				}
				var izvestaji = await izvestajiDB.find({nalog:{$in:brojeviNaloga}}).toArray();
				for(var i=0;i<nalozi.length;i++){
					nalozi[i].izvestaji = [];
					for(var j=0;j<izvestaji.length;j++){
						if(nalozi[i].broj==izvestaji[j].nalog){
							nalozi[i].izvestaji.push(izvestaji[j])
						}
					}
				}
				res.render("administracija/stanjePoOpstinama2",{
					pageTitle: "Стање налога по општинама 2",
					user: req.session.user,
					podelaOpstina: podelaOpstina,
					nalozi: nalozi 
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 4582.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/administracija/stanjePodizvodjaca',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{

				var month = eval(new Date().getMonth()+1).toString().padStart(2,"0")+"."+new Date().getFullYear();
				var naloziPoPrijemnicama = await naloziDB.find({majstor:{$in: podizvodjaci},"prijemnica.datum.datum":{$regex:month}}).toArray();
				var naloziPoPrijemnicama2024 = await nalozi2024DB.find({majstor:{$in: podizvodjaci},"prijemnica.datum.datum":{$regex:month}}).toArray();
				for(var i=0;i<naloziPoPrijemnicama2024.length;i++){
					naloziPoPrijemnicama.push(naloziPoPrijemnicama2024[i])
				}
				var otvoreniNalozi = await naloziDB.find({statusNaloga:{$nin:["Storniran"]},majstor:{$in: podizvodjaci},"prijemnica.broj":""}).toArray();
				var otvoreniNalozi2024 = await nalozi2024DB.find({statusNaloga:{$nin:["Storniran"]},majstor:{$in: podizvodjaci},"prijemnica.broj":""}).toArray();
				for(var i=0;i<otvoreniNalozi2024.length;i++){
					otvoreniNalozi.push(otvoreniNalozi2024[i])
				}
				var majstori = await majstoriDB.find({uniqueId:{$in:podizvodjaci}}).toArray();
				var nalozi = naloziPoPrijemnicama;
				for(var i=0;i<otvoreniNalozi.length;i++){
					nalozi.push(otvoreniNalozi[i]);
				}

				res.render("administracija/stanjePodizvodjaca",{
					pageTitle: "Стање подизвођача",
					user: req.session.user,
					majstori:majstori,
					nalozi: nalozi 
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 5178.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/administracija/jucerasnjiUcinak',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var yesterday = new Date();
			yesterday.setDate(yesterday.getDate()-1)
			dodeljivaniNaloziDB.find({datumRadova:getDateAsStringForInputObject(yesterday),deleted: {$ne:1}}).toArray()
			.then(async (dodele)=>{
				for(var i=0;i<dodele.length;i++){
					var datumDodele = new Date(dodele[i].datumRadova);
					datumDodele.setHours(Number(dodele[i].vremeDolaska.split(":")[0]))
					datumDodele.setMinutes(Number(dodele[i].vremeDolaska.split(":")[1]))
					dodele[i].datetimeRadova = datumDodele.getTime();
				}
				dodele.sort((a, b) => a.datetimeRadova - b.datetimeRadova);
				var brojeviNaloga = [];
				for(var i=0;i<dodele.length;i++){
					if(brojeviNaloga.indexOf(dodele[i].nalog)){
						brojeviNaloga.push(dodele[i].nalog)
					}
				}
				naloziDB.find({broj:{$in:brojeviNaloga}}).toArray()
				.then(async (nalozi)=>{
					for(var i=0;i<dodele.length;i++){
						for(var j=0;j<nalozi.length;j++){
							if(dodele[i].nalog==nalozi[j].broj){
								dodele[i].opis = nalozi[j].opis;
								break;
							}
						}
					}

					majstoriDB.find({uniqueId:{$nin:podizvodjaci},aktivan:true}).toArray()
					.then(async (majstori)=>{
						var majstorIds = [];
						for(var i=0;i<majstori.length;i++){
							majstorIds.push(majstori[i].uniqueId);
							majstori[i].dodele = [];
							var proveraBrojaNalogaDuplikata = [];
							for(var j=0;j<dodele.length;j++){
								if(dodele[j].majstor==majstori[i].uniqueId){
									if(proveraBrojaNalogaDuplikata.indexOf(dodele[j].nalog)<0){
										majstori[i].dodele.push(dodele[j])
										proveraBrojaNalogaDuplikata.push(dodele[j].nalog)
									}
									
								}
							}
						}
						var monthString = eval(yesterday.getMonth()+1).toString().padStart(2,"0");
						var dateString = eval(yesterday.getDate()).toString().padStart(2,"0");
						checkInMajstoraDB.find({month:{$in:[monthString,Number(monthString)]},date:{$in:[dateString,Number(dateString)]},year:yesterday.getFullYear()}).toArray()
						.then(async (checkIns)=>{
							for(var i=0;i<majstori.length;i++){
								majstori[i].checkIns = [];
								for(var j=0;j<checkIns.length;j++){
									if(majstori[i].uniqueId == checkIns[j].uniqueId){
										majstori[i].checkIns.push(checkIns[j])
									}
								}
							}
							for(var i=0;i<majstori.length;i++){
								majstori[i].vremeDolaska = "Није се чекирао";
								majstori[i].vremeOdlaska = "Није се чекирао";
								if(majstori[i].checkIns.length>0){
									majstori[i].vremeDolaska = majstori[i].checkIns[0].timestamp;
									majstori[i].vremeOdlaska = majstori[i].checkIns[majstori[i].checkIns.length-1].timestamp;
								}
							}
							for(var i=0;i<majstori.length;i++){
								if(majstori[i].vremeDolaska==majstori[i].vremeOdlaska){
									majstori[i].vremeOdlaska = "Није се чекирао";
								}
							}

							var vozila2 = JSON.parse(JSON.stringify(vozila));
							var startTime = yesterday.toISOString().split('T')[0] + " 00:00:00";
        			var endTime = yesterday.toISOString().split('T')[0] + " 23:59:59";

							config = {
						    url: baseUrl + '/api/DailySummary/GetDailySummary',
						    method: 'POST', // If necessary
						    headers: { 
						        'Content-Type': 'application/json',
						        'Authorization': `Bearer ${token}`
						    },
						    data: { 
						    	'ClientId': process.env.telematicsid, 
						    	'TimeZone':'Central Standard Time',
						    	'StartTime': startTime,
					        'EndTime': endTime
						    }
							};
							console.log("Waiting daily summary")
							var dailySummary = await axios(config);
							for(var i=0;i<dailySummary.data.length;i++){
								for(var j=0;j<vozila2.vozila.Data.length;j++){
									if(vozila2.vozila.Data[j].DeviceName==dailySummary.data[i].RegNo){
										vozila2.vozila.Data[j].dailySummary = dailySummary.data[i];
									}
								}
							}
							
							for(var i=0;i<vozila2.vozila.Data.length;i++){
								var config = {
	                url: baseUrl + '/api/Trip/GetMileageSummary',
	                method: 'POST',
	                headers: {
	                    'Content-Type': 'application/json',
	                    'Authorization': `Bearer ${token}`
	                },
	                data: {
	                    'ImeiNumber': Number(vozila2.vozila.Data[i].ImeiNumber),
	                    'StartTime': startTime,
	                    'EndTime': endTime,
	                    'TimeZone': 'Central European Standard Time'
	                }
		            };

                const response = await axios(config);
                console.log("Received vozilo "+ i)
                vozila2.vozila.Data[i].mileageSummary = response.data;
								await new Promise(resolve => setTimeout(resolve, 2000));
							}

							
							res.render("administracija/jucerasnjiUcinak",{
								pageTitle: "Јучерашњи учинак мајстора",
								user: req.session.user,
								majstori: majstori,
								vozila: vozila2
							})
						})
						.catch((error)=>{
							logError(error);
							res.render("message",{
								pageTitle: "Грешка",
								user: req.session.user,
								message: "<div class=\"text\">Грешка у бази података 4582.</div>"
							});
						})
					})
					.catch((error)=>{
						logError(error);
						res.render("message",{
							pageTitle: "Грешка",
							user: req.session.user,
							message: "<div class=\"text\">Грешка у бази података 4582.</div>"
						});
					})

				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Грешка у бази података 4582.</div>"
					});
				})
				
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 4582.</div>"
				});
			})

			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/administracija/danasnjiUcinak',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var yesterday = new Date();
			//yesterday.setDate(yesterday.getDate()-1)
			dodeljivaniNaloziDB.find({datumRadova:getDateAsStringForInputObject(yesterday),deleted: {$ne:1}}).toArray()
			.then((dodele)=>{
				for(var i=0;i<dodele.length;i++){
					var datumDodele = new Date(dodele[i].datumRadova);
					datumDodele.setHours(Number(dodele[i].vremeDolaska.split(":")[0]))
					datumDodele.setMinutes(Number(dodele[i].vremeDolaska.split(":")[1]))
					dodele[i].datetimeRadova = datumDodele.getTime();
				}
				dodele.sort((a, b) => a.datetimeRadova - b.datetimeRadova);
				var brojeviNaloga = [];
				for(var i=0;i<dodele.length;i++){
					if(brojeviNaloga.indexOf(dodele[i].nalog)){
						brojeviNaloga.push(dodele[i].nalog)
					}
				}
				naloziDB.find({broj:{$in:brojeviNaloga}}).toArray()
				.then((nalozi)=>{
					for(var i=0;i<dodele.length;i++){
						for(var j=0;j<nalozi.length;j++){
							if(dodele[i].nalog==nalozi[j].broj){
								dodele[i].opis = nalozi[j].opis;
								break;
							}
						}
					}

					majstoriDB.find({uniqueId:{$nin:podizvodjaci},aktivan:true}).toArray()
					.then((majstori)=>{
						var majstorIds = [];
						for(var i=0;i<majstori.length;i++){
							majstorIds.push(majstori[i].uniqueId);
							majstori[i].dodele = [];
							var proveraBrojaNalogaDuplikata = [];
							for(var j=0;j<dodele.length;j++){
								if(dodele[j].majstor==majstori[i].uniqueId){
									if(proveraBrojaNalogaDuplikata.indexOf(dodele[j].nalog)<0){
										majstori[i].dodele.push(dodele[j])
										proveraBrojaNalogaDuplikata.push(dodele[j].nalog)
									}
									
								}
							}
						}
						var monthString = eval(yesterday.getMonth()+1).toString().padStart(2,"0");
						var dateString = eval(yesterday.getDate()).toString().padStart(2,"0");
						checkInMajstoraDB.find({month:{$in:[monthString,Number(monthString)]},date:{$in:[dateString,Number(dateString)]},year:yesterday.getFullYear()}).toArray()
						.then((checkIns)=>{
							for(var i=0;i<majstori.length;i++){
								majstori[i].checkIns = [];
								for(var j=0;j<checkIns.length;j++){
									if(majstori[i].uniqueId == checkIns[j].uniqueId){
										majstori[i].checkIns.push(checkIns[j])
									}
								}
							}
							for(var i=0;i<majstori.length;i++){
								majstori[i].vremeDolaska = "Није се чекирао";
								majstori[i].vremeOdlaska = "Није се чекирао";
								if(majstori[i].checkIns.length>0){
									majstori[i].vremeDolaska = majstori[i].checkIns[0].timestamp;
									majstori[i].vremeOdlaska = majstori[i].checkIns[majstori[i].checkIns.length-1].timestamp;
								}
							}
							for(var i=0;i<majstori.length;i++){
								if(majstori[i].vremeDolaska==majstori[i].vremeOdlaska){
									majstori[i].vremeOdlaska = "Није се чекирао";
								}
							}
							
							res.render("administracija/jucerasnjiUcinak",{
								pageTitle: "Данашњи учинак мајстора",
								user: req.session.user,
								majstori: majstori 
							})
						})
						.catch((error)=>{
							logError(error);
							res.render("message",{
								pageTitle: "Грешка",
								user: req.session.user,
								message: "<div class=\"text\">Грешка у бази података 4582.</div>"
							});
						})
					})
					.catch((error)=>{
						logError(error);
						res.render("message",{
							pageTitle: "Грешка",
							user: req.session.user,
							message: "<div class=\"text\">Грешка у бази података 4582.</div>"
						});
					})

				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Грешка у бази података 4582.</div>"
					});
				})
				
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 4582.</div>"
				});
			})

			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/administracija/manuelnoCekiranje',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var ovajMesec = new Date();
				var prethodniMesec = new Date();
				prethodniMesec.setMonth(prethodniMesec.getMonth()-1);

				var monthString = eval(ovajMesec.getMonth()+1).toString().padStart(2,"0");
				var checkIns = await checkInMajstoraDB.find({month:{$in:[monthString,Number(monthString)]},year:ovajMesec.getFullYear()}).toArray();

				var monthString = eval(prethodniMesec.getMonth()+1).toString().padStart(2,"0");
				var checkInsLastMonth = await checkInMajstoraDB.find({month:{$in:[monthString,Number(monthString)]},year:prethodniMesec.getFullYear()}).toArray();

				for(var i=0;i<checkInsLastMonth.length;i++){
					checkIns.push(checkInsLastMonth[i])
				}
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
				var users = await usersDB.find({role:{$nin:["30","40"]}}).toArray();
				for(var i=0;i<users.length;i++){
					if(users[i].email.includes("+")){
						users.splice(i,1);
						i--;
					}
				}
				
				res.render("administracija/manuelniCheckIn",{
					pageTitle: "Мануелно чекирање",
					user: req.session.user,
					checkIns: checkIns,
					majstori: majstori,
					users: users
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 4582.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/strukturaNaloga',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var json = JSON.parse(req.body.json);
			var mail = "<h1>Структура радних налога за дан: "+reshuffleDate(json[0].datum)+"</h1><br>";
			for(var i=0;i<json.length;i++){
				mail += "<h2 style=\"padding-left:10px\">"+json[i].radnaJedinica+" ("+json[i].nalozi+" налога)</h2>";
				for(var j=0;j<json[i].types.length;j++){
					mail += "<h3 style=\"padding-left:15px\">"+json[i].types[j].type+" ("+json[i].types[j].nalozi+")</h3>";
				}
			}

			var mailOptions = {
				from: '"ВиК Портал Послова Града" <admin@poslovigrada.rs>',
				to: "miloscane@gmail.com,stefan.jankovic.ckp@gmail.com,marija.slijepcevic@poslovigrada.rs,momir.lutovac@poslovigrada.rs,nenad.papes@poslovigrada.rs,vladimir.miljkovic@poslovigrada.rs",
				subject: "Структура радних налога за дан: "+reshuffleDate(json[0].datum),
				html: mail
			};

			transporter.sendMail(mailOptions, (error, info) => {
				if (error) {
					logError(error);
				}
				res.render("message",{
					pageTitle: "Браво!",
					user: req.session.user,
					message: "<div class=\"text\">Успешно послат емаил директору.</div>"
				});
			});

			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>"
			});
		}
	}else{
		res.redirect("/login")
	}
});




server.get('/administracija/specifikacijeMajstora/:datum',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var date = req.params.datum;
			var datum = new Date(date);
			majstoriDB.find({uniqueId:{$nin:podizvodjaci},active:true}).toArray()
			then((majstori)=>{
				dodeljivaniNaloziDB.find({"datum.datum":reshuffleDate(req.params.date),deleted:{$exists:false}}).toArray()
				.then((dodele)=>{
					var brojeviNaloga = [];
					for(var i=0;i<dodele.length;i++){
						brojeviNaloga.push(dodele[i].nalog)
					}
					naloziDB.find({broj:{$in:brojeviNaloga}}).toArray()
					.then((nalozi)=>{
						res.render("administracija/strukturaJucerasnjihNaloga",{
							pageTitle: "Структура радних налога мајстора " + getDateAsStringForDisplay(datum),
							user: req.session.user,
							date: date,
							nalozi: nalozi,
							dodele: dodele,
							majstori: majstori 
						})
					})
					.catch((error)=>{
						logError(error);
						res.render("message",{
							pageTitle: "Грешка",
							user: req.session.user,
							message: "<div class=\"text\">Грешка у бази података 4098</div>"
						});
					})
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Грешка у бази података 4092</div>"
					});
				})
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 4090</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/administracija/specifikacijePodizvodjaca',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var specifikacije = await specifikacijePodizvodjacaDB.find({}).toArray();
				var naloziToFind = [];
				for(var i=0;i<specifikacije.length;i++){
					for(var j=0;j<specifikacije[i].nalozi.length;j++){
						naloziToFind.push(specifikacije[i].nalozi[j].broj)
					}
				}
				var nalozi = await naloziDB.find({broj:{$in:naloziToFind}}).toArray();
				var nalozi2024 = await nalozi2024DB.find({broj:{$in:naloziToFind}}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i]);
				}
				for(var i=0;i<specifikacije.length;i++){
					var ukupanIznosPG = 0;
					for(var j=0;j<specifikacije[i].nalozi.length;j++){
						for(var k=0;k<nalozi.length;k++){
							if(nalozi[k].broj==specifikacije[i].nalozi[j].broj){
								var iznosNaloga = isNaN(parseFloat(nalozi[k].ukupanIznos)) ? 0 : parseFloat(nalozi[k].ukupanIznos);
								ukupanIznosPG = ukupanIznosPG + iznosNaloga;
								specifikacije[i].nalozi[j].iznosPG = nalozi[k].ukupanIznos;
								break;
							}
						}
					}
					specifikacije[i].ukupanIznosPG = ukupanIznosPG;
				}
				res.render("administracija/specifikacijePodizvodjaca",{
					pageTitle:"Спецификације подизвођача",
					specifikacije: specifikacije,
					user: req.session.user
				});
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2482.</div>",
					user: req.session.user
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/administracija/specifikacijaPodizvodjaca/:uniqueId',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var specifikacije = await specifikacijePodizvodjacaDB.find({uniqueId:req.params.uniqueId}).toArray();
				var naloziToFind = [];
				for(var i=0;i<specifikacije[0].nalozi.length;i++){
					naloziToFind.push(specifikacije[0].nalozi[i].broj)
				}
				var nalozi = await naloziDB.find({broj:{$in:naloziToFind}}).toArray();
				var nalozi2024 = await nalozi2024DB.find({broj:{$in:naloziToFind}}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i]);
				}
				for(var i=0;i<specifikacije[0].nalozi.length;i++){
					for(var j=0;j<nalozi.length;j++){
						if(nalozi[j].broj==specifikacije[0].nalozi[i].broj){
							specifikacije[0].nalozi[i].iznosPG = nalozi[j].ukupanIznos;
						}
					}
				}
				res.render("administracija/specifikacijaPodizvodjaca",{
					pageTitle:"Спецификацијa подизвођачa <b>" +specifikacije[0].user.name + "</b> број <b>"+ specifikacije[0].brojSpecifikacije+"</b>",
					specifikacija: specifikacije[0],
					user: req.session.user
				});
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2332.</div>",
					user: req.session.user
				});
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/administracija/odobri-specifikaciju',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var setObj	=	{ $set: {
				odobrena: "1"
			}};							
			specifikacijePodizvodjacaDB.updateOne({uniqueId:req.body.specifikacija},setObj)
			.then((dbResponse2) => {
				res.redirect("/administracija/specifikacijaPodizvodjaca/"+req.body.specifikacija);
			})
			.catch((error)=>{
				logError(error)
				res.render("message",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2149.</div>",
					user: req.session.user
				});
			})
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/");
	}
});

server.post('/administracija/ponisti-specifikaciju',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var setObj	=	{ $set: {
				odobrena: "0"
			}};							
			specifikacijePodizvodjacaDB.updateOne({uniqueId:req.body.specifikacija},setObj)
			.then((dbResponse2) => {
				res.redirect("/administracija/specifikacijaPodizvodjaca/"+req.body.specifikacija);
			})
			.catch((error)=>{
				logError(error)
				res.render("message",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2149.</div>",
					user: req.session.user
				});
			})
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/");
	}
});

server.get('/nalog/:broj',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20 || Number(req.session.user.role)==25 || Number(req.session.user.role)==30){
			//administracija, dispeceri, podizvodjaci
			try{
				var nalozi = await naloziDB.find({broj:req.params.broj.toString()}).toArray();
				var	nalozi2024 = await nalozi2024DB.find({broj:req.params.broj.toString()}).toArray();
				if(nalozi.length==0 && nalozi2024.length==0){
					return res.render("message",{
						pageTitle: "Непостојећи налог",
						message: "<div class=\"text\">Налог број "+req.params.broj+" не постоји у бази података.</div>",
						user: req.session.user
					});
				}
				var majstori = await majstoriDB.find({}).toArray();
				for(var i=0;i<majstori.length;i++){
					if(!majstori[i].aktivan){
						if(podizvodjaci.indexOf(majstori[i].uniqueId)<0){
							majstori.splice(i,1);
							i--;
						}
					}
				}
				var istorijat = await istorijaNalogaDB.find({broj:req.params.broj.toString()}).toArray();
				var izvestaji = await izvestajiDB.find({nalog:req.params.broj.toString()}).toArray();
				var ucinci = await ucinakMajstoraDB.find({brojNaloga:req.params.broj.toString()}).toArray();
				var dodele = await dodeljivaniNaloziDB.find({nalog:req.params.broj}).toArray();
				var reversi = await magacinReversiDB.find({nalog:req.params.broj}).toArray();
				var proizvodi = await proizvodiDB.find({}).toArray();
				var nalog2024 = nalozi2024.length>0 ? true : false;
				if(nalog2024){
					nalozi[0] = nalozi2024[0];
				}
				var cenovnikPG = cenovnik;
				if(nalog2024){
					cenovnikPG = cenovnik2024;
				}
				if(Number(req.session.user.role)==10){
					var podizvodjac = 0;
					var cenovnikPodizvodjaca = [];
					if(podizvodjaci.indexOf(nalozi[0].majstor)>=0){
						podizvodjac = 1;
						if(nalozi[0].majstor=="SeHQZ--1672650353244" || nalozi[0].majstor=="IIwY4--1672650358507" || nalozi[0].majstor=="mile--1672650353244"){
							if(nalog2024){
								cenovnikPodizvodjaca = cenovnikHigh2024;
							}else{
								cenovnikPodizvodjaca = cenovnikHigh;
							}
						}else{
							if(nalog2024){
								cenovnikPodizvodjaca = cenovnikLow;
							}else{
								cenovnikPodizvodjaca = cenovnikHigh;
							}
						}
						
						
						for(var i=0;i<cenovnikPG.length;i++){
							for(var j=0;j<cenovnikPodizvodjaca.length;j++){
								if(cenovnikPG[i].code==cenovnikPodizvodjaca[j].code){
									cenovnikPG[i].podizvodjacPrice = cenovnikPodizvodjaca[j].price;
									break;
								}
							}
						}
					}
					res.render("administracija/nalog",{
						pageTitle:"Налог број " + req.params.broj,
						nalog: nalozi[0],
						majstori: majstori,
						cenovnik: cenovnikPG,
						stariCenovnik: stariCenovnik,
						istorijat: istorijat,
						izvestaji: izvestaji,
						ucinci: ucinci,
						phoneAccessCode: phoneAccessCode,
						podizvodjac: podizvodjac,
						dodele: dodele,
						reversi: reversi,
						proizvodi: proizvodi,
						user: req.session.user
					});

				}else if(Number(req.session.user.role)==20){
					res.render("dispeceri/nalog",{
						pageTitle:"Налог број " + req.params.broj,
						nalog: nalozi[0],
						majstori: majstori,
						cenovnik: cenovnik,
						istorijat: istorijat,
						izvestaji: izvestaji,
						ucinci: ucinci,
						dodele: dodele,
						phoneAccessCode: phoneAccessCode,
						lokacijeMajstora: [],
						user: req.session.user
					});
				}else if(Number(req.session.user.role)==25){
					res.render("kontrola/nalog",{
						pageTitle:"Налог број " + req.params.broj,
						nalog: nalozi[0],
						majstori: majstori,
						istorijat: istorijat,
						izvestaji: izvestaji,
						dodele: dodele,
						ucinci: ucinci,
						phoneAccessCode: phoneAccessCode,
						user: req.session.user
					});
				}else if(Number(req.session.user.role)==30){
					var obrada = ["Nalog u Stambenom","Spreman za fakturisanje","Spreman za obračun"];
					if(obrada.indexOf(nalozi[0].statusNaloga)>=0){
						nalozi[0].statusNaloga = "U obradi";
					}
					if(nalozi[0].statusNaloga=="Fakturisan"){
						nalozi[0].statusNaloga = "Možete fakturisati";
					}

					/*if(nalozi[0].faktura.podizvodjac.broj!=""){
						nalozi[0].statusNaloga = "Fakturisan";
					}*/
					for(var i=0;i<istorijat.length;i++){
						if(obrada.indexOf(istorijat[i].statusNaloga)>=0){
							istorijat[i].statusNaloga = "U obradi";
						}
						if(istorijat[i].statusNaloga=="Fakturisan"){
							istorijat[i].statusNaloga = "Možete fakturisati";
						}
					}
					if(nalozi[0].majstor==req.session.user.nalozi){
						var cenovnikZaPrikaz = [];
						if(req.session.user.nalozi=="SeHQZ--1672650353244" || req.session.user.nalozi=="IIwY4--1672650358507" || req.session.user.nalozi=="mile--1672650353244"){
							if(nalog2024){
								cenovnikZaPrikaz = cenovnikHigh2024;
							}else{
								cenovnikZaPrikaz = cenovnikHigh;
							}
						}else{
							if(nalog2024){
								cenovnikZaPrikaz  = cenovnikLow;
							}else{
								cenovnikZaPrikaz  = cenovnikHigh;
							}
						}
						res.render("podizvodjaci/nalog",{
							pageTitle:"Налог број " + req.params.broj,
							nalog: nalozi[0],
							majstori: majstori,
							cenovnik: cenovnikZaPrikaz,
							istorijat: istorijat,
							izvestaji: izvestaji,
							phoneAccessCode: phoneAccessCode,
							user: req.session.user
						});
					}else{
						res.render("message",{
							pageTitle: "Грешка",
							message: "<div class=\"text\">Налог није додељен вама.</div>",
							user: req.session.user
						});
					}
				}else{
					res.render("message",{
						pageTitle: "Програмска грешка",
						message: "<div class=\"text\">Није дефинисан ниво корисника.</div>",
						user: req.session.user
					});
				}
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3376.</div>",
					user: req.session.user
				});
			}
		}else if(Number(req.session.user.role)==40){
			//premijus
			try{
				var nalozi = await naloziDB.find({broj:req.params.broj.toString()}).toArray();
				var nalozi2024 = await nalozi2024DB.find({broj:req.params.broj.toString()}).toArray();
				if(nalozi.length==0 && nalozi2024.length==0){
					return res.render("message",{
						pageTitle: "Грешка",
						message: "<div class=\"text\">Непостојећи налог.</div>",
						user: req.session.user
					});
				}
				if(nalozi.length==0){
					nalozi[0] = nalozi2024[0];
				}
				var allowed = ["Spreman za fakturisanje","Fakturisan","Storniran"];
				if(allowed.indexOf(nalozi[0].statusNaloga)>=0){
					res.render("premijus/nalog",{
						pageTitle:"Налог број " + req.params.broj,
						nalog: nalozi[0],
						user: req.session.user
					});
				}else{
					res.render("message",{
						pageTitle: "Грешка",
						message: "<div class=\"text\">Налог није спреман за Премијус.</div>",
						user: req.session.user
					});
				}

			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Дошло је до грешке у бази податка 710.</div>",
					user: req.session.user
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>",
				user: req.session.user
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/ai/:broj',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20 || Number(req.session.user.role)==25 || Number(req.session.user.role)==30){
			//administracija, dispeceri, podizvodjaci
			try{
				var nalozi = await naloziDB.find({broj:req.params.broj.toString()}).toArray();
				if(nalozi.length==0 && nalozi2024.length==0){
					return res.render("message",{
						pageTitle: "Непостојећи налог",
						message: "<div class=\"text\">Налог број "+req.params.broj+" не постоји у бази података.</div>",
						user: req.session.user
					});
				}
				var majstori = await majstoriDB.find({}).toArray();
				for(var i=0;i<majstori.length;i++){
					if(!majstori[i].aktivan){
						if(podizvodjaci.indexOf(majstori[i].uniqueId)<0){
							majstori.splice(i,1);
							i--;
						}
					}
				}
				var config = {
					method: 'post',
					url: baseUrl+'/token', // Replace with your actual URL
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded'
					},
					data: data
				};
				axios(config)
				.then(async response => {
				  token = response.data.access_token;
				  var json = {};

					config = {
				      url: baseUrl + '/api/Client/GetClient',
				      method: 'POST', // If necessary
				      headers: { 
				          'Content-Type': 'application/json',
				          'Authorization': `Bearer ${token}`
				      },
				      data: { 'ClientId': telematicsId }
				  };

				  //Client data
				  var response = await axios(config);
				  //console.log(response.data)
				  json.clientInfo = response.data.client[0];

				  
				  config = {
				      url: baseUrl + '/api/Asset/GetDevicesCurrentData',
				      method: 'POST', // If necessary
				      headers: { 
				          'Content-Type': 'application/json',
				          'Authorization': `Bearer ${token}`
				      },
				      data: { 'ClientId': telematicsId }
				  };
				  var response = await axios(config);
				  json.vozila = response.data;
				  res.render("ainalog",{
						pageTitle:"AI Match za налог број " + req.params.broj,
						nalog: nalozi[0],
						majstori: majstori,
						navigacija: json,
						googlegeocoding: process.env.googlegeocoding,
						user: req.session.user
					});
				})
				.catch(async err=>{
					logError(err);
					res.render("message",{
						pageTitle: "Грешка",
						message: "<div class=\"text\">Дошло је до грешке у бази податка 3376.</div>",
						user: req.session.user
					});
				})
				
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3376.</div>",
					user: req.session.user
				});
			}
		}else if(Number(req.session.user.role)==40){
			//premijus
			try{
				var nalozi = await naloziDB.find({broj:req.params.broj.toString()}).toArray();
				var nalozi2024 = await nalozi2024DB.find({broj:req.params.broj.toString()}).toArray();
				if(nalozi.length==0 && nalozi2024.length==0){
					return res.render("message",{
						pageTitle: "Грешка",
						message: "<div class=\"text\">Непостојећи налог.</div>",
						user: req.session.user
					});
				}
				if(nalozi.length==0){
					nalozi[0] = nalozi2024[0];
				}
				var allowed = ["Spreman za fakturisanje","Fakturisan","Storniran"];
				if(allowed.indexOf(nalozi[0].statusNaloga)>=0){
					res.render("premijus/nalog",{
						pageTitle:"Налог број " + req.params.broj,
						nalog: nalozi[0],
						user: req.session.user
					});
				}else{
					res.render("message",{
						pageTitle: "Грешка",
						message: "<div class=\"text\">Налог није спреман за Премијус.</div>",
						user: req.session.user
					});
				}

			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Дошло је до грешке у бази податка 710.</div>",
					user: req.session.user
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>",
				user: req.session.user
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/majstorNaNalogu',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==20 || Number(req.session.user.role)==10){
			var json = JSON.parse(req.body.json);
			json.datum  = {};
			var currentDate = new Date(new Date().getTime()+2*3.6e+6);
			var currentHour = currentDate.getHours().toString().length==1 ? "0"+currentDate.getHours() : currentDate.getHours();
			var currentMinute = currentDate.getMinutes().toString().length==1 ? "0"+currentDate.getMinutes() : currentDate.getMinutes();
			var timeStamp =  currentHour +":"+currentMinute;
			json.datum.datetime = currentDate.getTime();
			json.datum.datum = getDateAsStringForDisplay(currentDate);
			json.datum.timestamp = timeStamp;
			json.datumRadova = json.datumRadova;
			json.uniqueId = generateId(5)+"--"+currentDate.getTime();
			majstoriDB.find({uniqueId:json.majstor}).toArray()
			.then((majstori)=>{
				dodeljivaniNaloziDB.insertOne(json)
					.then((dbResponse)=>{
						io.emit("majstorNaNalogu",json)
						var setObj	=	{ $set: {
								majstor: json.majstor
							}};
						naloziDB.updateOne({broj:json.nalog},setObj)
						.then((dbResponse) => {
							var mailOptions = {
								from: '"ViK Portal" <admin@poslovigrada.rs>',
								to: "momir.lutovac@poslovigrada.rs,nenad.papes@poslovigrada.rs",
								subject: majstori[0].ime+' zakazan novi nalog',
								html: majstori[0].ime + ' zakazan novi nalog za '+json.radnaJedinica+' / '+json.adresa+'<br>Pocetak radova '+reshuffleDate(json.datumRadova)+' '+json.vremeDolaska+'<br>Trajanje radova '+json.vremeRadova
							};
								
							transporter.sendMail(mailOptions, (error, info) => {
								if (error) {
									logError(error);
								}
								res.render("message",{
									pageTitle: "Мајстор послат на налог",
									message: "<div class=\"text\">Успешно сте заказали <b>"+majstori[0].ime+"</b> на налог број "+json.nalog+" - <b>"+json.adresa+"</b>, "+json.radnaJedinica+".<br>&nbsp;<b>Датум</b>"+json.datumRadova+"<br><b>Време:</b> "+json.vremeRadova+"</div><br><a href=\"/nalog/"+json.nalog+"\">Повратак на налог</a></div>",
									user: req.session.user
								});
							});
						})
						.catch((error)=>{
							logError(error);
							res.render("message",{
								pageTitle: "Грешка",
								message: "<div class=\"text\">Грешка у бази података 3790.</div>",
								user: req.session.user
							});
						});
					})
					.catch((error)=>{
						logError(error);
						res.render("message",{
							pageTitle: "Грешка",
							message: "<div class=\"text\">Грешка у бази података 3548.</div>",
							user: req.session.user
						});
					})
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Грешка у бази података 3545.</div>",
					user: req.session.user
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Нисте овлашћени да шаљете мајстора на налог.</div>",
				user: req.session.user
			});
		}
	}else{
		res.redirect("/login")
	}
});

server.post('/deleteMajstorNaNalogu',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==20 || Number(req.session.user.role)==10){
			dodeljivaniNaloziDB.find({uniqueId:req.body.id}).toArray()
			.then((dodele)=>{
				//if(dodele[0].user.email == req.session.user.email){
					var setObj	=	{ $set: {
								deleted: 1
							}};
					dodeljivaniNaloziDB.updateOne({uniqueId:req.body.id},setObj)
					.then(async (dbResponse) => {
						var majstori = await majstoriDB.find({uniqueId:dodele[0].majstor}).toArray();
						var mailOptions = {
							from: '"ViK Portal" <admin@poslovigrada.rs>',
							to: "momir.lutovac@poslovigrada.rs,nenad.papes@poslovigrada.rs",
							subject: majstori[0].ime+' otkazan nalog',
							html: majstori[0].ime + ' otkazan nalog za '+dodele[0].radnaJedinica+' / '+dodele[0].adresa+'<br>Otkazani radovi bili planirani za '+reshuffleDate(dodele[0].datumRadova)+' '+dodele[0].vremeDolaska
						};

						transporter.sendMail(mailOptions, (error, info) => {
							if (error) {
								logError(error);
							}
							res.render("message",{
								pageTitle: "Порука",
								message: "<div class=\"text\">Успешно сте <b>обрисали</b> доделу.<br><a href=\"/nalog/"+dodele[0].nalog+"\">Повратак на налог</a></div>",
								user: req.session.user
							});
						});

						
					})
					.catch((error)=>{
						logError(error);
						res.render("message",{
							pageTitle: "Грешка",
							message: "<div class=\"text\">Грешка у бази података 4827.</div>",
							user: req.session.user
						});
					})
				/*}else{
					res.render("message",{
						pageTitle: "Грешка",
						message: "<div class=\"text\">Не можете мењати туђу доделу.</div>",
						user: req.session.user
					});
				}*/
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Грешка у бази података 4821.</div>",
					user: req.session.user
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Нисте овлашћени да шаљете мајстора на налог.</div>",
				user: req.session.user
			});
		}
	}else{
		res.redirect("/login")
	}
});

server.post('/editMajstorNaNalogu',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==20 || Number(req.session.user.role)==10){
			dodeljivaniNaloziDB.find({uniqueId:req.body.id}).toArray()
			.then((dodele)=>{
				var json = JSON.parse(req.body.json);
				//if(dodele[0].user.email == req.session.user.email){
					var zavrsetak = {};
					
					var setObj	=	{ $set: {
								vremeDolaska: json.vremeDolaska,
								vremeRadova: json.vremeRadova,
								datumRadova: json.datumRadova,
								zavrsetak: zavrsetak
							}};
					dodeljivaniNaloziDB.updateOne({uniqueId:json.uniqueId},setObj)
					.then(async (dbResponse) => {
						var majstori = await majstoriDB.find({uniqueId:dodele[0].majstor}).toArray();
						var mailOptions = {
							from: '"ViK Portal" <admin@poslovigrada.rs>',
							to: "momir.lutovac@poslovigrada.rs,nenad.papes@poslovigrada.rs",
							subject: majstori[0].ime+' izmena zakazanog naloga',
							html: majstori[0].ime + ' izmena zakazanog nalog na '+dodele[0].radnaJedinica+' / '+dodele[0].adresa+'<br>Pocetak radova '+reshuffleDate(json.datumRadova)+' '+json.vremeDolaska+'<br>Trajanje radova '+json.vremeRadova
						};

						transporter.sendMail(mailOptions, (error, info) => {
							if (error) {
								logError(error);
							}
							res.render("message",{
								pageTitle: "Порука",
								message: "<div class=\"text\">Успешно сте <b>изменили</b> доделу. <a href=\"/nalog/"+json.brojNaloga+"\">Повратак на налог</a></div>",
								user: req.session.user
							});
						});

						
					})
					.catch((error)=>{
						logError(error);
						res.render("message",{
							pageTitle: "Грешка",
							message: "<div class=\"text\">Грешка у бази података 4827.</div>",
							user: req.session.user
						});
					})
				//}else{
					//res.render("message",{
						//pageTitle: "Грешка",
						//message: "<div class=\"text\">Не можете мењати туђу доделу.</div>",
						//user: req.session.user
					//});
				//}
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Грешка у бази података 4821.</div>",
					user: req.session.user
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Нисте овлашћени да шаљете мајстора на налог.</div>",
				user: req.session.user
			});
		}
	}else{
		res.redirect("/login")
	}
});

server.post('/majstorStigao',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==20){
			dodeljivaniNaloziDB.find({uniqueId:req.body.id}).toArray()
			.then((dodele)=>{
				//if(dodele[0].user.email == req.session.user.email){
					var setObj	=	{ $set: {
								majstorStigao: 1,
								vremeStizanja: new Date().getTime()
							}};
					dodeljivaniNaloziDB.updateOne({uniqueId:req.body.id},setObj)
					.then((dbResponse) => {
						io.emit("majstorStigao",req.body.id)
						res.redirect("/nalog/"+dodele[0].nalog)
					})
					.catch((error)=>{
						logError(error);
						res.render("message",{
							pageTitle: "Грешка",
							message: "<div class=\"text\">Грешка у бази података 4827.</div>",
							user: req.session.user
						});
					})
				//}else{
					//res.render("message",{
						//pageTitle: "Грешка",
						//message: "<div class=\"text\">Не можете мењати туђу доделу.</div>",
						//user: req.session.user
					//});
				//}
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Грешка у бази података 4821.</div>",
					user: req.session.user
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Ваш налог није овлашћен да мења статус доделе.</div>",
				user: req.session.user
			});
		}
	}else{
		res.redirect("/login")
	}
});

server.post('/majstorZavrsio',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==20){
			dodeljivaniNaloziDB.find({uniqueId:req.body.id}).toArray()
			.then((dodele)=>{
				//if(dodele[0].user.email == req.session.user.email){
					var setObj	=	{ $set: {
								majstorZavrsio: 1,
								vremeZavrsetkaRadova: new Date().getTime()
							}};
					dodeljivaniNaloziDB.updateOne({uniqueId:req.body.id},setObj)
					.then((dbResponse) => {
						io.emit("majstorZavrsio",req.body.id)
						res.redirect("/nalog/"+dodele[0].nalog)
					})
					.catch((error)=>{
						logError(error);
						res.render("message",{
							pageTitle: "Грешка",
							message: "<div class=\"text\">Грешка у бази података 4827.</div>",
							user: req.session.user
						});
					})
				//}else{
					//res.render("message",{
						//pageTitle: "Грешка",
						//message: "<div class=\"text\">Не можете мењати туђу доделу.</div>",
						//user: req.session.user
					//});
				//}
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Грешка у бази података 4821.</div>",
					user: req.session.user
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Ваш налог није овлашћен да мења статус доделе.</div>",
				user: req.session.user
			});
		}
	}else{
		res.redirect("/login")
	}
});


server.get('/pretragaNaloga',async (req,res)=>{
	if(req.session.user){
		res.render("pretragaNaloga",{
			pageTitle:"Претрага налога",
			user: req.session.user
		});
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/pretragaFaktura',async (req,res)=>{
	if(req.session.user){
		res.render("pretragaFaktura",{
			pageTitle:"Претрага фактура",
			user: req.session.user
		});
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/nalog/:broj/:accesscode/:user',async (req,res)=>{
	if(req.params.accesscode==phoneAccessCode){
		naloziDB.find({broj:req.params.broj.toString()}).toArray()
			.then((nalozi) => {
				if(nalozi.length>0){
					usersDB.find({email:decodeURIComponent(req.params.user)}).toArray()
					.then((korisnici)=>{
						if(korisnici.length>0){
							var korisnik = korisnici[0];
							delete korisnik._id;
							delete korisnik.password;
							res.render("nalogMobilni",{
								korisnik: korisnik,
								pageTitle:"Налог број "+req.params.broj,
								nalog: nalozi[0]
							});
						}else{
							res.render("messageNotLoggedIn",{
								pageTitle: "Нерегистрован корисник",
								message: "<div class=\"text\">Нерегистровани корисници не могу приступити налозима.</div>"
							});
						}
					})
					.catch((error)=>{
						logError(error);
						res.render("messageNotLoggedIn",{
							pageTitle: "Програмска грешка",
							message: "<div class=\"text\">Дошло је до грешке у бази податка 665.</div>"
						});
					})
				}else{
					res.render("messageNotLoggedIn",{
						pageTitle: "Непостојећи налог",
						message: "<div class=\"text\">Налог број "+req.params.broj+" не постоји.</div>"
					});
				}
			})
			.catch((error)=>{
				logError(error);
				res.render("messageNotLoggedIn",{
					pageTitle: "Програмска грешка",
					message: "<div class=\"text\">Дошло је до грешке у бази податка 662.</div>"
				});
			})
	}else{
		res.render("messageNotLoggedIn",{
			pageTitle: "Истекао код",
			message: "<div class=\"text\">Код за приступ налогу преко телефона је истекао. Отворите налог на компјутеру и скенирајте поново.</div>"
		});
	}
});

server.post('/izvestaj-sa-mobilnog', async (req, res)=> {
		uploadSlika(req, res, function (error) {
		    if (error) {
		      logError(error);
		      return res.render("messageNotLoggedIn",{pageTitle: "Програмска грешка",message: "<div class=\"text\">Дошло је до грешке у обради фотографија.</div>"});
		    }
		    var json = JSON.parse(req.body.json);
		    var izvestajJson = {};
		    izvestajJson.uniqueId 	=	new Date().getTime() +"--"+generateId(5);
		    izvestajJson.nalog			=	json.broj;
		    izvestajJson.datetime 	=	new Date().getTime();
		    izvestajJson.datum			=	getDateAsStringForDisplay(new Date(Number(izvestajJson.datetime)));
		    izvestajJson.izvestaj		=	json.izvestaj;
		    izvestajJson.user 			=	json.korisnik;
		    izvestajJson.photos			=	[];
		    for(var i=0;i<req.files.length;i++){
		    	izvestajJson.photos.push(req.files[i].transforms[0].location)
		    }
		    if(izvestajJson.izvestaj!="" || izvestajJson.photos.length>0){
		    	izvestajiDB.insertOne(izvestajJson)
					.then((dbResponse)=>{
						res.redirect("/uspesanIzvestaj");
					})
					.catch((error)=>{
						logError(error);
						res.render("messageNotLoggedIn",{
							pageTitle: "Програмска грешка",
							message: "<div class=\"text\">Дошло је до грешке у бази податка 731.</div>"
						});
					})
		    }else{
		    	res.render("messageNotLoggedIn",{
						pageTitle: "Грешка",
						message: "<div class=\"text\">Сервер није детектовао ни слике ни извештај.</div>"
					});
		    }
		});
});

server.get('/uspesanIzvestaj',async (req,res)=>{
	res.render("messageNotLoggedIn",{
		pageTitle: "Извештај окачен",
		message: "<div class=\"text\">Ваш извештај је успешно окачен.</div>"
	});
});

server.post('/edit-nalog', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20 || Number(req.session.user.role)==25 || Number(req.session.user.role)==30){
				uploadSlika(req, res, async function (error) {
			    if (error) {
			      logError(error);
			      return res.render("message",{pageTitle: "Грешка",message: "<div class=\"text\">Дошло је до грешке приликом качења слика.</div>",user: req.session.user});
			    }
			    try{
			    	var nalogJson = JSON.parse(req.body.json);
				    var izvestajJson = {};
				    izvestajJson.uniqueId 	=	new Date().getTime() +"--"+generateId(5);
				    izvestajJson.nalog		=	nalogJson.broj;
				    izvestajJson.nalogId	=	nalogJson.nalogId;
				    izvestajJson.datetime 	=	new Date().getTime();
				    izvestajJson.datum		=	getDateAsStringForDisplay(new Date(Number(izvestajJson.datetime)));
				    izvestajJson.izvestaj	=	nalogJson.izvestaj;
				    izvestajJson.user 		=	req.session.user;
				    izvestajJson.photos		=	[];
				    for(var i=0;i<req.files.length;i++){
				    	izvestajJson.photos.push(req.files[i].transforms[0].location)
				    }
				    if(izvestajJson.izvestaj!="" || izvestajJson.photos.length>0){
				    	await izvestajiDB.insertOne(izvestajJson);
				    }
				    var setObj = {$set:{
				    	zatvorenaVoda: nalogJson.zatvorenaVoda,
				    	nemaFin: nalogJson.nemaFin
				    }}
				    await naloziDB.updateOne({broj:nalogJson.broj},setObj);
				    
				    if( !eval(!nalogJson.novoStanje && nalogJson.obracunatNaPortalu==nalogJson.stariNalog.obracunatNaPortalu && nalogJson.status==nalogJson.stariNalog.statusNaloga && nalogJson.majstor==nalogJson.stariNalog.majstor && JSON.stringify(nalogJson.kategorijeRadova)==JSON.stringify(nalogJson.stariNalog.kategorijeRadova) && JSON.stringify(nalogJson.obracun)==JSON.stringify(nalogJson.stariNalog.obracun))){
				    	//Ima izmena na nalogu
				    	var ukupanIznos = 0;
							for(var i=0;i<nalogJson.obracun.length;i++){
								if(!nalogJson.obracun[i].price){
									for(var j=0;j<cenovnik.length;j++){
										if(nalogJson.obracun[i].code==cenovnik[j].code){
											ukupanIznos = ukupanIznos + cenovnik[j].price*nalogJson.obracun[i].quantity;
											break;
										}
									}
								}else{
									ukupanIznos = ukupanIznos + parseFloat(nalogJson.obracun[i].price);
								}
							}
							var setObj	=	{ $set: {
								statusNaloga: nalogJson.status,
								majstor: nalogJson.majstor,
								obracun: nalogJson.obracun,
								//kategorijeRadova: nalogJson.kategorijeRadova,
								ukupanIznos: ukupanIznos,
								obracunatNaPortalu: nalogJson.obracunatNaPortalu,
								izmenio: req.session.user
							}};

							if(nalogJson.novoStanje){
								var json = {};
								json.stanje = nalogJson.novoStanje;
								json.datetime = new Date().getTime();
								setObj.$push = {stanja:json}
							}

							var nalozi2024 = await nalozi2024DB.find({broj:nalogJson.broj}).toArray();
							if(nalozi2024.length>0){
								await nalozi2024DB.updateOne({broj:nalogJson.broj},setObj);
							}else{
								await naloziDB.updateOne({broj:nalogJson.broj},setObj);
							}
							
							nalogJson.stariNalog.izmenio = req.session.user;
							nalogJson.stariNalog.datetime = new Date().getTime();
							await istorijaNalogaDB.insertOne(nalogJson.stariNalog);
				    }
				    res.redirect("/nalog/"+nalogJson.broj);
			    }catch(err){
			    	logError(err);
						res.render("message",{
							pageTitle: "Програмска грешка",
							user:req.session.user,
							message: "<div class=\"text\">Дошло је до грешке у бази податка 2634.</div>"
						});
			    }
				});
			
		}else{
			res.render("message",{
				pageTitle: "Програмска грешка",
				user:req.session.user,
				message: "<div class=\"text\">Није дефинисан ниво корисника.</div>"
			});
		}
	}else{
		res.redirect("/login");
	}
});

server.post('/edit-nalog-kontrolor', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==25){
			uploadSlika(req, res, function (error) {
			    if (error) {
			      logError(error);
			      return res.render("message",{pageTitle: "Грешка",message: "<div class=\"text\">Дошло је до грешке приликом качења слика.</div>",user: req.session.user});
			    }
			    var nalogJson = JSON.parse(req.body.json);
			    var izvestajJson = {};
			    izvestajJson.uniqueId 	=	new Date().getTime() +"--"+generateId(5);
			    izvestajJson.nalog		=	nalogJson.broj;
			    izvestajJson.datetime 	=	new Date().getTime();
			    izvestajJson.datum		=	getDateAsStringForDisplay(new Date(Number(izvestajJson.datetime)));
			    izvestajJson.izvestaj	=	nalogJson.izvestaj;
			    izvestajJson.user 		=	req.session.user;
			    izvestajJson.photos		=	[];
			    for(var i=0;i<req.files.length;i++){
			    	izvestajJson.photos.push(req.files[i].transforms[0].location)
			    }

			    izvestajiDB.insertOne(izvestajJson)
					.then((dbResponse)=>{
						res.redirect("/nalog/"+nalogJson.broj);
					})
					.catch((error)=>{
						logError(error);
						res.render("message",{
							pageTitle: "Програмска грешка",
							user:req.session.user,
							message: "<div class=\"text\">Дошло је до грешке у бази податка 676.</div>"
						});
					})
				});
		}else{
			res.send("Nije definisan nivo korisnika");
		}
	}else{
		res.redirect("/login");
	}
});

server.post('/izmena-dispecera', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var json = JSON.parse(req.body.json);
			var setObj	=	{ $set: {
				opstine: json.opstine,
				actualOpstine: json.actualOpstine
			}};
			usersDB.updateOne({email:json.dispecer},setObj)
			.then((dbResponse2) => {
				res.redirect("/dispeceri")
			})
			.catch(error=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 194.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш кориснички налог није овлашћен да прави измене диспечера.</div>",
				user: req.session.user
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.post('/ucinakMajstora', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var json = JSON.parse(req.body.json);
			if(json.uniqueId=="new"){
				//novi ucinak
				json.uniqueId = new Date().getTime()+"--"+generateId(6);
				delete json.id;
				ucinakMajstoraDB.insertOne(json)
				.then((dbResponse)=>{
					res.redirect("/nalog/"+json.brojNaloga);
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 731.</div>"
					});
				})
			}else{
				//edit exiting
				var setObj	=	{ $set: {
					datum: json.datum,
					majstor: json.majstor,
					obracun: json.obracun,
					ukupanIznos: json.ukupanIznos
				}};

				ucinakMajstoraDB.updateOne({uniqueId:json.uniqueId},setObj)
				.then((dbResponse)=>{
					res.redirect("/nalog/"+json.brojNaloga);
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						message: "<div class=\"text\">Дошло је до грешке у бази податка 1725.</div>",
						user: req.session.user
					});
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Ваш кориснички налог није овлашћен да прави учинке за мајсторе.</div>",
				user: req.session.user
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.post('/obrisiUcinakMajstora', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var json = JSON.parse(req.body.json);
				ucinakMajstoraDB.deleteOne({uniqueId:json.id})
				.then((dbResponse)=>{
					res.redirect("/nalog/"+json.brojNaloga);
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 985.</div>"
					});
				})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Ваш кориснички налог није овлашћен да брише учинке за мајсторе.</div>",
				user: req.session.user
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.get('/dispeceri',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			usersDB.find({role:"20"}).toArray()
			.then((users)=>{
				for(var i=0;i<users.length;i++){
					delete users[i].passowrd;
					delete users[i]._id;
				}
				res.render("administracija/dispeceri",{
					pageTitle:"Диспечери",
					dispeceri: users,
					user: req.session.user
				});
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Грешка",
					message: "<div class=\"text\">Дошло је до грешке у бази податка 706.</div>",
					user: req.session.user
				});
			})
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Ваш кориснички налог није овлашћен да види ову страницу.</div>",
				user: req.session.user
			});
		}
		
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/administracijaMajstora',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
			majstoriDB.find({fake:{$exists:false}}).toArray()
			.then((majstori)=>{
				for (var i = majstori.length - 1; i >= 0; i--) {
			    if (podizvodjaci.indexOf(majstori[i].uniqueId) >= 0) {
			      majstori.splice(i, 1); 
			    }
				}
				pomocniciDB.find({fake:{$exists:false}}).toArray()
				.then((pomocnici)=>{
					usersDB.find({fake:{$exists:false}}).toArray()
					.then((users)=>{
						for(var i=0;i<users.length;i++){
							delete users[i].password;
							delete users[i].resetPassDate;
							delete users[i].resetPassId;
							delete users[i].resetPassTime;
							delete users[i]._id;
						}
						res.render("administracija/administracijaMajstora",{
							pageTitle:"Администрација мајстора",
							majstori: majstori,
							pomocnici: pomocnici,
							users: users,
							user: req.session.user
						});
					})
					.catch((error)=>{
						logError(error);
						res.render("message",{
							pageTitle: "Програмска грешка",
							user: req.session.user,
							message: "<div class=\"text\">Дошло је до грешке у бази податка 4802.</div>"
						});
					})
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 5770.</div>"
					});
				})
			})
			.catch((error)=>{
				
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/administracijaMajstora/:id',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
			usersDB.find({role:"25"}).toArray()
			.then((nadzori)=>{
				majstoriDB.find({uniqueId:req.params.id}).toArray()
				.then((majstori)=>{
					if(majstori.length>0){
						res.render("administracija/administracijaMajstoraEdit",{
							pageTitle: "Администрација помоћника",
							type: "Мајстор",
							nadzori: nadzori,
							majstor: majstori[0],
							user: req.session.user
						});
					}else{
						pomocniciDB.find({uniqueId:req.params.id}).toArray()
						.then((pomocnici)=>{
							if(pomocnici.length>0){
								res.render("administracija/administracijaMajstoraEdit",{
									pageTitle: "Администрација помоћника",
									type: "Помоћник",
									nadzori: nadzori,
									majstor: pomocnici[0],
									user: req.session.user
								});
							}else{
								res.render("message",{
									pageTitle: "Грешка",
									user: req.session.user,
									message: "<div class=\"text\">Непостојећи мајстор.</div>"
								});
							}
						})
						.catch((error)=>{
							logError(error);
							res.render("message",{
								pageTitle: "Програмска грешка",
								user: req.session.user,
								message: "<div class=\"text\">Дошло је до грешке у бази податка 5816.</div>"
							});
						})
					}
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 5840.</div>"
					});
				})
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 5816.</div>"
				});
			})
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/administracijaAdministracije/:mail',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			usersDB.find({role:"25"}).toArray()
			.then((nadzori)=>{
				usersDB.find({email:decodeURIComponent(req.params.mail)}).toArray()
				.then((users)=>{
					if(users.length>0){
						res.render("administracija/administracijaRadnikaEdit",{
							pageTitle: "Администрација радника",
							radnik: users[0],
							nadzori: nadzori,
							user: req.session.user
						});
					}else{
						res.render("message",{
							pageTitle: "Грешка",
							user: req.session.user,
							message: "<div class=\"text\">Непосотјећи радник.</div>"
						});
					}
					
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 5840.</div>"
					});
				})
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 5840.</div>"
				});
			})
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

//ceo maj odgusenja

server.post('/izmenaMajstora',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
			var json = JSON.parse(req.body.json);
			var radneJedinice = [];
			for(var i=0;i<podelaOpstina.length;i++){
				if(podelaOpstina[i].naziv==json.region){
					json.radneJedinice = podelaOpstina[i].radneJedinice
				}
			}
			var setObj	=	{ $set: {
											brojKartice:json.brojKartice,
											ime:json.ime,
											ocekivaniUcinak:json.ocekivaniUcinak,
											mesecnaPlata:json.mesecnaPlata,
											sluzbeniBroj:json.sluzbeniBroj,
											privatniBroj:json.privatniBroj,
											jmbg:json.jmbg,
											brojLicneKarte:json.brojLicneKarte,
											adresaStanovanja:json.adresaStanovanja,
											odgovornoLice:json.odgovornoLice,
											beleske:json.beleske,
											aktivan:json.aktivan,
											radneJedinice: json.radneJedinice,
											region: json.region,
											tipRada:json.tipRada,
											username:json.username,
											tipMajstora:json.tipMajstora,
											password: hashString(json.actualPassword),
											actualPassword: json.actualPassword,
										}
								};

			if(json.tip=="Мајстор"){
				majstoriDB.updateOne({uniqueId:json.uniqueId},setObj)
				.then((dbResponse)=>{
					res.redirect("/administracijaMajstora/"+json.uniqueId);
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 5884.</div>"
					})
				})
			}else{
				pomocniciDB.updateOne({uniqueId:json.uniqueId},setObj)
				.then((dbResponse)=>{
					res.redirect("/administracijaMajstora/"+json.uniqueId);
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 5884.</div>"
					})
				})
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да прави измене мајстора.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.post('/brisanjeMajstora',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var json = JSON.parse(req.body.json);
			if(json.tip=="Мајстор"){
				majstoriDB.deleteOne({uniqueId:json.uniqueId})
				.then((dbResponse)=>{
					res.redirect("/administracijaMajstora");
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 4892.</div>"
					})
				})
			}else{
				pomocniciDB.deleteOne({uniqueId:json.uniqueId})
				.then((dbResponse)=>{
					res.redirect("/administracijaMajstora/");
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 5884.</div>"
					})
				})
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да прави измене мајстора.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/dodajMajstora',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			res.render("administracija/dodajMajstora",{
				pageTitle: "Додавање Мајстора",
				type: "Мајстор",
				user: req.session.user
			});
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/dodajPomocnika',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			res.render("administracija/dodajMajstora",{
				pageTitle: "Додавање помоћника",
				type: "Помоћник",
				user: req.session.user
			});
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.post('/dodavanjeMajstora',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var json = JSON.parse(req.body.json);

			var majstorJson = {};
			majstorJson.brojKartice = json.brojKartice;
			majstorJson.ime = json.ime;
			majstorJson.tip = json.tip
			majstorJson.ocekivaniUcinak = json.ocekivaniUcinak;
			majstorJson.sluzbeniBroj = json.sluzbeniBroj;
			majstorJson.privatniBroj = json.privatniBroj;
			majstorJson.jmbg = json.jmbg;
			majstorJson.brojLicneKarte = json.brojLicneKarte;
			majstorJson.adresaStanovanja = json.adresaStanovanja;
			majstorJson.beleske = json.beleske;
			majstorJson.aktivan = json.aktivan;
			majstorJson.vezaSaStarimPortalom = json.vezaSaStarimPortalom;
			majstorJson.tipRada = json.tipRada;
			majstorJson.uniqueId = generateId(7)+"--"+new Date().getTime();
			if(json.tip=="Мајстор"){
				majstoriDB.insertOne(majstorJson)
				.then((dbResponse)=>{
					res.redirect("/administracijaMajstora");
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 5884.</div>"
					})
				})
			}else{
				pomocniciDB.insertOne(majstorJson)
				.then((dbResponse)=>{
					res.redirect("/administracijaMajstora");
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 5884.</div>"
					})
				})
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да прави измене мајстора.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});



server.post('/izmenaAdministracije',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var json = JSON.parse(req.body.json);
			var setObj	=	{ $set: {
											brojKartice:json.brojKartice,
											sluzbeniBroj:json.sluzbeniBroj,
											privatniBroj:json.privatniBroj,
											jmbg:json.jmbg,
											brojLicneKarte:json.brojLicneKarte,
											adresaStanovanja:json.adresaStanovanja,
											odgovornoLice:json.odgovornoLice
										}
								};

				usersDB.updateOne({email:json.email},setObj)
				.then((dbResponse)=>{
					res.redirect("/administracijaAdministracije/"+encodeURIComponent(json.email));
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 5884.</div>"
					})
				})
			
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да прави измене мајстора.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});


server.get('/zavrseniNaloziPodizvodjaca',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var nalozi = await naloziDB.find({statusNaloga:"Završeno"}).toArray();
				var nalozi2024 = await nalozi2024DB.find({statusNaloga:"Završeno"}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				var majstori = await majstoriDB.find({}).toArray();
				res.render("administracija/zavrseniNaloziPodizvodjaca",{
					pageTitle:"Завршени налози подизвођача",
					nalozi: nalozi,
					cenovnik: cenovnik,
					majstori: majstori,
					user: req.session.user
				});

			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 7743.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/vraceniNaloziPodizvodjaca',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var nalozi = await naloziDB.find({statusNaloga:"Vraćen"}).toArray();
				var nalozi2024 = await nalozi2024DB.find({statusNaloga:"Vraćen"}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}

				var majstori = await majstoriDB.find({}).toArray();
				res.render("administracija/vraceniNaloziPodizvodjaca",{
					pageTitle:"Враћени налози подизвођача",
					nalozi: nalozi,
					cenovnik: cenovnik,
					majstori: majstori,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2193.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/otvoreniNaloziPodizvodjaca',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var nalozi = await naloziDB.find({statusNaloga:{$nin:["Vraćen","Storniran","Fakturisan","Završeno","Spreman za fakturisanje",""]}}).toArray();
				var nalozi2024 = await nalozi2024DB.find({statusNaloga:{$nin:["Vraćen","Storniran","Fakturisan","Završeno","Spreman za fakturisanje",""]}}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				var majstori = await majstoriDB.find({}).toArray();
				res.render("administracija/zavrseniNaloziPodizvodjaca",{
					pageTitle:"Додељени налози подизвођача",
					nalozi: nalozi,
					cenovnik: cenovnik,
					majstori: majstori,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2193.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});


server.get('/jucerasnjiNaloziPodizvodjaca',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var yesterday = new Date()
			yesterday.setDate(yesterday.getDate()-1);
			naloziDB.find({"datum.datum":getDateAsStringForDisplay(yesterday),majstor:{$in:podizvodjaci}}).toArray()
			.then((nalozi)=>{
				majstoriDB.find({uniqueId:{$in:podizvodjaci}}).toArray()
				.then((podizvodjaci)=>{
					res.render("administracija/jucerasnjiNaloziPodizvodjaca",{
						pageTitle:"Налози подизвођача на дан " + getDateAsStringForDisplay(yesterday),
						nalozi: nalozi,
						podizvodjaci: podizvodjaci,
						date: getDateAsStringForInputObject(yesterday),
						cenovnik: cenovnik,
						user: req.session.user
					})
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 2193.</div>"
					});
				})
					
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2208.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/jucerasnjiNaloziPodizvodjaca/:datum',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			var date = new Date(req.params.datum)
			naloziDB.find({"datum.datum":getDateAsStringForDisplay(date),majstor:{$in:podizvodjaci}}).toArray()
			.then((nalozi)=>{
				majstoriDB.find({uniqueId:{$in:podizvodjaci}}).toArray()
				.then((podizvodjaci)=>{
					res.render("administracija/jucerasnjiNaloziPodizvodjaca",{
						pageTitle:"Налози подизвођача на дан " + getDateAsStringForDisplay(date),
						nalozi: nalozi,
						date: getDateAsStringForInputObject(date),
						podizvodjaci: podizvodjaci,
						cenovnik: cenovnik,
						user: req.session.user
					})
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 2193.</div>"
					});
				})
					
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2208.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/ucinakPodizvodjaca',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==5 || Number(req.session.user.role)==10){
			majstoriDB.find({}).toArray()
			.then((majstori)=>{
				for(var i=0;i<majstori.length;i++){
					if(podizvodjaci.indexOf(majstori[i].uniqueId)<0){
						majstori.splice(i,1);
						i--;
					}
				}

				for(var i=0;i<majstori.length;i++){
					if(Number(majstori[i].inactive)==1){
						majstori.splice(i,1);
						i--;
					}
				}

				naloziDB.find({}).toArray()
				.then((nalozi)=>{
					for(var i=0;i<majstori.length;i++){
						majstori[i].ucinak = [{broj:"02.2024",ime:"Februar 2024",iznos:0,nalozi:0},{broj:"03.2024",ime:"Mart 2024",iznos:0,nalozi:0},{broj:"04.2024",ime:"April 2024",iznos:0,nalozi:0},{broj:"05.2024",ime:"Maj 2024",iznos:0,nalozi:0}]
						for(var j=0;j<nalozi.length;j++){
							if(nalozi[j].majstor==majstori[i].uniqueId){
								var iznosNaloga = isNaN(parseFloat(nalozi[j].ukupanIznos)) ? 0 : parseFloat(nalozi[j].ukupanIznos);
								for(var k=0;k<majstori[i].ucinak.length;k++){
									if(nalozi[j].prijemnica.datum.datum.includes(majstori[i].ucinak[k].broj)){
										majstori[i].ucinak[k].iznos = majstori[i].ucinak[k].iznos + iznosNaloga;
										majstori[i].ucinak[k].nalozi++;
									}
								}
							}
						}
					}
					res.render("administracija/ucinakPodizvodjaca",{
						pageTitle:"Учинак подизвођача",
						majstori: majstori,
						user: req.session.user
					})
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 2997.</div>"
					});
				})
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2989.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
		
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/fakturePodizvodjaca',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			res.render("administracija/fakturePodizvodjaca",{
				pageTitle:"Фактуре подизвођача",
				user: req.session.user
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
		
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/stefan/ucinakDispecera',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==5){
			res.render("stefan/ucinakDispecera",{
				pageTitle:"Учинак диспечера",
				user: req.session.user
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/izvestajMajstoraPick',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
			try{
				var yesterday = new Date();
				yesterday.setDate(yesterday.getDate()-1);
				res.redirect("/izvestajMajstoraPick/"+getDateAsStringForInputObject(yesterday));
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 7345.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/izvestajMajstoraPick/:date',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
			try{
				//req.params.date je za izvestaje koji postoje
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci},aktivan:true}).toArray();
				var izvestaji = await dnevniIzvestajiDB.find({date:getDateAsStringForInputObject(new Date(req.params.date))}).toArray();
				res.render("administracija/izvestajMajstoraPick",{
					pageTitle:"Одабери мајстора и датум",
					user: req.session.user,
					majstori: majstori,
					izvestaji: izvestaji,
					podelaOpstina: podelaOpstina,
					date: req.params.date
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 7345.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/izvestajMajstoraPickTemp',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
			try{
				//req.params.date je za izvestaje koji postoje
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci},aktivan:true}).toArray();
				var izvestaji = await dnevniIzvestajiDB.find({date:{$regex:"2026-01"}}).toArray();
				res.render("administracija/izvestajMajstoraPickTemp",{
					pageTitle:"Одабери мајстора и датум",
					user: req.session.user,
					majstori: majstori,
					izvestaji: izvestaji,
					podelaOpstina: podelaOpstina,
					date: req.params.date
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 7345.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/sumiranIzvestaj',async (req,res)=>{
	if(!req.session.user){
		return res.redirect("/login?url="+encodeURIComponent(req.url));
	}
	if([10,20].indexOf(Number(req.session.user.role))<0){
		return res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
		});
	}
	res.redirect("/sumiranIzvestaj/"+getDateAsStringForInputObject(new Date()))
});

server.get('/sumiranIzvestaj/:date',async (req,res)=>{
	if(!req.session.user){
		return res.redirect("/login?url="+encodeURIComponent(req.url));
	}
	if([10,20].indexOf(Number(req.session.user.role))<0){
		return res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
		});
	}
	try{
		var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci},aktivan:true}).toArray();
		var dodele = await dodeljivaniNaloziDB.find({datumRadova:{$regex:req.params.date},deleted:{$ne:1}}).toArray();
		res.render("administracija/sumiranIzvestaj",{
			pageTitle:"Sumiran izvestaj za "+reshuffleDate(req.params.date),
			user: req.session.user,
			majstori: majstori,
			dodele: dodele,
			podelaOpstina: podelaOpstina,
			datum: reshuffleDate(req.params.date)
		})
	}catch(err){
		logError(err);
		res.render("message",{
			pageTitle: "Програмска грешка",
			user: req.session.user,
			message: "<div class=\"text\">Дошло је до грешке у бази податка 9785.</div>"
		});
	}
});

server.get('/izvestajMajstoraPickTemp/:date/:date2',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
			try{
				//req.params.date je za izvestaje koji postoje
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci},aktivan:true}).toArray();
				var dodeljivaniNalozi = await dnevniIzvestajiDB.find({date: {$gte: req.params.date,$lte: req.params.date2}}).toArray();
				//var izvestaji = await dnevniIzvestajiDB.find({date: { $gt: "2025-10-14" }}).toArray();
				res.render("administracija/izvestajMajstoraPickTemp",{
					pageTitle:"Одабери мајстора и датум",
					user: req.session.user,
					majstori: majstori,
					izvestaji: dodeljivaniNalozi,
					podelaOpstina: podelaOpstina,
					date: req.params.date
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 7345.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});



server.get('/izvestajMajstora/:majstorId/:date',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20 ){
			try{
				var majstori = await majstoriDB.find({uniqueId:req.params.majstorId}).toArray();
				var majstor = majstori[0];
				var izvestaji = await dnevniIzvestajiDB.find({majstor:req.params.majstorId,date:req.params.date}).toArray();
				var izvestaj = {};
				if(izvestaji.length>0){
					izvestaj = izvestaji[0];
				}

				var yesterday = new Date(req.params.date);
				var monthString = eval(yesterday.getMonth()+1).toString().padStart(2,"0");
				var dateString = eval(yesterday.getDate()).toString().padStart(2,"0");
				var checkIns = await checkInMajstoraDB.find({month:{$in:[monthString,Number(monthString)]},date:{$in:[dateString,Number(dateString)]},year:yesterday.getFullYear()}).toArray();
				for(var i=0;i<majstori.length;i++){
					majstori[i].checkIns = [];
					for(var j=0;j<checkIns.length;j++){
						if(majstori[i].uniqueId == checkIns[j].uniqueId){
							majstori[i].checkIns.push(checkIns[j])
						}
					}
				}
				for(var i=0;i<majstori.length;i++){
					majstori[i].vremeDolaska = "Није се чекирао";
					majstori[i].vremeOdlaska = "Није се чекирао";
					if(majstori[i].checkIns.length>0){
						majstori[i].vremeDolaska = majstori[i].checkIns[0].timestamp;
						majstori[i].vremeOdlaska = majstori[i].checkIns[majstori[i].checkIns.length-1].timestamp;
					}
				}
				for(var i=0;i<majstori.length;i++){
					if(majstori[i].vremeDolaska==majstori[i].vremeOdlaska){
						majstori[i].vremeOdlaska = "Није се чекирао";
					}
				}
				var reversi = await magacinReversiDB.find({datum:getDateAsStringForDisplay(yesterday),majstor:req.params.majstorId}).toArray();
				var proizvodi = await proizvodiDB.find({}).toArray();
				for(var i=0;i<reversi.length;i++){
					for(var j=0;j<reversi[i].zaduzenje.length;j++){
						for(var k=0;k<proizvodi.length;k++){
							if(proizvodi[k].uniqueId==reversi[i].zaduzenje[j].uniqueId){
								reversi[i].zaduzenje[j].price = proizvodi[k].price;
								break;
							}
						}
					}
				}

				var stopovi = await stopoviDB.find({date:getDateAsStringForInputObject(yesterday)}).toArray();

				if(stopovi.length>0){
					var vozila2 = stopovi[0];
				}else{	
					var vozila2 = JSON.parse(JSON.stringify(vozila));
					var startTime = yesterday.toISOString().split('T')[0] + " 00:00:00";
    			var endTime = yesterday.toISOString().split('T')[0] + " 23:59:59";

					config = {
				    url: baseUrl + '/api/DailySummary/GetDailySummary',
				    method: 'POST', // If necessary
				    headers: { 
				        'Content-Type': 'application/json',
				        'Authorization': `Bearer ${token}`
				    },
				    data: { 
				    	'ClientId': process.env.telematicsid, 
				    	'TimeZone':'Central Standard Time',
				    	'StartTime': startTime,
			        'EndTime': endTime
				    }
					};
					console.log("Waiting daily summary")
					/*var dailySummary = await axios(config);
					for(var i=0;i<dailySummary.data.length;i++){
						for(var j=0;j<vozila2.vozila.Data.length;j++){
							if(vozila2.vozila.Data[j].DeviceName==dailySummary.data[i].RegNo){
								vozila2.vozila.Data[j].dailySummary = dailySummary.data[i];
							}
						}
					}*/
					for(var j=0;j<vozila2.vozila.Data.length;j++){
						vozila2.vozila.Data[j].dailySummary =[];
					}
					
					for(var i=0;i<vozila2.vozila.Data.length;i++){
						var config = {
              url: baseUrl + '/api/Trip/GetMileageSummary',
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
              },
              data: {
                  'ImeiNumber': Number(vozila2.vozila.Data[i].ImeiNumber),
                  'StartTime': startTime,
                  'EndTime': endTime,
                  'TimeZone': 'Central European Standard Time'
              }
            };

           // const response = await axios(config);

            vozila2.vozila.Data[i].mileageSummary = [];
						//await new Promise(resolve => setTimeout(resolve, 2000));
					}
				}
				
				res.render("administracija/dnevniIzvestajMajstora",{
					pageTitle: "Дневни извештај мајстора "+ majstor.ime+" за датум "+reshuffleDate(req.params.date),
					user: req.session.user,
					majstor: majstor,
					vozila: vozila2,
					date: req.params.date,
					izvestaj: izvestaj,
					reversi: reversi
				})
			}catch(error){
				logError(error);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 4582.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});



server.post('/dnevniIzvestaj',async (req,res)=>{
	
	var json = JSON.parse(req.body.json);
	if(json.uniqueId=="new"){
		json.uniqueId = generateId(5)+"--"+new Date().getTime();
		dnevniIzvestajiDB.insertOne(json)
		.then((dbResponse)=>{
			res.render("message",{
				pageTitle: "Извештај унет",
				user: req.session.user,
				message: "<div class=\"text\">Извештај унет.</div>"
			});
		})
		.catch((error)=>{
			logError(error);
			res.render("message",{
				pageTitle: "Програмска грешка",
				user: req.session.user,
				message: "<div class=\"text\">Грешка у бази података 7522.</div>"
			});
		})
	}else{
		dnevniIzvestajiDB.replaceOne({uniqueId:json.uniqueId},json)
		.then((dbResponse)=>{
			res.render("message",{
				pageTitle: "Извештај измењен",
				user: req.session.user,
				message: "<div class=\"text\">Извештај измењен.</div>"
			});
		})
		.catch((error)=>{
			logError(error);
			res.render("message",{
				pageTitle: "Програмска грешка",
				user: req.session.user,
				message: "<div class=\"text\">Грешка у бази података 7522.</div>"
			});
		})
	}
		
});

server.get('/ucinakMajstora',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==5 || Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
			ucinakMajstoraDB.find({}).toArray()
			.then((ucinci)=>{
				stariUcinakMajstoraDB.find({}).toArray()
				.then((stariUcinci)=>{
					majstoriDB.find({}).toArray()
					.then((majstori)=>{
						var majstoriObject = [];
						for(var i=0;i<majstori.length;i++){
							if(podizvodjaci.indexOf(majstori[i].uniqueId)<0 && !majstori[i].inactive){
								var majstorObject = {};
								majstorObject.name 			= majstori[i].ime;
								majstorObject.uniqueId	= majstori[i].uniqueId;
								majstorObject.ukupanUcinak = 0;
								majstorObject.ukupnoNaloga = 0;
								majstorObject.mesecno = [];
								var meseci = ["2023-12","2024-01","2024-02","2024-03","2024-04"];
								for(var j=0;j<meseci.length;j++){
									var mesecniUcinak = {};
									mesecniUcinak.mesec = meseci[j];
									mesecniUcinak.ukupnoNaloga = 0;
									mesecniUcinak.ukupanIznos = 0;
									for(var k=0;k<stariUcinci.length;k++){
										if(stariUcinci[k].datum.includes(mesecniUcinak.mesec) && stariUcinci[k].majstor == majstorObject.uniqueId){
											mesecniUcinak.ukupnoNaloga++;
											majstorObject.ukupnoNaloga++;
											majstorObject.ukupanUcinak = majstorObject.ukupanUcinak + parseFloat(stariUcinci[k].ukupanIznos);
											mesecniUcinak.ukupanIznos = mesecniUcinak.ukupanIznos + parseFloat(stariUcinci[k].ukupanIznos);
										}
									}
									for(var k=0;k<ucinci.length;k++){
										if(ucinci[k].datum.includes(mesecniUcinak.mesec) && stariUcinci[k].majstor == majstorObject.uniqueId){
											mesecniUcinak.ukupnoNaloga++;
											majstorObject.ukupnoNaloga++;
											majstorObject.ukupanUcinak = majstorObject.ukupanUcinak + parseFloat(ucinci[k].ukupanIznos);
											mesecniUcinak.ukupanIznos = mesecniUcinak.ukupanIznos + parseFloat(ucinci[k].ukupanIznos);
										}
									}
									majstorObject.mesecno.push(mesecniUcinak)
								}
								majstoriObject.push(majstorObject);	
							}
						}
						res.render("ucinakMajstora",{
							pageTitle:"Учинак мајстора",
							ucinak: majstoriObject,
							user: req.session.user
						});
					})
					.catch((error)=>{
						logError(error);
						res.render("message",{
							pageTitle: "Програмска грешка",
							user: req.session.user,
							message: "<div class=\"text\">Дошло је до грешке у бази податка 1880.</div>"
						});
					})
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 1880.</div>"
					});
				})
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1880.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});


server.get('/ucinakMajstora',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
			ucinakMajstoraDB.find({}).toArray()
			.then((ucinci)=>{
				stariUcinakMajstoraDB.find({}).toArray()
				.then((stariUcinci)=>{
					majstoriDB.find({}).toArray()
					.then((majstori)=>{
						var majstoriObject = [];
						for(var i=0;i<majstori.length;i++){
							var majstorObject = {};
							majstorObject.name 			= majstori[i].ime;
							majstorObject.uniqueId	= majstori[i].uniqueId;
							majstorObject.ukupanUcinak = 0;
							majstorObject.ukupnoNaloga = 0;
							majstorObject.mesecno = [];
							var meseci = ["2023-12,2024-1,2024-2,2024-3"]
							for(var i=0;i<meseci.length;i++){
								var mesecniUcinak = {};
								mesecniUcinak.mesec = meseci[i];
								mesecniUcinak.ukupnoNaloga = 0;
								mesecniUcinak.ukupanIznos = 0;
								for(var j=0;j<stariUcinci.length;j++){
									if(stariUcinci[j].datum.includes(meseci[i])){
										mesecniUcinak.ukupnoNaloga++;
										mesecniUcinak.ukupanIznos = mesecniUcinak.ukupanIznos + parseFloat(stariUcinci[j].ukupanIznos);
									}
								}
								for(var j=0;j<ucinci.length;j++){
									if(ucinci[j].datum.includes(meseci[i])){
										mesecniUcinak.ukupnoNaloga++;
										mesecniUcinak.ukupanIznos = mesecniUcinak.ukupanIznos + parseFloat(stariUcinci[j].ukupanIznos);
									}
								}
							}
							res.render("ucinakMajstora",{
								pageTitle:"Учинак мајстора",
								ucinak: majstoriObject,
								user: req.session.user
							});
						}
					})
					.catch((error)=>{
						logError(error);
						res.render("message",{
							pageTitle: "Програмска грешка",
							user: req.session.user,
							message: "<div class=\"text\">Дошло је до грешке у бази податка 1880.</div>"
						});
					})
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 1880.</div>"
					});
				})

			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1878.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/mapa',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==5 || Number(req.session.user.role)==10 || Number(req.session.user.role)==20 || Number(req.session.user.role)==25){
			if(Number(req.session.user.role)==20){
				naloziDB.find({radnaJedinica:{$in:req.session.user.opstine},statusNaloga:{$nin:["Završeno","Nalog u Stambenom","Storniran","Vraćen","Spreman za fakturisanje","Fakturisan","Spreman za obračun"]}}).toArray()
				.then((nalozi) => {
					var naloziZaMapu = [];
					for(var i=0;i<nalozi.length;i++){
						var nalogZaMapu = {};
						nalogZaMapu.broj = nalozi[i].broj;
						nalogZaMapu.statusNaloga = nalozi[i].statusNaloga;
						nalogZaMapu.coordinates = nalozi[i].coordinates;
						naloziZaMapu.push(nalogZaMapu);
					}
					res.render("mapa",{
						pageTitle: "Мапа",
						nalozi: naloziZaMapu,
						user: req.session.user
					});
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази података 4037.</div>"
					});
				})
			}else{
				res.render("mapa",{
					pageTitle: "Мапа",
					user: req.session.user,
				});	
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/wome',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
			naloziDB.find({statusNaloga:"Potrebna WOMA"}).toArray()
			.then((nalozi) => {
				var naloziZaMapu = [];
				for(var i=0;i<nalozi.length;i++){
					var nalogZaMapu = {};
					nalogZaMapu.broj = nalozi[i].broj;
					nalogZaMapu.statusNaloga = nalozi[i].statusNaloga;
					nalogZaMapu.coordinates = nalozi[i].coordinates;
					naloziZaMapu.push(nalogZaMapu);
				}
				res.render("administracija/wome",{
					pageTitle: "WOME",
					nalozi: naloziZaMapu,
					googlegeocoding: process.env.googlegeocoding,
					user: req.session.user
				});
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази података 4453.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/mapaUzivo',async (req,res)=>{
	naloziDB.find({majstor:{$nin:podizvodjaci},statusNaloga:{$nin:["Završeno","Storniran","Vraćen","Fakturisan","Spreman za fakturisanje","Nalog u Stambenom"]}}).toArray()
	.then((nalozi)=>{
		var brojeviNaloga = [];
		for(var i=0;i<nalozi.length;i++){
			brojeviNaloga.push(nalozi[i].broj)
		}
		dodeljivaniNaloziDB.find({nalog:{$in:brojeviNaloga}}).toArray()
		.then((dodele)=>{
			for(var i=0;i<nalozi.length;i++){
				nalozi[i].dodele = [];
				for(var j=0;j<dodele.length;j++){
					if(dodele[j].nalog==nalozi[i].broj){
						nalozi[i].dodele.push(dodele[j]);
					}
				}
			}
			majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray()
			.then((majstori)=>{
				ekipeDB.find({}).sort({ _id: -1 }).limit(1).toArray()
				.then((ekipe)=>{
					for(var i=0;i<majstori.length;i++){
						for(var j=0;j<ekipe[0].prisustvo.ekipe.length;j++){
							if(majstori[i].uniqueId==ekipe[0].prisustvo.ekipe[j].idMajstora){
								majstori[i].vozilo = ekipe[0].prisustvo.ekipe[j].vozilo;
							}
						}
					}

					var config = {
						method: 'post',
						url: baseUrl+'/token', // Replace with your actual URL
						headers: {
							'Content-Type': 'application/x-www-form-urlencoded'
						},
						data: data
					};
					axios(config)
					.then(async response => {
					  token = response.data.access_token;
					  var json = {};

						config = {
					      url: baseUrl + '/api/Client/GetClient',
					      method: 'POST', // If necessary
					      headers: { 
					          'Content-Type': 'application/json',
					          'Authorization': `Bearer ${token}`
					      },
					      data: { 'ClientId': telematicsId }
					  };

					  //Client data
					  var response = await axios(config);
					  //console.log(response.data)
					  json.clientInfo = response.data.client[0];

					  
					  config = {
					      url: baseUrl + '/api/Asset/GetDevicesCurrentData',
					      method: 'POST', // If necessary
					      headers: { 
					          'Content-Type': 'application/json',
					          'Authorization': `Bearer ${token}`
					      },
					      data: { 'ClientId': telematicsId }
					  };
					  var response = await axios(config);
					  json.vozila = response.data;
					  res.render("mapaUzivo",{
							pageTitle: "Мапа радова",
							nalozi: nalozi,
							majstori: majstori,
							navigacija: json,
							googlegeocoding: process.env.googlegeocoding
						})
					})
					.catch((error)=>{
						console.log(error)
						res.send("Greska")
					})


					
				})
				.catch((error)=>{
					console.log(error);
					res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Грешка у налогу.</div>"
					});
				})
			})
			.catch((error)=>{
				console.log(error);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у налогу.</div>"
				});
			})
		})
		.catch((error)=>{
			console.log(error);
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Грешка у налогу.</div>"
			});
		})
	})
	.catch((error)=>{
		console.log(error)
		res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Грешка у налогу.</div>"
		});
	})
});

server.get('/listaWoma',async (req,res)=>{
	if(req.session.user){
			if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
				naloziDB.find({statusNaloga:"Potrebna WOMA"}).toArray()
				.then((nalozi) => {
					for(var i=0;i<nalozi.length;i++){
						delete nalozi[i]._id;
						delete nalozi[i].uniqueId;
						delete nalozi[i].digitalizacija;
						delete nalozi[i].opis;
						delete nalozi[i].vrstaRada;
						delete nalozi[i].kategorijeRadova;
						delete nalozi[i].punaAdresa;
						delete nalozi[i].obracun;
						delete nalozi[i].ukupanIznos;
						delete nalozi[i].faktura;
						delete nalozi[i].prijemnica;
					}
					res.render("administracija/listaWoma",{
						pageTitle:"Листа WOMA",
						user: req.session.user,
						nalozi: nalozi
					})
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 4599.</div>"
					});
				});
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/dispecer/rasporedRadova', async(req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==20){
			var monday = getMonday(new Date());
			var dates = [];
			for(var i=0;i<7;i++){
				dates.push(monday.getFullYear()+"-"+eval(monday.getMonth()+1).toString().padStart(2,"0")+"-"+monday.getDate().toString().padStart(2,"0"));
				monday.setDate(monday.getDate()+1);
			}
			majstoriDB.find({}).toArray()
			.then((majstori)=>{
				dodeljivaniNaloziDB.find({datumRadova:{$in:dates}}).toArray()
				.then((dodele)=>{
					res.render("dispeceri/rasporedRadova",{
						user: req.session.user,
						pageTitle: "Недељни распоред радова",
						dodele: dodele,
						majstori: majstori,
						dates: dates
					});
				})
				.catch((error)=>{
					logError(error);
					res.send("Greska u bazi podataka");
				})
			})
			.catch((error)=>{
				logError(error);
				res.send("Greska");
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
})


server.get('/dispecer/danasnjaEkipa', async(req,res)=>{
	if(!req.session.user){
		return res.redirect("/login?url="+encodeURIComponent(req.url))
	}

	if(Number(req.session.user.role)!=20){
		return res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
		});
	}
	try{
		var today = new Date();
		var dnevneEkipe = await dnevneEkipeDB.find({datum:getDateAsStringForDisplay(today)}).toArray();
		var dnevnaEkipa = {};
		if(dnevneEkipe.length==0){
			today.setDate(today.getDate()-1);
			var dnevneEkipe = await dnevneEkipeDB.find({datum:getDateAsStringForDisplay(today)}).toArray();
			if(dnevneEkipe.length!=0){
				dnevnaEkipa = dnevneEkipe[0];
				delete dnevnaEkipa.datum;
			}
		}else{
			dnevnaEkipa = dnevneEkipe[0];
		}
		var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
		var pomocnici = await pomocniciDB.find({}).toArray();
		var dispeceri = await usersDB.find({role:"20"}).toArray();
		for(var i=0;i<dispeceri.length;i++){
			delete dispeceri[i].password;
			if(dispeceri[i].email.includes("+")){
				dispeceri.splice(i,1);
				i--;
			}
		}

		var navigacijaInfo = {};

		var config = {
			method: 'post',
			url: baseUrl+'/token', // Replace with your actual URL
			headers: {
				'Content-Type': 'application/x-www-form-urlencoded'
			},
			data: data
		};
		var response = await axios(config);
		token = response.data.access_token;
		config = {
	      url: baseUrl + '/api/Client/GetClient',
	      method: 'POST', // If necessary
	      headers: { 
	          'Content-Type': 'application/json',
	          'Authorization': `Bearer ${token}`
	      },
	      data: { 'ClientId': telematicsId }
	  };
	  var response = await axios(config);
	  navigacijaInfo.clientInfo = response.data.client[0];
	  config = {
	      url: baseUrl + '/api/Asset/GetDevicesCurrentData',
	      method: 'POST', // If necessary
	      headers: { 
	          'Content-Type': 'application/json',
	          'Authorization': `Bearer ${token}`
	      },
	      data: { 'ClientId': telematicsId }
	  };
	  var response = await axios(config);
		navigacijaInfo.vozila = response.data;
		res.render("dispeceri/danasnjaEkipa",{
			pageTitle: "Данашње екипе",
			user: req.session.user,
			majstori: majstori,
			pomocnici: pomocnici,
			dispeceri: dispeceri,
			navigacijaInfo: navigacijaInfo,
			dnevnaEkipa: dnevnaEkipa
		})
	}catch(err){
		logError(err);
		res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Дошло је до грешке број 9843.</div>"
		});
	}
})

server.post('/danasnjaEkipa', async(req,res)=>{
	if(!req.session.user){
		return res.redirect("/login?url="+encodeURIComponent(req.url))
	}

	if(Number(req.session.user.role)!=20){
		return res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
		});
	}
	try{
		var today = new Date();
		var dnevnaEkipa = JSON.parse(req.body.json);
		var dnevneEkipe = await dnevneEkipeDB.find({datum:getDateAsStringForDisplay(today)}).toArray();
		if(dnevneEkipe.length==0){
			//ubaci novu
			dnevnaEkipa.datum = getDateAsStringForDisplay(today)
			await dnevneEkipeDB.insertOne(dnevnaEkipa);
		}else{
			await dnevneEkipeDB.replaceOne({datum:getDateAsStringForDisplay(today)},dnevnaEkipa)
		}
		res.redirect("/dispecer/danasnjaEkipa")

	}catch(err){
		logError(err);
		res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Дошло је до грешке број 9938.</div>"
		});
	}
})

server.get('/dispecer/izvestajMajstora', async(req,res)=>{
	if(!req.session.user){
		return res.redirect("/login?url="+encodeURIComponent(req.url))
	}

	if(Number(req.session.user.role)!=20){
		return res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
		});
	}
	try{
		var today = new Date();
		var dnevneEkipe = await dnevneEkipeDB.find({datum:getDateAsStringForDisplay(today)}).toArray();
		var	dnevnaEkipa = dnevneEkipe[0] ? dnevneEkipe[0] : {};
		var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
		var pomocnici = await pomocniciDB.find({}).toArray();
		var dispeceri = await usersDB.find({role:"20"}).toArray();
		var dodele = await dodeljivaniNaloziDB.find({deleted: {$ne:1},datumRadova:getDateAsStringForInputObject(today)}).toArray();
		/*var brojeviNaloga = [];
		for(var i=0;i<dodele.length;i++){
			brojeviNaloga.push(dodele[i].nalog);
		}
		var nalozi = await naloziDB.find({broj:{$in:brojeviNaloga}}).toArray();
		for(var i=0;i<dodele.length;i++){
			for(var j=0;j<nalozi.length;j++){
				if(dodele[i].nalog==nalozi[j].broj){
					dodele[i].nalogInfo = nalozi[j];
					break;
				}
			}
		}*/

		for(var i=0;i<dispeceri.length;i++){
			delete dispeceri[i].password;
			if(dispeceri[i].email.includes("+")){
				dispeceri.splice(i,1);
				i--;
			}
		}

		for(var i=0;i<majstori.length;i++){
			majstori[i].dodele = [];
			for(var j=0;j<dodele.length;j++){
				if(dodele[j].majstor==majstori[i].uniqueId){
					majstori[i].dodele.push(dodele[j])
				}
			}
		}

		
		res.render("dispeceri/izvestajMajstora",{
			pageTitle: "Извештај мајстора",
			user: req.session.user,
			majstori: majstori,
			pomocnici: pomocnici,
			dispeceri: dispeceri,
			dnevnaEkipa: dnevnaEkipa
		});

	}catch(err){
		logError(err);
		res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Дошло је до грешке број 9843.</div>"
		});
	}
})

server.post('/dispecerskiIzvestaj', async(req,res)=>{
	if(!req.session.user){
		return res.redirect("/login?url="+encodeURIComponent(req.url))
	}

	if(Number(req.session.user.role)!=20){
		return res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Ваш налог није овлашћен за ову акцију.</div>"
		});
	}
	try{
		var json = JSON.parse(req.body.json);

		var dnevneEkipe = await dnevneEkipeDB.find({datum:json.datum}).toArray();
		if(dnevneEkipe.length==0){
			return res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Greska broj 10711.</div>"
			});
		}

		var	dnevnaEkipa = dnevneEkipe[0];
		for(var i=0;i<dnevnaEkipa.ekipe.length;i++){
			if(dnevnaEkipa.ekipe[i].majstor==json.majstor){
				dnevnaEkipa.ekipe[i].izvestaj = {};
				dnevnaEkipa.ekipe[i].izvestaj.text = json.izvestaj;
				dnevnaEkipa.ekipe[i].izvestaj.user = req.session.user;
				dnevnaEkipa.ekipe[i].izvestaj.datetime = new Date().getTime();
			}
		}
		var setObj = {
			$set:{
				ekipe: dnevnaEkipa.ekipe
			}
		}
		await dnevneEkipeDB.updateOne({datum:json.datum},setObj);

		res.redirect("/dispecer/izvestajMajstora?"+json.majstor)

	}catch(err){
		logError(err);
		res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Дошло је до грешке број 9843.</div>"
		});
	}
})


server.get('/rasporedRadovaUzivo', async (req,res)=>{
	try{
		var today = new Date();
		//today.setDate(today.getDate()-1)
		var danasnjeEkipe = await dnevneEkipeDB.find({datum:getDateAsStringForDisplay(today)}).toArray();
		var danasnjaEkipa = [];
		if(danasnjeEkipe.length!=0){
			danasnjaEkipa = danasnjeEkipe[0].ekipe;
		}
		//today.setDate(today.getDate()-1);
		var majstori = await majstoriDB.find({}).toArray();
		var dodele = await dodeljivaniNaloziDB.find({deleted: {$ne:1},datumRadova:getDateAsStringForInputObject(today)}).toArray();
		var brojeviNaloga = [];
		for(var i=0;i<dodele.length;i++){
			brojeviNaloga.push(dodele[i].nalog);
		}
		var nalozi = await naloziDB.find({broj:{$in:brojeviNaloga}}).toArray();
		for(var i=0;i<dodele.length;i++){
			for(var j=0;j<nalozi.length;j++){
				if(dodele[i].nalog==nalozi[j].broj){
					dodele[i].nalogInfo = nalozi[j];
					break;
				}
			}
		}

		var otvoreniNalozi = await naloziDB.find({statusNaloga:{$nin:["Završeno","Storniran","Vraćen","Fakturisan","Spreman za fakturisanje","Nalog u Stambenom"]}}).toArray();
		var brojeviNaloga = [];
		for(var i=0;i<otvoreniNalozi.length;i++){
			brojeviNaloga.push(otvoreniNalozi[i].broj)
		}
		var zakazaneDodele = await dodeljivaniNaloziDB.find({deleted: {$ne:1},nalog:{$in:brojeviNaloga}}).toArray();
		for(var i=0;i<otvoreniNalozi.length;i++){
			otvoreniNalozi[i].planiran = 0;
			otvoreniNalozi[i].danasnjeDodele = [];
			for(var j=0;j<zakazaneDodele.length;j++){
				if(otvoreniNalozi[i].broj==zakazaneDodele[j].nalog){
					if(istiDatum(new Date(zakazaneDodele[j].datumRadova),today)){
						otvoreniNalozi[i].planiran = 1;
						otvoreniNalozi[i].danasnjeDodele.push(zakazaneDodele[j])
					}else if(new Date(zakazaneDodele[j].datumRadova).getTime()>today.getTime()){
						otvoreniNalozi[i].planiran = 2;
					}
				}
			}
		}

		var danasnjeDodele = await dodeljivaniNaloziDB.find({deleted: {$ne:1},datumRadova:getDateAsStringForInputObject(today)}).toArray();
		var brojeviNaloga = [];
		for(var i=0;i<danasnjeDodele.length;i++){
			brojeviNaloga.push(danasnjeDodele[i].nalog);
		}
		var zavrseniNalozi = await naloziDB.find({statusNaloga:"Završeno",broj:{$in:brojeviNaloga}}).toArray();
		for(var i=0;i<zavrseniNalozi.length;i++){
			zavrseniNalozi[i].danasnjiTipRada = "?";
			for(var j=0;j<danasnjeDodele.length;j++){
				if(zavrseniNalozi[i].broj==danasnjeDodele[j].nalog){
					zavrseniNalozi[i].danasnjiTipRada = danasnjeDodele[j].tipRada;
				}
			}
		}

		var date = new Date();
		//date.setDate(date.getDate()-2);
		var year = new Date().getFullYear();
		var month = eval(date.getMonth()+1).toString().length>1 ? eval(date.getMonth()+1).toString() : "0" + eval(date.getMonth()+1);  
		var dateStr = date.getDate().toString().length>1 ? date.getDate() : "0" + date.getDate(); 
		var checkIns = await checkInMajstoraDB.find({year:year,month:month,date:dateStr}).toArray();
		for(var i=0;i<majstori.length;i++){
			majstori[i].checkIns = [];
			for(var j=0;j<checkIns.length;j++){
				if(majstori[i].brojKartice && checkIns[j].brojKartice){
					if(majstori[i].brojKartice.toString()==checkIns[j].brojKartice.toString()){
						majstori[i].checkIns.push(checkIns[j])
					}
				}
				
			}
		}
		var pomocnici = await pomocniciDB.find({}).toArray();
		var dispeceri = await usersDB.find({role:"20"}).toArray();
		for(var i=0;i<dispeceri.length;i++){
			delete dispeceri[i].password;
			if(dispeceri[i].email.includes("+")){
				dispeceri.splice(i,1);
			}
		}


		res.render("rasporedRadovaUzivo",{
			pageTitle: "Данашњи распоред",
			user: req.session.user,
			majstori: majstori,
			dodele: dodele,
			otvoreniNalozi: otvoreniNalozi,
			podelaOpstina: podelaOpstina,
			danasnjeDodele: danasnjeDodele,
			danasnjaEkipa: danasnjaEkipa,
			pomocnici: pomocnici,
			dispeceri: dispeceri,
			zavrseniNalozi: zavrseniNalozi
		})
	}catch(err){
		logError(err);
		res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Грешка у бази података 9780.</div>"
		});
	}
})

					/*axios(config)
					.then(async response => {
					  token = response.data.access_token;
					  var json = {};

						config = {
					      url: baseUrl + '/api/Client/GetClient',
					      method: 'POST', // If necessary
					      headers: { 
					          'Content-Type': 'application/json',
					          'Authorization': `Bearer ${token}`
					      },
					      data: { 'ClientId': telematicsId }
					  };

					  //Client data
					  var response = await axios(config);
					  //console.log(response.data)
					  json.clientInfo = response.data.client[0];

					  
					  config = {
					      url: baseUrl + '/api/Asset/GetDevicesCurrentData',
					      method: 'POST', // If necessary
					      headers: { 
					          'Content-Type': 'application/json',
					          'Authorization': `Bearer ${token}`
					      },
					      data: { 'ClientId': telematicsId }
					  };
					  var response = await axios(config);
					  json.vozila = response.data;*/



//Update vozila
/*var config = {
		method: 'post',
		url: baseUrl+'/token', // Replace with your actual URL
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded'
		},
		data: data
	};

	var response = await axios(config);
	var token = response.data.access_token.toString();
	var clientInfo = process.env.telematicsid;
	config = {
		url: baseUrl + '/api/Asset/GetAllAssets',
    method: 'POST', // If necessary
    headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    },
    data: { 'ClientId': telematicsId }
	}
	var response = await axios(config);
	var vozila = response.data.Asset
	for(var i=0;i<vozila.length;i++){
		if(vozila[i].TrackerType!=3){
			vozila.splice(i,1);
			i--;
		}
	}
	console.log("Client info:")
	//console.log(vozila);
	var response = await vozilaDB.insertMany(vozila);
	console.log(response)
	*/


server.get('/vozilo/:id', async (req,res)=>{
	try{
		if(!req.session.user){
			return res.redirect("/login?url="+encodeURIComponent(req.url));
		}
		var vozilo = await vozilaDB.find({Name:decodeURIComponent(req.params.id)}).toArray();
		if(vozilo.length==0){
			res.render("message",{
				pageTitle: "Недефинисано возило",
				user: req.session.user,
				message: "<div class=\"text\">Пријавите детаље магационеру.</div>"
			});
		}
		res.render("majstor/vozilo",{
			pageTitle: "Vozilo "+vozilo[0].Name,
			user: req.session.user,
			vozilo: vozilo[0]
		});
	}catch(err){
		logError(err);
		res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Грешка у бази података 15229.</div>"
		});
	}
});

server.post('/zaduziVozilo', async (req,res)=>{
	try{
		if(!req.session.user){
			return res.redirect("/login");
		}
		var zaduzenjeJson = {};
		zaduzenjeJson.user = req.session.user.email ? req.session.user.email : req.session.user.username;
		zaduzenjeJson.vozilo = req.body.vozilo;
		zaduzenjeJson.date = new Date();
		zaduzenjeJson.datum = getDateAsStringForDisplay(new Date());
		await zaduzenjaVozilaDB.insertOne(zaduzenjeJson);
		res.redirect("/majstor/nalozi");
	}catch(err){
		logError(err);
		res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Грешка у бази података 15229.</div>"
		});
	}
});

server.get('/danasnjiRasporedRadova', async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==20 || Number(req.session.user.role)==25){
			try{
				var today = new Date();
				//today.setDate(today.getDate()-1);
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
				var dodele = await dodeljivaniNaloziDB.find({deleted: {$ne:1},datumRadova:getDateAsStringForInputObject(today)}).toArray();
				var brojeviNaloga = [];
				for(var i=0;i<dodele.length;i++){
					brojeviNaloga.push(dodele[i].nalog);
				}
				var nalozi = await naloziDB.find({broj:{$in:brojeviNaloga}}).toArray();
				for(var i=0;i<dodele.length;i++){
					for(var j=0;j<nalozi.length;j++){
						if(dodele[i].nalog==nalozi[j].broj){
							dodele[i].nalogInfo = nalozi[j];
							break;
						}
					}
				}

				res.render("danasnjiRasporedRadova",{
					pageTitle: "Данашњи распоред",
					user: req.session.user,
					majstori: majstori,
					dodele: dodele
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 9780.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
})

server.get('/jucerasnjiRasporedRadova', async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==20 || Number(req.session.user.role)==25){
			try{
				var today = new Date();
				today.setDate(today.getDate()-1);
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
				var dodele = await dodeljivaniNaloziDB.find({deleted: {$ne:1},datumRadova:getDateAsStringForInputObject(today)}).toArray();
				var brojeviNaloga = [];
				for(var i=0;i<dodele.length;i++){
					brojeviNaloga.push(dodele[i].nalog);
				}
				var nalozi = await naloziDB.find({broj:{$in:brojeviNaloga}}).toArray();
				for(var i=0;i<dodele.length;i++){
					for(var j=0;j<nalozi.length;j++){
						if(dodele[i].nalog==nalozi[j].broj){
							dodele[i].nalogInfo = nalozi[j];
							break;
						}
					}
				}

				res.render("danasnjiRasporedRadova",{
					pageTitle: "Данашњи распоред",
					user: req.session.user,
					majstori: majstori,
					dodele: dodele
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 9780.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
})

server.get('/sutrasnjiRasporedRadova', async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==20 || Number(req.session.user.role)==25){
			try{
				var today = new Date();
				today.setDate(today.getDate()+1);
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
				var dodele = await dodeljivaniNaloziDB.find({deleted: {$ne:1},datumRadova:getDateAsStringForInputObject(today)}).toArray();
				var brojeviNaloga = [];
				for(var i=0;i<dodele.length;i++){
					brojeviNaloga.push(dodele[i].nalog);
				}
				var nalozi = await naloziDB.find({broj:{$in:brojeviNaloga}}).toArray();
				for(var i=0;i<dodele.length;i++){
					for(var j=0;j<nalozi.length;j++){
						if(dodele[i].nalog==nalozi[j].broj){
							dodele[i].nalogInfo = nalozi[j];
							break;
						}
					}
				}

				res.render("danasnjiRasporedRadova",{
					pageTitle: "Данашњи распоред",
					user: req.session.user,
					majstori: majstori,
					dodele: dodele
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 9780.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
})

server.get('/dispecer/sviNalozi',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==20){
			try{
				var nalozi = await naloziDB.find({radnaJedinica:{$in:req.session.user.opstine},statusNaloga:{$nin:["Nalog u Stambenom","Storniran","Spreman za fakturisanje","Fakturisan","Spreman za obračun"]}}).toArray()
				var nalozi2024 = await nalozi2024DB.find({radnaJedinica:{$in:req.session.user.opstine},statusNaloga:{$nin:["Nalog u Stambenom","Storniran","Spreman za fakturisanje","Fakturisan","Spreman za obračun"]}}).toArray()
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				for(var i=0;i<nalozi.length;i++){
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					delete nalozi[i].digitalizacija;
					delete nalozi[i].opis;
					delete nalozi[i].vrstaRada;
					delete nalozi[i].kategorijeRadova;
					delete nalozi[i].punaAdresa;
					delete nalozi[i].obracun;
					delete nalozi[i].ukupanIznos;
					delete nalozi[i].faktura;
					delete nalozi[i].prijemnica;
				}
				res.render("dispeceri/sviNalozi",{
					pageTitle:"Сви налози",
					user: req.session.user,
					nalozi: nalozi
				})

			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2487.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/dispecer/otvoreniNalozi',async (req,res)=>{
	if(!req.session.user){
		return res.redirect("/login?url="+encodeURIComponent(req.url))
	}

	if(["10","20"].indexOf(req.session.user.role)<0){
		return res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
		});
	}
	try{
		var skriveniStatusi = ["Završeno","Nalog u Stambenom","Storniran","Spreman za fakturisanje","Fakturisan","Spreman za obračun"];
		var opstinaFilter = {};
		var prikazOpstina = [];
		if(req.session.user.region=="istok" || req.session.user.region=="ISTOK"){
			opstinaFilter = {
				radnaJedinica:{$in:istok}
			}
			prikazOpstina = istok;
		}else if(req.session.user.region=="zapad" || req.session.user.region=="ZAPAD"){
			opstinaFilter = {
				radnaJedinica:{$in:zapad}
			}
			prikazOpstina = zapad;
		}else{
			opstinaFilter = {
				radnaJedinica:{$in:radneJedinice}
			}
			prikazOpstina = radneJedinice;
		}
		var majstori = await majstoriDB.find({}).toArray();
		var nalozi = await naloziDB.find({...opstinaFilter,statusNaloga:{$nin:skriveniStatusi}}).toArray();
		var brojeviNaloga = [];
		for(var i=0;i<nalozi.length;i++){
			delete nalozi[i]._id;
			delete nalozi[i].uniqueId;
			delete nalozi[i].digitalizacija;
			delete nalozi[i].opis;
			delete nalozi[i].vrstaRada;
			brojeviNaloga.push(nalozi[i].broj)
		}
		var izvestaji = await izvestajiDB.find({nalog:{$in:brojeviNaloga}}).toArray();
		for(var i=0;i<nalozi.length;i++){
			nalozi[i].izvestaji = [];
			for(var j=0;j<izvestaji.length;j++){
				if(nalozi[i].broj==izvestaji[j].nalog){
					nalozi[i].izvestaji.push(izvestaji[j]);
				}
			}
		}
		var dodele = await dodeljivaniNaloziDB.find({nalog:{$in:brojeviNaloga}}).toArray();

		for(var i=0;i<nalozi.length;i++){
			nalozi[i].dodele = [];
			for(var j=0;j<dodele.length;j++){
				if(nalozi[i].broj==dodele[j].nalog){
					nalozi[i].dodele.push(dodele[j]);
				}
			}
		}
		res.render("dispeceri/otvoreniNalozi",{
			pageTitle:"Отворени налози",
			user: req.session.user,
			majstori: majstori,
			prikazOpstina: prikazOpstina,
			nalozi: nalozi
		});
	}catch(err){
		logError(err);
		return res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
		});
	}

	


	/*if(req.session.user){
			if(Number(req.session.user.role)==20 || Number(req.session.user.role)==10){
				var skriveniStatusi = ["Završeno","Nalog u Stambenom","Storniran","Spreman za fakturisanje","Fakturisan","Spreman za obračun"];
				if(Number(req.session.user.role)==10){
					skriveniStatusi = ["Nalog u Stambenom","Storniran","Spreman za fakturisanje","Fakturisan","Spreman za obračun"];
				}
				try{
					var nalozi = await naloziDB.find({radnaJedinica:{$in:req.session.user.opstine},statusNaloga:{$nin:skriveniStatusi}}).toArray();
					var nalozi2024 = await nalozi2024DB.find({radnaJedinica:{$in:req.session.user.opstine},statusNaloga:{$nin:skriveniStatusi}}).toArray();
					for(var i=0;i<nalozi2024.length;i++){
						nalozi.push(nalozi2024[i])
					}
					var brojeviNaloga = [];
					for(var i=0;i<nalozi.length;i++){
						delete nalozi[i]._id;
						delete nalozi[i].uniqueId;
						delete nalozi[i].digitalizacija;
						delete nalozi[i].opis;
						delete nalozi[i].vrstaRada;
						delete nalozi[i].kategorijeRadova;
						delete nalozi[i].punaAdresa;
						delete nalozi[i].obracun;
						delete nalozi[i].ukupanIznos;
						delete nalozi[i].faktura;
						delete nalozi[i].prijemnica;
						brojeviNaloga.push(nalozi[i].broj)
					}
					var dodele = dodeljivaniNaloziDB.find({nalog:{$in:brojeviNaloga}}).toArray();
					for(var i=0;i<nalozi.length;i++){
						nalozi[i].dodele = [];
						for(var j=0;j<dodele.length;j++){
							if(dodele[j].nalog==nalozi[i].broj){
								nalozi[i].dodele.push(dodele[j])
							}
						}
					}

					for(var i=0;i<nalozi.length;i++){
						nalozi[i].kasni = true;
						var today = new Date();
						today.setHours(0,0,0,0);
						for(var j=0;j<nalozi[i].dodele.length;j++){
							if(new Date(nalozi[i].dodele[j].datumRadova).getTime()>=today.getTime()){
								nalozi[i].kasni = false;
							}
						}
					}
					var majstori = await majstoriDB.find({}).toArray();
					res.render("dispeceri/otvoreniNalozi",{
						pageTitle:"Отворени налози",
						user: req.session.user,
						majstori: majstori,
						nalozi: nalozi
					});
				}catch(err){
					logError(err);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 281.</div>"
					});
				}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}*/
});

/*server.get('/dispecer/otvoreniNaloziNovo',async (req,res)=>{
	if(!req.session.user){
		return res.redirect("/login?url="+encodeURIComponent(req.url))
	}

	if(["10","20"].indexOf(req.session.user.role)<0){
		return res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
		});
	}
	try{
		var skriveniStatusi = ["Završeno","Nalog u Stambenom","Storniran","Spreman za fakturisanje","Fakturisan","Spreman za obračun"];
		var opstinaFilter = {};
		var prikazOpstina = [];
		if(req.session.user.region=="istok" || req.session.user.region=="ISTOK"){
			opstinaFilter = {
				radnaJedinica:{$in:istok}
			}
			prikazOpstina = istok;
		}else if(req.session.user.region=="zapad" || req.session.user.region=="ZAPAD"){
			opstinaFilter = {
				radnaJedinica:{$in:zapad}
			}
			prikazOpstina = zapad;
		}else{
			opstinaFilter = {
				radnaJedinica:{$in:radneJedinice}
			}
			prikazOpstina = radneJedinice;
		}
		var majstori = await majstoriDB.find({}).toArray();
		var nalozi = await naloziDB.find({...opstinaFilter,statusNaloga:{$nin:skriveniStatusi}}).toArray();
		var brojeviNaloga = [];
		for(var i=0;i<nalozi.length;i++){
			delete nalozi[i]._id;
			delete nalozi[i].uniqueId;
			delete nalozi[i].digitalizacija;
			delete nalozi[i].opis;
			delete nalozi[i].vrstaRada;
			brojeviNaloga.push(nalozi[i].broj)
		}
		var izvestaji = await izvestajiDB.find({nalog:{$in:brojeviNaloga}}).toArray();
		for(var i=0;i<nalozi.length;i++){
			nalozi[i].izvestaji = [];
			for(var j=0;j<izvestaji.length;j++){
				if(nalozi[i].broj==izvestaji[j].nalog){
					nalozi[i].izvestaji.push(izvestaji[j]);
				}
			}
		}
		var dodele = await dodeljivaniNaloziDB.find({nalog:{$in:brojeviNaloga}}).toArray();

		for(var i=0;i<nalozi.length;i++){
			nalozi[i].dodele = [];
			for(var j=0;j<dodele.length;j++){
				if(nalozi[i].broj==dodele[j].nalog){
					nalozi[i].dodele.push(dodele[j]);
				}
			}
		}
		res.render("dispeceri/otvoreniNaloziNovo",{
			pageTitle:"Отворени налози",
			user: req.session.user,
			majstori: majstori,
			prikazOpstina: prikazOpstina,
			nalozi: nalozi
		});
	}catch(err){
		logError(err);
		return res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
		});
	}
});*/

server.get('/dispecer/otvoreniNaloziNovo', async (req, res) => {
    if (!req.session.user) {
        return res.redirect("/login?url=" + encodeURIComponent(req.url));
    }

    if (["10", "20"].indexOf(String(req.session.user.role)) < 0) {
        return res.render("message", {
            pageTitle: "Грешка",
            user: req.session.user,
            message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
        });
    }

    try {
        var skriveniStatusi = [
            "Završeno",
            "Nalog u Stambenom",
            "Storniran",
            "Spreman za fakturisanje",
            "Fakturisan",
            "Spreman za obračun"
        ];

        // Uvek učitavamo sve radne jedinice.
        // Region korisnika određuje samo početni izbor na frontendu.
        var prikazOpstina = Array.from(new Set(radneJedinice));

        // Grupe radnih jedinica za checkboxove.
        var opstinaGrupe = {
            ISTOK: istok.filter(rj => prikazOpstina.includes(rj)),
            ZAPAD: zapad.filter(rj => prikazOpstina.includes(rj)),
            BEOGRAD: prikazOpstina
        };

        // Podrazumevani region prijavljenog korisnika.
        var pocetnaRegija = String(
            req.session.user.region || "BEOGRAD"
        ).toUpperCase();

        // Svi majstori.
        var majstori = await majstoriDB.find({}).toArray();

        // Svi otvoreni nalozi, bez podele na ISTOK i ZAPAD.
        var nalozi = await naloziDB.find({
            radnaJedinica: {
                $in: prikazOpstina
            },
            statusNaloga: {
                $nin: skriveniStatusi
            }
        }).toArray();

        var brojeviNaloga = [];

        for (var i = 0; i < nalozi.length; i++) {
            delete nalozi[i]._id;
            delete nalozi[i].uniqueId;
            delete nalozi[i].digitalizacija;
            delete nalozi[i].opis;
            delete nalozi[i].vrstaRada;

            brojeviNaloga.push(nalozi[i].broj);
        }

        // Učitavanje izveštaja za sve pronađene naloge.
        var izvestaji = await izvestajiDB.find({
            nalog: {
                $in: brojeviNaloga
            }
        }).toArray();

        // Učitavanje dodela za sve pronađene naloge.
        var dodele = await dodeljivaniNaloziDB.find({
            nalog: {
                $in: brojeviNaloga
            }
        }).toArray();

        // Grupisanje izveštaja po broju naloga.
        // Koristimo Map da izbegnemo duple for petlje.
        var izvestajiPoNalogu = new Map();

        for (var i = 0; i < izvestaji.length; i++) {
            var broj = String(izvestaji[i].nalog);

            if (!izvestajiPoNalogu.has(broj)) {
                izvestajiPoNalogu.set(broj, []);
            }

            izvestajiPoNalogu.get(broj).push(izvestaji[i]);
        }

        // Grupisanje dodela po broju naloga.
        var dodelePoNalogu = new Map();

        for (var i = 0; i < dodele.length; i++) {
            var broj = String(dodele[i].nalog);

            if (!dodelePoNalogu.has(broj)) {
                dodelePoNalogu.set(broj, []);
            }

            dodelePoNalogu.get(broj).push(dodele[i]);
        }

        // Dodavanje izveštaja i dodela svakom nalogu.
        for (var i = 0; i < nalozi.length; i++) {
            var broj = String(nalozi[i].broj);

            nalozi[i].izvestaji = izvestajiPoNalogu.get(broj) || [];
            nalozi[i].dodele = dodelePoNalogu.get(broj) || [];
        }

        // Renderovanje stranice.
        return res.render("dispeceri/otvoreniNaloziNovo", {
            pageTitle: "Отворени налози",
            user: req.session.user,
            majstori: majstori,
            prikazOpstina: prikazOpstina,
            opstinaGrupe: opstinaGrupe,
            pocetnaRegija: pocetnaRegija,
            nalozi: nalozi
        });

    } catch (err) {
        logError(err);

        return res.render("message", {
            pageTitle: "Грешка",
            user: req.session.user,
            message: "<div class=\"text\">Дошло је до грешке приликом учитавања налога.</div>"
        });
    }
});

server.get('/dispecer/storniraniNalozi',async (req,res)=>{
	if(req.session.user){
			if(Number(req.session.user.role)==20 || Number(req.session.user.role)==10){
				try{
					var nalozi = await naloziDB.find({radnaJedinica:{$in:req.session.user.opstine},statusNaloga:"Storniran"}).toArray();
					var nalozi2024 = await nalozi2024DB.find({radnaJedinica:{$in:req.session.user.opstine},statusNaloga:"Storniran"}).toArray();
					for(var i=0;i<nalozi2024.length;i++){
						nalozi.push(nalozi2024[i])
					}
					var brojeviNaloga = [];
					for(var i=0;i<nalozi.length;i++){
						delete nalozi[i]._id;
						delete nalozi[i].uniqueId;
						delete nalozi[i].digitalizacija;
						delete nalozi[i].opis;
						delete nalozi[i].vrstaRada;
						delete nalozi[i].kategorijeRadova;
						delete nalozi[i].punaAdresa;
						delete nalozi[i].obracun;
						delete nalozi[i].ukupanIznos;
						delete nalozi[i].faktura;
						delete nalozi[i].prijemnica;
						brojeviNaloga.push(nalozi[i].broj)
					}
					var dodele = dodeljivaniNaloziDB.find({nalog:{$in:brojeviNaloga}}).toArray();
					for(var i=0;i<nalozi.length;i++){
						nalozi[i].dodele = [];
						for(var j=0;j<dodele.length;j++){
							if(dodele[j].nalog==nalozi[i].broj){
								nalozi[i].dodele.push(dodele[j])
							}
						}
					}

					for(var i=0;i<nalozi.length;i++){
						nalozi[i].kasni = true;
						var today = new Date();
						today.setHours(0,0,0,0);
						for(var j=0;j<nalozi[i].dodele.length;j++){
							if(new Date(nalozi[i].dodele[j].datumRadova).getTime()>=today.getTime()){
								nalozi[i].kasni = false;
							}
						}
					}
					var majstori = await majstoriDB.find({}).toArray();
					res.render("dispeceri/otvoreniNalozi",{
						pageTitle:"Отворени налози",
						user: req.session.user,
						majstori: majstori,
						nalozi: nalozi
					});
				}catch(err){
					logError(err);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 281.</div>"
					});
				}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/dispecer/dodeljeniNalozi',async (req,res)=>{
	if(req.session.user){
			if(Number(req.session.user.role)==20){
				var today = new Date();
				today.setDate(today.getDate());
				dodeljivaniNaloziDB.find({radnaJedinica:{$in:req.session.user.opstine},"datum.datum":getDateAsStringForDisplay(today)}).toArray()
				.then((dodeljeniNalozi)=>{
					var brojeviNaloga = [];
					for(var i=0;i<dodeljeniNalozi.length;i++){
						brojeviNaloga.push(dodeljeniNalozi[i].nalog);
					}
					naloziDB.find({broj:{$in:brojeviNaloga}}).toArray()
					.then((nalozi) => {
						for(var i=0;i<nalozi.length;i++){
							delete nalozi[i]._id;
							delete nalozi[i].uniqueId;
							delete nalozi[i].digitalizacija;
							delete nalozi[i].opis;
							delete nalozi[i].vrstaRada;
							delete nalozi[i].kategorijeRadova;
							delete nalozi[i].punaAdresa;
							delete nalozi[i].obracun;
							delete nalozi[i].ukupanIznos;
							delete nalozi[i].faktura;
							delete nalozi[i].prijemnica;
						}
						res.render("dispeceri/dodeljeniNalozi",{
							pageTitle:"Додељени налози",
							user: req.session.user,
							nalozi: nalozi
						})
					})
					.catch((error)=>{
						logError(error);
						res.render("message",{
							pageTitle: "Програмска грешка",
							user: req.session.user,
							message: "<div class=\"text\">Дошло је до грешке у бази податка 281.</div>"
						});
					});
				})
				.catch((error)=>{
					logError(error);
					res.render("message",{
						pageTitle: "Програмска грешка",
						user: req.session.user,
						message: "<div class=\"text\">Дошло је до грешке у бази податка 6081.</div>"
					});
				})

				
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});


server.get('/dispecer/zavrseniNalozi',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==20){
			try{
				var nalozi = await naloziDB.find({radnaJedinica:{$in:req.session.user.opstine},statusNaloga:{$in:["Završeno","Spreman za obračun"]}}).toArray();
				var nalozi2024 = await nalozi2024DB.find({radnaJedinica:{$in:req.session.user.opstine},statusNaloga:{$in:["Završeno","Spreman za obračun"]}}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				for(var i=0;i<nalozi.length;i++){
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					delete nalozi[i].digitalizacija;
					delete nalozi[i].opis;
					delete nalozi[i].vrstaRada;
					delete nalozi[i].kategorijeRadova;
					delete nalozi[i].punaAdresa;
					delete nalozi[i].obracun;
					delete nalozi[i].ukupanIznos;
					delete nalozi[i].faktura;
					delete nalozi[i].prijemnica;
				}
				res.render("dispeceri/zavrseniNalozi",{
					pageTitle:"Завршени налози",
					user: req.session.user,
					nalozi: nalozi
				})

			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 281.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url))
	}
});

server.get('/dispecer/pretragaNaloga',async (req,res)=>{
	if(req.session.user){
		res.render("dispeceri/pretragaNaloga",{
			pageTitle:"Претрага налога",
			user: req.session.user
		});
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/treceLiceNalogBroj/:broj',async (req,res)=>{
	if(req.session.user){
		var nalozi = await naloziTrecihLicaDB.find({}).toArray();
		if(nalozi.length>0){
			res.redirect("/trecaLica/nalog/"+nalozi[0].uniqueId)
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Nepostojeci nalog trecih lica.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/dispecer/mapaUzivo', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==20){
			naloziDB.find({radnaJedinica:{$in:req.session.user.opstine},statusNaloga:{$nin:["Završeno","Storniran","Vraćen","Fakturisan","Spreman za fakturisanje","Nalog u Stambenom"]}}).toArray()
			.then((nalozi)=>{
				var brojeviNaloga = [];
				for(var i=0;i<nalozi.length;i++){
					brojeviNaloga.push(nalozi[i].broj)
				}
				dodeljivaniNaloziDB.find({nalog:{$in:brojeviNaloga}}).toArray()
				.then((dodele)=>{
					for(var i=0;i<nalozi.length;i++){
						nalozi[i].dodele = [];
						for(var j=0;j<dodele.length;j++){
							if(dodele[j].nalog==nalozi[i].broj){
								nalozi[i].dodele.push(dodele[j]);
							}
						}
					}
					majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray()
					.then((majstori)=>{
						ekipeDB.find({}).sort({ _id: -1 }).limit(1).toArray()
						.then((ekipe)=>{
							for(var i=0;i<majstori.length;i++){
								for(var j=0;j<ekipe[0].prisustvo.ekipe.length;j++){
									if(majstori[i].uniqueId==ekipe[0].prisustvo.ekipe[j].idMajstora){
										majstori[i].vozilo = ekipe[0].prisustvo.ekipe[j].vozilo;
									}
								}
							}


							var config = {
								method: 'post',
								url: baseUrl+'/token', // Replace with your actual URL
								headers: {
									'Content-Type': 'application/x-www-form-urlencoded'
								},
								data: data
							};
							axios(config)
							.then(async response => {
							  token = response.data.access_token;
							  var json = {};

								config = {
							      url: baseUrl + '/api/Client/GetClient',
							      method: 'POST', // If necessary
							      headers: { 
							          'Content-Type': 'application/json',
							          'Authorization': `Bearer ${token}`
							      },
							      data: { 'ClientId': telematicsId }
							  };

							  //Client data
							  var response = await axios(config);
							  //console.log(response.data)
							  json.clientInfo = response.data.client[0];

							  
							  config = {
							      url: baseUrl + '/api/Asset/GetDevicesCurrentData',
							      method: 'POST', // If necessary
							      headers: { 
							          'Content-Type': 'application/json',
							          'Authorization': `Bearer ${token}`
							      },
							      data: { 'ClientId': telematicsId }
							  };
							  var response = await axios(config);
							  json.vozila = response.data;

								res.render("dispeceri/mapaUzivoDispecer",{
									pageTitle: "Мапа радова",
									nalozi: nalozi,
									user: req.session.user,
									majstori: majstori,
									navigacija: json,
									googlegeocoding: process.env.googlegeocoding
								})
							})
							.catch((error)=>{
								console.log(error)
								res.send("Greska")
							})




							
						})
						.catch((error)=>{
							console.log(error);
							res.render("message",{
								pageTitle: "Грешка",
								user: req.session.user,
								message: "<div class=\"text\">Грешка у налогу.</div>"
							});
						})
					})
					.catch((error)=>{
						console.log(error);
						res.render("message",{
							pageTitle: "Грешка",
							user: req.session.user,
							message: "<div class=\"text\">Грешка у налогу.</div>"
						});
					})
				})
				.catch((error)=>{
					console.log(error);
					res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Грешка у налогу.</div>"
					});
				})
			})
			.catch((error)=>{
				console.log(error)
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у налогу.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
})

server.get('/dispecer/mapaUzivo2', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==20){
			try{
				var today = new Date();
				var nalozi = await naloziDB.find({majstor:{$nin:podizvodjaci},radnaJedinica:{$in:req.session.user.opstine},statusNaloga:{$nin:["Završeno","Storniran","Vraćen","Fakturisan","Spreman za fakturisanje","Nalog u Stambenom"]}}).toArray();
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
				var dodele = await dodeljivaniNaloziDB.find({deleted: {$ne:1},datumRadova:{ $gte: getDateAsStringForInputObject(today) }}).toArray();
				for(var i=0;i<nalozi.length;i++){
					nalozi[i].planiran = 0;
					nalozi[i].dodela = {};
					for(var j=0;j<dodele.length;j++){
						if(nalozi[i].broj==dodele[j].nalog){
							if(istiDatum(new Date(dodele[j].datumRadova),today)){
								nalozi[i].planiran = 1;
							}else if(new Date(dodele[j].datumRadova).getTime()>today.getTime()){
								nalozi[i].planiran = 2;
							}
							nalozi[i].dodela = dodele[j];
						}
						
					}
				}

				var config = {
					method: 'post',
					url: baseUrl+'/token', 
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded'
					},
					data: data
				};

				var response = await axios(config);
				var token = response.data.access_token;
			  var json = {};

				config = {
			      url: baseUrl + '/api/Client/GetClient',
			      method: 'POST', // If necessary
			      headers: { 
			          'Content-Type': 'application/json',
			          'Authorization': `Bearer ${token}`
			      },
			      data: { 'ClientId': telematicsId }
			  };

			  var response = await axios(config);
			  json.clientInfo = response.data.client[0];

			  config = {
			      url: baseUrl + '/api/Asset/GetDevicesCurrentData',
			      method: 'POST', // If necessary
			      headers: { 
			          'Content-Type': 'application/json',
			          'Authorization': `Bearer ${token}`
			      },
			      data: { 'ClientId': telematicsId }
			  };
			  var response = await axios(config);
			  json.vozila = response.data;

				res.render("dispeceri/mapaUzivoDispecer2",{
					pageTitle: "Мапа радова",
					nalozi: nalozi,
					user: req.session.user,
					majstori: majstori,
					navigacija: json,
					googlegeocoding: process.env.googlegeocoding,
					nalozi: nalozi
				});

			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 10535.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
})

server.get('/podizvodjac/pretragaNaloga',async (req,res)=>{
	if(req.session.user){
		res.render("dispeceri/pretragaNaloga",{ // KORISTIM ISTO DA NE IDEM COPY PASTE JER JE ISTI INTERFEJS
			pageTitle:"Претрага налога",
			user: req.session.user
		});
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/pretragaNalogaPoAdresi', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
			try{
				var nalozi = await naloziDB.find({adresa:{ $regex: req.body.adresa, $options: 'i' }}).toArray();
				var nalozi2024 = await nalozi2024DB.find({adresa:{ $regex: req.body.adresa, $options: 'i' }}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				for(var i=0;i<nalozi.length;i++){
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					delete nalozi[i].digitalizacija;
					delete nalozi[i].opis;
					delete nalozi[i].vrstaRada;
					delete nalozi[i].kategorijeRadova;
					delete nalozi[i].punaAdresa;
					delete nalozi[i].obracun;
					delete nalozi[i].ukupanIznos;
					delete nalozi[i].faktura;
					delete nalozi[i].prijemnica;
				}
				res.render("dispeceri/pretragaNalogaRezultati",{
					pageTitle:"Резултати претраге за \""+req.body.adresa+"\"",
					user: req.session.user,
					nalozi: nalozi
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 940.</div>"
				});
			}
		}else if(Number(req.session.user.role)==30){
			try{
				var nalozi = await naloziDB.find({majstor:req.session.user.nalozi,adresa:{ $regex: req.body.adresa, $options: 'i' }}).toArray();
				var nalozi2024 = await nalozi2024DB.find({majstor:req.session.user.nalozi,adresa:{ $regex: req.body.adresa, $options: 'i' }}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				for(var i=0;i<nalozi.length;i++){
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					delete nalozi[i].digitalizacija;
					delete nalozi[i].opis;
					delete nalozi[i].vrstaRada;
					delete nalozi[i].kategorijeRadova;
					delete nalozi[i].punaAdresa;
					delete nalozi[i].obracun;
					delete nalozi[i].ukupanIznos;
					delete nalozi[i].faktura;
					delete nalozi[i].prijemnica;
				}
				res.render("podizvodjaci/pretragaNalogaRezultati",{
					pageTitle:"Резултати претраге за \""+req.body.adresa+"\"",
					user: req.session.user,
					nalozi: nalozi
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 940.</div>"
				});
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.get('/dispecer/mojUcinak',async (req,res)=>{
	if(!req.session.user){
		return res.redirect("/login?url="+encodeURIComponent(req.url));
	}
	if(Number(req.session.user.role)!=20){
		return res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
		});
	}
	try{
		var year = new Date().getFullYear();
		var month = new Date().getMonth()+1;
		month = month.toString().padStart(2,"0");
		var checkIns = await checkInMajstoraDB.find({uniqueId:req.session.user.email,month:{$in:[month,Number(month)]},year:{$in:[year,Number(year)]}}).toArray();
		var opomene = await opomeneDispeceraDB.find({uniqueId:req.session.user.email,month:{$in:[month,Number(month)]},year:{$in:[year,year.toString()]}}).toArray();
		var opravdanja = await opravdanjaDispeceraDB.find({uniqueId:req.session.user.email,month:{$in:[month,Number(month)]},year:{$in:[year,year.toString()]}}).toArray();
		var nalozi = await naloziDB.find({radnaJedinica:{$in:req.session.user.actualOpstine},"digitalizacija.stambeno.datum":{$regex:year+"-"+month}}).toArray();
		var nalogIds = [];
		for(var i=0;i<nalozi.length;i++){
			nalogIds.push(nalozi[i].broj)
		}
		var izvestaji = await izvestajiDB.find({nalog:{$in:nalogIds}}).toArray();
		for(var i=0;i<nalozi.length;i++){
			nalozi[i].izvestaji = [];
			for(var j=0;j<izvestaji.length;j++){
				if(izvestaji[j].nalog==nalozi[i].broj){
					nalozi[i].izvestaji.push(izvestaji[j])
				}
			}
		}
		res.render("dispeceri/mojUcinak",{
			pageTitle:"Мој учинак",
			user: req.session.user,
			checkIns: checkIns,
			datum: getDateAsStringForDisplay(new Date()),
			opravdanja: opravdanja,
			nalozi: nalozi,
			opomene: opomene
		})
	}catch(err){
		logError(err);
		res.render("message",{
			pageTitle: "Програмска грешка",
			user: req.session.user,
			message: "<div class=\"text\">Дошло је до грешке у бази података 9969.</div>"
		});
	}
});

server.get('/podizvodjac/otvoreniNalozi',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==30){
			try{
				var nalozi = await naloziDB.find({majstor:req.session.user.nalozi,statusNaloga:{$nin:["Završeno","Nalog u Stambenom","Storniran","Vraćen","Spreman za fakturisanje","Fakturisan","Spreman za obračun"]}}).toArray();
				var nalozi2024 = await nalozi2024DB.find({majstor:req.session.user.nalozi,statusNaloga:{$nin:["Završeno","Nalog u Stambenom","Storniran","Vraćen","Spreman za fakturisanje","Fakturisan","Spreman za obračun"]}}).toArray()
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				for(var i=0;i<nalozi.length;i++){
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					delete nalozi[i].digitalizacija;
					delete nalozi[i].opis;
					delete nalozi[i].vrstaRada;
					delete nalozi[i].kategorijeRadova;
					delete nalozi[i].punaAdresa;
					delete nalozi[i].obracun;
					delete nalozi[i].ukupanIznos;
					delete nalozi[i].faktura;
					delete nalozi[i].prijemnica;
				}
				res.render("podizvodjaci/otvoreniNalozi",{
					pageTitle:"Отворени налози",
					user: req.session.user,
					nalozi: nalozi
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1243.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/podizvodjac/storniraniNalozi',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==30){
			try{
				var nalozi = await naloziDB.find({majstor:req.session.user.nalozi,statusNaloga:"Storniran"}).toArray();
				var nalozi2024 = await nalozi2024DB.find({majstor:req.session.user.nalozi,statusNaloga:"Storniran"}).toArray()
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				for(var i=0;i<nalozi.length;i++){
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					delete nalozi[i].digitalizacija;
					delete nalozi[i].opis;
					delete nalozi[i].vrstaRada;
					delete nalozi[i].kategorijeRadova;
					delete nalozi[i].punaAdresa;
					delete nalozi[i].obracun;
					delete nalozi[i].ukupanIznos;
					delete nalozi[i].faktura;
					delete nalozi[i].prijemnica;
				}
				res.render("podizvodjaci/otvoreniNalozi",{
					pageTitle:"Сторнирани налози",
					user: req.session.user,
					nalozi: nalozi
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1243.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/podizvodjac/zavrseniNalozi',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==30){
			try{
				var nalozi = await naloziDB.find({majstor:req.session.user.nalozi,statusNaloga:{$in:["Završeno","Nalog u Stambenom","Spreman za fakturisanje","Spreman za obračun"]}}).toArray();
				var nalozi2024 = await nalozi2024DB.find({majstor:req.session.user.nalozi,statusNaloga:{$in:["Završeno","Nalog u Stambenom","Spreman za fakturisanje","Spreman za obračun"]}}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				for(var i=0;i<nalozi.length;i++){
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					delete nalozi[i].digitalizacija;
					delete nalozi[i].opis;
					delete nalozi[i].vrstaRada;
					delete nalozi[i].kategorijeRadova;
					delete nalozi[i].punaAdresa;
					delete nalozi[i].ukupanIznos;
					delete nalozi[i].faktura;
					delete nalozi[i].prijemnica;
					delete nalozi[i].ukupanIznos;
				}
				var obrada = ["Nalog u Stambenom","Spreman za fakturisanje","Spreman za obračun"];
				for(var i=0;i<nalozi.length;i++){
					if(obrada.indexOf(nalozi[i].statusNaloga)>=0){
						nalozi[i].statusNaloga = "У обради";
					}
				}
				var cenovnikZaPrikaz = [];
				if(req.session.user.nalozi=="SeHQZ--1672650353244" || req.session.user.nalozi=="IIwY4--1672650358507" || req.session.user.nalozi=="mile--1672650353244"){
					cenovnikZaPrikaz = cenovnikHigh;
				}else{
					cenovnikZaPrikaz = cenovnikHigh;
				}
				res.render("podizvodjaci/zavrseniNalozi",{
					pageTitle:"Завршени налози",
					user: req.session.user,
					cenovnik: cenovnikZaPrikaz,
					nalozi: nalozi
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1243.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});


server.get('/podizvodjac/vraceniNalozi',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==30){
			try{
				var nalozi = await naloziDB.find({majstor:req.session.user.nalozi,statusNaloga:"Vraćen"}).toArray();
				var nalozi2024 = await nalozi2024DB.find({majstor:req.session.user.nalozi,statusNaloga:"Vraćen"}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				for(var i=0;i<nalozi.length;i++){
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					delete nalozi[i].digitalizacija;
					delete nalozi[i].opis;
					delete nalozi[i].vrstaRada;
					delete nalozi[i].kategorijeRadova;
					delete nalozi[i].punaAdresa;
					delete nalozi[i].ukupanIznos;
					delete nalozi[i].faktura;
					delete nalozi[i].prijemnica;
					delete nalozi[i].ukupanIznos;
				}
				var cenovnikZaPrikaz = [];
				if(req.session.user.nalozi=="SeHQZ--1672650353244" || req.session.user.nalozi=="IIwY4--1672650358507" || req.session.user.nalozi=="mile--1672650353244"){
					cenovnikZaPrikaz = cenovnikHigh;
				}else{
					cenovnikZaPrikaz = cenovnikLow;
				}
				res.render("podizvodjaci/vraceniNalozi",{
					pageTitle:"Враћени налози",
					user: req.session.user,
					cenovnik: cenovnikZaPrikaz,
					nalozi: nalozi
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1243.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/podizvodjac/obradjeniNalozi',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==30){
			try{
				var nalozi = await naloziDB.find({majstor:req.session.user.nalozi,statusNaloga:"Fakturisan"}).toArray()
				/*var nalozi2024 = await nalozi2024DB.find({majstor:req.session.user.nalozi,statusNaloga:"Fakturisan"}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i]);
				}*/

				var specifikacije = await specifikacijePodizvodjacaDB.find({}).toArray();
				var naloziNaSpecifikacijama = [];
				for(var i=0;i<specifikacije.length;i++){
					for(var j=0;j<specifikacije[i].nalozi.length;j++){
						naloziNaSpecifikacijama.push(specifikacije[i].nalozi[j].broj);
					}
				}
				for(var i=0;i<nalozi.length;i++){
					if(naloziNaSpecifikacijama.indexOf(nalozi[i].broj)>=0){
						nalozi.splice(i,1);
						i--;
					}
				}
				for(var i=0;i<nalozi.length;i++){
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					delete nalozi[i].opis;
					delete nalozi[i].vrstaRada;
					delete nalozi[i].kategorijeRadova;
					delete nalozi[i].punaAdresa;
					delete nalozi[i].ukupanIznos;
					delete nalozi[i].faktura;
					delete nalozi[i].prijemnica;
					delete nalozi[i].ukupanIznos;
					nalozi[i].statusNaloga = "Možete fakturisati";
				}
				var cenovnikZaPrikaz = [];
				if(req.session.user.nalozi=="SeHQZ--1672650353244" || req.session.user.nalozi=="IIwY4--1672650358507" || req.session.nalozi=="mile--1672650353244"){
					cenovnikZaPrikaz = cenovnikHigh;
				}else{
					cenovnikZaPrikaz = cenovnikHigh;
				}
				res.render("podizvodjaci/obradjeniNalozi",{
					pageTitle:"Обрађени налози",
					cenovnik: cenovnikZaPrikaz,
					user: req.session.user,
					nalozi: nalozi
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3426.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/podizvodjac/nova-specifikacija',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==30){
			var specifikacija = JSON.parse(req.body.json);
			specifikacija.odobrena = "0";
			specifikacija.uniqueId = new Date().getTime()+"--"+generateId(7);
			specifikacija.user = req.session.user;
			specifikacija.datum = {};
			specifikacija.datum.datetime = new Date().getTime();
			specifikacija.datum.datum = getDateAsStringForDisplay(new Date());
			specifikacijePodizvodjacaDB.insertOne(specifikacija)
			.then((dbResponse)=>{
				res.redirect("/podizvodjac/specifikacija/"+specifikacija.uniqueId);
			}).catch((err)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3481.</div>"
				})
			});
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");
	}
})

server.post('/podizvodjac/obrisi-specifikaciju',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==30){
			specifikacijePodizvodjacaDB.find({uniqueId:req.body.specifikacija}).toArray()
			.then((specifikacije)=>{
				if(specifikacije.length>0){
					if(specifikacije[0].user.email==req.session.user.email){
						specifikacijePodizvodjacaDB.deleteOne({uniqueId:req.body.specifikacija})
						.then((dbResponse)=>{
							res.render("message",{
								pageTitle: "Успешно обрисано",
								user: req.session.user,
								message: "<div class=\"text\">Спецификација успешно обрисана.</div>"
							})
						}).catch((err)=>{
							logError(error);
							res.render("message",{
								pageTitle: "Програмска грешка",
								user: req.session.user,
								message: "<div class=\"text\">Дошло је до грешке у бази податка 3539.</div>"
							})
						});
					}else{
						res.render("message",{
							pageTitle: "Грешка",
							user: req.session.user,
							message: "<div class=\"text\">Спецификација није ваша.</div>"
						});
					}
				}else{
					res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Непостојећа спецификација.</div>"
					});
				}
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3481.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");
	}
})

server.get('/podizvodjac/specifikacija/:uniqueId',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==30){
			specifikacijePodizvodjacaDB.find({uniqueId:req.params.uniqueId}).toArray()
			.then((specifikacije)=>{
				res.render("podizvodjaci/specifikacija",{
					pageTitle:"Спецификација",
					specifikacija: specifikacije[0],
					user: req.session.user
				})
			})
			.catch((error)=>{
				logError(error)
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3481.</div>"
				})
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
})

server.get('/podizvodjac/fakturisaniNalozi',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==30){
			try{
				var nalozi = await naloziDB.find({majstor:req.session.user.nalozi,statusNaloga:"Fakturisan"}).toArray();
				var nalozi2024 = await nalozi2024DB.find({majstor:req.session.user.nalozi,statusNaloga:"Fakturisan"}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				for(var i=0;i<nalozi.length;i++){
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					delete nalozi[i].digitalizacija;
					delete nalozi[i].opis;
					delete nalozi[i].vrstaRada;
					delete nalozi[i].kategorijeRadova;
					delete nalozi[i].punaAdresa;
					delete nalozi[i].obracun;
					delete nalozi[i].ukupanIznos;
					delete nalozi[i].faktura;
					delete nalozi[i].prijemnica;
				}
				res.render("podizvodjaci/fakturisaniNalozi",{
					pageTitle:"Фактурисани налози",
					user: req.session.user,
					nalozi: nalozi
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 1311.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/podizvodjac/ucinak',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==30){
			res.render("podizvodjaci/ucinak",{
				pageTitle:"Учинак",
				user: req.session.user
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/podizvodjac/specifikacije',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==30){
			specifikacijePodizvodjacaDB.find({"user.email":req.session.user.email}).toArray()
			.then((specifikacije)=>{
				res.render("podizvodjaci/specifikacije",{
					pageTitle:"Спецификације",
					specifikacije: specifikacije,
					user: req.session.user
				})
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3626.</div>"
				});
			})
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/magacioner/stanje',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==50){
			try{
				var proizvodi = await proizvodiDB.find({}).toArray();
				var filter = {};
				if(req.session.user.region=="istok"){
					filter = {
						region: "istok"
					}
				}else{
					filter = {
						region: {$ne:"istok"}
					}
				}
				var ulazi = await magacinUlaziDB.find(filter).toArray();
				var reversi = await magacinReversiDB.find(filter).toArray();
				var majstorFilter = {};
				if(req.session.user.region=="istok"){
					majstorFilter = {
						region: "ISTOK"
					}
				}else{
					majstorFilter = {
						region: "ZAPAD"
					}
				}
				var majstori = await majstoriDB.find(majstorFilter).toArray();
				res.render("magacioner/stanje",{
					pageTitle:"Стање",
					proizvodi: proizvodi,
					ulazi: ulazi,
					reversi: reversi,
					majstori: majstori,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2626.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/magacin/stavke',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var proizvodi = await proizvodiDB.find({}).toArray();
				res.render("administracija/magacinProizvodi",{
					pageTitle:"Админситрација производа",
					proizvodi: proizvodi,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2626.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/izmenaProizvodaAdmin', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var json = JSON.parse(req.body.json);
				if(json.uniqueId){

					var setObj	=	{ $set: {
								name: json.name,
								code: json.code,
								unit: json.unit,
								price:json.price,
								codes: json.codes
							}
					};
					var response = await proizvodiDB.updateOne({uniqueId:json.uniqueId},setObj)

				}else{
					json.uniqueId = generateId(5)+"--"+new Date().getTime();
					json.stanje = 0;
					json.alarm = "";
					json.datumPopisa = "01.01.1970";
					json.datetimePopisa =  0;
					json.datumPopisaIstok = "01.01.1970";
					json.datetimePopisaIstok =  0;
					json.stanjeistok = 0;
					var response = await proizvodiDB.insertOne(json);
				}
				res.redirect("/magacin/stavke?id="+json.uniqueId);
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 16617.</div>"
				})
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});


server.get('/magacin/alati',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var alati = await alatDB.find({}).toArray();
				res.render("administracija/magacinAlati",{
					pageTitle:"Админситрација алата",
					alati: alati,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2626.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/izmenaAlataAdmin', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var json = JSON.parse(req.body.json);
				if(json.uniqueId){
					var setObj	=	{ $set: {
								naziv: json.naziv,
								marka: json.marka,
								model: json.model,
								cena: json.cena,
								region: json.region,
								serijskiBroj: json.serijskiBroj,
								regionName: json.region == "I" ? "istok" : "zapad",
								vrsta: json.vrsta,
								podvrsta: json.podvrsta
							}
					};
					var response = await alatDB.updateOne({uniqueId:json.uniqueId},setObj)
				}else{
					json.uniqueId = generateId(5)+"--"+new Date().getTime();
					var broj = await alatDB.countDocuments();
					broj = broj+1;
					json.redniBroj = broj.toString().padStart(4,"0");
					json.regionName = json.region == "I" ? "istok" : "zapad";
					var response = await alatDB.insertOne(json);
					
				}
				res.redirect("/magacin/alati?id="+json.uniqueId);
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 16617.</div>"
				})
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.get('/magacin/zaduzivanjeAlata',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var alati = await alatDB.find({}).toArray();
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
				var zaduzenje = await alatZaduzenjaDB.find({}).toArray();
				res.render("administracija/zaduzivanjeAlata",{
					pageTitle:"Задуживање алата",
					alati: alati,
					majstori: majstori,
					zaduzenje: zaduzenje,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2626.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/zaduzenjeAlata', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var json = JSON.parse(req.body.json);
				json.date = new Date();
				json.datetime = new Date().getTime();
				json.uniqueId = generateId(5)+"--"+new Date().getTime();
				var response = await alatZaduzenjaDB.insertOne(json);
				res.redirect("/magacin/zaduzenjaAlata?id="+json.uniqueId);
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 16617.</div>"
				})
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.get('/magacin/zaduzenjaAlata',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var alati = await alatDB.find({}).toArray();
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
				var zaduzenja = await alatZaduzenjaDB.find({}).toArray();
				res.render("administracija/zaduzenjaAlata",{
					pageTitle:"Задужења алата",
					alati: alati,
					majstori: majstori,
					zaduzenja: zaduzenja,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2626.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/izmeni-proizvod', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50){
			var json = JSON.parse(req.body.json);
			if(json.popis){
				if(req.session.user.region=="istok"){
					var setObj	=	{ $set: {
										alarm:json.alarm,
										stanjeistok:json.popis,
										price:json.price,
										unit:json.unit,
										datumPopisaistok:getDateAsStringForDisplay(new Date()),
										datetimePopisaistok: new Date().getTime()
									}
							};
				}else{
					var setObj	=	{ $set: {
										alarm:json.alarm,
										stanje:json.popis,
										price:json.price,
										unit:json.unit,
										datumPopisa:getDateAsStringForDisplay(new Date()),
										datetimePopisa: new Date().getTime()
									}
							};
				}
				
			}else{
				var setObj	=	{ $set: {
										alarm:json.alarm,
										unit:json.unit,
										price:json.price
									}
							};
			}
			
			proizvodiDB.updateOne({uniqueId:json.uniqueId},setObj)
			.then((dbResponse)=>{
				res.redirect("/magacioner/stanje");
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2929.</div>"
				})
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});


server.post('/cuprija/izmeni-proizvod', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			var json = JSON.parse(req.body.json);
			if(json.popis){
				var setObj	=	{ $set: {
										alarm:json.alarm,
										stanje:json.popis,
										price:json.price,
										unit:json.unit,
										datumPopisa:getDateAsStringForDisplay(new Date()),
										datetimePopisa: new Date().getTime()
									}
							};
			}else{
				var setObj	=	{ $set: {
										alarm:json.alarm,
										unit:json.unit,
										price:json.price
									}
							};
			}
			cuprijaMaterijalDB.updateOne({uniqueId:json.uniqueId},setObj)
			.then((dbResponse)=>{
				res.redirect("/cuprija/stanje");
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2929.</div>"
				})
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.post('/cuprija/novi-proizvod', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			var json = JSON.parse(req.body.json);
			json.uniqueId = generateId(8);
			var broj = await cuprijaMaterijalDB.countDocuments();
			broj = broj + 2;
			json.code = broj.toString().padStart(5,"0");
			json.datumPopisa = getDateAsStringForDisplay(new Date());
			json.datetimePopisa = new Date().getTime();
			json.stanje = 0;
			json.alarm = "";
			json.price = "";
			cuprijaMaterijalDB.insertOne(json)
			.then((dbResponse)=>{
				res.redirect("/cuprija/stanje");
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2929.</div>"
				})
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.post('/sacuvaj-ulaz', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50){
			var json = JSON.parse(req.body.json);
			var insertJson = {};
			insertJson.uniqueId = generateId(7)+"--"+new Date().getTime();
			insertJson.productUniqueId = json.uniqueId;
			insertJson.quantity = json.kolicina;
			insertJson.datum = getDateAsStringForDisplay(new Date());
			insertJson.datetime = new Date().getTime();
			if(req.session.user.region=="istok"){
				insertJson.region = "istok";
			}

			magacinUlaziDB.insertOne(insertJson)
			.then((dbResponse)=>{
				res.redirect("/magacioner/stanje");
			}).catch((err)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2929.</div>"
				})
			});
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.post('/cuprija/sacuvaj-ulaz', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			var json = JSON.parse(req.body.json);
			var insertJson = {};
			insertJson.uniqueId = generateId(7)+"--"+new Date().getTime();
			insertJson.productUniqueId = json.uniqueId;
			insertJson.quantity = json.kolicina;
			insertJson.datum = getDateAsStringForDisplay(new Date());
			insertJson.datetime = new Date().getTime();

			cuprijaUlaziDB.insertOne(insertJson)
			.then((dbResponse)=>{
				res.redirect("/cuprija/stanje");
			}).catch((err)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2929.</div>"
				})
			});
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.post('/obrisi-ulaz', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50){

			magacinUlaziDB.deleteOne({uniqueId:req.body.id})
			.then((dbResponse)=>{
				res.redirect("/magacioner/stanje");
			}).catch((err)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3022.</div>"
				})
			});
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.post('/cuprija/obrisi-ulaz', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==70){

			cuprijaUlaziDB.deleteOne({uniqueId:req.body.id})
			.then((dbResponse)=>{
				res.redirect("/cuprija/stanje");
			}).catch((err)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 14201.</div>"
				})
			});
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.get('/magacioner/noviRevers',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==20){
			try{
				var proizvodi = await proizvodiDB.find({}).toArray();
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
				res.render("magacioner/noviRevers",{
					pageTitle:"Нови реверс",
					proizvodi: proizvodi,
					majstori: majstori,
					user: req.session.user
				})
			}catch(err){
				logError(err)
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3026.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});



server.get('/cuprija/noviRevers',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var proizvodi = await cuprijaMaterijalDB.find({deleted:{$exists:false}}).toArray();
				res.render("cuprija/noviRevers",{
					pageTitle:"Нови реверс",
					proizvodi: proizvodi,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3026.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/cuprija/noviProizvod',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var proizvodi = await cuprijaMaterijalDB.find({}).toArray();
				res.render("cuprija/noviProizvod",{
					pageTitle:"Креирање новог материјала",
					proizvodi: proizvodi,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3026.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/cuprija/dnevnaLista',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var reversi = await cuprijaReversiDB.find({datum:getDateAsStringForDisplay(new Date())}).toArray();
				var proizvodi = await cuprijaMaterijalDB.find({}).toArray();
				res.render("cuprija/dnevnaLista",{
					pageTitle:"Дневна листа",
					proizvodi: proizvodi,
					reversi: reversi,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3026.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/novi-revers', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==20){
			var json = JSON.parse(req.body.json);
			json.uniqueId = generateId(7)+"--"+new Date().getTime();
			json.datetime = Number(json.datetime);
			if(req.session.user.region=="istok"){
				json.region = "istok";
			}
			magacinReversiDB.insertOne(json)
			.then((dbResponse)=>{
				res.redirect("/magacioner/revers/"+json.uniqueId);
			}).catch((err)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3062.</div>"
				})
			});
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.post('/cuprija/novi-revers', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var json = JSON.parse(req.body.json);
				json.uniqueId = generateId(7)+"--"+new Date().getTime();
				json.datetime = Number(json.datetime);
				var broj = await cuprijaReversiDB.countDocuments();
				var broj2 = await cuprijaObrisaniReversiDB.countDocuments();
				broj = broj + broj2 + 1;
				json.brojReversa = broj.toString().padStart(5,"0");
				await cuprijaReversiDB.insertOne(json);
				res.redirect("/cuprija/revers/"+json.uniqueId);
			}catch(error){
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3062.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.post('/izmeni-revers', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==20){
			var json = JSON.parse(req.body.json);
			var setObj	=	{ $set: {
				majstor: json.majstor,
				zaduzenje: json.zaduzenje,
				nalog: json.nalog,
				adresa: json.adresa,
				beleska: json.beleska,
				datetime: Number(json.datetime),
				razduzen: json.razduzen,
				datum: json.datum
			}};
			magacinReversiDB.updateOne({uniqueId:json.uniqueId},setObj)
			.then((dbResponse)=>{
				res.redirect("/magacioner/revers/"+json.uniqueId);
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3094.</div>"
				})
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.post('/cuprija/izmeni-revers', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			var json = JSON.parse(req.body.json);
			var setObj	=	{ $set: {
				zaduzenje: json.zaduzenje,
				datetime: Number(json.datetime),
				razduzen: json.razduzen,
				datum: json.datum
			}};
			cuprijaReversiDB.updateOne({uniqueId:json.uniqueId},setObj)
			.then((dbResponse)=>{
				res.redirect("/cuprija/revers/"+json.uniqueId);
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3094.</div>"
				})
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.post('/obrisi-revers', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==20){
			magacinReversiDB.deleteOne({uniqueId:req.body.id})
			.then((dbResponse)=>{
				res.render("message",{
					pageTitle: "Обрисан реверс",
					user: req.session.user,
					message: "<div class=\"text\">Успешно сте обрисали реверс.</div>"
				});
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3134.</div>"
				});
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.post('/cuprija/obrisi-revers', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var revers = await cuprijaReversiDB.find({uniqueId:req.body.id}).toArray();
				await cuprijaObrisaniReversiDB.insertOne(revers[0])
				await cuprijaReversiDB.deleteOne({uniqueId:req.body.id});
				res.redirect("/cuprija/stanje")
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3134.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.get('/magacioner/revers/:uniqueId',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==20){
			try{
				var proizvodi = await proizvodiDB.find({}).toArray();
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
				var reversFilter = {uniqueId:req.params.uniqueId};
				if(req.session.user.region=="istok"){
					reversFilter = {uniqueId:req.params.uniqueId,region:"istok"};
				}
				var reversi = await magacinReversiDB.find(reversFilter).toArray();
				if(reversi.length==0){
					return res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Реверс није у бази података или је обрисан или није у вашем региону.</div>"
					});
				}else{
					var nalozi = await naloziDB.find({broj:reversi[0].nalog}).toArray();
					var nalozi2024 = await nalozi2024DB.find({broj:reversi[0].nalog}).toArray();
					var nalog = {};
					if(nalozi.length>0){
						nalog = nalozi[0]
					}else if(nalozi2024.length>0){
						nalog = nalozi2024[0]
					}
					res.render("magacioner/revers",{
						pageTitle:"Rеверс по налогу "+reversi[0].nalog,
						proizvodi: proizvodi,
						majstori: majstori,
						nalog: nalog,
						revers: reversi[0],
						user: req.session.user
					})
				}
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3026.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/cuprija/revers/:uniqueId',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var proizvodi = await cuprijaMaterijalDB.find({}).toArray();
				var reversi = await cuprijaReversiDB.find({uniqueId:req.params.uniqueId}).toArray();
				if(reversi.length==0){
					return res.render("message",{
								pageTitle: "Грешка",
								user: req.session.user,
								message: "<div class=\"text\">Реверс није у бази података или је обрисан.</div>"
							});
				}else{
					res.render("cuprija/revers",{
						pageTitle:"Rеверс број "+reversi[0].brojReversa,
						proizvodi: proizvodi,
						revers: reversi[0],
						user: req.session.user
					})
				}
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3026.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/magacioner/pretragaReversa',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==20){
			res.render("magacioner/pretragaReversa",{
				pageTitle:"Претрага реверса",
				user: req.session.user
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});


server.get('/brzaPretragaReversa/:brojNaloga', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==20){
			try{
				var reversFilter = {nalog:req.params.brojNaloga,region:{$ne:"istok"}};
				if(req.session.user.region=="istok"){
					reversFilter = {nalog:req.params.brojNaloga,region:"istok"}
				}
				var reversi = await magacinReversiDB.find(reversFilter).toArray();
				var nalozi = await naloziDB.find({broj:req.params.brojNaloga.toString()}).toArray();
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
				var proizvodi = await proizvodiDB.find({}).toArray();
				res.render("magacioner/rezultatPretrage",{
					pageTitle: "Резлтати претраге реверса по налогу "+req.params.brojNaloga,
					user: req.session.user,
					reversi: reversi,
					majstori: majstori,
					proizvodi: proizvodi,
					nalozi: nalozi
				});
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3264.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	} 
});

server.post('/pretraga-reversa', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==20){
			try{
				var reversFilter = {nalog:req.body.brojnaloga,region:{$ne:"istok"}};
				if(req.session.user.region=="istok"){
					reversFilter = {nalog:req.body.brojnaloga,region:"istok"}
				}
				var reversi = await magacinReversiDB.find(reversFilter).toArray();
				var nalozi = await naloziDB.find({broj:req.body.brojnaloga.toString()}).toArray();
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
				var proizvodi = await proizvodiDB.find({}).toArray();
				res.render("magacioner/rezultatPretrage",{
					pageTitle: "Резлтати претраге реверса по налогу "+req.body.brojnaloga,
					user: req.session.user,
					reversi: reversi,
					majstori: majstori,
					proizvodi: proizvodi,
					nalozi: nalozi
				});
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3264.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	} 
});

server.get('/cuprija/reversi', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var reversi = await cuprijaReversiDB.find({}).toArray();
				var proizvodi = await cuprijaMaterijalDB.find({}).toArray();
				res.render("cuprija/reversi",{
					pageTitle: "Листа издатих реверса",
					user: req.session.user,
					reversi: reversi,
					proizvodi: proizvodi
				});
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3449.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	} 
});




server.get('/magacioner/danasnjiReversi', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==20){
			var today = new Date();
			var dateString = today.getDate().toString().length==1 ? "0"+today.getDate() : today.getDate();
			var monthString = eval(today.getMonth()+1).toString().length==1 ? "0"+eval(today.getMonth()+1) : eval(today.getMonth()+1);
			try{
				var reversFilter = {datum:{$regex:dateString+"."+monthString+"."+new Date().getFullYear()},region:{$ne:"istok"}};
				if(req.session.user.region=="istok"){
					reversFilter = {datum:{$regex:dateString+"."+monthString+"."+new Date().getFullYear()},region:"istok"}
				}
				var reversi = await magacinReversiDB.find(reversFilter).toArray();
				var naloziToFind = [];
				for(var i=0;i<reversi.length;i++){
					naloziToFind.push(reversi[i].nalog);
				}
				var nalozi = await naloziDB.find({broj:{$in:naloziToFind}}).toArray();
				var nalozi2024 = await nalozi2024DB.find({broj:{$in:naloziToFind}}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
				var proizvodi = await proizvodiDB.find({}).toArray();
				res.render("magacioner/rezultatPretrage",{
					pageTitle: "Данашњи реверси",
					user: req.session.user,
					reversi: reversi,
					majstori: majstori,
					proizvodi: proizvodi,
					nalozi: nalozi
				});
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3449.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	} 
});

server.get('/magacioner/jucerasnjiReversi', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==20){
			var today = new Date();
			today.setDate(today.getDate()-1);
			var dateString = today.getDate().toString().length==1 ? "0"+today.getDate() : today.getDate();
			var monthString = eval(today.getMonth()+1).toString().length==1 ? "0"+eval(today.getMonth()+1) : eval(today.getMonth()+1);
			try{
				var reversFilter = {datum:{$regex:dateString+"."+monthString+"."+new Date().getFullYear()},region:{$ne:"istok"}};
				if(req.session.user.region=="istok"){
					reversFilter = {datum:{$regex:dateString+"."+monthString+"."+new Date().getFullYear()},region:"istok"}
				}
				var reversi = await magacinReversiDB.find(reversFilter).toArray();
				var naloziToFind = [];
				for(var i=0;i<reversi.length;i++){
					naloziToFind.push(reversi[i].nalog);
				}
				var nalozi = await naloziDB.find({broj:{$in:naloziToFind}}).toArray();
				var nalozi2024 = await nalozi2024DB.find({broj:{$in:naloziToFind}}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
				var proizvodi = await proizvodiDB.find({}).toArray();
				res.render("magacioner/rezultatPretrage",{
					pageTitle: "Јучерашњи реверси",
					user: req.session.user,
					reversi: reversi,
					majstori: majstori,
					proizvodi: proizvodi,
					nalozi: nalozi
				});
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3439.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	} 
});

server.get('/magacioner/prekojucerasnjiReversi', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==20){
			var today = new Date();
			today.setDate(today.getDate()-2);
			var dateString = today.getDate().toString().length==1 ? "0"+today.getDate() : today.getDate();
			var monthString = eval(today.getMonth()+1).toString().length==1 ? "0"+eval(today.getMonth()+1) : eval(today.getMonth()+1);
			try{
				var reversFilter = {datum:{$regex:dateString+"."+monthString+"."+new Date().getFullYear()},region:{$ne:"istok"}};
				if(req.session.user.region=="istok"){
					reversFilter = {datum:{$regex:dateString+"."+monthString+"."+new Date().getFullYear()},region:"istok"}
				}
				var reversi = await magacinReversiDB.find(reversFilter).toArray();
				var naloziToFind = [];
				for(var i=0;i<reversi.length;i++){
					naloziToFind.push(reversi[i].nalog);
				}
				var nalozi = await naloziDB.find({broj:{$in:naloziToFind}}).toArray();
				var nalozi2024 = await nalozi2024DB.find({broj:{$in:naloziToFind}}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				var proizvodi = await proizvodiDB.find({}).toArray();
				
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
				res.render("magacioner/rezultatPretrage",{
					pageTitle: "Прекојучерашњи реверси",
					user: req.session.user,
					reversi: reversi,
					majstori: majstori,
					proizvodi: proizvodi,
					nalozi: nalozi
				});		
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3449.</div>"
				});
			}
				

			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	} 
});

server.get('/magacioner/reversiNaDan', async (req, res)=> {
	if(!req.session.user){
		return res.redirect("/login")
	}
	res.redirect("/magacioner/reversiNaDan/"+getDateAsStringForInputObject(new Date()))
})

server.get('/magacioner/reversiNaDan/:dan', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==20){
			var today = new Date(req.params.dan);
			//today.setDate(today.getDate()-2);
			var dateString = today.getDate().toString().length==1 ? "0"+today.getDate() : today.getDate();
			var monthString = eval(today.getMonth()+1).toString().length==1 ? "0"+eval(today.getMonth()+1) : eval(today.getMonth()+1);
			try{
				var reversFilter = {datum:{$regex:dateString+"."+monthString+"."+new Date().getFullYear()},region:{$ne:"istok"}};
				if(req.session.user.region=="istok"){
					reversFilter = {datum:{$regex:dateString+"."+monthString+"."+new Date().getFullYear()},region:"istok"}
				}
				var reversi = await magacinReversiDB.find(reversFilter).toArray();
				//console.log(reversi)
				var naloziToFind = [];
				for(var i=0;i<reversi.length;i++){
					naloziToFind.push(reversi[i].nalog);
				}
				var nalozi = await naloziDB.find({broj:{$in:naloziToFind}}).toArray();
				var nalozi2024 = await nalozi2024DB.find({broj:{$in:naloziToFind}}).toArray();
				for(var i=0;i<nalozi2024.length;i++){
					nalozi.push(nalozi2024[i])
				}
				var proizvodi = await proizvodiDB.find({}).toArray();
				var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
				res.render("magacioner/rezultatPretrage",{
					pageTitle: "Reversi na dan "+reshuffleDate(req.params.dan),
					user: req.session.user,
					reversi: reversi,
					majstori: majstori,
					proizvodi: proizvodi,
					dan: req.params.dan,
					nalozi: nalozi
				});		
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 3449.</div>"
				});
			}
				

			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	} 
});

server.get('/magacioner/majstori', async (req, res)=> {
	if(!req.session.user){
		return res.redirect("/login?url="+encodeURIComponent(req.url));
	}

	if(Number(req.session.user.role)!=50){
		return res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
	}

	try{
		var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
		var config = {
			method: 'post',
			url: baseUrl+'/token', // Replace with your actual URL
			headers: {
				'Content-Type': 'application/x-www-form-urlencoded'
			},
			data: data
		};

		var response = await axios(config);
		var token = response.data.access_token;
	  var json = {};

		config = {
	      url: baseUrl + '/api/Client/GetClient',
	      method: 'POST', // If necessary
	      headers: { 
	          'Content-Type': 'application/json',
	          'Authorization': `Bearer ${token}`
	      },
	      data: { 'ClientId': telematicsId }
	  };

	  var response = await axios(config);
	  json.clientInfo = response.data.client[0];

	  config = {
	      url: baseUrl + '/api/Asset/GetDevicesCurrentData',
	      method: 'POST', // If necessary
	      headers: { 
	          'Content-Type': 'application/json',
	          'Authorization': `Bearer ${token}`
	      },
	      data: { 'ClientId': telematicsId }
	  };
	  var response = await axios(config);
	  json.vozila = response.data;
		//Povuci danasnje i jucerasnje reverse
		res.render("magacioner/majstori",{
			pageTitle:"Администрација мајстора",
			user: req.session.user,
			majstori: majstori,
			vozila: json.vozila.Data
		})
	}catch(err){
		logError(err);
		res.render("message",{
			pageTitle: "Програмска грешка",
			user: req.session.user,
			message: "<div class=\"text\">Дошло је до грешке у бази податка 11897.</div>"
		});
	}
});

server.get('/magacioner/utroseniMaterijal',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==50){
			try{
				var proizvodi = await proizvodiDB.find({}).toArray();
				var today = new Date();
			  var dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
			  var mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

			  var monday = new Date(today);
			  monday.setDate(today.getDate() + mondayOffset);

			  var week = [];
			  for (var i = 0; i < 7; i++) {
			    var date = new Date(monday);
			    date.setDate(monday.getDate() + i);
			    week.push(getDateAsStringForDisplay(date));
			  }
			  var reversi = await magacinReversiDB.find({datum:{$in:week}}).toArray()
			  res.render("magacioner/utroseniMaterijal",{
					pageTitle:"Утрошени материјал ове недеље",
					proizvodi: proizvodi,
					reversi: reversi,
					user: req.session.user
				})
			}catch(error){
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2623.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});























server.get('/cuprija/stavke',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var proizvodi = await cuprijaMaterijalDB.find({deleted:{ $exists: false }}).toArray();
				res.render("cuprija/magacinProizvodi",{
					pageTitle:"Админситрација производа",
					proizvodi: proizvodi,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2626.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/cuprija/izmenaProizvodaAdmin', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var json = JSON.parse(req.body.json);
				if(json.uniqueId){

					var setObj	=	{ $set: {
								name: json.name,
								code: json.code,
								unit: json.unit,
								price:json.price,
								codes: json.codes
							}
					};
					var response = await cuprijaMaterijalDB.updateOne({uniqueId:json.uniqueId},setObj)

				}else{
					json.uniqueId = generateId(5)+"--"+new Date().getTime();
					json.stanje = 0;
					json.alarm = "";
					json.datumPopisa = "01.01.1970";
					json.datetimePopisa =  0;
					json.datumPopisaIstok = "01.01.1970";
					json.datetimePopisaIstok =  0;
					json.stanjeistok = 0;
					var response = await cuprijaMaterijalDB.insertOne(json);
				}
				res.redirect("/cuprija/stavke?id="+json.uniqueId);
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 16617.</div>"
				})
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.post('/cuprija/brisanjeProizvodaAdmin', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var setObj	=	{ $set: {
							deleted: true
						}
				};
				var response = await cuprijaMaterijalDB.updateOne({uniqueId:req.body.id},setObj)
				res.redirect("/cuprija/stavke?id="+req.body.id);
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 16617.</div>"
				})
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});


server.get('/cuprija/alati',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var alati = await cuprijaAlatDB.find({}).toArray();
				res.render("cuprija/magacinAlati",{
					pageTitle:"Админситрација алата",
					alati: alati,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2626.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/cuprija/izmenaAlataAdmin', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var json = JSON.parse(req.body.json);
				if(json.uniqueId){
					var setObj	=	{ $set: {
								naziv: json.naziv,
								marka: json.marka,
								model: json.model,
								cena: json.cena,
								region: json.region,
								serijskiBroj: json.serijskiBroj,
								vrsta: json.vrsta,
								podvrsta: json.podvrsta
							}
					};
					var response = await cuprijaAlatDB.updateOne({uniqueId:json.uniqueId},setObj)
				}else{
					json.uniqueId = generateId(5)+"--"+new Date().getTime();
					var broj = await cuprijaAlatDB.countDocuments();
					broj = broj+1;
					json.redniBroj = broj.toString().padStart(4,"0");
					json.regionName = json.region == "I" ? "istok" : "zapad";
					var response = await cuprijaAlatDB.insertOne(json);
					
				}
				res.redirect("/cuprija/alati?id="+json.uniqueId);
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 16617.</div>"
				})
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.get('/cuprija/zaduzivanjeAlata',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var alati = await cuprijaAlatDB.find({}).toArray();
				var zaduzenje = await cuprijaAlatZaduzenjaDB.find({}).toArray();
				res.render("cuprija/zaduzivanjeAlata",{
					pageTitle:"Задуживање алата",
					alati: alati,
					zaduzenje: zaduzenje,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2626.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/cuprija/zaduzenjeAlata', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var json = JSON.parse(req.body.json);
				json.date = new Date();
				json.datetime = new Date().getTime();
				json.uniqueId = generateId(5)+"--"+new Date().getTime();
				var response = await cuprijaAlatZaduzenjaDB.insertOne(json);
				res.redirect("/cuprija/zaduzenjaAlata?id="+json.uniqueId);
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 16617.</div>"
				})
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.get('/cuprija/zaduzenjaAlata',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var alati = await cuprijaAlatDB.find({}).toArray();
				var zaduzenja = await cuprijaAlatZaduzenjaDB.find({}).toArray();
				res.render("cuprija/zaduzenjaAlata",{
					pageTitle:"Задужења алата",
					alati: alati,
					zaduzenja: zaduzenja,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 2626.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});
















































server.post('/fakturisi', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==40){
			var json = JSON.parse(req.body.json);
			var samoBroj = 0;
			try{
				samoBroj = json.brojFakture.toLowerCase().split(".").join("").split("s-")[1].split("/202")[0];
			}catch(err){
				logError(err);
			}
			var setObj	=	{ $set: {
											"faktura.broj": 	json.brojFakture,
											"faktura.samoBroj": samoBroj,
											"faktura.pdv": 	json.pdv
										}};
			try{
				var nalog2024 = false;
				var nalozi = await naloziDB.find({broj:json.brojNaloga.toString()}).toArray();
				var nalozi2024 = await nalozi2024DB.find({broj:json.brojNaloga.toString()}).toArray();
				if(nalozi.length>0){
					await naloziDB.updateOne({broj:json.brojNaloga.toString()},setObj);
					json.vik = "2025";
				}else if(nalozi2024.length>0){
					nalog2024 = true;
					await nalozi2024DB.updateOne({broj:json.brojNaloga.toString()},setObj)
					json.vik = "2024";
				}

				const worker 		=	new Worker("./fakturaWorker.js",{ env:SHARE_ENV});
				worker.postMessage(JSON.stringify(json));
				worker.on("message",async (data)=>{
					try{
						var fakturaResponse = JSON.parse(data);
						if(fakturaResponse.error>0){
							//Greska
							res.render("message",{
								pageTitle: "Грешка",
								user: req.session.user,
								message: "<div class=\"text\">"+fakturaResponse.message+"<br>&nbsp;<br>"+fakturaResponse.messageString+"</div>"
							});
						}else{
							var setObj	=	{ $set: {
												statusNaloga: 		"Fakturisan",
												"faktura.premijus": 	fakturaResponse.faktura,
												"faktura.datum.datetime": new Date().getTime(),
												"faktura.datum.datum": getDateAsStringForDisplay(new Date()),
											}};
							if(nalog2024){
								await nalozi2024DB.updateOne({broj:json.brojNaloga.toString()},setObj)
							}else{
								await naloziDB.updateOne({broj:json.brojNaloga.toString()},setObj)
							}
							res.redirect("/nalog/"+json.brojNaloga);
							
						}
						
					}catch(err){
						logError(err);
						res.render("message",{
							pageTitle: "Грешка",
							user: req.session.user,
							message: "<div class=\"text\">Грешка на порталу 3410. Није могуће утврдити шта се десило на СЕФ-у, проверите шта се десило.</div>"
						});
					}
				});
			}catch(err){
				logError(err)
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка на порталу. Фактура је окачена на СЕФ али статус налога није промењен у Фактурисан.</div>"
				});
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.get('/uspesnoFakturisano',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==40){
			res.render("message",{
				pageTitle: "Успешно фактурисано",
				user: req.session.user,
				message: "<div class=\"text\">Успешно фактурисан налог.</div>"
			});
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/trecaLica',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var trecaLica = await trecaLicaDB.find({}).toArray();
				var nalozi = await naloziTrecihLicaDB.find({}).toArray();
				var majstori = await majstoriDB.find({}).toArray();
				res.render("trecaLica/home",{
					pageTitle: "Трећа лица",
					nalozi: nalozi,
					majstori: majstori,
					user: req.session.user,
					trecaLica: trecaLica
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 103481.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
})

server.get('/trecaLica/new',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var trecaLica = await trecaLicaDB.find({}).toArray()
				res.render("trecaLica/kreiranje",{
					pageTitle: "Креирање трећег лица",
					trecaLica: trecaLica,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 10384.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
})

server.post('/novoTreceLice', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var json = JSON.parse(req.body.json);
				json.uniqueId = generateId(8);
				json.datumKreiranja = new Date().getTime();
				json.ugovori = [];

				await trecaLicaDB.insertOne(json);
				res.render("message",{
					pageTitle: "Успешно додато",
					user: req.session.user,
					message: "<div class=\"text\">Треће лице "+json.naziv+" успешно додато. Додатне информације уностите <a href=\"/trecaLica/"+json.uniqueId+"\">овде.</a></div>"
				});
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 10409.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.post('/editTreceLice', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var json = JSON.parse(req.body.json);

				var setObj = {
					$set:{
						naziv: json.naziv,
						opis: json.opis,
						tip: json.tip
					}
				}

				await trecaLicaDB.updateOne({uniqueId:json.uniqueId},setObj);
				res.render("message",{
					pageTitle: "Успешно измењено",
					user: req.session.user,
					message: "<div class=\"text\">Треће лице "+json.naziv+" успешно измењено. Додатне информације уностите <a href=\"/trecaLica/"+json.uniqueId+"\">овде.</a></div>"
				});
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 13727.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.post('/noviUgovorTrecegLica', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var json = JSON.parse(req.body.json);

				var setObj = {
					$addToSet:{
						ugovori: {naziv:json.naziv,date:json.datum}
					}
				}

				await trecaLicaDB.updateOne({uniqueId:json.uniqueId},setObj);
				res.render("message",{
					pageTitle: "Успешно додат уговор",
					user: req.session.user,
					message: "<div class=\"text\">Трећем лицу успешно додат уговор. Додатне информације уносите <a href=\"/trecaLica/"+json.uniqueId+"\">овде.</a></div>"
				});
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 13727.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});



server.get('/trecaLica/noviNalog',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var trecaLica = await trecaLicaDB.find({}).toArray();
				res.render("trecaLica/noviNalog",{
					pageTitle: "Налог трећег лица",
					trecaLica: trecaLica,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 10384.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
})

server.get('/trecaLica/:uniqueId',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var trecaLica = await trecaLicaDB.find({uniqueId:req.params.uniqueId}).toArray();

				if(trecaLica.length>0){
					var treceLice = trecaLica[0];
					var nalozi = await naloziTrecihLicaDB.find({treceLice:req.params.uniqueId}).toArray();
					res.render("trecaLica/administracija",{
						pageTitle: "Администрација трећег лица",
						treceLice: treceLice,
						nalozi: nalozi,
						user: req.session.user
					})
				}else{
					res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Непостојеће треће лице.</div>"
					})
				}
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 10384.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
})

server.get('/trecaLicaNalozi/otvoreniNalozi',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
			try{
				var trecaLica = await trecaLicaDB.find({}).toArray();
				var nalozi = await naloziTrecihLicaDB.find({statusNaloga:{$nin:["Završeno","Fakturisan","Doniran","Storniran"]}}).toArray();
				for(var i=0;i<nalozi.length;i++){
					for(var j=0;j<trecaLica.length;j++){
						if(nalozi[i].treceLice==trecaLica[j].uniqueId){
							nalozi[i].treceLiceNaziv = trecaLica[j].naziv;
						}
					}
				}
				res.render("trecaLica/otvoreniNalozi",{
					pageTitle: "Отворени налози трећих лица",
					nalozi: nalozi,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 10384.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
})

server.post('/noviNalogTrecihLica', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var json = JSON.parse(req.body.json);
				json.uniqueId = generateId(8);

				var nalozi = await naloziTrecihLicaDB.find({}).toArray();
				json.broj = eval(nalozi.length+1).toString().padStart(7,"0");
				json.kreirao = req.session.user;
				json.datum = {};
				json.datum.datetime = new Date().getTime();
				json.datum.datum = getDateAsStringForDisplay(new Date());
				json.statusNaloga = "Primljen";

				await naloziTrecihLicaDB.insertOne(json);

				res.redirect("/trecaLica/nalog/"+json.uniqueId);
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 10409.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});

server.get('/trecaLica/nalog/:uniqueId',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
			try{
				var nalozi = await naloziTrecihLicaDB.find({uniqueId:req.params.uniqueId}).toArray();

				if(nalozi.length>0){
					var nalog = nalozi[0];
					var trecaLica = await trecaLicaDB.find({uniqueId:nalozi[0].treceLice}).toArray();
					var treceLice = trecaLica[0];
					var izvestaji = await izvestajiTrecihLicaDB.find({nalogId:req.params.uniqueId}).toArray();
					var majstori = await majstoriDB.find({}).toArray();
					res.render("trecaLica/nalog",{
						pageTitle: "Налог број "+nalozi[0].broj,
						treceLice: treceLice,
						nalog: nalog,
						izvestaji: izvestaji,
						phoneAccessCode: phoneAccessCode,
						majstori: majstori,
						user: req.session.user
					})
				}else{
					res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Непостојећи налог.</div>"
					})
				}
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 10384.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/trecaLica/nalogBroj/:broj',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==10){
			try{
				var nalozi = await naloziTrecihLicaDB.find({broj:req.params.broj}).toArray();

				if(nalozi.length>0){
					var nalog = nalozi[0];
					var trecaLica = await trecaLicaDB.find({uniqueId:nalozi[0].treceLice}).toArray();
					var treceLice = trecaLica[0];
					var izvestaji = await izvestajiTrecihLicaDB.find({nalogId:req.params.uniqueId}).toArray();
					var majstori = await majstoriDB.find({}).toArray();
					res.render("trecaLica/nalog",{
						pageTitle: "Налог број "+nalozi[0].broj,
						treceLice: treceLice,
						nalog: nalog,
						izvestaji: izvestaji,
						phoneAccessCode: phoneAccessCode,
						majstori: majstori,
						user: req.session.user
					})
				}else{
					res.render("message",{
						pageTitle: "Грешка",
						user: req.session.user,
						message: "<div class=\"text\">Непостојећи налог.</div>"
					})
				}
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 10384.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/izmenaNalogaTrecegLica', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
			try{
				var json = JSON.parse(req.body.json);
				if(Number(req.session.user.role)==10){
					var setObj = {
						$set:{
							statusNaloga: json.statusNaloga,
							datumRadova: json.datumRadova,
							kontaktNaloga: json.kontaktNaloga,
							telefonNaloga: json.telefonNaloga,
							majstor: json.majstor,
							ukupanIznos: json.ukupanIznos,
							nacinPlacanja: json.nacinPlacanja,
							PNR: json.PNR,
							brojUgovora: json.brojUgovora,
							brojSpecifikacije: json.brojSpecifikacije,
							brojFakture: json.brojFakture,
							opisNaloga: json.opisNaloga
						}
					}
				}else if(Number(req.session.user.role)==20){
					var setObj = {
						$set:{
							statusNaloga: json.statusNaloga,
							datumRadova: json.datumRadova,
							majstor: json.majstor
						}
					}
				}
				

				await naloziTrecihLicaDB.updateOne({uniqueId:json.uniqueId},setObj);
				res.redirect("/trecaLica/nalog/"+json.uniqueId)
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 13969.</div>"
				})
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});





server.post('/edit-nalog-treca-lica', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10 || Number(req.session.user.role)==20){
				uploadSlika(req, res, async function (error) {
				    if (error) {
				      logError(error);
				      return res.render("message",{pageTitle: "Грешка",message: "<div class=\"text\">Дошло је до грешке приликом качења слика.</div>",user: req.session.user});
				    }
				    var nalogJson = JSON.parse(req.body.json);
				    //console.log(nalogJson);
				    var izvestajJson = {};
				    izvestajJson.uniqueId 	=	new Date().getTime() +"--"+generateId(5);
				    izvestajJson.nalog		=	nalogJson.broj;
				    izvestajJson.nalogId	=	nalogJson.id;
				    izvestajJson.datetime 	=	new Date().getTime();
				    izvestajJson.datum		=	getDateAsStringForDisplay(new Date(Number(izvestajJson.datetime)));
				    izvestajJson.izvestaj	=	nalogJson.izvestaj;
				    izvestajJson.user 		=	req.session.user;
				    izvestajJson.photos		=	[];
				    for(var i=0;i<req.files.length;i++){
				    	izvestajJson.photos.push(req.files[i].transforms[0].location)
				    }
				    try{
				    	if(izvestajJson.izvestaj!="" || izvestajJson.photos.length>0){
								//ima izvestaja
								await  izvestajiTrecihLicaDB.insertOne(izvestajJson);
							}
				    	if( nalogJson.status==nalogJson.stariNalog.statusNaloga  && JSON.stringify(nalogJson.obracun)==JSON.stringify(nalogJson.stariNalog.obracun)){
								//nema izmena na nalogu
							}else{
								//ima izmena na nalogu
								var setObj	=	{ $set: {
									statusNaloga: nalogJson.status,
									izmenio: req.session.user
								}};
								await naloziTrecihLicaDB.updateOne({uniqueId:nalogJson.id},setObj);
							}
							res.redirect("/trecaLica/nalog/"+nalogJson.id);
				    }catch(err){
				    	logError(err);
							res.render("message",{
								pageTitle: "Програмска грешка",
								user:req.session.user,
								message: "<div class=\"text\">Дошло је до грешке у бази податка 10642.</div>"
							});
				    }
					
				});
			
		}else{
			res.send("Nije definisan nivo korisnika");
		}
	}else{
		res.redirect("/login");
	}
});

/*server.get('/portalStambenoNalozi', async (req, res)=> {
	var nalogJSON = {};
	nalogJSON.datetime = new Date().getTime();
	nalogJSON.date = new Date().getFullYear()+"."+eval(new Date().getMonth()+1)+"."+new Date().getDate();
	nalogJSON.reqBody = req.body;
	nalogJSON.reqHeader = req.headers;
	nalogJSON.source = "GET";
	if(stambenoDB){
		stambenoDB.insertOne(nalogJSON)
		.then((dbResponse)=>{
			res.status(200);
			res.send("Ok");
		}).catch((err)=>{
			logError(err)
			res.status(500);
			res.send("Database error");
		})	
	}
});*/


server.get('/cuprija/stanje',async (req,res)=>{
	if(req.session.user){
		if(Number(req.session.user.role)==70){
			try{
				var proizvodi = await cuprijaMaterijalDB.find({deleted:{ $exists: false }}).toArray();
				var ulazi = await cuprijaUlaziDB.find({}).toArray();
				var reversi = await cuprijaReversiDB.find({}).toArray();
				res.render("cuprija/stanje",{
					pageTitle:"Стање",
					proizvodi: proizvodi,
					ulazi: ulazi,
					reversi: reversi,
					user: req.session.user
				})
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до програмске грешке број 15468.</div>"
				});
			}
			

			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.post('/ocena-naloga', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==10 && req.session.user.ocenjivac){
			try{
				var json = JSON.parse(req.body.json);
				var setObj = {
					$set:{
						ocena: json.ocena
					}
				}
				var response = await naloziDB.updateOne({broj:json.nalog},setObj)
				res.redirect("/nalog/"+json.nalog);
			}catch(err){
				logError(err);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Дошло је до грешке у бази податка 16617.</div>"
				})
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login");	
	}
});


server.post('/portalStambenoNalozi', async (req, res)=> {
	var timestamp = Date.now();
	var nalogJSON = {};
	nalogJSON.datetime = timestamp;
	nalogJSON.date = getDateAsStringForDisplay(new Date());
	nalogJSON.reqBody = req.body;
	nalogJSON.reqHeader = req.headers;
	nalogJSON.source = "POST";

	if(nalogJSON.reqBody.hasOwnProperty("note_details")){
		try{
			var note = nalogJSON.reqBody.note_details[0];
			
			var izvestajJson = {
				uniqueId: generateId(5) + "--" + timestamp,
				nalog: note.broj_naloga.toString(),
				datetime: timestamp,
				datum: getDateAsStringForDisplay(new Date()),
				izvestaj: note.tekst_beleske,
				photos: [],
				user: {
					email: note.kreirao_belesku,
					name: "PORTAL STAMBENO <sub>"+note.kreirao_belesku+"</sub>"
				}
			};

			
			await stambenoDB.insertOne(nalogJSON);
			var nalozi = await naloziDB.find({broj:nalogJSON.reqBody.note_details[0].broj_naloga.toString()}).toArray();
			if(nalozi.length==0){
				var nalozi = await nalozi2024DB.find({broj:nalogJSON.reqBody.note_details[0].broj_naloga.toString()}).toArray();
				if(nalozi.length==0){
					var nalozi = await client.db("Hausmajstor").collection('Nalozi').find({broj:nalogJSON.reqBody.note_details[0].broj_naloga.toString()}).toArray();
					await client.db("Hausmajstor").collection('Izvestaji').insertOne(izvestajJson);
				}else{
					await izvestajiDB.insertOne(izvestajJson);
					if (note.kreirao_belesku.toLowerCase().includes("stambeno")) {
						var nalog = nalozi[0];
						io.emit(
							"notification",
							"noviKomentar",
							"<div class=\"title\">KOMENTAR STAMBENOG</div>"+
							 "<div class=\"text\">"+
							  "<a href=\"/nalog/"+nalog.broj+"\" target=\"blank\">"+nalog.broj+"</a> -"+ 
							  "<span class=\"adresa\">"+nalog.adresa+"</span> - "+
							  "<span class=\"radnaJedinica\">"+nalog.radnaJedinica+"</span>"+
							 "</div>",
							nalog.radnaJedinica
						);
					}
				}
				
			}else{
				await izvestajiDB.insertOne(izvestajJson);
				if (note.kreirao_belesku.toLowerCase().includes("stambeno")) {
					var nalog = nalozi[0];
					io.emit(
						"notification",
						"noviKomentar",
						"<div class=\"title\">KOMENTAR STAMBENOG</div>"+
						 "<div class=\"text\">"+
						  "<a href=\"/nalog/"+nalog.broj+"\" target=\"blank\">"+nalog.broj+"</a> -"+ 
						  "<span class=\"adresa\">"+nalog.adresa+"</span> - "+
						  "<span class=\"radnaJedinica\">"+nalog.radnaJedinica+"</span>"+
						 "</div>",
						nalog.radnaJedinica
					);
				}
			}

			

			res.status(200).json({
				code: "200",
				message: "Primio sam podatke za belesku.",
				warnings: {
					vrsta_promene: "Missing type of change",
					broj_ugovora: "Contract number is missing"
				}
			});

			
		}catch(err){
			logError(err);
			res.status(501).json({
				code: "501",
				message: "Neuspesan prijem beleske"
			});
		}
	}else if(nalogJSON.reqBody.hasOwnProperty("order_headers")){
		try{
			var stambenoJson = JSON.parse(JSON.stringify(nalogJSON.reqBody.order_headers[0]));
			var nalozi = await naloziDB.find({broj:stambenoJson.broj_naloga.toString()}).toArray();
			if(nalozi.length==0){
				nalozi = await nalozi2024DB.find({broj:stambenoJson.broj_naloga.toString()}).toArray();
			}
			var hausMajstorNalozi = await client.db("Hausmajstor").collection('Nalozi').find({broj:stambenoJson.broj_naloga.toString()}).toArray();
			var nalogHausMajstora = 0;
			for(var i=0;i<hausMajstorNalozi.length;i++){
				nalozi.push(hausMajstorNalozi[i]);
				nalogHausMajstora = 1;
			}
			if(nalozi.length==0){
				//NOVI NALOG
				var nalogJson	=	{
					uniqueId: generateId(15) +"--"+ timestamp,
					digitalizacija: {
						datetime: timestamp,
						datum: getDateAsStringForDisplay(new Date()),
						stambeno: {
							datum: stambenoJson.datum_izdavanja_naloga.split("T")[0],
							vreme: stambenoJson.vreme_naloga,
							brojZahteva: stambenoJson.broj_zahteva,
							tipNaloga: stambenoJson.tip_naloga,
							partija: stambenoJson.party_name,
							vik: stambenoJson.partija,
							nadzor: stambenoJson.dodeljen,
							email: stambenoJson.email,
							originalniNadzor: stambenoJson.originalni_nadzor,
							primarniNadzor: stambenoJson.primarni_nadzor,
							rok: stambenoJson.inicijalni_rok
						},
						korisnik: {
							ime: "PORTAL STAMBENO",
							id: "info@stambeno.com"
						},
						lokacija: ""
					},
					broj: stambenoJson.broj_naloga.toString(),
					punaAdresa: stambenoJson.stambena_zajednica,
					adresa: stambenoJson.stambena_zajednica.split(",")[0],
					opis: stambenoJson.opis,
					vrstaRada: stambenoJson.tip_naloga,
					radnaJedinica: stambenoJson.radna_jedinica,
					datum:{
						punDatum: new Date(),
						datum: getDateAsStringForDisplay(new Date()),
						datetime: timestamp
					},
					rokRadova: stambenoJson.rok_datum,
					datumIzdavanjaNaloga: stambenoJson.vreme_izdavanja_naloga,
					zahtevalac: stambenoJson.zahtevalac,
					dispecer: "",
					obracun:[],
					ukupanIznos: 0,
					ukupanIznosPodizvodjaca: 0,
					kategorijeRadova: [],
					statusNaloga: "Primljen",
					majstor: "",
					faktura:{
						pdv:"35",
						broj:"",
						penal:0,
						samoBroj:0,
						premijus:{},
						pg:{},
						podizvodjac:{},
						datum:{
							datetime: 0,
							datum: ""
						}
					},
					prijemnica:{
						broj: "",
						validanObracun: false,//true ako se parsePrijemnice pokaze da radi posao
						iznosSaCenovnika: 0,
						datum:{
							datetime: 0,
							datum: ""
						},
						lokacija: ""
					}
				}

				var geoCodeHeader = {
				    'accept': 'text/plain',
				    'Content-Type': 'application/json'
				};

				var geoCodeOptions = {
				    url: 'https://maps.googleapis.com/maps/api/geocode/json?address='+encodeURIComponent(nalogJson.adresa + ', Beograd')+'&key='+process.env.googlegeocoding,
				    method: 'GET',
				    headers: geoCodeHeader
				};
				nalogJson.coordinates = {};
				if(nalogJson.vrstaRada!="HAUSMAJSTOR"){
					io.emit("notification","noviNalog","<div class=\"title\">NOVI NALOG</div><div class=\"text\"><a href=\"/nalog/"+nalogJson.broj+"\" target=\"blank\">"+nalogJson.broj+"</a> - <span class=\"adresa\">"+nalogJson.adresa+"</span> - <span class=\"radnaJedinica\">"+nalogJson.radnaJedinica+"</span></span></div>",nalogJson.radnaJedinica)
				}else{
					//POSALJI MAIL DA IMA NOVI NALOG
					var mailOptions = {
						from: '"Portal HitnoApp" <admin@hitnoapp.rs>',
						to: "vladeta.stamenkovic@poslovigrada.rs",
						subject: 'Novi nalog za Hausmajstora '+nalogJson.broj,
						html: 'Otvoren je novi nalog za hausmajstora <a href="https://portal.hitnoapp.rs/nalog/'+nalogJson.broj+'">'+nalogJson.broj+'</a>.<br><b>Opis:</b><br>'+nalogJson.opis+'<br>'+mailPotpis
					};
						
					transporter.sendMail(mailOptions, (error, info) => {
						if (error) {
							logError(error);
						}
					});
				}

				const config = {
            url: 'https://maps.googleapis.com/maps/api/geocode/json?address='+encodeURIComponent(nalogJson.adresa + ', Beograd')+'&key='+process.env.googlegeocoding,
            method: 'GET', // If necessary
            headers: { 
                'accept': 'text/plain',
				    		'Content-Type': 'application/json'
            }
        };

        var response = await axios(config);
        var json = response.data;
				nalogJson.coordinates = {}; 
				if(json.hasOwnProperty("results")){
					if(json.results.length>0){
						if(json.results[0].hasOwnProperty("geometry")){
							nalogJson.coordinates = json.results[0].geometry.location; 
						}
					}
				}

				var websiteConfig = {
			    url: 'https://www.poslovigrada.rs/nalog',
			    method: 'POST',
			    headers: websiteHeader,
			    data: JSON.stringify({datum: nalogJson.digitalizacija.datum,vreme: new Date().getHours().toString().padStart(2,"0")+":"+new Date().getMinutes().toString().padStart(2,"0"),radnaJedinica: nalogJson.radnaJedinica, adresa: nalogJson.adresa})
				};
				var response = await axios(websiteConfig);
				
				if(nalogJson.vrstaRada!="HAUSMAJSTOR"){
					await naloziDB.insertOne(nalogJson)
				}else{
					await client.db("Hausmajstor").collection('Nalozi').insertOne(nalogJson);
					var tokenCRM = "T232KMObLMcZxAWp2141ab3c4d5e6f";
					var configCRM = {
						url: 'https://floumaster.com/majstori_grada/api.php',
						method: 'POST', // If necessary
						headers: { 
							'Content-Type': 'application/json',
							'Authorization': `Bearer ${tokenCRM}`
						},
						data: { 'nalog': nalogJson }
				  };
				  try{
				  	var response = await axios(configCRM);
				  }catch(err){
				  	logError(err);
				  }
				}
				res.status(200).json({
					code: "200",
					message: "Primio sam podatke za nalog.",
					warnings: {
						vrsta_promene: "Missing type of change",
						broj_ugovora: "Contract number is missing"
					}
				});

			}else{
				//POSTOJECI NALOG, nalogHausMajstora==1 znaci hausmajstor
				await portalStambenoTestDB.insertOne(stambenoJson)

				

				var nalog = nalozi[0];
				if(nalog.statusNaloga!="Fakturisan" && nalogHausMajstora==0){
					//PROMENE ZA NALOGE KOJI NISU OD HAUSMAJSTORA
					if(stambenoJson.vrsta_promene=="STATUS" && stambenoJson.status_code=="NA_ODOBRENJU"){
						var obracun = [];
						for(var i=0;i<stambenoJson.order_lines.length;i++){
							var json = {};
							json.code = stambenoJson.order_lines[i].sifra_artikla;
							json.quantity = stambenoJson.order_lines[i].kolicina_dobavljaca;
							obracun.push(json);
						}
						var ukupanIznos = 0;
						for(var i=0;i<obracun.length;i++){
							for(var j=0;j<cenovnik.length;j++){
								if(obracun[i].code==cenovnik[j].code){
									ukupanIznos = ukupanIznos + cenovnik[j].price*obracun[i].quantity;
									break;
								}
							}
						}
						var setObj	=	{ $set: {
							obracun: obracun,
							statusNaloga: "Nalog u Stambenom",
							ukupanIznos: ukupanIznos
						}};
						var nalozi2024 = await nalozi2024DB.find({uniqueId:nalog.uniqueId}).toArray();
						if(nalozi2024.length>0){
							await nalozi2024DB.updateOne({uniqueId:nalog.uniqueId},setObj);
						}else{
							await naloziDB.updateOne({uniqueId:nalog.uniqueId},setObj);
						}
						
					}else if(stambenoJson.vrsta_promene=="STATUS" && stambenoJson.status_code=="IZVRSEN"){
						var setObj	=	{ $set: {
							statusNaloga: "Završeno"
						}};
						var nalozi2024 = await nalozi2024DB.find({uniqueId:nalog.uniqueId}).toArray();
						if(nalozi2024.length>0){
							await nalozi2024DB.updateOne({uniqueId:nalog.uniqueId},setObj);
						}else{
							await naloziDB.updateOne({uniqueId:nalog.uniqueId},setObj);
						}

					}else if(stambenoJson.vrsta_promene=="STATUS" && stambenoJson.status_code=="VRACEN"){
						var podizvodjac = podizvodjaci.indexOf(nalozi[0].majstor)>=0 ? "ПОДИЗВОЂАЧА" : "";
						var setObj	=	{ $set: {
							statusNaloga: "Vraćen"
						}};
						var nalozi2024 = await nalozi2024DB.find({uniqueId:nalog.uniqueId}).toArray();
						if(nalozi2024.length>0){
							await nalozi2024DB.updateOne({uniqueId:nalog.uniqueId},setObj);
						}else{
							await naloziDB.updateOne({uniqueId:nalog.uniqueId},setObj);
						}

						var mailTo = podizvodjaci.indexOf(nalozi[0].majstor)>=0 ? "marija.slijepcevic@poslovigrada.rs,milica.radun@poslovigrada.rs,marina@ghm.rs" : "marija.slijepcevic@poslovigrada.rs,marina@ghm.rs";
						var mailOptions = {
							from: '"ВиК Портал Послова Града" <admin@poslovigrada.rs>',
							to: mailTo,
							subject: 'Налог број '+podizvodjac+' '+nalog.broj+' је враћен',
							html: 'Поштовани/а,<br>Налог '+podizvodjac+' <a href=\"https://vik2024.poslovigrada.rs/nalog/'+nalog.broj+'\">'+nalog.broj+'</a> је враћен.<br> Радна Јединица: '+nalog.radnaJedinica+'<br>Adresa: '+nalog.adresa+'.'
						};

						transporter.sendMail(mailOptions, (error, info) => {
							if (error) {
								logError(error);
							}
						});

					}else if(stambenoJson.vrsta_promene=="STATUS" && stambenoJson.status_code=="OTKAZAN"){
						var setObj	=	{ $set: {
							statusNaloga: "Storniran"
						}};
						var nalozi2024 = await nalozi2024DB.find({uniqueId:nalog.uniqueId}).toArray();
						if(nalozi2024.length>0){
							await nalozi2024DB.updateOne({uniqueId:nalog.uniqueId},setObj);
						}else{
							await naloziDB.updateOne({uniqueId:nalog.uniqueId},setObj);
						}
						var mailOptions = {
							from: '"ВиК Портал Послова Града" <admin@poslovigrada.rs>',
							to: 'marija.slijepcevic@poslovigrada.rs',
							subject: 'Налог број '+nalog.broj+' је сторниран',
							html: 'Поштовани/а,<br>Налог <a href=\"https://vik2024.poslovigrada.rs/nalog/'+nalog.broj+'\">'+nalog.broj+'</a> је сторниран.<br> Радна Јединица: '+nalog.radnaJedinica+'<br>Adresa: '+nalog.adresa+'.'
						};

						transporter.sendMail(mailOptions, (error, info) => {
							if (error) {
								logError(error);
							}
						});
					}else if(stambenoJson.vrsta_promene=="STATUS" && stambenoJson.status_code=="IZVRSEN_PRIJEM"){
						var setObj	=	{ $set: {
							statusNaloga: "Spreman za fakturisanje"
						}};
						var nalozi2024 = await nalozi2024DB.find({uniqueId:nalog.uniqueId}).toArray();
						if(nalozi2024.length>0){
							await nalozi2024DB.updateOne({uniqueId:nalog.uniqueId},setObj);
						}else{
							await naloziDB.updateOne({uniqueId:nalog.uniqueId},setObj);
						}
					}
				}else if(nalog.statusNaloga!="Fakturisan" && nalogHausMajstora==1){
					//Hausmajstorski nalog koji vec postoji
					//await client.db("Hausmajstor").collection('Nalozi').insertOne(nalogJson);

					if(stambenoJson.vrsta_promene=="STATUS" && stambenoJson.status_code=="NA_ODOBRENJU"){
						var obracun = [];
						for(var i=0;i<stambenoJson.order_lines.length;i++){
							var json = {};
							json.code = stambenoJson.order_lines[i].sifra_artikla;
							json.quantity = stambenoJson.order_lines[i].kolicina_dobavljaca;
							obracun.push(json);
						}
						var ukupanIznos = 0;
						for(var i=0;i<obracun.length;i++){
							for(var j=0;j<cenovnik.length;j++){
								if(obracun[i].code==cenovnik[j].code){
									ukupanIznos = ukupanIznos + cenovnik[j].price*obracun[i].quantity;
									break;
								}
							}
						}
						var setObj	=	{ $set: {
							obracun: obracun,
							statusNaloga: "Nalog u Stambenom",
							ukupanIznos: ukupanIznos
						}};
						await client.db("Hausmajstor").collection('Nalozi').updateOne({uniqueId:nalog.uniqueId},setObj);
					}else if(stambenoJson.vrsta_promene=="STATUS" && stambenoJson.status_code=="IZVRSEN"){
						var setObj	=	{ $set: {
							statusNaloga: "Završeno"
						}};
						await client.db("Hausmajstor").collection('Nalozi').updateOne({uniqueId:nalog.uniqueId},setObj);
					}else if(stambenoJson.vrsta_promene=="STATUS" && stambenoJson.status_code=="VRACEN"){
						var podizvodjac = podizvodjaci.indexOf(nalozi[0].majstor)>=0 ? "ПОДИЗВОЂАЧА" : "";
						var setObj	=	{ $set: {
							statusNaloga: "Vraćen"
						}};
						await client.db("Hausmajstor").collection('Nalozi').updateOne({uniqueId:nalog.uniqueId},setObj);

						var mailTo = podizvodjaci.indexOf(nalozi[0].majstor)>=0 ? "milica.radun@poslovigrada.rs,vladeta.stamenkovic@poslovigrada.rs,marin@ghm.rs" : "milica.radun@poslovigrada.rs,vladeta.stamenkovic@poslovigrada.rs,marina@ghm.rs";
						var mailOptions = {
							from: '"Portal HitnoApp" <admin@hitnoapp.rs>',
							to: mailTo,
							subject: 'Nalog '+podizvodjac+' '+nalog.broj+' je vracen',
							html: 'Zdravo,<br>Nalog '+podizvodjac+' <a href=\"https://portal.hitnoapp.rs/nalog/'+nalog.broj+'\">'+nalog.broj+'</a> je vraćen.<br> Radna jedinica: '+nalog.radnaJedinica+'<br>Adresa: '+nalog.adresa+'.'
						};

						transporter.sendMail(mailOptions, (error, info) => {
							if (error) {
								logError(error);
							}
						});

					}else if(stambenoJson.vrsta_promene=="STATUS" && stambenoJson.status_code=="OTKAZAN"){
						var setObj	=	{ $set: {
							statusNaloga: "Storniran"
						}};
						await client.db("Hausmajstor").collection('Nalozi').updateOne({uniqueId:nalog.uniqueId},setObj)
						var mailOptions = {
							from: '"Portal HitnoApp" <admin@hitnoapp.rs>',
							to: 'milica.radun@poslovigrada.rs,vladeta.stamenkovic@poslovigrada.rs',
							subject: 'Nalog broj '+nalog.broj+' je storniran',
							html: 'Zdravo,<br>Nalog <a href=\"https://portal.hitnoapp.rs/nalog/'+nalog.broj+'\">'+nalog.broj+'</a> je storniran.<br> Radna Jedinica: '+nalog.radnaJedinica+'<br>Adresa: '+nalog.adresa+'.'
						};

						transporter.sendMail(mailOptions, (error, info) => {
							if (error) {
								logError(error);
							}
						});
					}else if(stambenoJson.vrsta_promene=="STATUS" && stambenoJson.status_code=="IZVRSEN_PRIJEM"){
						var setObj	=	{ $set: {
							statusNaloga: "Spreman za fakturisanje"
						}};
						await client.db("Hausmajstor").collection('Nalozi').updateOne({uniqueId:nalog.uniqueId},setObj)
					}

					var tokenCRM = "T232KMObLMcZxAWp2141ab3c4d5e6f";
					var configCRM = {
						url: 'https://floumaster.com/majstori_grada/api.php',
						method: 'POST', // If necessary
						headers: { 
							'Content-Type': 'application/json',
							'Authorization': `Bearer ${tokenCRM}`
						},
						data: { 'nalog': nalogJSON }
				  };
				  try{
				  	var response = await axios(configCRM);
				  }catch(err){
				  	logError(err);
				  	console.log("FLOUMASTER ERROR")
				  	console.log(err)
				  }
				}
				res.status(200).json({
					code: "200",
					message: "Primio sam podatke za nalog.",
					warnings: {
						vrsta_promene: "Missing type of change",
						broj_ugovora: "Contract number is missing"
					}
				});

			}

		}catch(err){
			logError(err);
			res.status(501).json({
				code: "501",
				message: "Neuspesan prijem naloga"
			});
		}
		
	}else{
			stambeno2DB.insertOne(nalogJSON)
			.then((dbResponse)=>{
				res.status(200);
				res.setHeader('Content-Type', 'application/json');
				var primerJson = {"code":"200","message":"Primio sam podatke za nalog ali ne znam koje.","warnings":{"vrsta_promene":"Missing type of change","broj_ugovora":"Contract number is missing"}}
				res.send(JSON.stringify(primerJson));
			}).catch((err)=>{
				logError(err)
				res.status(500);
				res.send("Database error");
			})	
		
	}
	
});

server.post('/portalStambenoUgovori', async (req, res)=> {
	var nalogJSON = {};
	nalogJSON.datetime = new Date().getTime();
	nalogJSON.date = new Date().getFullYear()+"."+eval(new Date().getMonth()+1)+"."+new Date().getDate();
	nalogJSON.reqBody = req.body;
	nalogJSON.reqHeader = req.headers;
	nalogJSON.source = "POST";
	if(stambenoDB){
		stambenoDB.insertOne(nalogJSON)
		.then((dbResponse)=>{
			res.status(200);
			res.setHeader('Content-Type', 'application/json');
			var primerJson = {"code":"200","message":"Primio sam podatke za ugovor.","warnings":{"vrsta_promene":"Missing type of change","broj_ugovora":"Contract number is missing"}}
			res.send(JSON.stringify(primerJson));
		}).catch((err)=>{
			logError(err)
			res.status(500);
			res.send("Database error");
		})	
	}
});




//FADATA TESTIRANJE
server.post('/portalStambenoNaloziTest', (req, res) => {
  return res.status(200).json({
    code: "200",
    message: "Primio sam podatke.",
    received: req.body
  });
});

server.post('/portalStambenoUgovoriTest', (req, res) => {
  return res.status(200).json({
    code: "200",
    message: "Primio sam podatke.",
    received: req.body
  });
});





server.get('/tv2', async (req, res)=> {
  naloziDB.find({statusNaloga:{$nin:["Završeno","Nalog u Stambenom","Spreman za fakturisanje","Fakturisan","Storniran"]}}).toArray()
  .then((nalozi)=>{
      var naloziToSend = [];
      for(var i=0;i<nalozi.length;i++){
      	var nalogToPush = {};
      	nalogToPush.coordinates = nalozi[i].coordinates;
      	nalogToPush.broj = nalozi[i].broj;
      	nalogToPush.radnaJedinica = nalozi[i].radnaJedinica;
      	nalogToPush.statusNaloga = nalozi[i].statusNaloga;
        naloziToSend.push(nalogToPush);
      }
      majstoriDB.find({}).toArray()
      .then((majstori)=>{
          res.render("tv2",{
              majstori: majstori,
              nalozi: naloziToSend,
              pageTitle: "Мапа"
          })
      })
      .catch((error)=>{
          logError(error);
          res.render("message",{
              pageTitle: "Грешка",
              user: req.session.user,
              message: "<div class=\"text\">Грешка у бази података 5870.</div>"
          });
      });
  })
  .catch((error)=>{
      logError(error);
      res.render("message",{
          pageTitle: "Грешка",
          user: req.session.user,
          message: "<div class=\"text\">Грешка у бази података 5871.</div>"
      });
  });
});

server.get('/heatmap', async (req, res)=> {
	var meseci = [];
	for(var i=2024;i<=2024;i++){
		for(var j=1;j<=12;j++){
			var json = {};
			json.mesec = j.toString().padStart(2,"0")+"."+i.toString();
			json.mesecBroj = j;
			json.godinaBroj = i;
			json.nalozi = [];
			meseci.push(json)
		}
	}


	naloziDB.find({}).toArray()
	.then((nalozi)=>{
		for(var i=0;i<meseci.length;i++){
			for(var j=0;j<nalozi.length;j++){
				if(nalozi[j].datum.datum.includes(meseci[i].mesec)){
					meseci[i].nalozi.push(nalozi[j])
				}
			}
		}
		
		var woma = ["80.02.09.020","80.02.09.021","80.02.09.022"];
		var rucno = ["80.02.09.001","80.02.09.002","80.02.09.003","80.02.09.004","80.02.09.005"];
		var crp = ["80.02.09.009","80.02.09.010","80.02.09.012","80.02.09.025"];
		var kop = ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.025"];
		var mas = ["80.03.01.019","80.03.01.020"];
		var kup = ["80.01.05.057","80.01.05.058","80.01.05.059","80.01.05.060","80.01.05.061","80.01.05.062","80.01.05.063","80.01.05.064"];

		for(var i=0;i<meseci.length;i++){			
			for(var j=0;j<meseci[i].nalozi.length;j++){
				meseci[i].nalozi[j].tipNaloga = "ZAMENA";
				var kategorisan = false;
				for(var k=0;k<meseci[i].nalozi[j].obracun.length;k++){
					if(mas.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
						meseci[i].nalozi[j].tipNaloga = "BAGER";
						kategorisan = true;
						break;
					}
				}

				if(!kategorisan){
					for(var k=0;k<meseci[i].nalozi[j].obracun.length;k++){
						if(kop.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
							meseci[i].nalozi[j].tipNaloga = "KOPANJE";
							kategorisan = true;
							break;
						}
					}	
				}

				if(!kategorisan){
					for(var k=0;k<meseci[i].nalozi[j].obracun.length;k++){
						if(woma.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
							meseci[i].nalozi[j].tipNaloga = "WOMA";
							kategorisan = true;
							break;
						}
					}
				}

				if(!kategorisan){
					for(var k=0;k<meseci[i].nalozi[j].obracun.length;k++){
						if(rucno.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
							if(parseFloat(meseci[i].nalozi[j].ukupanIznos)<20000){
								meseci[i].nalozi[j].tipNaloga = "SAJLA";
								kategorisan = true;
								break;
							}
						}
					}
				}

				if(!kategorisan){
					for(var k=0;k<meseci[i].nalozi[j].obracun.length;k++){
						if(crp.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
							if(parseFloat(meseci[i].nalozi[j].ukupanIznos)<10000){
								meseci[i].nalozi[j].tipNaloga = "CRPLJENJE";
								kategorisan = true;
								break;
							}
						}
					}
				}

				if(!kategorisan){
					for(var k=0;k<meseci[i].nalozi[j].obracun.length;k++){
						if(kup.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
							if(parseFloat(meseci[i].nalozi[j].ukupanIznos)<5500){
								meseci[i].nalozi[j].tipNaloga = "SPOJKA";
								kategorisan = true;
								break;
							}
						}
					}
				}

				if(!kategorisan){
					for(var k=0;k<meseci[i].nalozi[j].obracun.length;k++){
						if(kup.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
							if(parseFloat(meseci[i].nalozi[j].ukupanIznos)<5500){
								meseci[i].nalozi[j].tipNaloga = "SPOJKA";
								kategorisan = true;
								break;
							}
						}
					}
				}

				if(!kategorisan){
					if(meseci[i].nalozi[j].obracun.length<=2){
						if(meseci[i].nalozi[j].obracun[0].code=="80.04.01.002" && meseci[i].nalozi[j].obracun[1].code=="80.04.01.005"){
							meseci[i].nalozi[j].tipNaloga = "LOKALNO";
							kategorisan = true;
							break;
						}else if(meseci[i].nalozi[j].obracun[0].code=="80.04.01.005" && meseci[i].nalozi[j].obracun[1].code=="80.04.01.002"){
							meseci[i].nalozi[j].tipNaloga = "LOKALNO";
							kategorisan = true;
							break;
						}else if(meseci[i].nalozi[j].obracun[0].code=="80.04.01.002" || meseci[i].nalozi[j].obracun[0].code=="80.04.01.005"){
							meseci[i].nalozi[j].tipNaloga = "LOKALNO";
							kategorisan = true;
							break;
						}
					}
				}






				/*for(var k=0;k<meseci[i].nalozi[j].obracun.length;k++){
					if(typeof meseci[i].nalozi[j].obracun[k]!== 'undefined'){
						if(woma.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
							meseci[i].nalozi[j].tipNaloga = "WOMA";
							
							for(var l=0;l<meseci[i].nalozi[j].obracun.length;l++){
								if(kop.indexOf(meseci[i].nalozi[j].obracun[l].code)>=0){
									meseci[i].nalozi[j].tipNaloga = "KOPANJE";
									break;
								}
							}
							break;
						}
						if(rucno.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
							meseci[i].nalozi[j].tipNaloga = "ODGUSENJE";
							if(parseFloat(meseci[i].nalozi[j].ukupanIznos)>20000){
								meseci[i].nalozi[j].tipNaloga = "ZAMENA";
							}
							break;
						}
						if(crp.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
							meseci[i].nalozi[j].tipNaloga = "CRPLJENJE";
							if(parseFloat(meseci[i].nalozi[j].ukupanIznos)>10000){
								meseci[i].nalozi[j].tipNaloga = "ZAMENA";
							}
							break;
						}
						if(kop.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
							meseci[i].nalozi[j].tipNaloga = "KOPANJE";
							break;
						}
						if(mas.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
							meseci[i].nalozi[j].tipNaloga = "BAGER";
							break;
						}
						if(kup.indexOf(meseci[i].nalozi[j].obracun[k].code)>=0){
							meseci[i].nalozi[j].tipNaloga = "SPOJKA";
							if(parseFloat(meseci[i].nalozi[j].ukupanIznos)>5500){
								meseci[i].nalozi[j].tipNaloga = "ZAMENA";
							}
							break;
						}
					}
					
				}*/
			}
		}
		res.render("heatmap",{
			pageTitle: "Mapa",
			mapKey: process.env.googlegeocoding,
			meseci: meseci
		})
	})
	.catch((error)=>{
		console.log(error);
	})
})




server.get('/rasporedRadova', async(req,res)=>{
	var monday = getMonday(new Date());
	var dates = [];
	for(var i=0;i<7;i++){
		dates.push(monday.getFullYear()+"-"+eval(monday.getMonth()+1).toString().padStart(2,"0")+"-"+monday.getDate().toString().padStart(2,"0"));
		monday.setDate(monday.getDate()+1);
	}
	majstoriDB.find({}).toArray()
	.then((majstori)=>{
		dodeljivaniNaloziDB.find({datumRadova:{$in:dates}}).toArray()
		.then((dodele)=>{
			res.render("rasporedRadova",{
				pageTitle: "Недељни распоред радова",
				dodele: dodele,
				majstori: majstori,
				dates: dates
			});
		})
		.catch((error)=>{
			logError(error);
			res.send("Greska u bazi podataka");
		})
	})
	.catch((error)=>{
		logError(error);
		res.send("Greska");
	})	
});


server.get('/tv', async (req, res)=> {
	res.redirect('/mapaUzivo')
});


server.get('/juce', async (req, res)=> {
	var juce = new Date();
	juce.setDate(juce.getDate()-1);
	naloziDB.find({"datum.datum":getDateAsStringForDisplay(juce)}).toArray()
	.then((jucerasnjiNalozi)=>{
		var jucerasnjiBrojeviNaloga = [];
		for(var i=0;i<jucerasnjiNalozi.length;i++){
			jucerasnjiBrojeviNaloga.push(jucerasnjiNalozi[i].broj)
		}
		dodeljivaniNaloziDB.find({"datum.datum":getDateAsStringForDisplay(juce)}).toArray()
		.then((dodele)=>{
			for(var i=0;i<jucerasnjiNalozi.length;i++){
				jucerasnjiNalozi[i].dodele = [];
				for(var j=0;j<dodele.length;j++){
					dodele[j].dodeljen = false;
					if(jucerasnjiNalozi[i].broj==dodele[j].nalog){
						jucerasnjiNalozi[i].dodele.push(dodele[j]);
						dodele[j].dodeljen = true;
					}
				}
			}

			var dodeljeniBrojeviOdRanije = [];
			for(var i=0;i<dodele.length;i++){
				if(dodele[i].dodeljen==false){
					dodeljeniBrojeviOdRanije.push(dodele[i].nalog);
				}
			}
			naloziDB.find({broj:{$in:dodeljeniBrojeviOdRanije}}).toArray()
			.then((dodeljeniNaloziOdRanije)=>{
				for(var i=0;i<dodeljeniNaloziOdRanije.length;i++){
					dodeljeniNaloziOdRanije[i].dodele = [];
					for(var j=0;j<dodele.length;j++){
						if(dodele[j].nalog==dodeljeniNaloziOdRanije[i].broj){
							dodeljeniNaloziOdRanije[i].dodele.push(dodele[j])
						}
					}
				}
				majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray()
				.then((majstori)=>{
					res.render("statusJuce",{
						pageTitle: "Јучерашњи налози",
						jucerasnjiNalozi: jucerasnjiNalozi,
						dodeljeniNaloziOdRanije: dodeljeniNaloziOdRanije,
						majstori: majstori
					})
				})
				.catch((error)=>{
					logError(error)
					res.send("Greska 4")
				})
			})
			.catch((error)=>{
				logError(error);
				res.send("Greska 3")
			})
		})
		.catch((error)=>{
			logError(error);
			res.send("Greska 2")
		})
	})
	.catch((error)=>{
		logError(error)
		res.send("Greska 1");
	})
});

server.get('/prisustvo', async (req, res)=> {
	if(!req.session.user){
		return res.redirect("/login?url="+encodeURIComponent(req.url));
	}

	res.redirect("/prisustvo/"+getDateAsStringForInputObject(new Date()))
});

server.get('/prisustvo/:datum', async (req, res)=> {
	if(!req.session.user){
		return res.redirect("/login?url="+encodeURIComponent(req.url));
	}

	try{
		var date = new Date(req.params.datum);
		/*var year = new Date().getFullYear();
		var month = eval(date.getMonth()+1).toString().padStart(2,"0");  
		var dateStr = date.getDate().toString().padStart(2,"0");
		var checkIns = await checkInMajstoraDB.find({year:year,month:month,date:dateStr}).toArray()*/
		var year = new Date().getFullYear();
		var month = eval(date.getMonth()+1).toString().length>1 ? eval(date.getMonth()+1).toString() : "0" + eval(date.getMonth()+1);  
		var dateStr = date.getDate().toString().length>1 ? date.getDate() : "0" + date.getDate(); 

		var checkIns = await checkInMajstoraDB.find({year:year,month:month,date:{$in:[String(dateStr),Number(dateStr)]}}).toArray()
		
		var majstori = await majstoriDB.find({aktivan:true,fake:{$exists: false}}).toArray();
		var pomocnici = await pomocniciDB.find({aktivan:true}).toArray();
		var users = await usersDB.find({role:{$nin:["30","40","70"]},fake:{$exists: false}}).toArray();
		for(var i=0;i<users.length;i++){
			delete users[i].password;
			delete users[i].resetPassDate;
			delete users[i].resetPassId;
			delete users[i].resetPassTime;
			delete users[i]._id;
			users[i].ime = users[i].name;
			users[i].uniqueId = users[i].email;
		}

		res.render("prisustvo",{
	    pageTitle: "Присуство мајстора на дан "+getDateAsStringForDisplay(date),
	    pomocnici: pomocnici,
	    majstori: majstori,
	    user: req.session.user,
	    users: users,
	    datum: reshuffleDate(req.params.datum),
	    checkIns: checkIns
	  });

	}catch(err){
		logError(err);
		res.render("message",{
        pageTitle: "Грешка",
        user: req.session.user,
        message: "<div class=\"text\">Грешка у бази података 18489.</div>"
    });
	}
});


server.get('/mesecnoPrisustvo', async (req, res)=> {
	if(req.session.user){
		majstoriDB.find({}).toArray()
		.then((majstori)=>{
			var majstorIdArray = [];
			for(var i=0;i<majstori.length;i++){
				majstorIdArray.push(majstori[i].uniqueId)
				if(podizvodjaci.indexOf(majstori[i].uniqueId)>=0 || !majstori[i].aktivan){
					majstori.splice(i,1);
					i--;
				}
			}
			pomocniciDB.find({}).toArray()
			.then((pomocnici)=>{
				for(var i=0;i<pomocnici.length;i++){
					if(!pomocnici[i].aktivan){
						pomocnici.splice(i,1);
						i--;
					}
				}
				usersDB.find({}).toArray()
				.then((users)=>{
					for(var i=0;i<users.length;i++){
						delete users[i].password;
						delete users[i].resetPassDate;
						delete users[i].resetPassId;
						delete users[i].resetPassTime;
						delete users[i]._id;
						users[i].ime = users[i].name;
						users[i].uniqueId = users[i].email;
					}
					res.render("mesecnoPrisustvoOdabir",{
				    pageTitle: "Одабери мајстора/помоћника и месец: ",
				    pomocnici: pomocnici,
				    majstori: majstori,
				    users:users,
				    user: req.session.user
				  });
				})
				.catch((error)=>{
					logError(error);
					res.send("Greska 3")	
				})
			})
			.catch((error)=>{
				logError(error);
				res.send("Greska 3")	
			})
		})
		.catch((error)=>{
			logError(error);
			res.send("Greska")
		})	
		
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});


/*server.get('/mesecnoPrisustvo/:mesec/:majstor', async (req, res)=> {
	if(req.session.user){
		//console.log(req.params.mesec.split(".")[0] +"-"+req.params.mesec.split(".")[1])
		checkInMajstoraDB.find({uniqueId:req.params.majstor,month:req.params.mesec.split(".")[0].toString(),year:Number(req.params.mesec.split(".")[1])}).toArray()
		.then((checkIns)=>{
			dodeljivaniNaloziDB.find({majstor:req.params.majstor,"datum.datum":{$regex:req.params.mesec}}).toArray()
			.then((dodele)=>{
				
					majstoriDB.find({uniqueId:req.params.majstor}).toArray()
					.then((majstori)=>{
						if(majstori.length>0){
							var majstor = majstori[0];
							stariUcinakMajstoraDB.find({majstor:majstor.vezaSaStarimPortalom,datum:{$regex:req.params.mesec.split(".")[1]+"-"+req.params.mesec.split(".")[0]}}).toArray()
							.then((ucinci)=>{
								res.render("mesecnoPrisustvo",{
							    pageTitle: "Месечно присуство мајстора "+majstor.ime+" за месец "+req.params.mesec,
							    majstor: majstor,
							    checkIns: checkIns,
							    ucinci: ucinci,
							    dodele: dodele,
							    month: req.params.mesec.split(".")[0],
							    year: req.params.mesec.split(".")[1],
							    user: req.session.user
							  });
							})
							.catch((error)=>{
								logError(error);
								res.send("Greska 8");
							})
							
						}else{
							pomocniciDB.find({uniqueId:req.params.majstor}).toArray()
							.then((pomocnici)=>{
								if(pomocnici.length>0){
									var majstor = pomocnici[0];
									res.render("mesecnoPrisustvo",{
								    pageTitle: "Месечно присуство мајстора "+majstor.ime+" за месец "+req.params.mesec,
								    majstor: majstor,
								    checkIns: checkIns,
								    ucinci: [],
								    dodele: dodele,
								    month: req.params.mesec.split(".")[0],
								    year: req.params.mesec.split(".")[1],
								    user: req.session.user
								  });
								}else{
									res.send("Neposotjeci majstor");
								}
							})
							.catch((error)=>{
								logError(error);
								res.send("Greska 3")	
							})
						}
					})
					.catch((error)=>{
						logError(error);
						res.send("Greska 2")
					})
			})
			.catch((error)=>{
				logError(error);
				res.send("Greska 7")
			})
				
		})
		.catch((error)=>{
			logError(error);
			res.send("Greska")
		})
			
		
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});*/

server.get('/mesecnoPrisustvo/:mesec/:majstor', async (req, res)=> {
	if(req.session.user){
		//console.log({uniqueId:req.params.majstor,month:req.params.mesec.split(".")[0],year:req.params.mesec.split(".")[1]})
		checkInMajstoraDB.find({uniqueId:req.params.majstor,month:req.params.mesec.split(".")[0],year:{$in:[req.params.mesec.split(".")[1],Number(req.params.mesec.split(".")[1])]}}).toArray()
		.then((checkIns)=>{
			opomeneDB.find({uniqueId:req.params.majstor,month:req.params.mesec.split(".")[0],year:{$in:[req.params.mesec.split(".")[1],Number(req.params.mesec.split(".")[1])]}}).toArray()
			.then((opomene)=>{
				if(req.params.majstor.includes("@")){
					usersDB.find({email:req.params.majstor}).toArray()
					.then((users)=>{
						if(users.length>0){
							users[0].ime = users[0].name;
							res.render("mesecnoPrisustvo",{
						    pageTitle: "Месечно присуство мајстора "+users[0].ime+" за месец "+req.params.mesec,
						    majstor: users[0],
						    checkIns: checkIns,
						    opomene: 	opomene,
						    month: req.params.mesec.split(".")[0],
						    year: req.params.mesec.split(".")[1],
						    user: req.session.user
						  });
						}else{
							res.send("Nepostojeci radnik")
						}
					})
					.catch((error)=>{
						logError(error);
						res.send("Greska 4");
					})
				}else{
					majstoriDB.find({uniqueId:req.params.majstor}).toArray()
					.then((majstori)=>{
						pomocniciDB.find({uniqueId:req.params.majstor}).toArray()
						.then((pomocnici)=>{
							if(majstori.length>0 || pomocnici.length>0){
								res.render("mesecnoPrisustvo",{
							    pageTitle: `Месечно присуство мајстора ${majstori.length > 0 ? majstori[0].ime : pomocnici.length > 0 ? pomocnici[0].ime : 'Непостојећи'} за месец ${req.params.mesec}`,
							    majstor: majstori.length>0 ? majstori[0] : pomocnici.length>0 ? pomocnici[0] : {},
							    checkIns: checkIns,
						    	opomene: 	opomene,
							    month: req.params.mesec.split(".")[0],
							    year: req.params.mesec.split(".")[1],
							    user: req.session.user
							  });
							}else{
								res.send("Nepostojeci radnik")
							}
						})
						.catch((error)=>{
							logError(error);
							res.send("Greska 3");
						})
					})
					.catch((error)=>{
						logError(error);
						res.send("Greska 2");
					})
				}
			})
			.catch((error)=>{
				logError(error);
				res.send("Greska 1");
			})
		})
		.catch((error)=>{
			logError(error);
			res.send("Greska 0");
		})
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/majstor/nalozi', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==60){
			var today = new Date();
			today.setDate(today.getDate());
			try{
				var today = new Date();
				today.setDate(today.getDate());
				var nalozi = await dodeljivaniNaloziDB.find({majstor:req.session.user.uniqueId,"datumRadova":getDateAsStringForInputObject(today)}).toArray();
				var brojeviNaloga = [];
				for(var i=0;i<nalozi.length;i++){
					if(brojeviNaloga.indexOf(nalozi[i].nalog)<0){
						brojeviNaloga.push(nalozi[i].nalog);
					}
				}
				var nalozi2 = await naloziDB.find({broj:{$in:brojeviNaloga}}).toArray();
				for(var i=0;i<nalozi.length;i++){
					nalozi[i].izvestaji = [];
					for(var j=0;j<nalozi2.length;j++){
						if(nalozi2[j].broj==nalozi[i].nalog){
							nalozi[i].opis = nalozi2[j].opis;
							nalozi[i].zahtevalac = nalozi2[j].zahtevalac;
						}
					}
				}
				var izvestaji = await izvestajiDB.find({nalog:{$in:brojeviNaloga}}).toArray();
				for(var i=0;i<nalozi.length;i++){
					for(var j=0;j<izvestaji.length;j++){
						if(izvestaji[j].nalog==nalozi[i].nalog){
							nalozi[i].izvestaji.push(izvestaji[j]);
						}
					}
				}
				res.render("majstor/nalozi",{
					pageTitle: "Данашњи налози",
					user: req.session.user,
					nalozi: nalozi
				});
			}catch(err){
				logError(error);
				res.render("message",{
          pageTitle: "Грешка",
          user: req.session.user,
          message: "<div class=\"text\">Грешка у бази података 6690.</div>"
        });
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	} 
});

server.get('/majstor/nalog/:broj', async (req, res) => {
    if (!req.session.user) {
       return res.redirect("/login?url=" + encodeURIComponent(req.url));
    }

    if (Number(req.session.user.role) !== 60) {
      return res.render("message", {
          pageTitle: "Greska",
          user: req.session.user,
          message: "<div class=\"text\">Vas nalog nije ovlascen da vidi ovu stranicu.</div>"
      });
    }
 
    try {
        const nalozi = await naloziDB.find({ broj: req.params.broj }).toArray();
        if (nalozi.length === 0) {
            return res.render("message", {
                pageTitle: "Greska",
                user: req.session.user,
                message: "<div class=\"text\">Nepostojeci nalog</div>"
            });
        }

        const nalog = nalozi[0];

        /*if (nalog.majstor !== req.session.user.uniqueId) {
            return res.render("message", {
                pageTitle: "Greska",
                user: req.session.user,
                message: "<div class=\"text\">Nalog nije dodeljen vama.</div>"
            });
        }*/

        /*if (["Spreman za fakturisanje", "Nalog u Stambenom", "Fakturisan"].includes(nalog.statusNaloga)) {
            return res.render("message", {
                pageTitle: "Greska",
                user: req.session.user,
                message: "<div class=\"text\">Nalog je u procesu obrade od strane administracije.</div>"
            });
        }*/

        const izvestaji = await izvestajiDB.find({ nalog: req.params.broj }).toArray();
        var dodele = await dodeljivaniNaloziDB.find({nalog:req.params.broj,datumRadova:getDateAsStringForInputObject(new Date()),majstor:req.session.user.uniqueId}).toArray();

        res.render("majstor/nalog", {
            pageTitle: "Nalog broj " + nalog.broj,
            user: req.session.user,
            izvestaji: izvestaji,
            dodele: dodele,
            nalog: nalog
        });

    } catch (error) {
        logError(error);
        return res.render("message", {
            pageTitle: "Programska greska",
            user: req.session.user,
            message: "<div class=\"text\">Greska u bazi podataka.</div>"
        });
    }
});

server.get('/majstor/pravilnik', async (req, res) => {
    if (!req.session.user) {
       return res.redirect("/login?url=" + encodeURIComponent(req.url));
    }

    if (Number(req.session.user.role) !== 60) {
      return res.render("message", {
          pageTitle: "Greska",
          user: req.session.user,
          message: "<div class=\"text\">Vas nalog nije ovlascen da vidi ovu stranicu.</div>"
      });
    }

    res.render("majstor/pravilnik", {
			pageTitle: "Pravilnik",
			user: req.session.user,
    });
});


server.get('/majstor/mesec', async (req, res)=> {
	res.redirect("/majstor/mesec/"+eval(new Date().getMonth()+1).toString().padStart(2,"0")+"."+new Date().getFullYear())
});

server.get('/majstor/mesec/:datum', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==60){
			try{
				var today = new Date();
				var izvestaji = await dnevniIzvestajiDB.find({majstor:req.session.user.uniqueId,date:{$regex:req.params.datum.split(".")[1]+"-"+req.params.datum.split(".")[0]}}).toArray();
				//var izvestaji = await dnevniIzvestajiDB.find({majstor:req.session.user.uniqueId,date: { $gt: "2025-10-14" }}).toArray();
				var checkIns = await checkInMajstoraDB.find({uniqueId:req.session.user.uniqueId,month:{$in:[eval(today.getMonth()+1).toString().padStart(2,"0"),eval(today.getMonth()+1)]},date:{$in:[today.getDate().toString().padStart(2,"0"),today.getDate()]},year:today.getFullYear()}).toArray()
				var brojeviNaloga = [];
				for(var i=0;i<izvestaji.length;i++){
					for(var j=0;j<izvestaji[i].nalozi.length;j++){
						brojeviNaloga.push(izvestaji[i].nalozi[j].broj)
					}
				}
				var nalozi = await naloziDB.find({broj:{$in:brojeviNaloga}}).toArray();
				for(var i=0;i<izvestaji.length;i++){
					for(var j=0;j<izvestaji[i].nalozi.length;j++){
						izvestaji[i].nalozi[j].iznosNaloga = 0;
						for(var k=0;k<nalozi.length;k++){
							if(nalozi[k].broj==izvestaji[i].nalozi[j].broj){
								izvestaji[i].nalozi[j].iznosNaloga = parseFloat(nalozi[k].ukupanIznos)
							}
						}
					}
				}
				res.render("majstor/majstorMesec",{
					user: req.session.user,
					pageTitle: "Pregled za "+req.params.datum,
					datum: req.params.datum,
					checkIns: checkIns,
					today: getDateAsStringForInputObject(today),
					izvestaji: izvestaji
				});

			}catch(err){
				logError(err)
				res.render("message",{
          pageTitle: "Грешка",
          user: req.session.user,
          message: "<div class=\"text\">Грешка у бази података 12138.</div>"
        });
			}
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/simulator', async (req, res)=> {
	res.render("simulator",{
		pageTitle: "Simulator"
	});
});

server.post('/izvestaj-majstora', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==60){
				uploadSlika(req, res, async function (error) {
			    if (error) {
			      logError(error);
			      return res.render("message",{pageTitle: "Грешка",message: "<div class=\"text\">Дошло је до грешке приликом качења слика.</div>",user: req.session.user});
			    }
			    
			    try{
			    	var nalogJson = JSON.parse(req.body.json);
				    var izvestajJson = {};
				    izvestajJson.uniqueId 	=	new Date().getTime() +"--"+generateId(5);
				    izvestajJson.nalog		=	nalogJson.broj;
				    izvestajJson.datetime 	=	new Date().getTime();
				    izvestajJson.datum		=	getDateAsStringForDisplay(new Date(Number(izvestajJson.datetime)));
				    izvestajJson.izvestaj	=	nalogJson.izvestaj;
				    izvestajJson.user 		=	req.session.user;
				    izvestajJson.photos		=	[];
				    //izvestajJson.signature = nalogJson.signature ? nalogJson.signature : [];
				    for(var i=0;i<req.files.length;i++){
				    	izvestajJson.photos.push(req.files[i].transforms[0].location)
				    }
			    	await izvestajiDB.insertOne(izvestajJson)
						var nalozi = await naloziDB.find({broj:nalogJson.broj.toString()}).toArray();
						var nalog = nalozi[0]
						io.emit(
							"notification",
							"noviKomentar",
							"<div class=\"title\">Komentar majstora</div>"+
							 "<div class=\"text\">"+
							  "<a href=\"/nalog/"+nalogJson.broj+"\" target=\"blank\">"+nalogJson.broj+"</a> -"+ 
							  "<span class=\"adresa\">"+nalog.adresa+"</span> - "+
							  "<span class=\"radnaJedinica\">"+nalog.radnaJedinica+"</span>"+
							 "</div>",
							nalog.radnaJedinica
						);
						res.redirect("/majstor/nalog/"+nalogJson.broj);
			    }catch(err){
			    	logError(err);
			    	res.render("message",{
		          pageTitle: "Грешка",
		          user: req.session.user,
		          message: "<div class=\"text\">Грешка у бази података 12520.</div>"
		        });
			    }
			    
				});
			
		}else{
			res.send("Nije definisan nivo korisnika");
		}
	}else{
		res.redirect("/login");
	}
});

server.post('/statusOdMajstora', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==60){
			var statusCode = req.body.code;
			var uniqueId = req.body.statusid;
			var currentDate = new Date();
			var setObj = false;
			if(Number(statusCode)==0){
				setObj	=	{ $set: {
					odlazak: {
						datetime: new Date().getTime(),
				    datum: getDateAsStringForDisplay(new Date())
					}
				}};
			}else if(Number(statusCode)==1){
				setObj	=	{ $set: {
					dolazak: {
						datetime: new Date().getTime(),
				    datum: getDateAsStringForDisplay(new Date())
					}
				}};
			}else if(Number(statusCode)==2){
				setObj	=	{ $set: {
					zavrsetak: {
						datetime: new Date().getTime(),
				    datum: getDateAsStringForDisplay(new Date())
					}
				}};
			}
			if(setObj){
				dodeljivaniNaloziDB.updateOne({uniqueId:uniqueId},setObj)
				.then((dbResponse)=>{
					res.redirect("/majstor/nalozi?openmap=1")
				})
				.catch((error)=>{
					logError(error);
					res.send("Greska u bazi podataka");
				})
			}else{
				res.send("Greska")
			}
		}else{
			res.send("Nije definisan nivo korisnika");
		}
	}else{
		res.redirect("/login");
	}
});




server.get('/magacin/ekipe', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==25){
			var today = new Date();
			var yesterday = new Date();
			yesterday.setDate(today.getDate()-1);
			var date = new Date();
			var year = date.getFullYear();
			var month = eval(date.getMonth()+1).toString().length>1 ? eval(date.getMonth()+1).toString() : "0" + eval(date.getMonth()+1);  
			var date = date.getDate().toString().length>1 ? date.getDate() : "0" + date.getDate(); 

			pomocniciDB.find({}).toArray()
			.then((pomocnici)=>{
				for(var i=0;i<pomocnici.length;i++){
					if(!pomocnici[i].aktivan){
						pomocnici.splice(i,1);
						i--
					}
				}
				majstoriDB.find({}).toArray()
				.then((majstori)=>{
					for(var i=0;i<majstori.length;i++){
						if(!majstori[i].aktivan || podizvodjaci.indexOf(majstori[i].uniqueId)>=0){
							majstori.splice(i,1);
							i--
						}
					}
					navigacijaInfoDB.find({}).toArray()
					.then((vozila)=>{
						checkInMajstoraDB.find({year:year,month:month,date:date}).toArray()
						.then((checkIns)=>{
							ekipeDB.find({"datum.datum":getDateAsStringForDisplay(today)}).toArray()
							.then((ekipe)=>{
								if(ekipe.length==0){
									/*today.setDate(today.getDate()-1)
									ekipeDB.find({"datum.datum":getDateAsStringForDisplay(today)}).toArray()
									.then((ekipeJuce)=>{
										//console.log(ekipeJuce)
										res.render("magacioner/ekipe",{
											pageTitle: "Екипе",
											user: req.session.user,
											pomocnici: pomocnici,
											vozila: vozila,
											majstori: majstori,
											checkIns: checkIns,
											ekipe: ekipeJuce[ekipeJuce.length-1]
										});
									})
									.catch((error)=>{
										logError(error);
										res.render("message",{
						          pageTitle: "Грешка",
						          user: req.session.user,
						          message: "<div class=\"text\">Грешка у бази података 7622.</div>"
						        });
									})*/
									//today.setDate(today.getDate()-1)
									ekipeDB.find({}).toArray()
									.then((ekipeJuce)=>{
										//console.log(ekipeJuce)
										res.render("magacioner/ekipe",{
											pageTitle: "Екипе",
											user: req.session.user,
											pomocnici: pomocnici,
											vozila: vozila,
											majstori: majstori,
											checkIns: checkIns,
											ekipe: ekipeJuce[ekipeJuce.length-1]
										});
									})
									.catch((error)=>{
										logError(error);
										res.render("message",{
						          pageTitle: "Грешка",
						          user: req.session.user,
						          message: "<div class=\"text\">Грешка у бази података 7622.</div>"
						        });
									})
								}else{
									res.render("magacioner/ekipe",{
										pageTitle: "Екипе",
										user: req.session.user,
										pomocnici: pomocnici,
										vozila: vozila,
										majstori: majstori,
										checkIns: checkIns,
										ekipe: ekipe[ekipe.length-1]
									});
								}
								
							})
							.catch((error)=>{
								logError(error);
								res.render("message",{
				          pageTitle: "Грешка",
				          user: req.session.user,
				          message: "<div class=\"text\">Грешка у бази података 7622.</div>"
				        });
							})
							
						})
						.catch((error)=>{
							logError(error);
							res.render("message",{
			          pageTitle: "Грешка",
			          user: req.session.user,
			          message: "<div class=\"text\">Грешка у бази података 7622.</div>"
			        });
						})
						
					})
					.catch((error)=>{
						logError(error);
						res.render("message",{
		          pageTitle: "Грешка",
		          user: req.session.user,
		          message: "<div class=\"text\">Грешка у бази података 7622.</div>"
		        });
					})
				})
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
          pageTitle: "Грешка",
          user: req.session.user,
          message: "<div class=\"text\">Грешка у бази података 7622.</div>"
        });	
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	} 
});

server.post('/ekipe', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==25){
			var json = {}
			json.prisustvo = JSON.parse(req.body.json);
			json.datum = {};
			json.datum.datum = getDateAsStringForDisplay(new Date());
			json.datum.datetime = new Date().getTime();
			json.user = req.session.user;
			json.uniqueId = generateId(6) + "--" + new Date().getTime();
			ekipeDB.find({"datum.datum":getDateAsStringForDisplay(new Date())}).toArray()
			.then((prisustva)=>{
				if(prisustva.length==0){
					ekipeDB.insertOne(json)
					.then((dbResponse)=>{
						res.redirect("/")
						io.emit("ekipeStigle",json);
					})
					.catch((error)=>{
						logError(error)
						res.render("message",{
		          pageTitle: "Грешка",
		          user: req.session.user,
		          message: "<div class=\"text\">Грешка у бази података 7725.</div>"
		        });
					})
				}else{
					ekipeDB.replaceOne({uniqueId:prisustva[0].uniqueId},json)
					.then((dbResponse)=>{
						res.redirect("/");
						io.emit("ekipeStigle",json);
					})
					.catch((error)=>{
						logError(error)
						res.render("message",{
		          pageTitle: "Грешка",
		          user: req.session.user,
		          message: "<div class=\"text\">Грешка у бази података 7740.</div>"
		        });
					})
				}
			})
			.catch((error)=>{
				logError(error)
				res.render("message",{
          pageTitle: "Грешка",
          user: req.session.user,
          message: "<div class=\"text\">Грешка у бази података 7739.</div>"
        });
			})
		}else{
			res.send("Nije definisan nivo korisnika");
		}
	}else{
		res.redirect("/login");
	}
});

server.get('/magacin/vozila', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==25){
			navigacijaInfoDB.find({}).toArray()
			.then((vozila)=>{
				majstoriDB.find({}).toArray()
				.then((majstori)=>{
					res.render("magacioner/vozila",{
						pageTitle: "Возила",
						user: req.session.user,
						vozila: vozila,
						majstori: majstori
					});
				})
			})
			.catch((error)=>{
				logError(error);
				res.render("message",{
          pageTitle: "Грешка",
          user: req.session.user,
          message: "<div class=\"text\">Грешка у бази података 7622.</div>"
        });	
			})
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/magacioner/tabla', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50 || Number(req.session.user.role)==25){
			try{
				var yesterday = new Date();
				yesterday.setDate(yesterday.getDate()-1);
				var reversi = await magacinReversiDB.find({datum:getDateAsStringForDisplay(yesterday)}).toArray();
				var validiraniNalozi = await naloziDB.find({"prijemnica.datum.datum":{$regex:eval(yesterday.getMonth()+1).toString().padStart(2,"0")+"."+yesterday.getFullYear()}}).toArray();
				var otvoreniNalozi = await naloziDB.find({statusNaloga:{$nin:["Završeno","Nalog u Stambenom","Fakturisan","Spreman za fakturisanje","Storniran"]}}).toArray();
			
				var naloziZaReverse = [];
				for(var i=0;i<reversi.length;i++){
						naloziZaReverse.push(reversi[i].nalog)
				}
				var reversNalozi = await naloziDB.find({broj:{$in:naloziZaReverse}}).toArray();

				for(var i=0;i<reversi.length;i++){
					reversi[i].radnaJedinica = "Treca lica";
					for(var j=0;j<reversNalozi.length;j++){
						if(reversi[i].nalog==reversNalozi[j].broj){
							reversi[i].radnaJedinica = reversNalozi[j].radnaJedinica
						}
					}
				}

				var json = {};
				json.zameneIstok = 0;
				json.zameneZapad = 0;
				json.rovoviIstok = 0;
				json.rovoviZapad = 0;
				json.finalizacijaIstok = 0;
				json.finalizacijaZapad = 0;
				json.reklamacijeIstok = 0;
				json.reklamacijeZapad = 0;
				json.kasnjenjeIstok = 0;
				json.kasnjenjeZapad = 0;

				for(var i=0;i<reversi.length;i++){
					if(reversi[i].tip=="Zamena" || reversi[i].tip=="PromenaTE"){
						if(istok.indexOf(reversi[i].radnaJedinica)>=0){
							json.zameneIstok++;
						}else if(zapad.indexOf(reversi[i].radnaJedinica)>=0){
							json.zameneZapad++;
						}
					}else if(reversi[i].tip=="Reklamacija"){
						if(istok.indexOf(reversi[i].radnaJedinica)>=0){
							json.reklamacijeIstok++;
						}else if(zapad.indexOf(reversi[i].radnaJedinica)>=0){
							json.reklamacijeZapad++;
						}
					}else{
						console.log(reversi[i].tip)
					}
				}

				var rovoviBrojeviNaloga = [];
				var rovNalozi = [];
				for(var i=0;i<otvoreniNalozi.length;i++){
					if(otvoreniNalozi[i].statusNaloga=="Kopanje" && rovoviBrojeviNaloga.indexOf(otvoreniNalozi[i])<0){
						rovoviBrojeviNaloga.push(otvoreniNalozi[i].broj);
						rovNalozi.push(otvoreniNalozi[i])
					}
				}
				
				for(var i=0;i<validiraniNalozi.length;i++){
					if(rovoviBrojeviNaloga.indexOf(validiraniNalozi[i])<0){
						var kopanja = ['80.03.01.020','80.03.01.019','80.03.01.001','80.03.01.002','80.03.01.003','80.03.01.004','80.03.01.005','80.03.01.006'];
						for(var j=0;j<validiraniNalozi[i].obracun.length;j++){
							
							if(kopanja.indexOf(validiraniNalozi[i].obracun[j].code)>=0 &&  rovoviBrojeviNaloga.indexOf(validiraniNalozi[i].broj)<0){
								rovNalozi.push(validiraniNalozi[i].broj)
								rovoviBrojeviNaloga.push(validiraniNalozi[i]);
								break;
								
							}
						}
					}
				}

				for(var i=0;i<rovNalozi.length;i++){
					if(istok.indexOf(rovNalozi[i].radnaJedinica)>=0){
						json.rovoviIstok++;
					}else if(zapad.indexOf(rovNalozi[i].radnaJedinica)>=0){
						json.rovoviZapad++;
					}
				}

				for(var i=0;i<otvoreniNalozi.length;i++){
					if(otvoreniNalozi[i].statusNaloga=="Finalizacija" || otvoreniNalozi[i].statusNaloga=="Zakazana finalizacija"){
						if(istok.indexOf(otvoreniNalozi[i].radnaJedinica)>=0){
							json.finalizacijaIstok++;
						}else if(zapad.indexOf(otvoreniNalozi[i].radnaJedinica)>=0){
							json.finalizacijaZapad++;
						}
					}
				}

				for(var i=0;i<otvoreniNalozi.length;i++){
					var today = new Date();
					var nalogTime = otvoreniNalozi[i].datum.datetime;
					if( ((today.getTime() - nalogTime)/1000/60/60)>24 ){
						if(istok.indexOf(otvoreniNalozi[i].radnaJedinica)>=0){
							json.kasnjenjeIstok++;
						}else if(zapad.indexOf(otvoreniNalozi[i].radnaJedinica)>=0){
							json.kasnjenjeZapad++;
						}
					}
					
				}


				res.render("magacioner/tabla",{
          pageTitle: "Табла",
          user: req.session.user,
          reversi: reversi,
          json: json
        });
			}catch(error){
				logError(error);
				res.render("message",{
          pageTitle: "Грешка",
          user: req.session.user,
          message: "<div class=\"text\">Грешка у бази података 7622.</div>"
        });	
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	}
});

server.get('/magacioner/jednonedeljnaPotrosnja', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50){
			try{
				const startDate = new Date();
			  const chunks = [];

			  for (let w = 0; w < 1; w++) {
			    const chunk = {};
			    chunk.dates = [];
			    for (let d = 0; d < 7; d++) {
			      const date = new Date(startDate);
			      date.setDate(startDate.getDate() - (w * 14 + d));
			      chunk.dates.push(getDateAsStringForDisplay(date)); // format YYYY-MM-DD
			    }
			    chunks.push(chunk);
			  }
			  var proizvodi = await proizvodiDB.find({}).toArray();
			  for(var i=0;i<chunks.length;i++){
			  	var reversi = await magacinReversiDB.find({datum:{$in:chunks[i].dates}}).toArray()
			  	chunks[i].reversi = JSON.parse(JSON.stringify(reversi));
			  	chunks[i].spojenaPotrosnja = [];
			  	for(var j=0;j<chunks[i].reversi.length;j++){
			  		for(var k=0;k<chunks[i].reversi[j].zaduzenje.length;k++){
			  			chunks[i].reversi[j].zaduzenje[k].code = "0";
			  			for(var l=0;l<proizvodi.length;l++){
			  				if(chunks[i].reversi[j].zaduzenje[k].uniqueId==proizvodi[l].uniqueId){
			  					chunks[i].reversi[j].zaduzenje[k].code = proizvodi[l].code;
			  				}
			  			}

			  			var proizvodIndex = -1;
				  		for(var l=0;l<chunks[i].spojenaPotrosnja.length;l++){
				  			if(chunks[i].reversi[j].zaduzenje[k].uniqueId==chunks[i].spojenaPotrosnja[l].uniqueId){
				  				proizvodIndex = l;
				  				break;
				  			}
				  		}
				  		var uzeto = isNaN(parseFloat(chunks[i].reversi[j].zaduzenje[k].quantity)) ? 0 : parseFloat(chunks[i].reversi[j].zaduzenje[k].quantity);
				  		var vraceno = isNaN(parseFloat(chunks[i].reversi[j].zaduzenje[k].quantity2)) ? 0 : parseFloat(chunks[i].reversi[j].zaduzenje[k].quantity2);
				  		
				  		var utroseno = uzeto - vraceno;
				  		
				  		if(proizvodIndex==-1){
				  			chunks[i].spojenaPotrosnja.push({uniqueId:chunks[i].reversi[j].zaduzenje[k].uniqueId,code:chunks[i].reversi[j].zaduzenje[k].code,utroseno:utroseno});
				  		}else{
				  			chunks[i].spojenaPotrosnja[proizvodIndex].utroseno = chunks[i].spojenaPotrosnja[proizvodIndex].utroseno + utroseno;
				  		}

				  		
			  		}
			  	}
			  }

			  for(var i=0;i<chunks.length;i++){
			  	chunks[i].spojenaPotrosnja.sort((a, b) => a.code.localeCompare(b.code));
			  }
			  
				res.render("magacioner/dvonedeljnaPotrosnja",{
					pageTitle: "Утрошено у последњих 7 дана",
					user: req.session.user,
					potrosnja: chunks,
					proizvodi: proizvodi
				});

			}catch(error){
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података.</div>"
				});
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	} 
});

server.get('/magacioner/dvonedeljnaPotrosnja', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50){
			try{
				const startDate = new Date();
			  const chunks = [];

			  for (let w = 0; w < 4; w++) {
			    const chunk = {};
			    chunk.dates = [];
			    for (let d = 0; d < 14; d++) {
			      const date = new Date(startDate);
			      date.setDate(startDate.getDate() - (w * 14 + d));
			      chunk.dates.push(getDateAsStringForDisplay(date)); // format YYYY-MM-DD
			    }
			    chunks.push(chunk);
			  }
			  var proizvodi = await proizvodiDB.find({}).toArray();
			  for(var i=0;i<chunks.length;i++){
			  	var reversi = await magacinReversiDB.find({datum:{$in:chunks[i].dates}}).toArray()
			  	chunks[i].reversi = JSON.parse(JSON.stringify(reversi));
			  	chunks[i].spojenaPotrosnja = [];
			  	for(var j=0;j<chunks[i].reversi.length;j++){
			  		for(var k=0;k<chunks[i].reversi[j].zaduzenje.length;k++){
			  			chunks[i].reversi[j].zaduzenje[k].code = "0";
			  			for(var l=0;l<proizvodi.length;l++){
			  				if(chunks[i].reversi[j].zaduzenje[k].uniqueId==proizvodi[l].uniqueId){
			  					chunks[i].reversi[j].zaduzenje[k].code = proizvodi[l].code;
			  				}
			  			}

			  			var proizvodIndex = -1;
				  		for(var l=0;l<chunks[i].spojenaPotrosnja.length;l++){
				  			if(chunks[i].reversi[j].zaduzenje[k].uniqueId==chunks[i].spojenaPotrosnja[l].uniqueId){
				  				proizvodIndex = l;
				  				break;
				  			}
				  		}
				  		var uzeto = isNaN(parseFloat(chunks[i].reversi[j].zaduzenje[k].quantity)) ? 0 : parseFloat(chunks[i].reversi[j].zaduzenje[k].quantity);
				  		var vraceno = isNaN(parseFloat(chunks[i].reversi[j].zaduzenje[k].quantity2)) ? 0 : parseFloat(chunks[i].reversi[j].zaduzenje[k].quantity2);
				  		
				  		var utroseno = uzeto - vraceno;
				  		
				  		if(proizvodIndex==-1){
				  			chunks[i].spojenaPotrosnja.push({uniqueId:chunks[i].reversi[j].zaduzenje[k].uniqueId,code:chunks[i].reversi[j].zaduzenje[k].code,utroseno:utroseno});
				  		}else{
				  			chunks[i].spojenaPotrosnja[proizvodIndex].utroseno = chunks[i].spojenaPotrosnja[proizvodIndex].utroseno + utroseno;
				  		}

				  		
			  		}
			  	}
			  }

			  for(var i=0;i<chunks.length;i++){
			  	chunks[i].spojenaPotrosnja.sort((a, b) => a.code.localeCompare(b.code));
			  }
			  
				res.render("magacioner/dvonedeljnaPotrosnja",{
					pageTitle: "Двонедељна потрошња материјала",
					user: req.session.user,
					potrosnja: chunks,
					proizvodi: proizvodi
				});

			}catch(error){
				logError(error);
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података.</div>"
				});
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	} 
});

server.get('/magacioner/jucerasnjiMaterijal', async (req, res)=> {
	if(req.session.user){
		if(Number(req.session.user.role)==50){
			try{
				var yesterday = new Date();
				yesterday.setDate(yesterday.getDate()-1);
				var proizvodi = await proizvodiDB.find({}).toArray();
				var reversi = await magacinReversiDB.find({datum:getDateAsStringForDisplay(yesterday)}).toArray();
				var majstori = await majstoriDB.find({}).toArray();
				var stavke = [];
				for(var i=0;i<reversi.length;i++){
					for(var j=0;j<reversi[i].zaduzenje.length;j++){
						var indexStavke = -1;
						for(var k=0;k<stavke.length;k++){
							if(stavke[k].uniqueId==reversi[i].zaduzenje[j].uniqueId){
								indexStavke = k;
								break;
							}
						}
						if(indexStavke>=0){
							stavke[indexStavke].kolicina += parseFloat(reversi[i].zaduzenje[j].quantity);
						}else{
							var stavkaJson = {};
							stavkaJson.uniqueId = reversi[i].zaduzenje[j].uniqueId;
							stavkaJson.kolicina = parseFloat(reversi[i].zaduzenje[j].quantity);
							stavke.push(stavkaJson);
							//console.log(stavke)
						}

					}
				}

				for(var i=0;i<stavke.length;i++){
					for(var j=0;j<proizvodi.length;j++){
						if(stavke[i].uniqueId==proizvodi[j].uniqueId){
							stavke[i].naziv = proizvodi[j].name;
						}
					}
				}



				//console.log(stavke);
				res.render("magacioner/jucersanjeStavke",{
					pageTitle:"Јучерашње ставке",
					user: req.session.user,
					stavke: stavke
				})
			}catch(err){
				logError(err)
				res.render("message",{
					pageTitle: "Програмска грешка",
					user: req.session.user,
					message: "<div class=\"text\">Грешка у бази података 12368.</div>"
				});
			}
			
		}else{
			res.render("message",{
				pageTitle: "Грешка",
				user: req.session.user,
				message: "<div class=\"text\">Ваш налог није овлашћен да види ову страницу.</div>"
			});
		}
	}else{
		res.redirect("/login?url="+encodeURIComponent(req.url));
	} 
});

server.post('/nalozi/:stringdata',async (req,res)=>{
	var receivedString	=	req.params.stringdata;
	var naloziArray		=	receivedString.split("_");
	naloziDB.find({broj:{$in:naloziArray}}).toArray()
	.then((nalozi)=>{
		var sendString = "ODGOVOR#";
		for(var i=0;i<naloziArray.length;i++){
			var iznosNaloga = "0";
			for(var j=0;j<nalozi.length;j++){
				if(naloziArray[i]==nalozi[j].broj){
					iznosNaloga = nalozi[j].ukupanIznos;
					break;
				}
			}
			sendString 	=	sendString + iznosNaloga + ":";
		}
		sendString = sendString.substring(0,sendString.length-1)
		res.send(sendString);
	})
	.catch((error)=>{
		console.log(error);
		res.send("Greska u bazi podataka");
	})
});

server.post('/statusi/:stringdata',async (req,res)=>{
	var receivedString	=	req.params.stringdata;
	var naloziArray		=	receivedString.split("_");
	naloziDB.find({broj:{$in:naloziArray}}).toArray()
	.then((nalozi)=>{
		var sendString = "ODGOVOR#";
		for(var i=0;i<naloziArray.length;i++){
			var iznosNaloga = "0";
			for(var j=0;j<nalozi.length;j++){
				if(naloziArray[i]==nalozi[j].broj){
					iznosNaloga = nalozi[j].statusNaloga;
					break;
				}
			}
			sendString 	=	sendString + iznosNaloga + ":";
		}
		sendString = sendString.substring(0,sendString.length-1)
		res.send(sendString);
	})
	.catch((error)=>{
		console.log(error);
		res.send("Greska u bazi podataka");
	})
});

server.get('/majstorCheckIn/:servertoken/:tagId',async (req,res)=>{
	if(req.params.servertoken==process.env.servertoken){
		var date = new Date();
		date = new Date(date.getTime())
		var year = date.getFullYear();
		var datetime = date.getTime();
		var minutes = date.getMinutes().toString().length>1 ? date.getMinutes() : "0" + date.getMinutes(); 
		var hours = date.getHours().toString().length>1 ? date.getHours() : "0" + date.getHours(); 
		var month = eval(date.getMonth()+1).toString().length>1 ? eval(date.getMonth()+1).toString() : "0" + eval(date.getMonth()+1);  
		var date = date.getDate().toString().length>1 ? date.getDate() : "0" + date.getDate(); 
		var vreme = date +"."+month+"."+year+" <i>"+hours+":"+minutes+"</i>";
		majstoriDB.find({brojKartice:Number(req.params.tagId)}).toArray()
		.then((majstori)=>{
			if(majstori.length>0){
				var json = {};
				json.uniqueId = majstori[0].uniqueId;
				json.brojKartice = majstori[0].brojKartice;
				json.datetime = datetime;
				json.month = month;
				json.date = date;
				json.year = year;
				json.timestamp = hours+":"+minutes;
				checkInMajstoraDB.insertOne(json)
				.then((dbResponse)=>{
					io.emit("majstorCheckedIn",json)
					res.render("majstorCheckedIn",{
						pageTitle: "Успешно чекирање",
						message: "САМО ГАС!",
						majstor: majstori[0],
						kartica: req.params.tagId,
						vreme: vreme,
						majstorType: 1
					})
				})
				.catch((error)=>{
					logError(error)
					res.render("messageNotLoggedIn",{
						pageTitle: "Грешка",
						message: "<div class=\"text\">Greska u bazi podataka</div>"
					});
				})
				
			}else{
				pomocniciDB.find({brojKartice:Number(req.params.tagId)}).toArray()
				.then((pomocnici)=>{
					if(pomocnici.length>0){
						var json = {};
						json.uniqueId = pomocnici[0].uniqueId;
						json.brojKartice = pomocnici[0].brojKartice;
						json.datetime = datetime;
						json.month = month;
						json.date = date;
						json.year = year;
						json.timestamp = hours+":"+minutes;
						checkInMajstoraDB.insertOne(json)
						.then((dbResponse)=>{
							io.emit("majstorCheckedIn",json)
							res.render("majstorCheckedIn",{
								pageTitle: "Успешно чекирањe",
								message: "САМО ГАС!",
								majstor: pomocnici[0],
								kartica: req.params.tagId,
								vreme: vreme,
								majstorType: 0
							});
						})
						.catch((error)=>{
							logError(error)
							res.render("messageNotLoggedIn",{
								pageTitle: "Грешка",
								message: "<div class=\"text\">Greska u bazi podataka</div>"
							});
						})
						
					}else{
						usersDB.find({brojKartice:Number(req.params.tagId)}).toArray()
						.then((users)=>{
							if(users.length>0){
								var json = {};
								json.uniqueId = users[0].email;
								json.brojKartice = users[0].brojKartice;
								json.datetime = datetime;
								json.month = month;
								json.date = date;
								json.year = year;
								json.timestamp = hours+":"+minutes;
								checkInMajstoraDB.insertOne(json)
								.then((dbResponse)=>{
									io.emit("majstorCheckedIn",json)
									res.render("majstorCheckedIn",{
										pageTitle: "Успешно чекирањe",
										message: "САМО ГАС!",
										majstor: users[0],
										kartica: req.params.tagId,
										vreme: vreme,
										majstorType: 2
									});
								})
								.catch((error)=>{
									logError(error)
									res.render("messageNotLoggedIn",{
										pageTitle: "Грешка",
										message: "<div class=\"text\">Greska u bazi podataka</div>"
									});
								})
								
							}else{
								res.render("majstorCheckedIn",{
									pageTitle: "Непозната картица. Obavestite magacionera!",
									majstor: {ime:"КО СТЕ ВИ!?!?"},
									message: "САМО ГАС!",
									majstorType: 0,
									vreme: vreme,
									kartica: req.params.tagId
								})
							}
							
						})
						.catch((error)=>{
							logError(error);
							res.render("messageNotLoggedIn",{
								pageTitle: "Грешка",
								message: "<div class=\"text\">Greska u bazi podataka</div>"
							});
						})
						
					}
					
				})
				.catch((error)=>{
					logError(error);
					res.render("messageNotLoggedIn",{
						pageTitle: "Грешка",
						message: "<div class=\"text\">Greska u bazi podataka</div>"
					});
				})
			}
		})
		.catch((error)=>{
			logError(error);
			res.render("messageNotLoggedIn",{
				pageTitle: "Грешка",
				message: "<div class=\"text\">Greska u bazi podataka</div>"
			});
		})
	}else{
		res.send("Greska u tokenu")
	}
});

server.post('/manuelniCheckIn',async (req,res)=>{
	if(!req.session.user){
		return res.redirect("/login?url="+encodeURIComponent(req.url));
	}
	if(Number(req.session.user.role)!=10){
		return res.render("message",{
			pageTitle: "Грешка",
			user: req.session.user,
			message: "<div class=\"text\">Ваш налог није овлашћен за ову акцију.</div>"
		});
	}

	try{
		var json = JSON.parse(req.body.json);
		json.datetime = Number(json.datetime);
		json.month = json.month.toString().padStart(2,"0");
		json.date = json.date.toString().padStart(2,"0");
		json.year = Number(json.year);
		json.checkInUser = req.session.user;
		await checkInMajstoraDB.insertOne(json);
		res.redirect("/administracija/manuelnoCekiranje")
	}catch(err){
		logError(err);
		res.render("message",{
			pageTitle: "Програмска грешка",
			user: req.session.user,
			message: "<div class=\"text\">Грешка у бази података 12368.</div>"
		});
	}
});

server.get('/appLogIn/:servertoken/:deviceid',async (req,res)=>{
	if(req.params.servertoken==process.env.servertoken){
		if(!req.session.user){
			var deviceId = hashString(req.params.deviceid);
			majstoriDB.find({deviceId:deviceId}).toArray()
			.then((majstori)=>{
				if(majstori.length==0){
					res.render("appLogin",{
						pageTitle: "Пријавите се",
						deviceId: deviceId,
						serverToken: req.params.servertoken
					});
				}else{
					//Uloguj ga
					var sessionObject	=	JSON.parse(JSON.stringify(majstori[0]));
					sessionObject.role = 60;
					delete sessionObject.password;
					delete sessionObject.deviceId;
					req.session.user	=	sessionObject;
					req.session.user.name = req.session.user.ime;
					res.redirect("/");
				}
			})
			.catch((error)=>{
				logError(error);
				res.render("messageNotLoggedIn",{
					pageTitle: "Програмска грешка",
					message: "<div class=\"text\">Greska u bazi podataka 10139</div>"
				});
			})
		}else{
			res.redirect("/");
		}
	}else{
		res.send("Greska u tokenu");
	}
	
})

server.post('/appLogin',async (req,res)=>{
	if(req.session.user){
		res.redirect("/")
	}else{
		try{
			const loginJson = JSON.parse(req.body.json);
			if(loginJson.serverToken==process.env.servertoken){
				const username = loginJson.username;
				const password = hashString(loginJson.password);
				const deviceId = loginJson.deviceId;
				majstoriDB.find({username:username}).toArray()
				.then((majstori)=>{
					if(majstori.length>0){
						if(majstori[0].password==password){
							var sessionObject	=	JSON.parse(JSON.stringify(majstori[0]));
							delete sessionObject.password;
							req.session.user	=	sessionObject;
							req.session.user.role = 60;
							req.session.user.name = req.session.user.ime;
							var setObj	=	{ $set: {
								deviceId: deviceId
							}};
							majstoriDB.updateOne({username:username},setObj)
							.then((dbResponse)=>{
								res.redirect("/")
							})
							.catch((error)=>{
								logError(error);
								res.render("messageNotLoggedIn",{
									pageTitle: "Програмска грешка",
									message: "<div class=\"text\">Дошло је до грешке у бази податка 10196. Молимо затворите апликацију и покрените је поново.</div>"
								});
							})
						}else{
							res.render("messageNotLoggedIn",{
								pageTitle: "Грешка",
								message: "<div class=\"text\">Унели сте погрешну лозинку. Молимо затворите апликацију и покрените је поново.</div>"
							});
						}
					}else{
						res.render("messageNotLoggedIn",{
							pageTitle: "Грешка",
							message: "<div class=\"text\">Не постоји корисник са унетом електронском поштом. Молимо затворите апликацију и покрените је поново.</div>"
						});
					}
				})
				.catch((error)=>{
					logError(error);
					res.render("messageNotLoggedIn",{
						pageTitle: "Програмска грешка",
						message: "<div class=\"text\">Дошло је до грешке у бази податка 2263. Молимо затворите апликацију и покрените је поново.</div>"
					});
				})
			}else{
				res.render("messageNotLoggedIn",{
					pageTitle: "Програмска грешка",
					message: "<div class=\"text\">Грешка у токену. Молимо затворите апликацију и покрените је поново.</div>"
				});
			}
			
		}catch(err){
			logError(err);
			res.render("messageNotLoggedIn",{
				pageTitle: "Програмска грешка",
				message: "<div class=\"text\">Greska u bazi podataka 10171. Молимо затворите апликацију и покрените је поново.</div>"
			});
		}
	}
	
	
});

server.get("/nedeljniIzvestaj/:start/:end/:opseg/:podizvodjaci", checkBearerToken, async (req, res) => {
    try{
    	function getPreviousWeekDates(date = new Date()) {
			  const d = new Date(date);

			  // Monday = 0, Tuesday = 1, ..., Sunday = 6
			  const day = (d.getDay() + 6) % 7;

			  // Start of current week: Monday
			  const currentMonday = new Date(d);
			  currentMonday.setDate(d.getDate() - day);
			  currentMonday.setHours(0, 0, 0, 0);

			  // Previous week Monday
			  const previousMonday = new Date(currentMonday);
			  previousMonday.setDate(currentMonday.getDate() - 7);

			  const dates = [];

			  for (let i = 0; i < 7; i++) {
			    const nextDate = new Date(previousMonday);
			    nextDate.setDate(previousMonday.getDate() + i);
			    dates.push(nextDate);
			  }

			  return dates;
			}
			function getDatesBetween(startDate, endDate) {
			  const dates = [];
			  const current = new Date(startDate);
			  const end = new Date(endDate);

			  // Normalize time to avoid timezone/hour issues
			  current.setHours(0, 0, 0, 0);
			  end.setHours(0, 0, 0, 0);

			  while (current <= end) {
			    dates.push(new Date(current));
			    current.setDate(current.getDate() + 1);
			  }

			  return dates;
			}

			function getDateRangeQuery(startDate, endDate) {
			  const start = new Date(startDate);
			  const end = new Date(endDate);

			  start.setHours(0, 0, 0, 0);
			  end.setHours(23, 59, 59, 999);

			  return {
			    datetime: {
			      $gte: start.getTime(),
			      $lte: end.getTime()
			    }
			  };
			}

			

			var sifraKonstatacija 	=	["80.04.01.002","80.04.01.005"];
			var sifraWoma						= ["80.02.09.003","80.02.09.004","80.02.09.020","80.02.09.021","80.02.09.022","80.02.09.023","80.02.09.024","80.02.09.025","80.02.09.026","80.02.09.027","80.02.09.028","80.02.09.029","80.04.01.006","80.02.09.031"];
			var sifraCrpljenje   		= ["80.02.09.007","80.02.09.008","80.02.09.009","80.02.09.010","80.02.09.011","80.02.09.012","80.02.09.013","80.02.09.014","80.02.09.015","80.02.09.016","80.02.09.017","80.02.09.018","80.04.01.012"];
			var sifraKopanje 				= ["80.03.01.001","80.03.01.002","80.03.01.003","80.03.01.004","80.03.01.005","80.03.01.006","80.03.01.007","80.03.01.008","80.03.01.009","80.03.01.010","80.03.01.011","80.03.01.012","80.03.01.013","80.03.01.014","80.03.01.015","80.03.01.016","80.03.01.017","80.03.01.018","80.03.01.025","80.03.01.028","80.03.04.001","80.03.04.002","80.03.04.003","80.03.04.004","80.03.04.005","80.03.04.006","80.03.04.007","80.03.04.008","80.03.04.009","80.03.04.010","80.03.04.011","80.03.04.012","80.03.04.013","80.03.08.001","80.03.08.005","80.03.08.006","80.03.08.008","80.03.08.011"];
			var sifraBager 					= ["80.03.01.019","80.03.01.020","80.03.01.021","80.03.01.022","80.03.01.023","80.03.01.024","80.03.01.026","80.03.01.027","80.03.01.029","80.03.01.030","80.03.04.014","80.03.04.015","80.03.04.023","80.03.04.024","80.03.04.028","80.03.04.030","80.03.04.032","80.03.04.037","80.03.04.038"];
			var sifraOdgusenja 			= ["80.02.09.001","80.02.09.002","80.02.09.005","80.02.09.006","80.02.10.003","80.02.10.004","80.02.10.005","80.02.10.007"];
			var sifraFinalizacija 	= ["80.03.02.001","80.03.02.002","80.03.02.003","80.03.02.004","80.03.02.005","80.03.02.006","80.03.02.007","80.03.02.008","80.03.02.009","80.03.02.010","80.03.02.011","80.03.02.012","80.03.02.013","80.03.02.014","80.03.02.015","80.03.02.016","80.03.03.004","80.03.03.005","80.03.03.006","80.03.03.007","80.03.03.008","80.03.03.009","80.03.03.010","80.03.03.011","80.03.03.012","80.03.03.013","80.03.03.014","80.03.03.015","80.03.03.016","80.03.03.017","80.03.03.018","80.03.03.019","80.03.03.020","80.03.03.021","80.03.03.022","80.03.03.023","80.03.03.024","80.03.03.025","80.03.03.026","80.03.03.027","80.03.03.028","80.03.03.029","80.03.03.030","80.03.03.031","80.03.03.032","80.03.03.033","80.03.03.034","80.03.03.035","80.03.03.036","80.03.03.037","80.03.03.038","80.03.03.039","80.03.03.040","80.03.03.041","80.03.03.042","80.03.03.043","80.03.03.044","80.03.03.045","80.03.03.046","80.03.03.047","80.03.03.048","80.03.03.142","80.03.04.016","80.03.04.017","80.03.04.018","80.03.04.019","80.03.04.020","80.03.04.021","80.03.04.022","80.03.04.025","80.03.04.026","80.03.04.027","80.03.04.029","80.03.04.031","80.03.04.033","80.03.04.034","80.03.04.035","80.03.04.036","80.03.05.002","80.03.05.003","80.03.05.004","80.03.05.005","80.03.05.006","80.03.05.007","80.03.05.008","80.03.05.009","80.03.05.010","80.03.05.011","80.03.05.012","80.03.05.013","80.03.06.002","80.03.06.003","80.03.06.004","80.03.06.005","80.03.06.006","80.03.06.007","80.03.06.011","80.03.06.013","80.03.06.014","80.03.07.002","80.03.07.003","80.03.07.004","80.03.07.005","80.03.07.006","80.03.07.007","80.03.07.008","80.03.07.009","80.03.07.010","80.03.07.013","80.03.07.014","80.03.07.015","80.03.07.016","80.03.07.017","80.03.07.018","80.03.07.019","80.03.07.022","80.03.07.023","80.03.08.002","80.03.08.003","80.03.08.004","80.03.08.007","80.03.08.009","80.03.08.010","80.03.08.012","80.03.08.013","80.03.09.001","80.03.09.002","80.03.09.003","80.03.09.004","80.03.09.005","80.03.09.006","80.03.09.007","80.03.09.008","80.03.09.009","80.04.01.001","80.04.01.003"];
			var sifraZamene 				= ["80.01.01.017","80.01.01.018","80.01.01.019","80.01.01.020","80.01.01.021","80.01.01.022","80.01.01.023","80.01.01.024","80.01.01.025","80.01.01.026","80.01.01.027","80.01.01.028","80.01.01.029","80.01.01.030","80.01.01.031","80.01.01.032","80.01.01.033","80.01.01.034","80.01.01.035","80.01.01.036","80.01.01.037","80.01.01.038","80.01.01.039","80.01.01.040","80.01.01.041","80.01.01.042","80.01.01.043","80.01.01.044","80.01.01.045","80.01.01.046","80.01.01.047","80.01.01.048","80.01.02.009","80.01.02.010","80.01.02.011","80.01.02.012","80.01.02.013","80.01.02.014","80.01.02.015","80.01.02.016","80.01.02.017","80.01.02.018","80.01.02.019","80.01.02.020","80.01.02.021","80.01.02.022","80.01.02.023","80.01.02.024","80.01.02.036","80.01.02.037","80.01.02.038","80.01.02.039","80.01.02.040","80.01.02.041","80.01.02.042","80.01.02.043","80.01.02.044","80.01.02.045","80.01.02.046","80.01.02.047","80.01.02.048","80.01.02.049","80.01.02.050","80.01.02.051","80.01.02.064","80.01.02.065","80.01.02.066","80.01.02.067","80.01.02.068","80.01.02.069","80.01.02.070","80.01.02.071","80.01.02.072","80.01.02.073","80.01.02.074","80.01.02.075","80.01.02.076","80.01.02.077","80.01.02.078","80.01.02.079","80.01.02.093","80.01.02.094","80.01.02.095","80.01.02.096","80.01.02.097","80.01.02.098","80.01.02.099","80.01.02.100","80.01.02.101","80.01.02.102","80.01.02.103","80.01.02.104","80.01.02.105","80.01.02.106","80.01.02.107","80.01.02.108","80.01.02.139","80.01.02.140","80.01.02.141","80.01.02.142","80.01.02.143","80.01.02.144","80.01.02.145","80.01.02.146","80.01.02.147","80.01.02.148","80.01.02.149","80.01.02.150","80.01.02.151","80.01.02.152","80.01.02.153","80.01.02.154","80.01.02.155","80.01.02.156","80.01.02.157","80.01.02.158","80.01.02.159","80.01.02.160","80.01.02.161","80.01.02.162","80.01.02.163","80.01.02.164","80.01.02.165","80.01.02.166","80.01.02.167","80.01.02.168","80.01.02.169","80.01.02.170","80.01.02.171","80.01.02.172","80.01.02.173","80.01.02.174","80.01.02.175","80.01.02.176","80.01.02.177","80.01.02.178","80.01.02.179","80.01.02.180","80.01.02.181","80.01.02.182","80.01.02.183","80.01.02.184","80.01.02.185","80.01.02.186","80.01.02.187","80.01.02.188","80.01.02.202","80.01.02.203","80.01.02.204","80.01.02.205","80.01.02.206","80.01.02.207","80.01.02.208","80.01.02.209","80.01.02.210","80.01.02.211","80.01.02.212","80.01.02.213","80.01.02.214","80.01.02.215","80.01.02.216","80.01.02.217","80.01.03.001","80.01.03.002","80.01.03.003","80.01.03.004","80.01.03.005","80.01.03.006","80.01.03.007","80.01.03.008","80.01.03.009","80.01.03.010","80.01.03.011","80.01.03.012","80.01.03.013","80.01.03.014","80.01.03.015","80.01.03.016","80.01.04.001","80.01.04.002","80.01.04.003","80.01.04.004","80.01.04.005","80.01.04.006","80.01.04.007","80.01.04.008","80.01.04.009","80.01.05.009","80.01.05.010","80.01.05.011","80.01.05.012","80.01.05.013","80.01.05.014","80.01.05.015","80.01.05.016","80.01.05.017","80.01.05.018","80.01.05.019","80.01.05.020","80.01.05.021","80.01.05.022","80.01.05.023","80.01.05.024","80.01.05.033","80.01.05.034","80.01.05.035","80.01.05.036","80.01.05.037","80.01.05.038","80.01.05.039","80.01.05.040","80.01.05.041","80.01.05.042","80.01.05.043","80.01.05.044","80.01.05.045","80.01.05.046","80.01.05.047","80.01.05.048","80.01.05.065","80.01.05.066","80.01.05.067","80.01.05.068","80.01.05.069","80.01.05.070","80.01.05.071","80.01.05.072","80.01.05.073","80.01.05.074","80.01.05.075","80.01.05.076","80.01.05.077","80.01.05.078","80.01.05.079","80.01.05.080","80.01.05.081","80.01.05.082","80.01.05.083","80.01.05.084","80.01.05.085","80.01.05.086","80.01.05.087","80.01.05.088","80.01.05.089","80.01.05.090","80.01.05.091","80.01.05.092","80.01.05.093","80.01.05.094","80.01.05.095","80.01.05.096","80.01.06.009","80.01.06.010","80.01.06.011","80.01.06.012","80.01.06.013","80.01.06.014","80.01.06.015","80.01.06.016","80.01.06.017","80.01.06.018","80.01.06.019","80.01.06.020","80.01.06.021","80.01.06.022","80.01.06.023","80.01.06.024","80.01.06.041","80.01.06.042","80.01.06.043","80.01.06.044","80.01.06.045","80.01.06.046","80.01.06.047","80.01.06.048","80.01.06.049","80.01.06.050","80.01.06.051","80.01.06.052","80.01.06.053","80.01.06.054","80.01.06.055","80.01.06.056","80.01.07.009","80.01.07.010","80.01.07.011","80.01.07.012","80.01.07.013","80.01.07.014","80.01.07.015","80.01.07.016","80.01.07.017","80.01.07.018","80.01.07.019","80.01.07.020","80.01.07.021","80.01.07.022","80.01.07.023","80.01.07.024","80.01.08.009","80.01.08.010","80.01.08.011","80.01.08.012","80.01.08.013","80.01.08.014","80.01.08.015","80.01.08.016","80.01.08.017","80.01.08.018","80.01.08.019","80.01.08.020","80.01.08.021","80.01.08.022","80.01.08.023","80.01.08.024","80.01.08.033","80.01.08.034","80.01.08.035","80.01.08.036","80.01.08.037","80.01.08.038","80.01.08.039","80.01.08.040","80.01.08.041","80.01.08.042","80.01.08.043","80.01.08.044","80.01.08.045","80.01.08.046","80.01.08.047","80.01.08.048","80.01.08.057","80.01.08.058","80.01.08.059","80.01.08.065","80.01.08.066","80.01.08.067","80.01.08.081","80.01.08.082","80.01.08.083","80.01.08.084","80.01.08.085","80.01.08.086","80.01.08.087","80.01.08.088","80.01.08.089","80.01.08.090","80.01.08.091","80.01.08.092","80.01.08.093","80.01.08.094","80.01.08.095","80.01.08.096","80.01.08.105","80.01.08.106","80.01.08.107","80.01.08.108","80.01.08.109","80.01.08.110","80.01.08.111","80.01.08.112","80.01.08.113","80.01.08.114","80.01.08.115","80.01.08.116","80.01.08.117","80.01.08.118","80.01.08.119","80.01.08.120","80.01.08.129","80.01.08.130","80.01.08.131","80.01.08.132","80.01.08.133","80.01.08.134","80.01.08.135","80.01.08.136","80.01.08.137","80.01.08.138","80.01.08.139","80.01.08.140","80.01.08.141","80.01.08.142","80.01.08.143","80.01.08.144","80.01.08.153","80.01.08.154","80.01.08.155","80.01.08.161","80.01.08.162","80.01.08.163","80.01.08.178","80.01.08.179","80.01.08.180","80.01.08.181","80.01.08.182","80.01.08.183","80.01.08.184","80.01.08.186","80.01.08.187","80.01.08.188","80.01.08.189","80.01.08.190","80.01.08.191","80.01.08.192","80.01.08.201","80.01.08.202","80.01.08.203","80.01.08.204","80.01.08.205","80.01.08.206","80.01.08.207","80.01.08.208","80.01.08.209","80.01.08.210","80.01.08.211","80.01.08.212","80.01.08.213","80.01.08.214","80.01.08.215","80.01.08.216","80.01.09.009","80.01.09.010","80.01.09.011","80.01.09.012","80.01.09.013","80.01.09.014","80.01.09.015","80.01.09.016","80.01.09.017","80.01.09.018","80.01.09.019","80.01.09.020","80.01.09.021","80.01.09.022","80.01.09.023","80.01.09.024","80.01.10.009","80.01.10.010","80.01.10.011","80.01.10.012","80.01.10.013","80.01.10.014","80.01.10.015","80.01.10.016","80.01.10.017","80.01.10.018","80.01.10.019","80.01.10.020","80.01.10.021","80.01.10.022","80.01.10.023","80.01.10.024","80.01.11.001","80.01.11.002","80.01.11.003","80.01.11.004","80.01.11.005","80.01.11.006","80.01.11.007","80.01.11.008","80.01.11.009","80.01.11.010","80.01.11.011","80.01.11.012","80.01.11.013","80.01.11.014","80.01.11.015","80.01.11.016","80.01.11.017","80.01.11.018","80.01.11.019","80.01.11.020","80.01.11.021","80.01.11.022","80.01.11.023","80.01.11.024","80.01.12.001","80.01.12.002","80.01.12.003","80.01.12.004","80.01.12.005","80.01.12.006","80.01.12.007","80.01.12.008","80.01.13.009","80.01.13.010","80.01.13.011","80.01.13.012","80.01.13.013","80.01.13.014","80.01.13.015","80.01.13.016","80.01.13.017","80.01.13.018","80.01.13.019","80.01.13.020","80.01.13.021","80.01.13.022","80.01.13.023","80.01.13.024","80.01.14.009","80.01.14.010","80.01.14.011","80.01.14.012","80.01.14.013","80.01.14.014","80.01.14.015","80.01.14.016","80.01.14.017","80.01.14.018","80.01.14.019","80.01.14.020","80.01.14.021","80.01.14.022","80.01.14.023","80.01.14.024","80.01.14.033","80.01.14.034","80.01.14.035","80.01.14.036","80.01.14.037","80.01.14.038","80.01.14.039","80.01.14.040","80.01.14.041","80.01.14.042","80.01.14.043","80.01.14.044","80.01.14.045","80.01.14.046","80.01.14.047","80.01.14.048","80.01.15.001","80.01.15.002","80.01.15.003","80.01.15.004","80.01.15.005","80.01.15.006","80.01.15.007","80.01.15.008","80.01.15.009","80.01.15.010","80.01.15.011","80.01.15.012","80.01.15.013","80.01.15.014","80.01.15.015","80.01.15.016","80.01.16.001","80.01.16.002","80.01.16.003","80.01.16.004","80.01.16.005","80.01.16.006","80.02.01.001","80.02.01.002","80.02.01.003","80.02.01.004","80.02.01.005","80.02.01.006","80.02.01.007","80.02.01.008","80.02.01.009","80.02.01.010","80.02.01.011","80.02.01.012","80.02.01.013","80.02.01.014","80.02.01.015","80.02.01.016","80.02.01.017","80.02.01.018","80.02.01.019","80.02.01.020","80.02.01.021","80.02.01.022","80.02.01.023","80.02.01.024","80.02.01.025","80.02.01.026","80.02.01.027","80.02.01.028","80.02.01.029","80.02.01.030","80.02.01.031","80.02.01.032","80.02.01.033","80.02.01.034","80.02.01.035","80.02.01.036","80.02.01.037","80.02.01.038","80.02.01.039","80.02.01.040","80.02.01.041","80.02.02.001","80.02.02.002","80.02.02.003","80.02.02.004","80.02.02.005","80.02.02.006","80.02.02.007","80.02.02.008","80.02.02.009","80.02.02.010","80.02.02.011","80.02.02.012","80.02.02.013","80.02.02.014","80.02.02.015","80.02.02.016","80.02.02.017","80.02.02.018","80.02.02.019","80.02.02.020","80.02.02.021","80.02.02.022","80.02.02.023","80.02.02.024","80.02.02.025","80.02.02.026","80.02.02.027","80.02.02.028","80.02.02.029","80.02.02.030","80.02.02.031","80.02.02.032","80.02.02.033","80.02.02.034","80.02.02.035","80.02.02.036","80.02.02.037","80.02.02.038","80.02.02.039","80.02.02.040","80.02.03.025","80.02.03.026","80.02.03.027","80.02.03.028","80.02.03.029","80.02.03.030","80.02.03.031","80.02.03.032","80.02.03.033","80.02.03.034","80.02.03.035","80.02.03.036","80.02.03.037","80.02.03.038","80.02.03.039","80.02.03.040","80.02.03.041","80.02.03.042","80.02.03.043","80.02.03.044","80.02.03.045","80.02.03.046","80.02.03.047","80.02.03.048","80.02.03.049","80.02.03.050","80.02.03.051","80.02.03.052","80.02.03.053","80.02.03.054","80.02.03.055","80.02.03.056","80.02.03.057","80.02.03.058","80.02.03.059","80.02.03.060","80.02.03.061","80.02.03.062","80.02.03.063","80.02.03.064","80.02.03.065","80.02.03.066","80.02.03.067","80.02.03.068","80.02.03.069","80.02.03.070","80.02.03.071","80.02.03.072","80.02.04.007","80.02.04.008","80.02.04.009","80.02.04.010","80.02.04.011","80.02.04.012","80.02.04.013","80.02.04.014","80.02.04.015","80.02.04.016","80.02.04.017","80.02.04.018","80.02.04.019","80.02.04.020","80.02.04.021","80.02.04.022","80.02.04.023","80.02.04.030","80.02.04.031","80.02.04.032","80.02.04.033","80.02.04.034","80.02.04.035","80.02.04.036","80.02.04.037","80.02.04.038","80.02.04.039","80.02.04.040","80.02.04.041","80.02.04.047","80.02.04.048","80.02.04.049","80.02.04.050","80.02.04.051","80.02.04.052","80.02.04.053","80.02.04.054","80.02.04.055","80.02.04.056","80.02.04.057","80.02.04.058","80.02.04.059","80.02.04.060","80.02.04.061","80.02.04.068","80.02.04.069","80.02.04.070","80.02.04.071","80.02.04.072","80.02.04.073","80.02.04.074","80.02.04.075","80.02.04.076","80.02.04.077","80.02.04.078","80.02.04.079","80.02.04.086","80.02.04.087","80.02.04.088","80.02.04.089","80.02.04.090","80.02.04.091","80.02.04.092","80.02.04.093","80.02.04.094","80.02.04.095","80.02.04.096","80.02.04.097","80.02.04.104","80.02.04.105","80.02.04.106","80.02.04.107","80.02.04.108","80.02.04.109","80.02.04.110","80.02.04.111","80.02.04.112","80.02.04.113","80.02.04.114","80.02.04.115","80.02.04.124","80.02.04.125","80.02.04.126","80.02.04.127","80.02.04.129","80.02.04.130","80.02.04.131","80.02.04.132","80.02.04.133","80.02.04.134","80.02.04.135","80.02.04.137","80.02.04.138","80.02.04.139","80.02.04.152","80.02.04.153","80.02.04.154","80.02.04.155","80.02.04.156","80.02.04.157","80.02.04.158","80.02.04.159","80.02.04.160","80.02.04.161","80.02.04.162","80.02.04.163","80.02.04.164","80.02.04.165","80.02.04.166","80.02.04.167","80.02.04.168","80.02.04.169","80.02.04.170","80.02.04.171","80.02.04.172","80.02.04.173","80.02.04.174","80.02.04.175","80.02.04.188","80.02.04.189","80.02.04.190","80.02.04.191","80.02.04.192","80.02.04.193","80.02.04.194","80.02.04.195","80.02.04.196","80.02.04.197","80.02.04.198","80.02.04.199","80.02.04.200","80.02.04.201","80.02.04.202","80.02.04.203","80.02.04.204","80.02.04.205","80.02.04.206","80.02.04.207","80.02.04.208","80.02.04.209","80.02.04.210","80.02.04.211","80.02.04.221","80.02.04.222","80.02.04.223","80.02.04.224","80.02.04.225","80.02.04.226","80.02.04.227","80.02.04.228","80.02.04.229","80.02.04.230","80.02.04.231","80.02.04.232","80.02.04.233","80.02.04.234","80.02.04.235","80.02.04.236","80.02.04.237","80.02.04.238","80.02.04.248","80.02.04.249","80.02.04.250","80.02.04.251","80.02.04.252","80.02.04.253","80.02.04.254","80.02.04.255","80.02.04.256","80.02.04.257","80.02.04.258","80.02.04.259","80.02.04.260","80.02.04.261","80.02.04.262","80.02.04.263","80.02.04.264","80.02.04.265","80.02.05.006","80.02.05.007","80.02.05.008","80.02.05.009","80.02.05.010","80.02.05.011","80.02.05.012","80.02.05.013","80.02.05.014","80.02.05.015","80.02.06.001","80.02.06.002","80.02.06.003","80.02.06.004","80.02.06.005","80.02.06.006","80.02.07.001","80.02.07.002","80.02.07.003","80.02.07.004","80.02.07.005","80.02.08.001","80.02.08.002","80.02.08.005","80.02.08.006","80.02.08.007","80.02.08.008","80.02.08.009","80.02.08.010","80.02.08.011","80.02.08.012","80.02.09.030","80.02.10.001","80.02.10.002","80.02.10.006","80.02.10.008","80.02.11.001","80.02.11.005","80.02.11.009","80.02.11.020","80.02.11.021","80.02.11.022","80.02.11.023","80.02.11.024","80.02.11.025","80.02.11.026","80.02.11.027","80.02.11.028","80.02.11.029","80.02.11.030","80.02.11.040","80.02.11.041","80.02.11.042","80.02.11.043","80.02.11.044","80.02.11.045","80.02.11.046","80.02.11.047","80.02.11.048","80.02.11.060","80.02.11.061","80.02.11.062","80.02.11.063","80.02.11.064","80.02.11.065","80.02.11.066","80.02.11.067","80.02.11.068","80.02.11.080","80.02.11.081","80.02.11.082","80.02.11.083","80.02.11.084","80.02.11.085","80.02.11.090","80.02.11.091","80.02.11.092","80.02.11.100","80.02.11.101","80.02.11.102","80.02.11.110","80.02.11.120","80.03.03.001","80.03.03.002","80.03.03.003","80.03.03.049","80.03.03.050","80.03.03.051","80.03.03.052","80.03.03.053","80.03.03.054","80.03.03.055","80.03.03.056","80.03.03.057","80.03.03.058","80.03.03.059","80.03.03.060","80.03.03.061","80.03.03.062","80.03.03.063","80.03.03.064","80.03.03.065","80.03.03.066","80.03.03.067","80.03.03.068","80.03.03.069","80.03.03.070","80.03.03.071","80.03.03.072","80.03.03.073","80.03.03.074","80.03.03.075","80.03.03.076","80.03.03.077","80.03.03.078","80.03.03.079","80.03.03.080","80.03.03.081","80.03.03.082","80.03.03.083","80.03.03.084","80.03.03.085","80.03.03.086","80.03.03.087","80.03.03.088","80.03.03.089","80.03.03.090","80.03.03.091","80.03.03.092","80.03.03.093","80.03.03.094","80.03.03.095","80.03.03.096","80.03.03.097","80.03.03.098","80.03.03.099","80.03.03.100","80.03.03.101","80.03.03.102","80.03.03.103","80.03.03.104","80.03.03.105","80.03.03.106","80.03.03.107","80.03.03.108","80.03.03.109","80.03.03.110","80.03.03.111","80.03.03.112","80.03.03.113","80.03.03.114","80.03.03.115","80.03.03.116","80.03.03.117","80.03.03.118","80.03.03.119","80.03.03.120","80.03.03.121","80.03.03.122","80.03.03.123","80.03.03.124","80.03.03.125","80.03.03.126","80.03.03.127","80.03.03.128","80.03.03.129","80.03.03.130","80.03.03.131","80.03.03.132","80.03.03.133","80.03.03.134","80.03.03.135","80.03.03.136","80.03.03.137","80.03.03.138","80.03.03.139","80.03.03.140","80.03.03.141","80.03.05.001","80.03.06.001","80.03.06.010","80.03.06.012","80.03.07.001","80.03.07.011","80.03.07.012","80.03.07.020","80.03.07.021","80.04.01.004","80.04.01.007","80.04.01.008","80.04.01.009","80.04.01.010","80.04.01.011","80.04.01.013","80.04.01.014","80.04.01.015","80.04.01.016"];

			var previousDates = getDatesBetween(req.params.start, req.params.end);
			var previousDates2 = getDatesBetween(req.params.start, req.params.end);
	   	var query = getDateRangeQuery(req.params.start, req.params.end);

			for(var i=0;i<previousDates.length;i++){
				previousDates[i] = getDateAsStringForDisplay(new Date(previousDates[i]));
			}
			for(var i=0;i<previousDates2.length;i++){
				previousDates2[i] = getDateAsStringForInputObject(new Date(previousDates2[i]));
			}
			//
			var filterJson = {};
			if(req.params.podizvodjaci=="Da"){
				filterJson = {majstor:{$in:podizvodjaci},statusNaloga:{$in:["Fakturisan","Spreman za fakturisanje","Nalog u Stambenom"]},"prijemnica.datum.datum":{$in:previousDates}}
			}else{
				filterJson = {statusNaloga:{$in:["Fakturisan","Spreman za fakturisanje","Nalog u Stambenom"]},"prijemnica.datum.datum":{$in:previousDates}}
			}
	   	var nalozi = await naloziDB.find(filterJson).toArray();
	   	var nalogIds = [];
	   	for(var i=0;i<nalozi.length;i++){
	   		nalogIds.push(nalozi[i].broj)
	   	}
	   	var reversi = await magacinReversiDB.find({nalog:{$in:nalogIds}}).toArray();
	   	var proizvodi = await proizvodiDB.find({}).toArray();
	   	for(var i=0;i<reversi.length;i++){
	   		for(var j=0;j<nalozi.length;j++){
	   			if(nalozi[j].broj==reversi[i].nalog){
	   				reversi[i].radnaJedinica = nalozi[j].radnaJedinica;
	   			}
	   		}
	   	}
	   	for(var i=0;i<reversi.length;i++){
	   		reversi[i].iznosReversa = 0;
	   		for(var j=0;j<reversi[i].zaduzenje.length;j++){
	   			//reversi[i].zaduzenje[j].cenaProizvoda = 0;
	   			for(var k=0;k<proizvodi.length;k++){
	   				if(proizvodi[k].uniqueId==reversi[i].zaduzenje[j].uniqueId){
	   					var cena = isNaN(parseFloat(proizvodi[k].price)) ? 0 : parseFloat(proizvodi[k].price);
	   					reversi[i].zaduzenje[j].cenaProizvoda = cena;
	   				}
	   			}
	   			var quantity = parseFloat(reversi[i].zaduzenje[j].quantity) || 0;
					var quantity2 = parseFloat(reversi[i].zaduzenje[j].quantity2) || 0;
	   			var kolicina = quantity - quantity2;
	   			reversi[i].zaduzenje[j].cena = kolicina * cena;
	   			reversi[i].iznosReversa = reversi[i].iznosReversa + kolicina*cena;
	   		}
	   	}

			const cekiranja = await checkInMajstoraDB.find(query).toArray();
			//console.log(cekiranja)
	   	var majstori = await majstoriDB.find({}).toArray();
	   	for (var i = 0; i < majstori.length; i++) {
			  majstori[i].cekiranja = 0;

			  var countedDays = new Set();

			  for (var j = 0; j < cekiranja.length; j++) {
			    if (cekiranja[j].brojKartice == majstori[i].brojKartice) {
			      var dayKey = cekiranja[j].year + "-" + cekiranja[j].month + "-" + cekiranja[j].date;

			      if (!countedDays.has(dayKey)) {
			        countedDays.add(dayKey);
			        majstori[i].cekiranja++;
			      }
			    }
			  }
			}

	   	var naloziTrecihLica = await naloziTrecihLicaDB.find({datumRadova:{$in:previousDates2}}).toArray();
	   	var trecaLica = await trecaLicaDB.find({}).toArray();
	   	for(var i=0;i<naloziTrecihLica.length;i++){
	   		for(var j=0;j<trecaLica.length;j++){
	   			if(naloziTrecihLica[i].treceLice==trecaLica[j].uniqueId){
	   				naloziTrecihLica[i].treceLiceNaziv = trecaLica[j].naziv;
	   			}
	   		}
	   	}

	   	naloziTrecihLica.sort((a, b) => {
			  const treceA = (a.treceLiceNaziv || "").localeCompare(b.treceLiceNaziv || "", "sr");
			  if (treceA !== 0) return treceA;

			  return (a.statusNaloga || "").localeCompare(b.statusNaloga || "", "sr");
			});
	   	for(var i=0;i<naloziTrecihLica.length;i++){
	   		naloziTrecihLica[i].region = "BEOGRAD";
	   		var nalog = naloziTrecihLica[i];
	   		//console.log(nalog.treceLiceNaziv);
	   		//console.log(nalog.datumRadova);
	   		//console.log(nalog.opisNaloga);
	   		//console.log(brojSaRazmacima(nalog.ukupanIznos))
	   		//console.log(nalog.statusNaloga)
	   		//console.log("------------")
	   		for(var j=0;j<majstori.length;j++){
	   			if(naloziTrecihLica[i].majstor==majstori[j].uniqueId){
	   				naloziTrecihLica[i].region=majstori[j].region;
	   			}
	   		}
	   	}
	   	var json = {};
			json.reversi = 0;
			json.reversiBroj = 0;
			json.ekipe = 0;
			json.konstatacija = 0;
			json.konstatacijaBroj = 0;
			json.woma = 0;
			json.womaBroj = 0;
			json.crpljenje = 0;
			json.crpljenjeBroj = 0;
			json.rucnoKopanje = 0;
			json.rucnoKopanjeBroj = 0;
			json.bager = 0;
			json.bagerBroj = 0;
			json.odgusenja = 0;
			json.odgusenjaBroj = 0;
			json.finalizacija = 0;
			json.finalizacijaBroj = 0;
			json.zamene = 0;
			json.zameneBroj = 0;
			json.zamene0_10Broj = 0;
			json.zamene0_10 = 0;
			json.zamene10_30Broj = 0;
			json.zamene10_30 = 0;
			json.zamene30_60Broj = 0;
			json.zamene30_60 = 0;
			json.zamene60_100Broj =0;
			json.zamene60_100=0;
			json.zamene100_150Broj = 0;
			json.zamene100_150 = 0;
			json.zamene150_250Broj = 0;
			json.zamene150_250 = 0;
			json.zamene250Broj = 0;
			json.zamene250 = 0;
			json.ukupno = 0;
			json.ukupnoBroj = 0;
			json.trecaLica = 0;
			json.trecaLicaBroj = 0;


			//function handleData(opseg,json,regionName){
			var regionName = req.params.opseg;
			var opseg = req.params.opseg;
			if(req.params.opseg=="BEOGRAD"){
				opseg = radneJedinice;
			}else if(req.params.opseg=="ZAPAD"){
				opseg = zapad;
			}else if(req.params.opseg=="ISTOK"){
				opseg = istok;
			}

			for (var i = 0; i < naloziTrecihLica.length; i++) {
			  var iznos = parseFloat(naloziTrecihLica[i].ukupanIznos) || 0;
			  var region = String(naloziTrecihLica[i].region || "").toUpperCase();

			  if (regionName === "BEOGRAD" || region === regionName) {
			    json.trecaLica += iznos;
			    json.trecaLicaBroj++;
			  }
			}

			if(regionName=="BEOGRAD"){
				for(var i=0;i<majstori.length;i++){
					json.ekipe = json.ekipe + majstori[i].cekiranja;
				}

				for(var i=0;i<reversi.length;i++){
					json.reversi = json.reversi + reversi[i].iznosReversa;
					json.reversiBroj++;
				}
			}else{
				for(var i=0;i<majstori.length;i++){
					if(majstori[i].region==regionName){
						json.ekipe = json.ekipe + majstori[i].cekiranja;
					}
					
				}

				for(var i=0;i<reversi.length;i++){
					if(opseg.indexOf(reversi[i].radnaJedinica)>=0){
						json.reversi = json.reversi + reversi[i].iznosReversa;
						json.reversiBroj++;
					}
					
				}
			}

			for(var i=0;i<nalozi.length;i++){
				var nalog = nalozi[i];
				if(opseg.indexOf(nalog.radnaJedinica)>=0){
					json.ukupno = json.ukupno + parseFloat(nalozi[i].ukupanIznos);
					json.ukupnoBroj++;
					var iznosNaloga = 0;

					for(var j=0;j<nalozi[i].obracun.length;j++){
						var cenaPoCenovniku = 0;
						for(var k=0;k<cenovnik.length;k++){
							if(cenovnik[k].code==nalozi[i].obracun[j].code){
								cenaPoCenovniku = cenovnik[k].price
							}
						}
						var iznos = parseFloat(nalozi[i].obracun[j].quantity)*cenaPoCenovniku;
						iznosNaloga = iznosNaloga + iznos;
						/*if(isNaN(iznos)){
							console.log("Ne valja iznos stavke za nalog: " + nalog.broj);
							console.log(cenaPoCenovniku)
							console.log(nalozi[i].obracun[j].quantity)
						}*/

						if(sifraKonstatacija.indexOf(nalozi[i].obracun[j].code)>=0){
							//json.konstatacija = json.konstatacija + iznos; //ovo racunas dole drugacije
						}else if(sifraWoma.indexOf(nalozi[i].obracun[j].code)>=0){
							json.woma = json.woma + iznos;
						}else if(sifraCrpljenje.indexOf(nalozi[i].obracun[j].code)>=0){
							json.crpljenje = json.crpljenje + iznos;
						}else if(sifraKopanje.indexOf(nalozi[i].obracun[j].code)>=0){
							//json.rucnokopanje = json.rucnokopanje + iznos; //ovo racunas dole drugacije
						}else if(sifraBager.indexOf(nalozi[i].obracun[j].code)>=0){
							//json.bager = json.bager + iznos; //ovo racunas dole drugacije
						}else if(sifraOdgusenja.indexOf(nalozi[i].obracun[j].code)>=0){
							json.odgusenja = json.odgusenja + iznos;
						}else if(sifraFinalizacija.indexOf(nalozi[i].obracun[j].code)>=0){
							json.finalizacija = json.finalizacija + iznos;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
							json.zamene = json.zamene + iznos;
						}
					}

					//Konstatacija
					var imaNestoDrugo = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraKonstatacija.indexOf(nalozi[i].obracun[j].code)<0){
							imaNestoDrugo = true
						}
					}
					if(imaNestoDrugo==false){
						json.konstatacija = json.konstatacija + iznosNaloga;
						json.konstatacijaBroj++;
					}

					//zagusenje
					var imaZagusenje = false;
					var imaZamenu = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraOdgusenja.indexOf(nalozi[i].obracun[j].code)>=0){
							imaZagusenje = true;
						}

						if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
							imaZamenu = true
						}
					}
					if(imaZagusenje==true && imaZamenu==false){
						json.odgusenjaBroj++;
					}

					//crpljenje
					var imaCrpljenje = false;
					var imaZamenu = false;
					var imaWomu = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraCrpljenje.indexOf(nalozi[i].obracun[j].code)>=0){
							imaCrpljenje = true;
						}

						if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
							imaZamenu = true
						}

						if(sifraWoma.indexOf(nalozi[i].obracun[j].code)>=0){
							imaWomu = true
						}
					}
					if(imaCrpljenje==true && imaZamenu==false && imaWomu==false){
						json.crpljenjeBroj++;
					}

					//woma
					var imaWomu = false;
					var imaZamenu = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraWoma.indexOf(nalozi[i].obracun[j].code)>=0){
							imaWomu = true;
						}

						if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
							imaZamenu = true
						}
					}
					if(imaWomu==true && imaZamenu==false){
						json.womaBroj++;
					}

					//rovovi
					var imaRov = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraBager.indexOf(nalozi[i].obracun[j].code)>=0){
							imaRov = true;
							break;
						}
					}
					if(imaRov==true){
						json.bagerBroj++;
						json.bager = json.bager + iznosNaloga;
					}

					//kopanje
					var imaKopanje = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraKopanje.indexOf(nalozi[i].obracun[j].code)>=0){
							imaKopanje = true;
							break;
						}
					}
					if(imaKopanje==true){
						json.rucnoKopanjeBroj++;
						json.rucnoKopanje = json.rucnoKopanje + iznosNaloga;
					}

					//zamena
					var imaZamenu = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0){
							imaZamenu = true
						}
					}
					if(imaZamenu==true){
						json.zameneBroj++;
					}

					//Finalizacija
					var imaFinalizaciju = false;
					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraFinalizacija.indexOf(nalozi[i].obracun[j].code)>=0){
							imaFinalizaciju = true
						}
					}
					if(imaFinalizaciju==true){
						json.finalizacijaBroj++;
					}

					for(var j=0;j<nalozi[i].obracun.length;j++){
						if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)<10000){
							json.zamene0_10Broj++;
							json.zamene0_10 = json.zamene0_10 + parseFloat(nalozi[i].ukupanIznos);
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=10000 && parseFloat(nalozi[i].ukupanIznos)<=30000){
							json.zamene10_30Broj++;
							json.zamene10_30 = json.zamene10_30 + parseFloat(nalozi[i].ukupanIznos);
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=30000 && parseFloat(nalozi[i].ukupanIznos)<=60000){
							json.zamene30_60Broj++;
							json.zamene30_60 = json.zamene30_60 + parseFloat(nalozi[i].ukupanIznos);
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>60000 && parseFloat(nalozi[i].ukupanIznos)<100000){
							json.zamene60_100Broj++;
							json.zamene60_100 = json.zamene60_100 + parseFloat(nalozi[i].ukupanIznos);
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=100000 && parseFloat(nalozi[i].ukupanIznos)<150000){
							json.zamene100_150Broj++;
							json.zamene100_150 = json.zamene100_150 + parseFloat(nalozi[i].ukupanIznos);
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=150000 && parseFloat(nalozi[i].ukupanIznos)<250000){
							json.zamene150_250Broj++;
							json.zamene150_250 = json.zamene150_250 + parseFloat(nalozi[i].ukupanIznos);
							break;
						}else if(sifraZamene.indexOf(nalozi[i].obracun[j].code)>=0 && parseFloat(nalozi[i].ukupanIznos)>=250000){
							json.zamene250Broj++;
							json.zamene250 = json.zamene250 + parseFloat(nalozi[i].ukupanIznos);
							//console.log("ISTOK VELIKI ("+nalozi[i].vrstaRada+"): "+brojSaRazmacima(parseFloat(nalozi[i].ukupanIznos)))
							break;
						}
					}
				}
			}
			//OVERRIDE ZAMENE HERE SO IT ADDS UP posebne zamene izdeljene na delice
			json.zamene =
				json.zamene0_10 +
				json.zamene10_30 +
				json.zamene30_60 +
				json.zamene60_100 +
				json.zamene100_150 +
				json.zamene150_250 +
				json.zamene250;

			res.json({
	      success: true,
	      data: json,
	      trecaLica: naloziTrecihLica,
	      message: "Bravo"
	    });
    }catch(err){
    	logError(err);
    	res.json({
	      success: false,
	      message: "Izvinjavamo se ali iamo gresku bazi podataka sa brojem 20870"
	    });
    }
    
});
server.get("/podaciZaMapu", checkBearerToken, async (req, res) => {
    try {
        // 1. Aktivni radni nalozi
        var nalozi = await naloziDB.find({
            majstor: { $nin: podizvodjaci },
            statusNaloga: {
                $nin: [
                    "Završeno",
                    "Storniran",
                    "Vraćen",
                    "Fakturisan",
                    "Spreman za fakturisanje",
                    "Nalog u Stambenom"
                ]
            }
        }).toArray();

        // 2. Brojevi aktivnih naloga
        var brojeviNaloga = [];

        for (var i = 0; i < nalozi.length; i++) {
            brojeviNaloga.push(nalozi[i].broj);
        }

        // 3. Dodele za aktivne naloge
        var dodele = await dodeljivaniNaloziDB.find({
            nalog: { $in: brojeviNaloga }
        }).toArray();

        // 4. Dodavanje dodela u svaki nalog
        for (var i = 0; i < nalozi.length; i++) {
            nalozi[i].dodele = [];

            for (var j = 0; j < dodele.length; j++) {
                if (dodele[j].nalog == nalozi[i].broj) {
                    nalozi[i].dodele.push(dodele[j]);
                }
            }
        }

        // 5. Majstori bez podizvođača
        var majstori = await majstoriDB.find({
            uniqueId: { $nin: podizvodjaci }
        }).toArray();

        // 6. Poslednja evidencija ekipa
        var ekipe = await ekipeDB.find({})
            .sort({ _id: -1 })
            .limit(1)
            .toArray();

        // 7. Dodavanje vozila majstorima
        if (
            ekipe.length > 0 &&
            ekipe[0].prisustvo &&
            Array.isArray(ekipe[0].prisustvo.ekipe)
        ) {
            for (var i = 0; i < majstori.length; i++) {
                for (var j = 0; j < ekipe[0].prisustvo.ekipe.length; j++) {
                    if (
                        majstori[i].uniqueId ==
                        ekipe[0].prisustvo.ekipe[j].idMajstora
                    ) {
                        majstori[i].vozilo =
                            ekipe[0].prisustvo.ekipe[j].vozilo;
                    }
                }
            }
        }

        // 8. JSON odgovor
        res.json({
            success: true,
            nalozi: nalozi,
            majstori: majstori,
            message: "Podaci za mapu uspešno preuzeti"
        });

    } catch (err) {
        logError(err);

        res.json({
            success: false,
            message: "Greška pri preuzimanju podataka za mapu"
        });
    }
});



function getTimestamp(date){
  var currentDate = new Date(date);
  var currentHour = currentDate.getHours().toString().length==1 ? "0"+currentDate.getHours() : currentDate.getHours();
  var currentMinute = currentDate.getMinutes().toString().length==1 ? "0"+currentDate.getMinutes() : currentDate.getMinutes();
  return  currentHour +":"+currentMinute;
}

server.get("/dajMajstore", checkBearerToken, async (req, res) => {
  try{

  	var majstori = await majstoriDB.find({uniqueId:{$nin:podizvodjaci}}).toArray();
  	var json = [];
  	for(var i=0;i<majstori.length;i++){
  		var tempJson = {};
  		tempJson.id = majstori[i].uniqueId;
  		tempJson.name = majstori[i].ime;
  		tempJson.type = majstori[i].tipMajstora;
  		tempJson.region = majstori[i].region;
  		tempJson.active = majstori[i].aktivan;
  		json.push(tempJson)
  	}

		res.json({
      success: true,
      data: json,
      message: "Bravo majstori"
    });
  }catch(err){
  	logError(err);
  	res.json({
      success: false,
      message: "Izvinjavamo se ali iamo gresku bazi podataka sa brojem 20870"
    });
  }
});


server.get("/izvestajNalozi/:vozilo/:datum", checkBearerToken, async (req, res) => {
  try{
  	var datum = new Date(req.params.datum)
  	var dnevneEkipe = await dnevneEkipeDB.find({datum:getDateAsStringForDisplay(datum)}).toArray();
  	var warning = "";
  	var imaEkipa = true;
  	if(dnevneEkipe.length==0){
  		dnevneEkipe = await dnevneEkipeDB.findOne({},{ sort: { _id: -1 } });
  		imaEkipa = false;
  		warning = "Nema unete ekipe za ovaj datum. Koristim poslednji unos a to je bilo datuma "+dnevneEkipe.datum;
  	}
  	var ekipa = imaEkipa == true ? dnevneEkipe[0] : dnevneEkipe;
  	var majstorId = "";
  	var vozilo = req.params.vozilo;
  	for(var i=0;i<ekipa.ekipe.length;i++){
  		if(vozilo==ekipa.ekipe[i].vozilo){
  			majstorId = ekipa.ekipe[i].majstor;
  		}
  	}

  	var majstor = await majstoriDB.find({uniqueId:majstorId}).toArray();
  	if(majstor.length==0){
  		return res.json({
	      success: false,
	      message: "Nijedan majstor nije dodeljen tom vozilu za datum: "+ req.params.datum
	    });
  	}

  	var nalozi = await naloziDB.find({"datum.datum":getDateAsStringForDisplay(datum)}).toArray();
  	
  	var json = {};
  	json.nalozi = [];
  	json.majstor = majstor[0].ime;
  	json.vozilo = req.params.vozilo;
  	json.datum = req.params.datum;
  	json.warning = warning;
  	for(var i=0;i<nalozi.length;i++){
  		var nalog = nalozi[i];
  		var tempJson = {};
			tempJson.broj = nalog.broj;
			tempJson.adresa = nalog.adresa;
			tempJson.punaAdresa = nalog.punaAdresa;
			tempJson.radnaJedinica = nalog.radnaJedinica;
			tempJson.vremeNaloga = getTimestamp(nalog.datum.datetime);
			tempJson.coordinates = nalog.coordinates;
  		json.nalozi.push(tempJson);
  	}
		res.json({
      success: true,
      data: json,
      message: "Bravo nalozi"
    });
  }catch(err){
  	logError(err);
  	res.json({
      success: false,
      message: "Izvinjavamo se ali iamo gresku bazi podataka sa brojem 20870"
    });
  }
});

server.get("/naloziMajstora/:majstor/:datum", checkBearerToken, async (req, res) => {
  try{
  	var datum = new Date(req.params.datum)
  	var dodeljivaniNalozi = await dodeljivaniNaloziDB.find({"datum.datum":getDateAsStringForDisplay(datum),majstor:req.params.majstor}).toArray();
  	var brojeviNaloga = []
  	for(var i=0;i<dodeljivaniNalozi.length;i++){
  		delete dodeljivaniNalozi[i]._id;
  		brojeviNaloga.push(dodeljivaniNalozi[i].nalog)
  	}

  	var nalozi = await naloziDB.find({broj:{$in:brojeviNaloga}}).toArray();
  	for(var i=0;i<dodeljivaniNalozi.length;i++){
  		dodeljivaniNalozi[i].koordinate = {};
  		for(var j=0;j<nalozi.length;j++){
  			if(nalozi[j].broj==dodeljivaniNalozi[i].nalog){
  				dodeljivaniNalozi[i].koordinate = nalozi[j].coordinates;
  				break
  			}
  		}
  	}
		res.json({
      success: true,
      data: dodeljivaniNalozi,
      message: "Bravo nalozi"
    });
  }catch(err){
  	logError(err);
  	res.json({
      success: false,
      message: "Izvinjavamo se ali iamo gresku bazi podataka sa brojem 20870"
    });
  }
});

server.get("/mesecnoFakturisanje/:mesec/:godina", checkBearerToken, async (req, res) => {//mesec nije padded, znaci januar je 1 a ne 01, od 8og do 15og u mesecu da stize u 7 ujutru 
  try{
  	var mesec = Number(req.params.mesec);
		var godina = Number(req.params.godina);

		var startDate = new Date(godina, mesec - 1, 1).getTime();
		var endDate = new Date(godina, mesec, 1).getTime();

		var query = {
			"faktura.broj": {
				$exists: true,
				$ne: ""
			},
			"prijemnica.datum.datetime": {
				$gte: startDate,
				$lt: endDate
			}
		};


  	var nalozi = await naloziDB.find(query).toArray();
		var hmNalozi = await client.db("Hausmajstor").collection('Nalozi').find(query).toArray();

		var naloziToExport = nalozi.concat(hmNalozi);

		naloziToExport.sort((a, b) =>
			b.prijemnica.datum.datetime - a.prijemnica.datum.datetime
		);


		var csvString = "Broj Fakture;Datum PDV;Iznos/Osnovica;Penal;PDV;Iznos sa penalom i PDV;PG Iznos/Osnovica;PG PDV;PG Penal;PG Iznos sa PDVom;Vrsta Naloga\r\n";
		var data = [];

		for(var i=0;i<naloziToExport.length;i++){
			var json = {};
			var osnovica = parseFloat(naloziToExport[i].ukupanIznos);
			var iznosPenala = eval(osnovica* (100 - naloziToExport[i].faktura.penal)/100);
			var pdv = osnovica<=500000 ? osnovica*0.2 : 0;
			var iznosSaPenalomIPdv = osnovica + pdv - iznosPenala;
			var umanjenje = naloziToExport[i].vrstaRada=="HAUSMAJSTOR" ? 1 : 0.675;
			var pgOsnovica = osnovica * umanjenje;
			var pgPdv = pgOsnovica <=500000 ? pgOsnovica*0.2 : 0;
			var pgPenal = iznosPenala;
			var pgIznosSaPDVom = pgOsnovica + pgPdv - pgPenal;

			json.brojFakture = naloziToExport[i].faktura.broj;
			json.datumPDV = naloziToExport[i].prijemnica.datum.datum;
			json.osnovica = osnovica.toFixed(2);
			json.iznosPenala = iznosPenala.toFixed(2);
			json.pdv = pdv.toFixed(2);
			json.iznosSaPenalomIPdv = iznosSaPenalomIPdv.toFixed(2);
			json.pgOsnovica = pgOsnovica.toFixed(2);
			json.pgPdv = pgPdv.toFixed(2);
			json.pgPenal = pgPenal.toFixed(2);
			json.pgIznosSaPDVom = pgIznosSaPDVom.toFixed(2);
			json.vrstaRada = naloziToExport[i].vrstaRada;
			data.push(json);
		}
		res.json({
      success: true,
      data: data,
      message: "Bravo nalozi"
    });
  }catch(err){
  	logError(err);
  	res.json({
      success: false,
      message: "Izvinjavamo se ali iamo gresku bazi podataka sa brojem 21931"
    });
  }
});


server.get("/aktuelniNalozi", checkBearerToken, async (req, res) => {
    try{
    	var nalozi = await naloziDB.find({statusNaloga:{$nin:["Fakturisan","Spreman za fakturisanje","Storniran"]},majstor:{$nin:podizvodjaci}}).toArray();
    	var brojeviNaloga = [];
    	for(var i=0;i<nalozi.length;i++){
    		brojeviNaloga.push(nalozi[i].broj)
    	}
    	var izvestaji = await izvestajiDB.find({nalog:{$in:brojeviNaloga}}).toArray();
    	for(var i=0;i<nalozi.length;i++){
    		nalozi[i].izvestaji = [];
    		for(var j=0;j<izvestaji.length;j++){
    			if(izvestaji[j].nalog==nalozi[i].broj){
    				nalozi[i].izvestaji.push({
    					date:new Date(izvestaji[j].datetime),
    					izvestaj:izvestaji[j].izvestaj,
    					korisnik:izvestaji[j].user.name
    				})
    			}
    		}
    	}
    	var naloziJson = [];
    	for(var i=0;i<nalozi.length;i++){
    		var nalog = nalozi[i];
    		var nalogJson = {};
    		nalogJson.broj = nalog.broj;
    		nalogJson.adresa = nalog.adresa;
    		nalogJson.originalnaAdresa = nalog.punaAdresa;
    		nalogJson.opis = nalog.opis;
    		nalogJson.vrstaRada = nalog.vrstaRada;
    		nalogJson.radnaJedinica = nalog.radnaJedinica;
    		nalogJson.zahtevalac = nalog.zahtevalac;
    		nalogJson.statusNaloga = nalog.statusNaloga;
    		nalogJson.izvestaji = nalog.izvestaji;
    		nalogJson.date = new Date(nalog.datum.datetime);
    		naloziJson.push(nalogJson)
    	}

			res.json({
	      success: true,
	      data: naloziJson,
	      message: "Nema na cemu"
	    });
    }catch(err){
    	logError(err);
    	res.json({
	      success: false,
	      message: "Izvinjavamo se ali iamo gresku bazi podataka sa brojem 21772"
	    });
    }
});


server.get("/stambenoHM", checkBearerToken, async (req, res) => {
    try {
    		var statusi = [
            "Fakturisan",
            "Nalog u Stambenom",
            "Spreman za fakturisanje",
            "Možete fakturisati",
            "Vraćen",
            "Završeno",
            "Storniran"
        ];

        var query = {
            "statusNaloga": {
                $nin: statusi
            }
        };
        var nalozi = await client.db("Hausmajstor")
            .collection("Nalozi")
            .find(query)
            .toArray();

        var naloziToSend = [];

        for (var i = 0; i < nalozi.length; i++) {
            var nalog = nalozi[i];

            var nalogJson = {};

            nalogJson.broj = nalog.broj;
            nalogJson.statusNaloga = nalog.statusNaloga;
            nalogJson.ukupanIznos = nalog.ukupanIznos;
            nalogJson.radnaJedinica = nalog.radnaJedinica;
            nalogJson.majstor = nalog.majstor;
            nalogJson.dispecer = nalog.dispecer;
            nalogJson.iznosFakturePodizvodjaca = nalog.iznosFakturePodizvodjaca;

            naloziToSend.push(nalogJson);
        }

        res.json({
            success: true,
            data: naloziToSend,
            message: "Bravo nalozi"
        });

    } catch (err) {
        logError(err);

        res.json({
            success: false,
            message: "Izvinjavamo se, ali imamo grešku u bazi podataka sa brojem 22729"
        });
    }
});

server.get("/stambenoFakturisan/:datum1/:datum2", checkBearerToken, async (req, res) => {
    try {
        var datum1 = req.params.datum1;
        var datum2 = req.params.datum2;

        // Expected format: YYYY-MM-DD
        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(datum1) ||
            !/^\d{4}-\d{2}-\d{2}$/.test(datum2)
        ) {
            return res.json({
                success: false,
                message: "Neispravni parametri"
            });
        }

        var startDate = new Date(datum1 + "T00:00:00Z");
        var endDate = new Date(datum2 + "T00:00:00Z");

        if (
            isNaN(startDate.getTime()) ||
            isNaN(endDate.getTime()) ||
            startDate > endDate ||
            startDate.toISOString().slice(0, 10) !== datum1 ||
            endDate.toISOString().slice(0, 10) !== datum2
        ) {
            return res.json({
                success: false,
                message: "Neispravan raspon datuma"
            });
        }

        // Include the entire last day
        endDate.setUTCDate(endDate.getUTCDate() + 1);

        var query = {
            "prijemnica.datum.datetime": {
                $gte: startDate.getTime(),
                $lt: endDate.getTime()
            },
            statusNaloga: {
                $in: [
                    "Fakturisan",
				            "Možete fakturisati",
				            "Nalog u Stambenom",
                    "Spreman za fakturisanje"
                ]
            }
        };

        var nalozi = await client.db("Hausmajstor")
            .collection("Nalozi")
            .find(query)
            .toArray();

        var naloziToSend = [];

        for (var i = 0; i < nalozi.length; i++) {
            var nalog = nalozi[i];

            var nalogJson = {};

            nalogJson.broj = nalog.broj;
            nalogJson.statusNaloga = nalog.statusNaloga;
            nalogJson.ukupanIznos = nalog.ukupanIznos;
            nalogJson.radnaJedinica = nalog.radnaJedinica;
            nalogJson.majstor = nalog.majstor;
            nalogJson.dispecer = nalog.dispecer;
            nalogJson.iznosFakturePodizvodjaca = nalog.iznosFakturePodizvodjaca;

            naloziToSend.push(nalogJson);
        }

        res.json({
            success: true,
            data: naloziToSend,
            message: "Bravo nalozi"
        });

    } catch (err) {
        logError(err);

        res.json({
            success: false,
            message: "Izvinjavamo se, ali imamo grešku u bazi podataka sa brojem 22729"
        });
    }
});

server.get("/hmUser/:username", checkBearerToken, async (req, res) => {
    try {
    		var korisnici = await client.db("Hausmajstor")
            .collection("Korisnici")
            .find({"email":req.params.username})
            .toArray();
        if(korisnici.length==0){
        	return res.json({
	            success: false,
	            message: "Nepostojeci korisnik"
	        });
        }
        var korisnik = korisnici[0];
        delete korisnik.password;
        delete korisnik.role;
        delete korisnik.resetPassDate;
        delete korisnik.resetPassId;
        delete korisnik.resetPassTime;
        delete korisnik.kontakt;
        delete korisnik.umanjenje;
        korisnik.majstori = [];
        var majstori = await client.db("Hausmajstor")
            .collection("Majstori")
            .find({"dispecer":req.params.username})
            .toArray();
        for(var i=0;i<majstori.length;i++){
        	delete majstori[i].password;
        	delete majstori[i].telefon;
        	delete majstori[i].deviceid;
        	delete majstori[i].kontakt;
        	delete majstori[i].deviceId;
        }
        korisnik.majstori = majstori;

        res.json({
            success: true,
            data: korisnik,
            message: "Bravo nalozi"
        });
    } catch (err) {
        logError(err);
        res.json({
            success: false,
            message: "Izvinjavamo se, ali imamo grešku u bazi podataka sa brojem 22729"
        });
    }
});

// Zalepiti u app.js nakon definisanja naloziDB i ostalih Mongo kolekcija.
// Pretpostavlja se da Express vec koristi express.json().
// Finansijski pregled je dostupan samo ulozi 10.

var kompletStatusi = [
    "Završeno",
    "Nalog u Stambenom",
    "Spreman za fakturisanje",
    "Fakturisan",
    "Spreman za obračun"
];

function kompletAdmin(req, res) {
    if (!req.session || !req.session.user) {
        res.status(401).json({ success: false, message: "Morate biti prijavljeni." });
        return false;
    }
    if (Number(req.session.user.role) !== 10) {
        res.status(403).json({ success: false, message: "Nemate ovlašćenje za finansijski pregled." });
        return false;
    }
    return true;
}

function kompletBroj(value) {
    if (value === null || value === undefined || value === "") return 0;
    var parsed = Number(String(value).replace(/\s/g, "").replace(",", "."));
    return Number.isFinite(parsed) ? parsed : 0;
}

function kompletNovac(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
}

function kompletIspravanDatum(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    var [year, month, day] = value.split("-").map(Number);
    var date = new Date(Date.UTC(year, month - 1, day));
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Pocetak kalendarskog dana u Srbiji, nezavisno od TZ podešavanja Ubuntu servera.
// Koristi GMT+1 / GMT+2 offset za konkretan dan (uključujući letnje vreme).
function kompletPocetakDana(datum) {
    if (!kompletIspravanDatum(datum)) throw new Error("Neispravan datum");
    var [year, month, day] = datum.split("-").map(Number);
    var midnightUtc = Date.UTC(year, month - 1, day);
    var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Europe/Belgrade",
        timeZoneName: "shortOffset"
    }).formatToParts(new Date(midnightUtc));
    var zone = parts.find(p => p.type === "timeZoneName")?.value || "";
    var match = zone.match(/^GMT([+-])(\d{1,2})(?::(\d{2}))?$/);
    if (!match) throw new Error("Nije moguće odrediti vremensku zonu");
    var offsetMinutes = (Number(match[2]) * 60 + Number(match[3] || 0)) * (match[1] === "+" ? 1 : -1);
    return midnightUtc - offsetMinutes * 60000;
}

function kompletSledeciDan(datum) {
    var [year, month, day] = datum.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
}

function kompletOpsegDatuma(body) {
    var od, doEkskluzivno;
    if (body.period === "mesec") {
        if (typeof body.mesec !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(body.mesec)) return null;
        od = body.mesec + "-01";
        var [year, month] = body.mesec.split("-").map(Number);
        doEkskluzivno = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);
    } else if (body.period === "opseg") {
        if (!kompletIspravanDatum(body.od) || !kompletIspravanDatum(body.do) || body.od > body.do) return null;
        od = body.od;
        doEkskluzivno = kompletSledeciDan(body.do);
    } else {
        return null;
    }
    return { odMs: kompletPocetakDana(od), doMs: kompletPocetakDana(doEkskluzivno) };
}

function kompletEscapeRegex(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function kompletFakturaInfo(object) {
    if (!object || typeof object !== "object") return { postoji: false, detalji: "" };
    var fields = ["InvoiceId", "PurchaseInvoiceId", "SalesInvoiceId"];
    var values = fields.filter(field => object[field] !== undefined && object[field] !== null && object[field] !== "")
        .map(field => field + ": " + String(object[field]));
    return { postoji: values.length > 0, detalji: values.join(" | ") };
}

function kompletPrijemnicaUrl(value) {
    if (typeof value !== "string") return null;
    try {
        var parsed = new URL(value);
        // Dozvoljen je samo postojeći DO Spaces host za prijemnice.
        return parsed.protocol === "https:" && parsed.hostname === "hausmajstor.ams3.digitaloceanspaces.com" ? parsed.href : null;
    } catch (err) {
        return null;
    }
}

server.get("/administracija/komplet", (req, res) => {
    if (!req.session || !req.session.user) {
        return res.redirect("/login?url=" + encodeURIComponent(req.url));
    }
    if (Number(req.session.user.role) !== 10) {
        return res.status(403).render("message", {
            pageTitle: "Грешка",
            user: req.session.user,
            message: '<div class="text">Ваш налог није овлашћен за финансијски преглед.</div>'
        });
    }

    return res.render("administracija/komplet", {
        pageTitle: "Финансијски преглед налога",
        user: req.session.user,
        prikazOpstina: Array.from(new Set(radneJedinice)),
        opstinaGrupe: { ISTOK: istok, ZAPAD: zapad, BEOGRAD: radneJedinice },
        pocetnaRegija: String(req.session.user.region || "BEOGRAD").toUpperCase(),
        kompletStatusi: kompletStatusi
    });
});

server.post("/administracija/komplet/nalozi", async (req, res) => {
    if (!kompletAdmin(req, res)) return;

    try {
        var body = req.body || {};
        var opseg = kompletOpsegDatuma(body);
        if (!opseg) return res.status(400).json({ success: false, message: "Izaberite ispravan mesec ili datum od–do." });

        var dozvoljeneJedinice = new Set(radneJedinice);
        var jedinice = Array.isArray(body.jedinice)
            ? [...new Set(body.jedinice.filter(j => typeof j === "string" && dozvoljeneJedinice.has(j)))]
            : [];
        var statusi = Array.isArray(body.statusi)
            ? [...new Set(body.statusi.filter(s => kompletStatusi.includes(s)))]
            : [];
        if (!statusi.length) statusi = kompletStatusi.slice();

        var rows = [];
        if (jedinice.length) {
            var query = {
                radnaJedinica: { $in: jedinice },
                statusNaloga: { $in: statusi },
                "prijemnica.datum.datetime": { $gte: opseg.odMs, $lt: opseg.doMs }
            };

            var adresa = typeof body.adresa === "string" ? body.adresa.trim().slice(0, 150) : "";
            var brojNaloga = typeof body.broj === "string" ? body.broj.trim().slice(0, 80) : "";
            if (adresa) {
                var addressPattern = kompletEscapeRegex(adresa);
                query.$or = [
                    { adresa: { $regex: addressPattern, $options: "i" } },
                    { punaAdresa: { $regex: addressPattern, $options: "i" } }
                ];
            }
            if (brojNaloga) query.broj = { $regex: kompletEscapeRegex(brojNaloga), $options: "i" };

            var nalozi = await naloziDB.find(query, {
                projection: {
                    _id: 0, broj: 1, adresa: 1, punaAdresa: 1, radnaJedinica: 1,
                    statusNaloga: 1, majstor: 1, ukupanIznos: 1,
                    ukupanIznosPodizvodjaca: 1, prijemnica: 1, faktura: 1
                }
            }).sort({ "prijemnica.datum.datetime": -1, broj: -1 }).toArray();

            var poznatiPodizvodjaci = new Set(
                (typeof podizvodjaci !== "undefined" && Array.isArray(podizvodjaci) ? podizvodjaci : []).map(String)
            );

            for (var i = 0; i < nalozi.length; i++) {
                var n = nalozi[i];
                var iznos = kompletBroj(n.ukupanIznos);
                var trosak = kompletBroj(n.ukupanIznosPodizvodjaca);
                var penalKoeficijent = n.faktura && n.faktura.penal !== undefined && n.faktura.penal !== null
                    ? kompletBroj(n.faktura.penal) : 100;
                penalKoeficijent = Math.max(0, Math.min(100, penalKoeficijent));
                var penalProcenat = kompletNovac(100 - penalKoeficijent);
                var penalIznos = kompletNovac(iznos * penalProcenat / 100);
                var iznosPoslePenala = kompletNovac(iznos - penalIznos);
                var dobit = kompletNovac(iznosPoslePenala - trosak);
                var premijus = kompletFakturaInfo(n.faktura?.premijus);
                var pg = kompletFakturaInfo(n.faktura?.pg);
                var podFaktura = kompletFakturaInfo(n.faktura?.podizvodjac);
                var podizvodjac = trosak > 0 || poznatiPodizvodjaci.has(String(n.majstor)) || podFaktura.postoji;

                if (body.podizvodjac === "da" && !podizvodjac) continue;
                if (body.podizvodjac === "ne" && podizvodjac) continue;

                rows.push({
                    broj: String(n.broj || ""),
                    adresa: String(n.adresa || n.punaAdresa || ""),
                    radnaJedinica: String(n.radnaJedinica || ""),
                    status: String(n.statusNaloga || ""),
                    prijemnicaDatum: String(n.prijemnica?.datum?.datum || ""),
                    prijemnicaBroj: String(n.prijemnica?.broj || ""),
                    imaPrijemnicu: !!kompletPrijemnicaUrl(n.prijemnica?.lokacija),
                    fakturaBroj: String(n.faktura?.broj || ""),
                    fakturaDatum: String(n.faktura?.datum?.datum || ""),
                    podizvodjac: podizvodjac,
                    ukupanIznos: kompletNovac(iznos),
                    ukupanIznosPodizvodjaca: kompletNovac(trosak),
                    penalKoeficijent: penalKoeficijent,
                    penalProcenat: penalProcenat,
                    penalIznos: penalIznos,
                    iznosPoslePenala: iznosPoslePenala,
                    dobit: dobit,
                    premijus: premijus,
                    pg: pg
                });
            }
        }

        var summary = {
            brojNaloga: rows.length,
            ukupanIznos: 0, penalIznos: 0, iznosPoslePenala: 0,
            iznosPodizvodjaca: 0, dobit: 0, brojPodizvodjaca: 0,
            premijusFakture: 0, pgFakture: 0, poStatusima: {}
        };
        for (var status of kompletStatusi) summary.poStatusima[status] = 0;
        for (var row of rows) {
            summary.ukupanIznos += row.ukupanIznos;
            summary.penalIznos += row.penalIznos;
            summary.iznosPoslePenala += row.iznosPoslePenala;
            summary.iznosPodizvodjaca += row.ukupanIznosPodizvodjaca;
            summary.dobit += row.dobit;
            if (row.podizvodjac) summary.brojPodizvodjaca++;
            if (row.premijus.postoji) summary.premijusFakture++;
            if (row.pg.postoji) summary.pgFakture++;
            summary.poStatusima[row.status]++;
        }
        for (var field of ["ukupanIznos", "penalIznos", "iznosPoslePenala", "iznosPodizvodjaca", "dobit"]) {
            summary[field] = kompletNovac(summary[field]);
        }

        return res.json({ success: true, rows: rows, summary: summary });
    } catch (err) {
        logError(err);
        return res.status(500).json({ success: false, message: "Greška prilikom učitavanja finansijskih podataka." });
    }
});

// Prijemnicu isporučujemo kao attachment, jer `download` na eksternom linku
// (DigitalOcean Spaces) često otvori PDF umesto da ga preuzme.
server.get("/administracija/komplet/prijemnica/:broj", async (req, res) => {
    if (!kompletAdmin(req, res)) return;

    try {
        var nalog = await naloziDB.findOne({ broj: req.params.broj }, { projection: { "prijemnica.lokacija": 1 } });
        var url = kompletPrijemnicaUrl(nalog?.prijemnica?.lokacija);
        if (!url) return res.status(404).send("Prijemnica nije dostupna za preuzimanje.");

        var response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(20000) });
        if (!response.ok || !response.body) return res.status(502).send("Nije moguće preuzeti prijemnicu.");

        var safeBroj = String(req.params.broj).replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 70);
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", 'attachment; filename="prijemnica-' + safeBroj + '.pdf"');
        res.setHeader("Cache-Control", "private, no-store");
        var Readable = require("stream").Readable;
        Readable.fromWeb(response.body).on("error", function(err) {
            logError(err);
            res.destroy(err);
        }).pipe(res);
    } catch (err) {
        logError(err);
        if (!res.headersSent) return res.status(502).send("Greška prilikom preuzimanja prijemnice.");
        res.destroy(err);
    }
});


/*request(ntsOptions, (error,response,body)=>{
	if(error){
		logError(error);
	}else{
		var cookie = response.headers['set-cookie'];
		var headers = {
			'accept': 'application/json',
		  'Cookie': cookie,
		  'Content-Type': 'application/json'
		}
		var options = {
		    url: 'http://app.nts-international.net/ntsapi/allvehiclestate?timezone=UTC&sensors=true&ioin=true',
		    method: 'GET',
		    headers: headers
		};
		request(options, (error,response2,body2)=>{
			if(error){
				logError(error);
			}else{
				var options = {
				    url: 'https://app.nts-international.net/ntsapi/allvehicles',
				    method: 'GET',
				    headers: headers
				};
				request(options, (error,response3,body3)=>{
					if(error){
						logError(error)
					}else{
						try{
							var vehiclesInfo = JSON.parse(response3.body);
							console.log(vehiclesInfo);
							console.log("---------------------------------------------------")
							try{
								var vehicleStates = JSON.parse(response2.body);
								console.log(vehicleStates)
								console.log("---------------------------------------------------")
								
								//socket.emit('lokacijaMajstoraOdgovor',vehicleStates)
							}catch(err){
								logError(err)
								//socket.emit('lokacijaMajstoraOdgovor',[])
							}
						}catch(err){
							logError(err);
						}
					}
				});
			}
		});
	}
})*/


var vozila;

setInterval(function(){
	axios(config)
	.then(async response => {
	  token = response.data.access_token;
	  var json = {};

		var config2 = {
	      url: baseUrl + '/api/Client/GetClient',
	      method: 'POST', // If necessary
	      headers: { 
	          'Content-Type': 'application/json',
	          'Authorization': `Bearer ${token}`
	      },
	      data: { 'ClientId': telematicsId }
	  };

	  //Client data
	  var response = await axios(config2);
	  //console.log(response.data)
	  json.clientInfo = response.data.client[0];

	  
	  var config3 = {
	      url: baseUrl + '/api/Asset/GetDevicesCurrentData',
	      method: 'POST', // If necessary
	      headers: { 
	          'Content-Type': 'application/json',
	          'Authorization': `Bearer ${token}`
	      },
	      data: { 'ClientId': telematicsId }
	  };
	  var response = await axios(config3);
	  json.vozila = response.data;
	  vozila = JSON.parse(JSON.stringify(json))
	  io.emit('lokacijaMajstoraOdgovor',json)
	})
	.catch((error)=>{
		console.log(error)
		io.emit('lokacijaMajstoraOdgovor',"Greska")
	})


	/*request(ntsOptions, (error,response,body)=>{
			if(error){
				logError(error);
			}else{
				//console.log(response.headers['set-cookie']);
				var cookie = response.headers['set-cookie'];
				var headers = {
					'accept': 'application/json',
			    'Cookie': cookie,
			    'Content-Type': 'application/json'
				}
				var options = {
				    url: 'http://app.nts-international.net/ntsapi/allvehiclestate?timezone=UTC&sensors=true&ioin=true',
				    method: 'GET',
				    headers: headers
				};
				request(options, (error,response2,body2)=>{
					if(error){
						logError(error);
					}else{
						var options = {
						    url: 'https://app.nts-international.net/ntsapi/allvehicles',
						    method: 'GET',
						    headers: headers
						};
						request(options, (error,response3,body3)=>{
							if(error){
								logError(error)
							}else{
								try{
									var vehiclesInfo = JSON.parse(response3.body);
									try{
										var vehicleStates = JSON.parse(response2.body);
										io.emit('lokacijaMajstoraOdgovor',vehicleStates,vehiclesInfo)
									}catch(err){
										logError(err)
									}
								}catch(err){
									logError(err);
								}
							}
						});
					}
				});
			}
		});*/
},10000)


/*setTimeout(function(){
	io.emit("notification","noviNalog","<div class=\"title\">New work order</div><div class=\"text\"><a href=\"/nalog/1140703\" target=\"blank\">1140703</a> - <span class=\"adresa\">Nehruova 93</span> - <span class=\"radnaJedinica\">NOVI BEOGRAD</span></span></div>","NOVI BEOGRAD")
},30000)

setTimeout(function(){
	io.emit("notification","noviNalog","<div class=\"title\">New work order</div><div class=\"text\"><a href=\"/nalog/1140704\" target=\"blank\">1140704</a> - <span class=\"adresa\">Vukasoviceva 37</span> - <span class=\"radnaJedinica\">RAKOVICA</span></span></div>","RAKOVICA")
},40000)*/



io.on('connection', function(socket){

	socket.on('listaNalogaAdministracija', function(odDatuma,doDatuma,adresa,opstine){
		var dbFindStart	=	new Date().getTime();
		naloziDB.find({}).toArray()
		.then((nalozi) => {
			var naloziToSend	=	[];
			if(odDatuma && doDatuma){
				var startTime = new Date(odDatuma).getTime();
				var endTime = new Date(doDatuma).getTime();
				for(var i=0;i<nalozi.length;i++){
					var nalogDate	=	new Date(Number(nalozi[i].uniqueId.split("--")[1]));
					var nalogTime	=	new Date(getDateAsStringForInputObject(nalogDate)).getTime();
					delete nalozi[i]._id;
					delete nalozi[i].uniqueId;
					if(nalogTime>=startTime && nalogTime<=endTime){
						naloziToSend.push(nalozi[i]);
					}
				}
			}else{
				naloziToSend = nalozi;
			}

			

			for(var i=0;i<naloziToSend.length;i++){
				if(opstine.indexOf(naloziToSend[i].radnaJedinica)<0){
					naloziToSend.splice(i,1);
					i--;
				}
			}

			if(adresa){
				for(var i=0;i<naloziToSend.length;i++){
					if(!naloziToSend[i].adresa.toLowerCase().includes(adresa.toString().toLowerCase())){
						naloziToSend.splice(i,1);
						i--
					}
				}
			}


			var statistika	=	{};
			statistika.ukupnoNaloga				=	naloziToSend.length;
			statistika.ukupnoObracnuatih		=	0;
			statistika.ukupanIznos				=	0;
			statistika.ukupnoFakturisanih		=	0;
			statistika.ukupnoFakturisanIznos	=	0;
			statistika.pdvZaNaloge				=	0;
			statistika.ukupnoPodizvodjaca		=	0;
			statistika.ukupanIznosPodizvodjaca	=	0;

			for(var i=0;i<naloziToSend.length;i++){
				var iznosNaloga = isNaN(parseFloat(naloziToSend[i].ukupanIznos)) ? 0 : parseFloat(naloziToSend[i].ukupanIznos);
				if(iznosNaloga>0){
					statistika.ukupnoObracnuatih++;
					statistika.ukupanIznos = statistika.ukupanIznos+iznosNaloga;
				}

				if(naloziToSend[i].statusNaloga=="Fakturisan"){
					statistika.ukupnoFakturisanih++;
					statistika.ukupnoFakturisanIznos = statistika.ukupnoFakturisanIznos + iznosNaloga;
					var pdvZaNalog = iznosNaloga>500000 ? 0 : iznosNaloga*0.2;
					statistika.pdvZaNaloge = statistika.pdvZaNaloge + pdvZaNalog;
				}

				if(podizvodjaci.indexOf(naloziToSend[i].majstor)>=0){
					statistika.ukupnoPodizvodjaca++;
					statistika.ukupanIznosPodizvodjaca = statistika.ukupanIznosPodizvodjaca + iznosNaloga;
				}
			}
			socket.emit('listaNalogaAdministracijaOdgovor',1,statistika,naloziToSend,"Found in " + eval(new Date().getTime()/1000-dbFindStart/1000).toFixed(2)+"s");	
			
		})
		.catch((error)=>{
			logError(error);
			socket.emit('listaNalogaAdministracijaOdgovor',0,{},[],"Greska u pretrazi naloga",error);
		});
	});

	socket.on('listaFakturisanihNaloga', function(startTime,endTime,odBroja,doBroja){
		var dbFindStart	=	new Date().getTime();
		var warnings = [];
		naloziDB.find({statusNaloga:"Fakturisan"}).toArray()
		.then((nalozi) => {
			var naloziToSend	=	[];
			for(var i=0;i<nalozi.length;i++){
				var nalogToPush = {};
				nalogToPush.broj = nalozi[i].broj;
				nalogToPush.faktura = nalozi[i].faktura;
				nalogToPush.radnaJedinica = nalozi[i].radnaJedinica;
				nalogToPush.ukupanIznos = nalozi[i].ukupanIznos;
				nalogToPush.prijemnica = nalozi[i].prijemnica;
				if(startTime!="" && endTime!=""){
					var datetime = nalogToPush.prijemnica.datum.datetime;
					if(datetime>=startTime && datetime<=endTime){
						naloziToSend.push(nalogToPush)
					}
				}else if(odBroja!="" && doBroja!=""){
					if(nalogToPush.samoBroj == 0){
						warnings.push("Nije moguce odrediti broj fakture za nalog "+nalogToPush.broj+", broj fakture"+nalogToPush.brojFakture);
					}else{
						if(Number(nalogToPush.faktura.samoBroj)>=Number(odBroja) && Number(nalogToPush.faktura.samoBroj)<=Number(doBroja)){
							if(nalogToPush.faktura.broj.includes("2026")){
								naloziToSend.push(nalogToPush)	
							}
						}
					}
				}else{
					naloziToSend.push(nalogToPush)
				}
			}

			var statistika	=	{};
			statistika.ukupnoNaloga					=	naloziToSend.length;
			statistika.ukupanIznos					=	0;
			statistika.ukupanPdv						=	0;
			statistika.ukupnoPrekoPolaMil		=	0;
			statistika.osnovica							=	0;
			statistika.neoporezivo					=	0;

			statistika.ukupnoNalogaPG					=	naloziToSend.length;
			statistika.ukupanIznosPG					=	0;
			statistika.ukupanPdvPG						=	0;
			statistika.ukupnoPrekoPolaMilPG		=	0;
			statistika.osnovicaPG							=	0;
			statistika.neoporezivoPG					=	0;

			for(var i=0;i<naloziToSend.length;i++){
				if(isNaN(parseFloat(naloziToSend[i].ukupanIznos))){
					warnings.push("Nalog "+ naloziToSend.broj +" nema definisan iznos ("+naloziToSend[i].ukupanIznos+").")
				}
				var iznosNaloga = isNaN(parseFloat(naloziToSend[i].ukupanIznos)) ? 0 : parseFloat(naloziToSend[i].ukupanIznos);
				var iznosNalogaPG = iznosNaloga * 0.675;
				statistika.ukupanIznos = statistika.ukupanIznos + iznosNaloga;
				statistika.ukupanIznosPG = statistika.ukupanIznosPG + iznosNalogaPG;
				if(iznosNaloga>=500000){
					statistika.ukupnoPrekoPolaMil++;
					statistika.neoporezivo	= statistika.neoporezivo + iznosNaloga
				}else{
					statistika.ukupanPdv = statistika.ukupanPdv + iznosNaloga*0.2;
					statistika.osnovica	= statistika.osnovica + iznosNaloga;
				}

				if(iznosNalogaPG>=500000){
					statistika.ukupnoPrekoPolaMilPG++;
					statistika.neoporezivoPG	= statistika.neoporezivoPG + iznosNalogaPG;
				}else{
					statistika.ukupanPdvPG = statistika.ukupanPdvPG + iznosNalogaPG*0.2;
					statistika.osnovicaPG	= statistika.osnovicaPG + iznosNalogaPG;
				}
			}
			naloziToSend = naloziToSend.sort((a, b) => {
				if (a.faktura.samoBroj < b.faktura.samoBroj) {
					return -1;
				}
			});
			socket.emit('listaFakturisanihNalogaOdgovor',1,statistika,naloziToSend,"Found "+naloziToSend.length+" in " + eval(new Date().getTime()/1000-dbFindStart/1000).toFixed(2)+"s",warnings);	
			
		})
		.catch((error)=>{
			logError(error);
			socket.emit('listaFakturisanihNalogaOdgovor',0,{},[],"Greska u pretrazi naloga",error);
		});
	});

	socket.on('listaFakturisanihNalogaPoBroju', async function(odBroja,doBroja){
		var dbFindStart	=	new Date().getTime();
		var warnings = [];
		try{
			var nalozi = await naloziDB.find({statusNaloga:"Fakturisan"}).toArray();
			/*var nalozi2024 = await nalozi2024DB.find({statusNaloga:"Fakturisan"}).toArray();
			for(var i=0;i<nalozi2024.length;i++){
				nalozi.push(nalozi2024[i]);
			}*/
			var naloziToSend	=	[];
			for(var i=0;i<nalozi.length;i++){
				var nalogToPush = {};
				nalogToPush.broj = nalozi[i].broj;
				nalogToPush.faktura = nalozi[i].faktura;
				nalogToPush.radnaJedinica = nalozi[i].radnaJedinica;
				nalogToPush.ukupanIznos = nalozi[i].ukupanIznos;
				nalogToPush.prijemnica = nalozi[i].prijemnica;
				if(nalogToPush.faktura.samoBroj==0 || isNaN(Number(nalogToPush.faktura.samoBroj))){
					warnings.push("Nije moguce odrediti broj fakture za nalog "+nalogToPush.broj+", broj fakture"+nalogToPush.brojFakture);
				}else{
					if(Number(nalogToPush.faktura.samoBroj)>=Number(odBroja) && Number(nalogToPush.faktura.samoBroj)<=Number(doBroja)){
						if(nalogToPush.faktura.broj.includes("/2026")){
							naloziToSend.push(nalogToPush)
						}
						
					}
				}
			}

			var statistika	=	{};
			statistika.ukupnoNaloga					=	naloziToSend.length;
			statistika.ukupanIznos					=	0;
			statistika.ukupanPdv						=	0;
			statistika.ukupnoPrekoPolaMil		=	0;
			statistika.osnovica							=	0;
			statistika.neoporezivo					=	0;

			statistika.ukupnoNalogaPG					=	naloziToSend.length;
			statistika.ukupanIznosPG					=	0;
			statistika.ukupanPdvPG						=	0;
			statistika.ukupnoPrekoPolaMilPG		=	0;
			statistika.osnovicaPG							=	0;
			statistika.neoporezivoPG					=	0;

			for(var i=0;i<naloziToSend.length;i++){
				if(isNaN(parseFloat(naloziToSend[i].ukupanIznos))){
					warnings.push("Nalog "+ naloziToSend.broj +" nema definisan iznos ("+naloziToSend[i].ukupanIznos+").")
				}
				var iznosNaloga = isNaN(parseFloat(naloziToSend[i].ukupanIznos)) ? 0 : parseFloat(naloziToSend[i].ukupanIznos);
				var iznosNalogaPG = iznosNaloga * 0.675;
				statistika.ukupanIznos = statistika.ukupanIznos + iznosNaloga;
				statistika.ukupanIznosPG = statistika.ukupanIznosPG + iznosNalogaPG;
				if(iznosNaloga>=500000){
					statistika.ukupnoPrekoPolaMil++;
					statistika.neoporezivo	= statistika.neoporezivo + iznosNaloga
				}else{
					statistika.ukupanPdv = statistika.ukupanPdv + iznosNaloga*0.2;
					statistika.osnovica	= statistika.osnovica + iznosNaloga;
				}

				if(iznosNalogaPG>=500000){
					statistika.ukupnoPrekoPolaMilPG++;
					statistika.neoporezivoPG	= statistika.neoporezivoPG + iznosNalogaPG;
				}else{
					statistika.ukupanPdvPG = statistika.ukupanPdvPG + iznosNalogaPG*0.2;
					statistika.osnovicaPG	= statistika.osnovicaPG + iznosNalogaPG;
				}
			}
			for(var i=0;i<naloziToSend.length;i++){
				naloziToSend[i].sorting = Number(naloziToSend[i].faktura.samoBroj);
			}
			naloziToSend = naloziToSend.sort((a, b) => {
				if (a.sorting < b.sorting) {
					return -1;
				}
			});
			socket.emit('listaFakturisanihNalogaPoBrojuOdgovor',1,statistika,naloziToSend,"Found "+naloziToSend.length+" in " + eval(new Date().getTime()/1000-dbFindStart/1000).toFixed(2)+"s",warnings);	
			
		}catch(err){
			logError(error);
			socket.emit('listaFakturisanihNalogaOdgovor',0,{},[],"Greska u pretrazi naloga",error);
		}
	});

	socket.on('adresaPoBroju', async function(broj){
		try{
			var nalozi = await naloziDB.find({broj:broj.toString()}).toArray();
			if(nalozi.length>0){
				socket.emit('adresaPoBrojuOdgovor',nalozi[0].adresa)
			}else{
				var nalozi = await naloziTrecihLicaDB.find({broj:broj}).toArray();
				if(nalozi.length>0){
					socket.emit('adresaPoBrojuOdgovor',nalozi[0].adresa)
				}
			}
		}catch(err){
			logError(err)
		}
	})

	socket.on('nalogPoBroju', function(broj,elemId){
		naloziDB.find({broj:broj.toString()}).toArray()
		.then((nalozi) => {
			if(nalozi.length>0){
				socket.emit('nalogPoBrojuOdgovor',nalozi[0],elemId)
			}else{
				socket.emit('nalogPoBrojuOdgovor',"Greska",elemId)
			}
		})
		.catch((error)=>{
			logError(error)
				socket.emit('nalogPoBrojuOdgovor',"Greska",elemId)
		})
	})

	socket.on('lokacijaMajstora', function(broj){
		request(ntsOptions, (error,response,body)=>{
			if(error){
				logError(error)
				socket.emit('lokacijaMajstoraOdgovor',[])
			}else{
				//console.log(response.headers['set-cookie']);
				var cookie = response.headers['set-cookie'];
				var headers = {
					'accept': 'application/json',
			    'Cookie': cookie,
			    'Content-Type': 'application/json'
				}
				var options = {
				    url: 'http://app.nts-international.net/ntsapi/allvehiclestate?timezone=UTC&sensors=true&ioin=true',
				    method: 'GET',
				    headers: headers
				};
				request(options, (error,response2,body2)=>{
					if(error){
						logError(error);
					}else{
						var options = {
						    url: 'https://app.nts-international.net/ntsapi/allvehicles',
						    method: 'GET',
						    headers: headers
						};
						request(options, (error,response3,body3)=>{
							if(error){
								logError(error)
							}else{
								try{
									var vehiclesInfo = JSON.parse(response3.body);
									//console.log(vehiclesInfo);
									try{
										var vehicleStates = JSON.parse(response2.body);
										/*console.log(vehicleStates)
										console.log("---------------------------------------------------")
										console.log(vehiclesInfo)*/
										/*for(var i=0;i<vehicleStates.length;i++){
											for(var j=0;j<vehiclesInfo.length;j++){
												if(vehicleStates[i].vehicleId==vehiclesInfo[j].id){
													vehicleStates[i].licenceplate = vehiclesInfo[j].licenceplate;
												}
											}
										}*/
										/*for(var i=0;i<navigacijaInfo.length;i++){
											for(var j=0;j<vehicleStates.length;j++){
												if(navigacijaInfo[i].idNavigacije==vehicleStates[j].vehicleId){
													vehicleStates[j].imeMajstora = navigacijaInfo[i].imeMajstora;
													vehicleStates[j].nadimakMajstora = navigacijaInfo[i].nadimakMajstora;
													vehicleStates[j].brojTablice = navigacijaInfo[i].brojTablice;
													vehicleStates[j].brojVozila = navigacijaInfo[i].brojVozila;
													vehicleStates[j].tipVozila = navigacijaInfo[i].tipVozila;
													vehicleStates[j].statusVozila = navigacijaInfo[i].status;
												}
											}
										}

										for(var i=0;i<vehicleStates.length;i++){
											if(!vehicleStates[i].statusVozila){
												vehicleStates.splice(i,1);
												i--;
											}
										}*/

										/*for(var i=0;i<vehicleStates.length;i++){
											console.log(vehicleStates[i].statusMajstora)
										}*/
										socket.emit('lokacijaMajstoraOdgovor',vehicleStates)
									}catch(err){
										logError(err)
										socket.emit('lokacijaMajstoraOdgovor',[])
									}
								}catch(err){
									logError(err);
								}
							}
						});
					}
				});
			}
		});
	})

	socket.on('lokacijaWomi', function(broj){
		request(ntsOptions, (error,response,body)=>{
			if(error){
				logError(error)
				socket.emit('lokacijaWomiOdgovor',[])
			}else{
				//console.log(response.headers['set-cookie']);
				var cookie = response.headers['set-cookie'];
				var headers = {
					'accept': 'application/json',
			    'Cookie': cookie,
			    'Content-Type': 'application/json'
				}
				var options = {
				    url: 'http://app.nts-international.net/ntsapi/allvehiclestate?timezone=UTC&sensors=true&ioin=true',
				    method: 'GET',
				    headers: headers
				};
				request(options, (error,response2,body2)=>{
					if(error){
						logError(error);
					}else{
						var options = {
						    url: 'https://app.nts-international.net/ntsapi/allvehicles',
						    method: 'GET',
						    headers: headers
						};
						request(options, (error,response3,body3)=>{
							if(error){
								logError(error)
							}else{
								try{
									var vehiclesInfo = JSON.parse(response3.body);
									//console.log(vehiclesInfo);
									try{
										var vehicleStates = JSON.parse(response2.body);
										/*console.log(vehicleStates)
										console.log("---------------------------------------------------")
										console.log(vehiclesInfo)*/
										/*for(var i=0;i<vehicleStates.length;i++){
											for(var j=0;j<vehiclesInfo.length;j++){
												if(vehicleStates[i].vehicleId==vehiclesInfo[j].id){
													vehicleStates[i].licenceplate = vehiclesInfo[j].licenceplate;
												}
											}
										}*/
										for(var i=0;i<navigacijaInfo.length;i++){
											for(var j=0;j<vehicleStates.length;j++){
												if(navigacijaInfo[i].idNavigacije==vehicleStates[j].vehicleId){
													vehicleStates[j].imeMajstora = navigacijaInfo[i].imeMajstora;
													vehicleStates[j].nadimakMajstora = navigacijaInfo[i].nadimakMajstora;
													vehicleStates[j].brojTablice = navigacijaInfo[i].brojTablice;
													vehicleStates[j].brojVozila = navigacijaInfo[i].brojVozila;
													vehicleStates[j].tipVozila = navigacijaInfo[i].tipVozila;
													vehicleStates[j].statusVozila = navigacijaInfo[i].status;
												}
											}
										}

										for(var i=0;i<vehicleStates.length;i++){
											if(!vehicleStates[i].statusVozila){
												vehicleStates.splice(i,1);
												i--;
											}
										}

										for(var i=0;i<vehicleStates.length;i++){
											if(vehicleStates[i].tipVozila==""){
												vehicleStates.splice(i,1);
												i--;
											}
										}

										/*for(var i=0;i<vehicleStates.length;i++){
											console.log(vehicleStates[i].statusMajstora)
										}*/
										socket.emit('lokacijaWomiOdgovor',vehicleStates)
									}catch(err){
										logError(err)
										socket.emit('lokacijaWomiOdgovor',[])
									}
								}catch(err){
									logError(err);
								}
							}
						});



						
					}
				});
			}
		});
	})


	socket.on('stopoviMajstora', function(broj){










		request(ntsOptions, (error,response,body)=>{
			if(error){
				logError(error)
			}else{
				//console.log(response.headers['set-cookie']);
				var cookie = response.headers['set-cookie'];
				var headers = {
					'accept': 'application/json',
			    'Cookie': cookie,
			    'Content-Type': 'application/json'
				}
				var allVehicleStops = [];
				navigacijaInfo.forEach((value, index) =>{
					var options = {
					    url: 'https://app.nts-international.net/ntsapi/stops?vehicle='+value.idNavigacije+'&from='+getDateAsStringForInputObject(new Date())+' 00:00:00&to='+getDateAsStringForInputObject(new Date())+' 23:59:00&timzeone=UTC&version=2.3',
					    method: 'GET',
					    headers: headers
					};
					request(options, (error,response3,body3)=>{
						if(error){
							logError(error)
						}else{
							var stops = JSON.parse(response3.body)
							allVehicleStops.push(stops);

						}
					});		
				});
				var today = new Date();
				//today.setDate(today.getDate()-1);
				dodeljivaniNaloziDB.find({"datum.datum":getDateAsStringForDisplay(today)}).toArray()
				.then((dodeljivaniNalozi)=>{
					naloziDB.find({statusNaloga:{$nin:["Završeno","Nalog u Stambenom","Spreman za fakturisanje","Fakturisan","Storniran"]}}).toArray()
					.then((nedodeljeniNalozi)=>{
						for(var i=0;i<nedodeljeniNalozi.length;i++){
							for(var j=0;j<dodeljivaniNalozi.length;j++){
								if(dodeljivaniNalozi[j].nalog == nedodeljeniNalozi[i].broj){
									nedodeljeniNalozi.splice(i,1);
									i--;
								}
							}
						}
						setTimeout(function(){
							socket.emit("stopoviMajstoraOdgovor",allVehicleStops,navigacijaInfo,dodeljivaniNalozi,nedodeljeniNalozi)
						},2000)
					})
					.catch((error)=>{
						logError(error);
					})
					
				})
				.catch((error)=>{
					logError(error);
				})
				
				
			}
		});
	})


	socket.on('lokacijaTv3', function(broj){
		request(ntsOptions, (error,response,body)=>{
			if(error){
				console.log(error);
				socket.emit("lokacijaTv3Response",{type:-1,json:error.toString()})
			}else{
				var cookie = response.headers['set-cookie'];
				var headers = {
					'accept': 'application/json',
			    'Cookie': cookie,
			    'Content-Type': 'application/json'
				}
				var options = {
				    url: 'https://app.nts-international.net/ntsapi/allvehiclestate',
				    method: 'GET',
				    headers: headers
				};
				request(options, (error,response2,body2)=>{
					if(error){
						console.log(error)
						socket.emit("lokacijaTv3Response",{type:-1,json:error.toString()})
					}else{
						try{
							var responseJson = JSON.parse(response2.body);
							socket.emit("lokacijaTv3Response",{type:1,json:responseJson})
						}catch(error){
							console.log(error);
							socket.emit("lokacijaTv3Response",{type:-1,json:error.toString()})
						}

					}
				});
			}
		});
	})

	socket.on('administracija2', function(dummy){
		var json = {};
		json.beogradUgovorNaloziUkupno 					=	0;
		json.beogradUgovorNaloziDodeljeni 			=	0;
		json.beogradUgovorNaloziVraceni 				=	0;
		json.beogradUgovorNaloziIzvrseno 				=	0;
		json.beogradUgovorNaloziValidirano 			=	0;
		json.beogradUgovorNaloziNaOdobrenju 		=	0;
		json.beogradUgovorNaloziStornirano 			=	0;
		

		json.beogradUgovorFinansijeUkupno 			=	0;
		json.beogradUgovorFinansijeFakturisano 	=	0;
		json.beogradUgovorFinansijeValidirano 	=	0;
		json.beogradUgovorFinansijeNaOdobrenju 	=	0;
		json.beogradUgovorFinansijeVraceno		 	=	0;
		json.beogradUgovorFinansijeOdbijeno		 	=	0;


		json.beogradOvajMesecNaloziUkupno 				=	0;
		json.beogradOvajMesecNaloziDodeljeni 			=	0;
		json.beogradOvajMesecNaloziVraceni 				=	0;
		json.beogradOvajMesecNaloziIzvrseno 			=	0;
		json.beogradOvajMesecNaloziValidirano 		=	0;
		json.beogradOvajMesecNaloziNaOdobrenju 		=	0;
		json.beogradOvajMesecNaloziStornirano 		=	0;

		json.beogradOvajMesecFinansijeUkupno 			=	0;
		json.beogradOvajMesecFinansijeFakturisano =	0;
		json.beogradOvajMesecFinansijeValidirano 	=	0;
		json.beogradOvajMesecFinansijeNaOdobrenju =	0;
		json.beogradOvajMesecFinansijeVraceno		 	=	0;
		json.beogradOvajMesecFinansijeOdbijeno		=	0;


		json.beogradPrethodniMesecNaloziUkupno 			=	0;
		json.beogradPrethodniMesecNaloziStornirano 	=	0;

		json.beogradOvajMesecFinansijeUkupno 			=	0;
		json.beogradOvajMesecFinansijeFakturisano =	0;
		json.beogradOvajMesecFinansijeOdbijeno		=	0;


		json.istokOvajMesecNaloziUkupno 				=	0;
		json.istokOvajMesecNaloziDodeljeni 			=	0;
		json.istokOvajMesecNaloziVraceni 				=	0;
		json.istokOvajMesecNaloziIzvrseno 			=	0;
		json.istokOvajMesecNaloziValidirano 		=	0;
		json.istokOvajMesecNaloziNaOdobrenju 		=	0;
		json.istokOvajMesecNaloziStornirano 		=	0;

		json.istokOvajMesecFinansijeUkupno 			=	0;
		json.istokOvajMesecFinansijeFakturisano =	0;
		json.istokOvajMesecFinansijeValidirano 	=	0;
		json.istokOvajMesecFinansijeNaOdobrenju =	0;
		json.istokOvajMesecFinansijeVraceno		 	=	0;
		json.istokOvajMesecFinansijeOdbijeno		=	0;


		json.istokPrethodniMesecNaloziUkupno 			=	0;
		json.istokPrethodniMesecNaloziStornirano 	=	0;

		json.istokOvajMesecFinansijeUkupno 			=	0;
		json.istokOvajMesecFinansijeFakturisano =	0;
		json.istokOvajMesecFinansijeOdbijeno		=	0;






		json.zapadOvajMesecNaloziUkupno 				=	0;
		json.zapadOvajMesecNaloziDodeljeni 			=	0;
		json.zapadOvajMesecNaloziVraceni 				=	0;
		json.zapadOvajMesecNaloziIzvrseno 			=	0;
		json.zapadOvajMesecNaloziValidirano 		=	0;
		json.zapadOvajMesecNaloziNaOdobrenju 		=	0;
		json.zapadOvajMesecNaloziStornirano 		=	0;

		json.zapadOvajMesecFinansijeUkupno 			=	0;
		json.zapadOvajMesecFinansijeFakturisano =	0;
		json.zapadOvajMesecFinansijeValidirano 	=	0;
		json.zapadOvajMesecFinansijeNaOdobrenju =	0;
		json.zapadOvajMesecFinansijeVraceno		 	=	0;
		json.zapadOvajMesecFinansijeOdbijeno		=	0;


		json.zapadPrethodniMesecNaloziUkupno 			=	0;
		json.zapadPrethodniMesecNaloziStornirano 	=	0;

		json.zapadOvajMesecFinansijeUkupno 			=	0;
		json.zapadOvajMesecFinansijeFakturisano =	0;
		json.zapadOvajMesecFinansijeOdbijeno		=	0;
		var mesec = eval(new Date().getMonth()+1).toString().padStart("0",2);
		var prethodniMesec = eval(new Date().getMonth()).toString().padStart("0",2);
		var godina = new Date().getFullYear();

		naloziDB.find({}).toArray()
		.then((nalozi)=>{
			var brojeviNaloga = [];
			for(var i=0;i<nalozi.length;i++){
				if(brojeviNaloga.indexOf(Number(nalozi[i].broj))<0){
					brojeviNaloga.push(Number(nalozi[i].broj))
				}
			}
			console.log("Ukupno naloga: "+brojeviNaloga.length)
			portalStambenoTestDB.find({broj_naloga:{$in:brojeviNaloga}}).toArray()
			.then((ispravke)=>{
				console.log("Ukupno ispravki: "+ispravke.length)
				for(var i=0;i<nalozi.length;i++){
					nalozi[i].ispravke = [];
					for(var j=0;j<ispravke.length;j++){
						if(Number(nalozi[i].broj)==ispravke[j].broj_naloga){
							nalozi[i].ispravke.push(ispravke[j])
						}
					}

					nalozi[i].maxIznos = nalozi[i].ukupanIznos ? parseFloat(nalozi[i].ukupanIznos) : 0;
					for(var j=0;j<nalozi[i].ispravke.length;j++){
						var iznos = 0;
						for(var k=0;k<nalozi[i].ispravke[j].order_lines.length;k++){
							iznos = iznos + parseFloat(nalozi[i].ispravke[j].order_lines[k].ukupna_cena_dobavljaca)
						}
						if(nalozi[i].maxIznos<iznos){
							nalozi[i].maxIznos = parseFloat(iznos)
						}
					}

					json.beogradUgovorNaloziUkupno++;
					json.beogradUgovorFinansijeUkupno = json.beogradUgovorFinansijeUkupno + parseFloat(nalozi[i].ukupanIznos);
					if(["Završeno","Spreman za fakturisanje","Nalog u Stambenom","Fakturisan","Storniran"].indexOf(nalozi[i].statusNaloga)<0){
						json.beogradUgovorNaloziDodeljeni++;
					}

					if(nalozi[i].statusNaloga=="Vraćen"){
						json.beogradUgovorNaloziVraceni++;
					}

					if(["Završeno","Spreman za fakturisanje","Nalog u Stambenom"].indexOf(nalozi[i].statusNaloga)>=0){
						json.beogradUgovorNaloziIzvrseno++;
					}

					if(nalozi[i].statusNaloga=="Spreman za fakturisanje"){
						json.beogradUgovorNaloziValidirano++;
						json.beogradUgovorFinansijeValidirano = json.beogradUgovorFinansijeValidirano + parseFloat(nalozi[i].ukupanIznos);
					}

					if(nalozi[i].statusNaloga=="Nalog u Stambenom"){
						json.beogradUgovorNaloziNaOdobrenju++;
						json.beogradUgovorFinansijeNaOdobrenju = json.beogradUgovorFinansijeNaOdobrenju + parseFloat(nalozi[i].ukupanIznos);
					}

					if(nalozi[i].statusNaloga=="Storniran"){
						json.beogradUgovorNaloziStornirano++;
					}

					if(nalozi[i].statusNaloga=="Fakturisan"){
						json.beogradUgovorFinansijeFakturisano = json.beogradUgovorFinansijeFakturisano + parseFloat(nalozi[i].ukupanIznos);
						json.beogradUgovorFinansijeOdbijeno = json.beogradUgovorFinansijeOdbijeno + parseFloat(nalozi[i].maxIznos) - parseFloat(nalozi[i].ukupanIznos);
					}

					if(nalozi[i].statusNaloga=="Vraćen"){
						json.beogradUgovorFinansijeVraceno = json.beogradUgovorFinansijeVraceno + parseFloat(nalozi[i].ukupanIznos);
						json.beogradOvajMesecFinansijeVraceno = json.beogradOvajMesecFinansijeVraceno + parseFloat(nalozi[i].ukupanIznos);
						if(istok.indexOf(nalozi[i].radnaJedinica)>=0){
							json.istokOvajMesecNaloziVraceno++;
						}else if(zapad.indexOf(nalozi[i].radnaJedinica)>=0){
							json.zapadOvajMesecNaloziVraceno++;
						}

						json.beogradOvajMesecNaloziVraceni++;
						if(istok.indexOf(nalozi[i].radnaJedinica)>=0){
							json.istokOvajMesecNaloziVraceni++;
						}else if(zapad.indexOf(nalozi[i].radnaJedinica)>=0){
							json.zapadOvajMesecNaloziVraceni++;
						}

						if(["Završeno","Spreman za fakturisanje","Nalog u Stambenom","Fakturisan","Storniran"].indexOf(nalozi[i].statusNaloga)<0){
							json.beogradOvajMesecNaloziDodeljeni++;
							if(istok.indexOf(nalozi[i].radnaJedinica)>=0){
								json.istokOvajMesecNaloziDodeljeni++;
							}else if(zapad.indexOf(nalozi[i].radnaJedinica)>=0){
								json.zapadOvajMesecNaloziDodeljeni++;
							}
						}

						if(["Završeno","Spreman za fakturisanje","Nalog u Stambenom"].indexOf(nalozi[i].statusNaloga)>=0){
							json.beogradOvajMesecNaloziIzvrseno++;
							if(istok.indexOf(nalozi[i].radnaJedinica)>=0){
								json.istokOvajMesecNaloziIzvrseno++;
							}else if(zapad.indexOf(nalozi[i].radnaJedinica)>=0){
								json.zapadOvajMesecNaloziIzvrseno++;
							}
						}

						json.beogradOvajMesecNaloziUkupno++;
						json.beogradOvajMesecFinansijeUkupno = json.beogradOvajMesecFinansijeUkupno + parseFloat(nalozi[i].ukupanIznos);
						if(istok.indexOf(nalozi[i].radnaJedinica)>=0){
							json.istokOvajMesecNaloziUkupno++;
							json.istokOvajMesecFinansijeUkupno = json.istokOvajMesecFinansijeUkupno + parseFloat(nalozi[i].ukupanIznos);
						}else if(zapad.indexOf(nalozi[i].radnaJedinica)>=0){
							json.zapadOvajMesecNaloziUkupno++;
							json.zapadOvajMesecFinansijeUkupno = json.zapadOvajMesecFinansijeUkupno + parseFloat(nalozi[i].ukupanIznos);
						}

						if(nalozi[i].statusNaloga=="Spreman za fakturisanje"){
							json.beogradOvajMesecNaloziValidirano++;
							json.beogradOvajMesecFinansijeValidirano = json.beogradOvajMesecFinansijeValidirano + parseFloat(nalozi[i].ukupanIznos);
							if(istok.indexOf(nalozi[i].radnaJedinica)>=0){
								json.istokOvajMesecNaloziValidirano++;
								json.istokOvajMesecFinansijeValidirano = json.istokOvajMesecFinansijeValidirano + parseFloat(nalozi[i].ukupanIznos);
							}else if(zapad.indexOf(nalozi[i].radnaJedinica)>=0){
								json.zapadOvajMesecNaloziValidirano++;
								json.zapadOvajMesecFinansijeValidirano = json.zapadOvajMesecFinansijeValidirano + parseFloat(nalozi[i].ukupanIznos);
							}
						}

						if(nalozi[i].statusNaloga=="Nalog u Stambenom"){
							json.beogradOvajMesecNaloziNaOdobrenju++;
							json.beogradOvajMesecFinansijeNaOdobrenju = json.beogradOvajMesecFinansijeNaOdobrenju + parseFloat(nalozi[i].ukupanIznos);
							if(istok.indexOf(nalozi[i].radnaJedinica)>=0){
								json.istokOvajMesecNaloziNaOdobrenju++;
								json.istokOvajMesecFinansijeNaOdobrenju = json.istokOvajMesecFinansijeNaOdobrenju + parseFloat(nalozi[i].ukupanIznos);
							}else if(zapad.indexOf(nalozi[i].radnaJedinica)>=0){
								json.zapadOvajMesecNaloziNaOdobrenju++;
								json.zapadOvajMesecFinansijeNaOdobrenju = json.zapadOvajMesecFinansijeNaOdobrenju + parseFloat(nalozi[i].ukupanIznos);
							}
						}

						if(nalozi[i].statusNaloga=="Fakturisan"){
							
						}
					}




					if(nalozi[i].prijemnica.datum.datum.includes(mesec+"."+godina)){
						

						

						
					}

					if(nalozi[i].datum.datum.includes(mesec+"."+godina)){
						json.beogradOvajMesecNaloziStornirano++;
						if(istok.indexOf(nalozi[i].radnaJedinica)>=0){
							json.istokOvajMesecNaloziStornirano++;
						}else if(zapad.indexOf(nalozi[i].radnaJedinica)>=0){
							json.zapadOvajMesecNaloziStornirano++;
						}

					}


					if(nalozi[i].prijemnica.datum.datum.includes(prethodniMesec+"."+godina)){
						json.beogradPrethodniMesecNaloziUkupno++;
						json.beogradPrethodniMesecFinansijeUkupno = json.beogradPrethodniMesecFinansijeUkupno + parseFloat(nalozi[i].ukupanIznos);
						if(istok.indexOf(nalozi[i].radnaJedinica)>=0){
							json.istokPrethodniMesecNaloziUkupno++;
							json.istokPrethodniMesecFinansijeUkupno = json.istokPrethodniMesecFinansijeUkupno + parseFloat(nalozi[i].ukupanIznos);
						}else if(zapad.indexOf(nalozi[i].radnaJedinica)>=0){
							json.zapadPrethodniMesecNaloziUkupno++;
							json.zapadPrethodniMesecFinansijeUkupno = json.zapadPrethodniMesecFinansijeUkupno + parseFloat(nalozi[i].ukupanIznos);
						}
						if(nalozi[i].statusNaloga=="Fakturisan"){
							json.beogradPrethodniMesecFinansijeFakturisano = json.beogradPrethodniMesecFinansijeFakturisano + parseFloat(nalozi[i].ukupanIznos);
							json.beogradPrethodniMesecFinansijeOdbijeno = json.beogradPrethodniMesecFinansijeOdbijeno + parseFloat(nalozi[i].maxIznos) - parseFloat(nalozi[i].ukupanIznos);
							if(istok.indexOf(nalozi[i].radnaJedinica)>=0){
								json.istokPrethodniMesecFinansijeFakturisano = json.istokPrethodniMesecFinansijeFakturisano + parseFloat(nalozi[i].ukupanIznos);
								json.istokPrethodniMesecFinansijeOdbijeno = json.istokPrethodniMesecFinansijeOdbijeno + parseFloat(nalozi[i].maxIznos) - parseFloat(nalozi[i].ukupanIznos);
							}else if(zapad.indexOf(nalozi[i].radnaJedinica)>=0){
								json.zapadPrethodniMesecFinansijeFakturisano = json.zapadPrethodniMesecFinansijeFakturisano + parseFloat(nalozi[i].ukupanIznos);
								json.zapadPrethodniMesecFinansijeOdbijeno = json.zapadPrethodniMesecFinansijeOdbijeno + parseFloat(nalozi[i].maxIznos) - parseFloat(nalozi[i].ukupanIznos);
							}
						}
					}

					if(nalozi[i].datum.datum.includes(prethodniMesec+"."+godina)){
						json.beogradPrethodniMesecNaloziStornirano++;
						if(istok.indexOf(nalozi[i].radnaJedinica)>=0){
							json.istokPrethodniMesecNaloziStornirano++;
						}else if(zapad.indexOf(nalozi[i].radnaJedinica)>=0){
							json.zapadPrethodniMesecNaloziStornirano++;
						}
					}
				}
				console.log("FINISHED!!!")
				io.emit("administracija2Odgovor",json)

			})
			.catch((error)=>{
				console.log(error);
				io.emit("administracija2Odgovor","error")
			})


		})
		.catch((error)=>{
			console.log(error);
			io.emit("administracija2Odgovor","error")
		})
	})

});



process.on('SIGINT', function(){
	client.close();
	console.log("Database Closed [SIGINT]");
	process.exit();
});
process.on('SIGTERM', function(){
	client.close();
	console.log("Database Closed [SIGTERM]");
	process.exit();
});
process.on('exit', function(){
	client.close();
	console.log("Database Closed [EXIT]");
	process.exit();
});

process.on('uncaughtException', function (exception) {
  	logError(exception);
  	client.close();
	console.log("Database Closed [EXIT]");
	process.exit();
});


