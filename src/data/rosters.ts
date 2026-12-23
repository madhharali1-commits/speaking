export interface Student {
  no: number;
  id: string;
  name: string;
}

export interface Department {
  id: string;
  name: string;
  students: Student[];
}

export const INITIAL_DEPARTMENTS: Department[] = [
  {
    "id": "pharmacy",
    "name": "Pharmacy",
    "students": [
      {
        "no": 1,
        "id": "202510111",
        "name": "Alan Kawa Hussien"
      },
      {
        "no": 2,
        "id": "202510134",
        "name": "Alan Sardar Abdlqadr"
      },
      {
        "no": 3,
        "id": "20251011",
        "name": "Arman Nadhim Mustafa"
      },
      {
        "no": 4,
        "id": "20251018",
        "name": "Aros Bahzad Khalil"
      },
      {
        "no": 5,
        "id": "202410141",
        "name": "Awat Abdulhadi Rashid"
      },
      {
        "no": 6,
        "id": "20251017",
        "name": "Bahasht Pshtiwan Nariman"
      },
      {
        "no": 7,
        "id": "20251013",
        "name": "Bano Bahaldin Mahmood"
      },
      {
        "no": 8,
        "id": "202410135",
        "name": "Choman Kanan Kaka Hama"
      },
      {
        "no": 9,
        "id": "202510123",
        "name": "Dalya Hemn Abdalla"
      },
      {
        "no": 10,
        "id": "202510114",
        "name": "Dya Farman Jamal"
      },
      {
        "no": 11,
        "id": "202510131",
        "name": "Hawkar Yousif Abdalla"
      },
      {
        "no": 12,
        "id": "20251016",
        "name": "Hevar Jawhar Hussien"
      },
      {
        "no": 13,
        "id": "202510119",
        "name": "Honya Salah Ibrahim"
      },
      {
        "no": 14,
        "id": "202510128",
        "name": "Kashin Jhanbakhsh Mohammed"
      },
      {
        "no": 15,
        "id": "202510125",
        "name": "Kavin Faraidun Hussien"
      },
      {
        "no": 16,
        "id": "202510117",
        "name": "Kazhal Nadhim Hussien"
      },
      {
        "no": 17,
        "id": "202510135",
        "name": "Maria Yassin Abubakr"
      },
      {
        "no": 18,
        "id": "202510133",
        "name": "Marya Othman Mustafa"
      },
      {
        "no": 19,
        "id": "202510126",
        "name": "Masty Jamal Rashid"
      },
      {
        "no": 20,
        "id": "202510137",
        "name": "Miran Salah Ahmed"
      },
      {
        "no": 21,
        "id": "20251019",
        "name": "Mohammed Karwan Ali"
      },
      {
        "no": 22,
        "id": "202510113",
        "name": "Mohammed Salah Sabah"
      },
      {
        "no": 23,
        "id": "202510132",
        "name": "Paiwand Mahmood Bakr"
      },
      {
        "no": 24,
        "id": "202510112",
        "name": "Rafel Kaml Ali"
      },
      {
        "no": 25,
        "id": "202510129",
        "name": "Rayan Subhan Nadr"
      },
      {
        "no": 26,
        "id": "202510110",
        "name": "Sardasht Jalal Sahb"
      },
      {
        "no": 27,
        "id": "20251014",
        "name": "Sarko Hassan Mourf"
      },
      {
        "no": 28,
        "id": "202510122",
        "name": "Sarya Nawzad Kamal"
      },
      {
        "no": 29,
        "id": "202510124",
        "name": "Savya Rahim Mahmood"
      },
      {
        "no": 30,
        "id": "202510121",
        "name": "Shady Azad Taha"
      },
      {
        "no": 31,
        "id": "202510115",
        "name": "Shakhawan Jalil Hama Sharif"
      },
      {
        "no": 32,
        "id": "202510118",
        "name": "Soma Adnan Arif"
      },
      {
        "no": 33,
        "id": "20251012",
        "name": "Soma Amin Mohammed"
      },
      {
        "no": 34,
        "id": "202510120",
        "name": "Soma Farhad Hassan"
      },
      {
        "no": 35,
        "id": "202510127",
        "name": "Sonya Fath Aziz"
      },
      {
        "no": 36,
        "id": "202510116",
        "name": "Varin Kaml Mohammed"
      },
      {
        "no": 37,
        "id": "20251015",
        "name": "Wanawsha Rzgar Mahmood"
      }
    ]
  },
  {
    "id": "forensic-interior",
    "name": "Forensic & Interior",
    "students": [
      {
        "no": 1,
        "id": "20251057",
        "name": "Anya Luqman Hama Amin"
      },
      {
        "no": 2,
        "id": "202410822",
        "name": "Aram Mohammed Amin Majid"
      },
      {
        "no": 3,
        "id": "202510812",
        "name": "Aryan Kamaran Mohammed"
      },
      {
        "no": 4,
        "id": "202510824",
        "name": "Avin Sirwan Arkan"
      },
      {
        "no": 5,
        "id": "202510821",
        "name": "Aya Abdlstar Sami"
      },
      {
        "no": 6,
        "id": "202510810",
        "name": "Baban Mahmood Qadr"
      },
      {
        "no": 7,
        "id": "20251088",
        "name": "Bala Ali Othman"
      },
      {
        "no": 8,
        "id": "202510818",
        "name": "Dadwar Haydar Qadr"
      },
      {
        "no": 9,
        "id": "202510829",
        "name": "Danyar Khalil Abdulwahid"
      },
      {
        "no": 10,
        "id": "20251089",
        "name": "Gashbin Yousif Rahman"
      },
      {
        "no": 11,
        "id": "202510826",
        "name": "Goran Hama Amin Ahmed"
      },
      {
        "no": 12,
        "id": "20251081",
        "name": "Heshu Hussien Ahmed"
      },
      {
        "no": 13,
        "id": "20251054",
        "name": "Kanary Azad Karim"
      },
      {
        "no": 14,
        "id": "202510816",
        "name": "Kaziwa Ako Nasraldin"
      },
      {
        "no": 15,
        "id": "20251086",
        "name": "Lanya Shakhawan Hadi"
      },
      {
        "no": 16,
        "id": "20251053",
        "name": "Larin Dyar Bakr"
      },
      {
        "no": 17,
        "id": "202510823",
        "name": "Mastan Mohammed Omer"
      },
      {
        "no": 18,
        "id": "20251055",
        "name": "Mohammed Salah Sdiq"
      },
      {
        "no": 19,
        "id": "202510815",
        "name": "Nvar Hassan Hussien"
      },
      {
        "no": 20,
        "id": "20251084",
        "name": "Peshin Omed Omer"
      },
      {
        "no": 21,
        "id": "202510828",
        "name": "Rawezh Mohammed Hassan"
      },
      {
        "no": 22,
        "id": "20251058",
        "name": "Raz Dana Rasul"
      },
      {
        "no": 23,
        "id": "20251082",
        "name": "Saiwan Qadr Mahmood"
      },
      {
        "no": 24,
        "id": "20251083",
        "name": "Savin Sdiq Abdalla"
      },
      {
        "no": 25,
        "id": "202510510",
        "name": "Shanga Ramadhan Khalid"
      },
      {
        "no": 26,
        "id": "202510814",
        "name": "Shanyar Bakhtyar Latif"
      },
      {
        "no": 27,
        "id": "20251056",
        "name": "Shatw Peshraw Rafiq"
      },
      {
        "no": 28,
        "id": "202510827",
        "name": "Sivar Mahmood Namq"
      },
      {
        "no": 29,
        "id": "202510813",
        "name": "Sonya Othman Ibrahim"
      },
      {
        "no": 30,
        "id": "202510822",
        "name": "Tina Sirwan Tofiq"
      },
      {
        "no": 31,
        "id": "20251085",
        "name": "Yad Abas Hassan"
      },
      {
        "no": 32,
        "id": "20251059",
        "name": "Zahra Tarq Abdlhussien"
      },
      {
        "no": 33,
        "id": "20251052",
        "name": "Zana Ali Ahmed"
      },
      {
        "no": 34,
        "id": "20251087",
        "name": "Zanst Jalal Mohammed"
      },
      {
        "no": 35,
        "id": "202510820",
        "name": "Zardasht Othman Hussien"
      }
    ]
  },
  {
    "id": "nursing",
    "name": "Nursing",
    "students": [
      {
        "no": 1,
        "id": "202510256",
        "name": "Ale Awat Mohammed"
      },
      {
        "no": 2,
        "id": "202510286",
        "name": "Ali Omer Ali"
      },
      {
        "no": 3,
        "id": "202510257",
        "name": "Ana Aram Anwar"
      },
      {
        "no": 4,
        "id": "202510252",
        "name": "Arazw Khdr Hama"
      },
      {
        "no": 5,
        "id": "20251022",
        "name": "Aryan Aram Qadr"
      },
      {
        "no": 6,
        "id": "20251027",
        "name": "Asos Saifaldin Abdlrahman"
      },
      {
        "no": 7,
        "id": "202510291",
        "name": "Awin Bestun Salar"
      },
      {
        "no": 8,
        "id": "202510298",
        "name": "Awin Mohammed Rasul"
      },
      {
        "no": 9,
        "id": "202510220",
        "name": "Bakhan Juma Nury"
      },
      {
        "no": 10,
        "id": "20251024",
        "name": "Banw Jaza Ridha"
      },
      {
        "no": 11,
        "id": "202510263",
        "name": "Banw Shamal Hassan"
      },
      {
        "no": 12,
        "id": "202510289",
        "name": "Blnd Alan Mohammed"
      },
      {
        "no": 13,
        "id": "202510227",
        "name": "Chenar Luqman Hakim"
      },
      {
        "no": 14,
        "id": "202510210",
        "name": "Chya Rashid Mohammed"
      },
      {
        "no": 15,
        "id": "202510262",
        "name": "Danya Dhan Faraj"
      },
      {
        "no": 16,
        "id": "202510246",
        "name": "Darya Omer Hassen"
      },
      {
        "no": 17,
        "id": "202510278",
        "name": "Dastan Karim Abdalrahman"
      },
      {
        "no": 18,
        "id": "202510265",
        "name": "Derin Mahmood Ahmed"
      },
      {
        "no": 19,
        "id": "202510297",
        "name": "Dina Jamal Ali"
      },
      {
        "no": 20,
        "id": "202510234",
        "name": "Dya Dana Ali"
      },
      {
        "no": 21,
        "id": "202510273",
        "name": "Gashbin Jalal Mustafa"
      },
      {
        "no": 22,
        "id": "202510281",
        "name": "Gashbin Wahid Hussien"
      },
      {
        "no": 23,
        "id": "202510221",
        "name": "Gulan Khasraw Ghafur"
      },
      {
        "no": 24,
        "id": "202510284",
        "name": "Hanar Bakr Minw"
      },
      {
        "no": 25,
        "id": "202510267",
        "name": "Hawnaz Kadrian Khalid"
      },
      {
        "no": 26,
        "id": "202510219",
        "name": "Hazha Halo Ramadhan"
      },
      {
        "no": 27,
        "id": "202410263",
        "name": "Hlnd Farman Khalid"
      },
      {
        "no": 28,
        "id": "202510215",
        "name": "Raz Zana Anwar"
      },
      {
        "no": 29,
        "id": "202510295",
        "name": "Rozha Slah Rasul"
      },
      {
        "no": 30,
        "id": "202410260",
        "name": "Rozhyan Omar Mohammed"
      },
      {
        "no": 31,
        "id": "20251021",
        "name": "Shayda Mahmood Ali"
      },
      {
        "no": 32,
        "id": "202510276",
        "name": "Tre Abubakr Othman"
      },
      {
        "no": 33,
        "id": "202510241",
        "name": "Yara Dana Ali"
      },
      {
        "no": 34,
        "id": "202510255",
        "name": "Zhala Yassin Rahman"
      },
      {
        "no": 35,
        "id": "202510218",
        "name": "Zhwan Aram Hassan"
      }
    ]
  },
  {
    "id": "mechanic-mlt",
    "name": "Mechanic & MLT",
    "students": [
      {
        "no": 1,
        "id": "202510711",
        "name": "Ahmad Shafiq Saed"
      },
      {
        "no": 2,
        "id": "202510726",
        "name": "Aland Khalid Talib"
      },
      {
        "no": 3,
        "id": "202510710",
        "name": "Aland Mohammed Mahmood"
      },
      {
        "no": 4,
        "id": "202510714",
        "name": "Bwer Barzan Babakr"
      },
      {
        "no": 5,
        "id": "20251103",
        "name": "Chopy Choman Ismael"
      },
      {
        "no": 6,
        "id": "20251105",
        "name": "Chro Yaqub Rasul"
      },
      {
        "no": 7,
        "id": "202510728",
        "name": "Danyar Mohammed Hama Amin"
      },
      {
        "no": 8,
        "id": "20251074",
        "name": "Danyar Saman Hussien"
      },
      {
        "no": 9,
        "id": "202510716",
        "name": "Dyar Dawd Hama Saed"
      },
      {
        "no": 10,
        "id": "202510722",
        "name": "Dyar Mohammed Abdlrahman"
      },
      {
        "no": 11,
        "id": "20251104",
        "name": "Dyari Sabah Rashid"
      },
      {
        "no": 12,
        "id": "202510720",
        "name": "Goran Nasraldin Rouf"
      },
      {
        "no": 13,
        "id": "202510713",
        "name": "Hawbir Gharib Mohammed"
      },
      {
        "no": 14,
        "id": "20251102",
        "name": "Heshu Karim Rostam"
      },
      {
        "no": 15,
        "id": "20251106",
        "name": "Hozan Hassan Rashid"
      },
      {
        "no": 16,
        "id": "202510724",
        "name": "Kashma Twana Saed"
      },
      {
        "no": 17,
        "id": "202411011",
        "name": "Kawther Adl Qadr"
      },
      {
        "no": 18,
        "id": "20251073",
        "name": "Melyan Zana Jaffer"
      },
      {
        "no": 19,
        "id": "202510723",
        "name": "Mohammed Masoud Abdlrahman"
      },
      {
        "no": 20,
        "id": "20251077",
        "name": "Mustafa Abdlkhalq Qadr"
      },
      {
        "no": 21,
        "id": "202510712",
        "name": "Mustafa Nawzad Abdalla"
      },
      {
        "no": 22,
        "id": "20251101",
        "name": "Nergs Ibrahim Mohammed"
      },
      {
        "no": 23,
        "id": "20251078",
        "name": "Nwenar Abdalla Mahmood"
      },
      {
        "no": 24,
        "id": "20251072",
        "name": "Peshawa Jaza Ahmed"
      },
      {
        "no": 25,
        "id": "20251075",
        "name": "Ramyar Nadr Ahmed"
      },
      {
        "no": 26,
        "id": "202510717",
        "name": "Rans Wshyar Hamid"
      },
      {
        "no": 27,
        "id": "202510727",
        "name": "Rawezh Jafar Ridha"
      },
      {
        "no": 28,
        "id": "20251079",
        "name": "Rovar Bestun Tofiq"
      },
      {
        "no": 29,
        "id": "202510725",
        "name": "Sahand Syamand Othman"
      },
      {
        "no": 30,
        "id": "20251076",
        "name": "Shahram Shwan Othman"
      },
      {
        "no": 31,
        "id": "202510721",
        "name": "Zanwer Salh Ali"
      },
      {
        "no": 32,
        "id": "202510719",
        "name": "Zhir Saman Hussien"
      }
    ]
  },
  {
    "id": "legal-admin-graphic",
    "name": "Legal Admin & Graphic",
    "students": [
      {
        "no": 1,
        "id": "20251063",
        "name": "Andesh Hiwa Hama Gharib"
      },
      {
        "no": 2,
        "id": "20251066",
        "name": "Ara Twana Nury"
      },
      {
        "no": 3,
        "id": "20251069",
        "name": "Ayad Ghafur Mohammed Raza"
      },
      {
        "no": 4,
        "id": "202511213",
        "name": "Bahar Masoud Hama Amin"
      },
      {
        "no": 5,
        "id": "20251062",
        "name": "Bahman Aeub Abdlbari"
      },
      {
        "no": 6,
        "id": "202511210",
        "name": "Balen Yousif Abdalla"
      },
      {
        "no": 7,
        "id": "202511211",
        "name": "Barham Hassan Abdlqadr"
      },
      {
        "no": 8,
        "id": "20251125",
        "name": "Bita Halmat Ali"
      },
      {
        "no": 9,
        "id": "20251128",
        "name": "Dalya Hadi Mohammed"
      },
      {
        "no": 10,
        "id": "20251061",
        "name": "Hawsar Hassan Aziz"
      },
      {
        "no": 11,
        "id": "20251067",
        "name": "Lano Shamal Jamal"
      },
      {
        "no": 12,
        "id": "20251064",
        "name": "Mohammed Dlshad Mohammed"
      },
      {
        "no": 13,
        "id": "20251123",
        "name": "Paiwast Omer Othman"
      },
      {
        "no": 14,
        "id": "20251068",
        "name": "Ravyar Mawlood Fakhraldin"
      },
      {
        "no": 15,
        "id": "20251121",
        "name": "Rebar Hamajaza Mohammed Rashid"
      },
      {
        "no": 16,
        "id": "20251129",
        "name": "Roza Bakhtyar Rasul"
      },
      {
        "no": 17,
        "id": "202511212",
        "name": "Shaly Arsalan Salh"
      },
      {
        "no": 18,
        "id": "202511215",
        "name": "Shene Ridha Hama Saed"
      },
      {
        "no": 19,
        "id": "202511214",
        "name": "Shewaz Hamid Mustafa"
      },
      {
        "no": 20,
        "id": "20251127",
        "name": "Soz Tahir Omer"
      },
      {
        "no": 21,
        "id": "20251126",
        "name": "Zanyar Bakr Ali"
      },
      {
        "no": 22,
        "id": "20251065",
        "name": "Zhyar Ibrahim Brzo"
      }
    ]
  }
];
