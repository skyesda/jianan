// Schematic positions for the illustrated walking map (0–100 grid, north up, river to the east).
// These are relative positions for wayfinding between the ten sites, not navigation coordinates.
export const spots = [
  {id:0,x:40,y:51},
  {id:1,x:64,y:11},
  {id:2,x:34,y:62},
  {id:3,x:49,y:64},
  {id:4,x:69,y:62},
  {id:5,x:25,y:69},
  {id:6,x:56,y:31},
  {id:7,x:30,y:40},
  {id:8,x:45,y:36},
  {id:9,x:64,y:78}
]

export const shortNames = [
  ['巴公房子','Bagong'],
  ['大智门车站','Dazhimen'],
  ['东正教堂','Orthodox'],
  ['平和打包厂','Pinghe'],
  ['汇丰银行','HSBC'],
  ['詹天佑故居','Zhan'],
  ['八七会址','Aug 7'],
  ['外交部旧址','Ministry'],
  ['中共中央机关','CPC'],
  ['花旗银行','Citibank']
]

export const routes = [
  {
    id:'redbrick',
    zh:'红砖初见',
    en:'Red brick first look',
    time:['约 45 分钟','approx. 45 min'],
    distance:['约 1.5 公里','approx. 1.5 km'],
    intro:['从巴公房子的三角转角出发，看东正教堂的穹顶、平和打包厂的老砖，再到八七会址听一段红色往事。','Start at the triangular corner of Bagong House, take in the Orthodox church and Pinghe factory, then end at the August 7 Meeting Site.'],
    stops:[0,2,3,6]
  },
  {
    id:'banks',
    zh:'沿江银行线',
    en:'Riverside banks',
    time:['约 45 分钟','approx. 45 min'],
    distance:['约 1.7 公里','approx. 1.7 km'],
    intro:['从一元路的旧外交部走到胜利街，再折向沿江大道，对比汇丰与花旗两栋老银行大楼。','Walk from the old Foreign Ministry on Yiyuan Road through Shengli Street, then on to the riverside to compare the HSBC and Citibank buildings.'],
    stops:[7,8,4,9]
  },
  {
    id:'station',
    zh:'车站与名人',
    en:'Station & figures',
    time:['约 50 分钟','approx. 50 min'],
    distance:['约 1.8 公里','approx. 1.8 km'],
    intro:['从大智门老车站的钟楼出发，经过八七会址与巴公房子，最后到詹天佑亲手设计的故居。','Begin at the old Dazhimen station clock tower, pass the August 7 site and Bagong House, and finish at Zhan Tianyou’s own house.'],
    stops:[1,6,0,5]
  }
]
