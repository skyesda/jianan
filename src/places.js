// The first two fact indices link the map caption and date to the source register.
// Each fact carries its own reference, including in both speech scripts.
export const places = []
function site(name,en,aliases,street,address,year,era,tour,questions,rows) {
  const id=places.length
  const facts=rows.map(([ref,tags,zh,en],index)=>({ref,tags,zh,en,site:id,id:(id+1)*100+index}))
  places.push({id,zh:name,en,aliases:[name,en,...aliases.split('|')],street,address,year,era,
    tour:tour.map(i=>facts[i]), questions, facts})
}

site('巴公房子','Bagong House','巴公|巴宫房子|巴工房子|八公房子|巴诺夫|巴公邸|bagong|bagun','洞庭街与鄱阳街交会处','Dongting St & Poyang St','1910 年建成','Completed 1910',[2,1,4],[
 ['为什么叫“巴公房子”？','Where does the name come from?',1],
 ['这座红砖楼有什么建筑特色？','What makes the architecture special?',3,4],
 ['修缮时如何保留老红砖？','How was the brickwork restored?',5]
],[
 [1,'place','沿洞庭街走到鄱阳街，兰陵路和黎黄陂路也在这一带交会，巴公房子就在街角。','Bagong House stands at the meeting of Dongting, Poyang, Lanling and Lihuangpi streets.'],
 [1,'date owner name','“大巴公”和“小巴公”是俄国茶商巴诺夫兄弟的称呼。他们在1901年动工兴建这栋公寓，1910年落成。','Two Russian tea merchants, the Banov brothers, were called the elder and younger Bagong. Work on their apartment building began in 1901 and finished in 1910.'],
 [1,'shape use','站在街角，看看巴公房子两侧的红砖墙。它们沿街展开，围出一个三角形，这里曾是汉口规模最大的高等公寓。','Look at the two red brick walls spreading out along the streets. They form a triangle. Bagong House was once the largest luxury apartment building in Hankou.'],
 [22,'style floors','这栋古典复兴式的砖木楼地上三层、地下一层。沿着立面能看到露台、曲栏、拱券和立柱。','This brick and timber Classical Revival building has three storeys above a basement. Look for terraces, curved railings, arches and columns.'],
 [1,'detail shape','把目光移到尖角的三楼，那里有一间形似僧帽的厅室，人称“俄国缠头尖”。','Look up to the third floor at the narrow corner. A hall shaped like a monk’s hat earned the nickname “Russian turban tip”.'],
 [1,'repair','工人先洗、铲、磨掉旧粉刷层，露出砖面，再用调成同一色调的砖粉修补。','Workers washed, scraped and polished away old coatings, then used matching brick powder to repair the exposed surface.'],
 [2,'protect','江岸区文保名录将巴公房子列为省级文物保护单位，公布年份为2021年。','The district register records Bagong House as a provincial heritage site, listed in 2021.'],
 [22,'now open','2024年12月5日，修缮后的巴公房子以武汉风貌巴公邸酒店的身份正式开业。','The restored residence opened as the Bagong Hotel on December 5, 2024.'],
 [1,'protect','早在1993年，巴公房子就入选了武汉市首批一级优秀历史建筑。','In 1993, Bagong House was included in Wuhan’s first group of Grade One outstanding historic buildings.']
])
site('大智门火车站','Dazhimen Station','大智门|大智门车站|大智门站|大智门候车厅|大致门|老汉口站|dazhimen','京汉大道与车站路交会处','Jinghan Ave & Chezhan Rd','1903 年启用','Opened 1903',[2,1,3],[
 ['站房的四堡式设计有什么特点？','What is the four-tower design?',2],
 ['今天的站房是哪年改建的？','When was the station rebuilt?',3,1],
 ['老车站什么时候停用的？','When did the station close?',4]
],[
 [19,'place','在京汉大道和车站路交会处，可以找到这座法式老车站。','This French-style station stands where Chezhan Road meets Jinghan Avenue.'],
 [3,'date open','据武汉市政府刊载的图文，大智门火车站于1898年动工，1903年投入使用。','Wuhan’s municipal account dates the start of construction to 1898 and the opening of Dazhimen Station to 1903.'],
 [4,'style shape detail','抬头看大智门站房，半圆形大拱窗的两边各有两座塔堡。这是法国工程师设计的四堡式车站。','Look up at Dazhimen. Two towers flank each side of the huge semicircular window. French engineers designed this four-tower station.'],
 [4,'date repair owner','启用和改建是两件事。《武汉文史资料》记载，现存站房在1917年改建落成，工程使用了比利时贷款。','The opening and the rebuilding are separate events. Wuhan historical records date the rebuilt station to 1917 and mention a Belgian loan.'],
 [3,'close','1991年10月1日，新汉口火车站建成后，大智门火车站停用。新站的建筑仍延续了老站的一些特色。','Dazhimen closed on October 1, 1991, when the new Hankou Station was completed. Its successor retained features of the old design.'],
 [4,'floors use size','站房建筑面积超过4000平方米。楼下售票、候车，楼上办公。','The station covered over 4,000 square metres. Passengers bought tickets and waited downstairs, with offices above.'],
 [2,'protect','大智门火车站候车厅在2001年被公布为全国重点文物保护单位。','The waiting hall gained national heritage protection in 2001.'],
 [23,'rail','大智门火车站是京汉铁路在汉口的终点，车站钟楼曾是终点标志。','Dazhimen was the Hankou terminus of the Beijing–Hankou railway. Its clock tower marked the end of the line.'],
 [19,'rail','大智门是我国首条长距离标准轨铁路的南端终点站，后来也是京广线上的枢纽。','Dazhimen was the southern terminus of China’s first long-distance standard-gauge railway and later a hub on the Beijing–Guangzhou line.']
])
site('汉口东正教堂','Hankou Orthodox Church','东正教堂|东正教会|东正堂|orthodox|russian church','鄱阳街 38 号','38 Poyang St','1892—1895 年','1892–1895',[0,1,2,3],[
 ['教堂建于什么年代？','When was it built?',1],
 ['平和坊还藏着哪些老建筑？','What else is in Pinghe Block?',2,4],
 ['保护展示工程有何进展？','What conservation work is documented?',5]
],[
 [2,'place','沿着鄱阳街找到38号，就到了汉口东正教堂。','Look for number 38 on Poyang Street to find the Hankou Orthodox Church.'],
 [2,'date name','这座教堂在区文保名录里标注为“汉口东正教堂（俄）”，年代记为1892年至1895年。','The district register identifies it as the Russian Orthodox Church in Hankou and dates it to 1892–1895.'],
 [5,'near','把视线从教堂移向周边，同在平和坊的还有鲁兹故居和平和打包厂。','Look beyond the church. The former residence of Luzi and the Pinghe Packing Factory share the same block.'],
 [2,'protect','2014年，教堂被公布为湖北省文物保护单位。','The church was listed as a provincial heritage site in Hubei in 2014.'],
 [5,'near place','青岛路、洞庭街、天津路和鄱阳街，围出了平和坊这一片街区。','Qingdao Road, Dongting Street, Tianjin Road and Poyang Street frame Pinghe Block.'],
 [20,'repair','武汉市2025年的提案答复记载，教堂保护展示工程已获省文旅厅立项批复，当时正在推进修缮方案编制。','A 2025 municipal reply recorded provincial project approval for conservation and display, with restoration plans in preparation at the time.']
])
site('平和打包厂','Pinghe Packing Factory','平和|平和打包厂旧址|打包厂|平和打包场|pinghe|packing factory','青岛路 10—12 号','10–12 Qingdao Rd','1905 年建成','Completed 1905',[1,2,3],[
 ['这里过去打包什么货物？','What did workers pack here?',2],
 ['老厂房留下了哪些设备？','Which industrial features remain?',3],
 ['修缮工程得过什么奖？','Which award did it win?',5,4]
],[
 [7,'place protect','武汉市政府公布的平和打包厂旧址地址是江岸区青岛路10至12号，列入市级文物保护单位保护范围公告。','Wuhan’s municipal heritage notice lists the former factory at 10 to 12 Qingdao Road in Jiang’an.'],
 [6,'date owner','青岛路上的平和打包厂建成于1905年，是英国平和洋行在武汉的贸易打包基地。','Completed in 1905 on Qingdao Road, the Pinghe Packing Factory served as a packing base for a British trading firm.'],
 [6,'use goods','当年，工人把棉花、药材等大宗货物压紧、打包，再经长江水道运往欧洲。','Workers compressed cotton, medicinal herbs and other goods into bales. Those bales travelled down the Yangtze on their way to Europe.'],
 [8,'detail style','找找老厂房里的滑道和形似燕尾的钢梁。七栋相连的厂房还留着老红砖和消防喷淋系统。','Look for the chutes and swallowtail steel beams. The seven connected factory buildings also retain old red bricks and a fire sprinkler system.'],
 [6,'repair','这次修缮从2017年启动，到2024年全面完工。','Restoration began in 2017 and was completed in 2024.'],
 [18,'award','2019年，平和打包厂的保护与再利用工程获得联合国教科文组织亚太地区文化遗产保护荣誉奖。','In 2019, conservation and reuse of the factory was recognized in the UNESCO Asia-Pacific awards for cultural heritage conservation.'],
 [5,'now','老厂房修缮后吸引了文创企业和书店，成为平和坊的一部分。','Creative businesses and a bookshop moved into the restored premises in Pinghe Block.']
])

site('汉口汇丰银行','Hankou HSBC','汉口汇丰银行旧址|汇丰|hsbc','沿江大道 143 号','143 Yanjiang Ave','1917 年建成','Completed 1917',[2,1,3],[
 ['分行和大楼是同一年出现的吗？','Did the branch and its building open together?',2,1],
 ['路口的另一家银行是哪家？','Which other bank stood here?',3,4],
 ['这栋银行大楼何时列为国保？','When was it listed nationally?',5]
],[
 [2,'place','汉口汇丰银行旧址的门牌是沿江大道143号。','The former HSBC building in Hankou is at 143 Yanjiang Avenue.'],
 [9,'date','走到沿江大道与青岛路的交会处，眼前这栋汇丰银行大楼建成于1917年。','At the junction of Yanjiang Avenue and Qingdao Road, the HSBC building dates to 1917.'],
 [3,'open owner use','汇丰在汉口的故事比这栋楼更早。香港上海汇丰银行早在1866年就开设了汉口分行。','HSBC’s story in Hankou began before this building. The Hongkong and Shanghai Banking Corporation opened its Hankou branch in 1866.'],
 [9,'near compare','同一个路口还有花旗银行大楼，它在1921年建成，比汇丰大楼晚了四年。','The other bank at this junction is Citibank, completed in 1921, four years after the HSBC building.'],
 [2,'near','两个相邻的门牌很好记，花旗银行大楼是沿江大道142号，汇丰银行旧址是143号。','Remember the two street numbers. Citibank is at 142 Yanjiang Avenue and HSBC is at 143.'],
 [2,'protect','汉口汇丰银行旧址作为汉口近代建筑群的一部分，在2006年列入国家级文保名录。','The HSBC site was listed nationally in 2006 as part of the historic buildings of Hankou.']
])
site('詹天佑故居','Zhan Tianyou House','詹天佑|瞻天佑|詹天右|zhan tianyou|zhan’s|zhan house','洞庭街 65 号','65 Dongting St','1912—1919 年居住','In residence 1912–1919',[0,2,1],[
 ['这栋房子是詹天佑自己设计的吗？','Did Zhan design his own home?',2,3],
 ['定居武汉时他在修哪条铁路？','Which railway did he work on here?',1],
 ['故居何时对外开放？','When did the museum open?',4]
],[
 [10,'place','洞庭街65号从前的门牌是俄租界鄂哈街9号。这里曾是铁路工程师詹天佑的家。','Number 65 Dongting Street, once number 9 Eha Street in the former Russian concession, was railway engineer Zhan Tianyou’s home.'],
 [10,'date rail owner use','1912年至1919年，詹天佑主持修建汉粤川铁路，直到去世前一直住在这里。','Zhan lived here from 1912 until his death in 1919, while overseeing work on the Han-Yue-Chuan railway.'],
 [11,'design','这位铁路工程师也为自己设计了住宅。他买下地块，亲手画图，还监督了施工。','The railway engineer designed his own home. He bought the plot, drew up the plans and supervised construction.'],
 [11,'style detail floors','穿过铁门，是一座白灰相间的两层砖木楼。一楼门上方的匾额由卢嘉锡题写。','Inside the gate stands a two-storey grey and white brick-and-timber house. Lu Jiaxi wrote the inscription above the entrance.'],
 [10,'open now','故居陈列馆在1993年4月26日正式对外开放，2016年并入江汉关博物馆。','The exhibition opened to visitors on April 26, 1993. The museum became part of Jianghan Customs House Museum in 2016.'],
 [10,'protect','2001年，国务院将詹天佑故居公布为全国重点文物保护单位。','The State Council granted national heritage protection to the house in 2001.'],
 [10,'size exhibit','故居博物馆占地782平方米，陈列面积500平方米，展览用实物、影像和复原场景讲述詹天佑的一生。','The museum occupies a 782-square-metre site with 500 square metres of displays. Objects, images and recreated settings tell Zhan’s life story.']
])
site('八七会议会址','August 7 Meeting Site','八七会议|八七会址|87会议|八七纪念馆|august 7|august seventh|aug 7','鄱阳街 139 号','139 Poyang St','1920 年建成','Built 1920',[0,1,2],[
 ['会议具体在哪个房间召开？','In which room was the meeting held?',1],
 ['这里发生过什么历史事件？','What happened here?',2,3],
 ['纪念馆收藏了哪些文物？','What is in the collection?',5]
],[
 [12,'place','鄱阳街139号有个旧门牌，叫三教街41号。这里就是八七会议会址。','Number 139 Poyang Street was once 41 Sanjiao Street. This is the site of the August Seventh Meeting.'],
 [13,'date owner use detail','这排西式公寓名叫怡和新房，由英商怡和洋行在1920年投资兴建。会场就在其中一个单元二楼靠后巷的房间里。','The British firm Jardine Matheson financed this row of apartments in 1920. The meeting room was upstairs on the second floor, facing the back lane.'],
 [12,'event name','1927年8月7日，中共中央在这里召开紧急会议。我们今天说的“八七会议”，名字就来自这个日期。','On August 7, 1927, the Communist Party of China’s Central Committee held an emergency meeting here. Its name comes from that date.'],
 [13,'event people','毛泽东关于枪杆子里面出政权的著名论断，就是在这次会议上提出的。','It was at this meeting that Mao Zedong put forward his well-known statement about political power and the barrel of a gun.'],
 [17,'open floors style','这是一栋三层西式楼房。1978年8月7日，会址恢复原貌，纪念馆正式开放。','The building has three storeys and a Western design. The restored site opened as a memorial museum on August 7, 1978.'],
 [12,'exhibit','馆内重点文物包括邓小平题写的馆标、任弼时使用过的小提琴和陆沉的墨盒。','Collection highlights include Deng Xiaoping’s inscription for the museum, a violin used by Ren Bishi and an ink box used by Lu Chen.'],
 [2,'protect','八七会议会址在1982年列入国家级文保名录。','The site received national heritage protection in 1982.']
])
site('汉口国民政府外交部旧址','Former Foreign Ministry','外交部|市档案馆|原档案馆|foreign ministry|archives','一元路 5 号','5 Yiyuan Rd','1905 年建成','Built 1905',[1,2,3],[
 ['这栋楼先后有哪些用途？','How did its use change?',2,4],
 ['门廊和立面有什么特点？','What is special about the portico?',3],
 ['它是哪一级文保单位？','How is the building protected?',5]
],[
 [2,'place','在江岸区一元路5号，可以找到汉口国民政府外交部旧址。','The former Foreign Ministry stands at 5 Yiyuan Road in Jiang’an.'],
 [14,'date name','一元路5号的这座老楼建于1905年，许多读者还会在武汉市档案馆的旧资料里见到它。','This building at 5 Yiyuan Road dates to 1905. It also appears in accounts of the Wuhan Municipal Archives.'],
 [14,'use event','1912年后，江汉关监督公署和湖北交涉署在此办公。这栋楼后来也曾是武汉国民政府外交部的办公地点。','After 1912 it housed the customs superintendent’s office and the Hubei foreign affairs office. The Wuhan National Government’s Foreign Ministry also worked here.'],
 [14,'style floors detail','从正面看，两根柱子撑起中央的门廊，左右对称。这栋古典主义建筑地上三层，地下还有一层。','Two columns frame a central portico on the symmetrical facade. The Classical building has three floors above ground and a basement.'],
 [14,'open','国家档案局的介绍记录了武汉市档案馆正式开馆的日期，1964年10月15日。','The National Archives Administration dates the official opening of the Wuhan Municipal Archives to October 15, 1964.'],
 [2,'protect','2014年，汉口国民政府外交部旧址被公布为省级文物保护单位。','The former Foreign Ministry received provincial heritage protection in 2014.']
])
site('武汉中共中央机关旧址','Former CPC Central Office','中共中央|中央机关旧址|四民街|cpc central|central office','胜利街 163 号','163 Shengli St','20 世纪初','Early 1900s',[2,3,4],[
 ['“61号”为什么是机关的代称？','Why was it called Number 61?',2,3],
 ['纪念馆由哪三座建筑组成？','Which buildings form the museum?',4],
 ['有哪些复原陈列？','What can visitors see?',5]
],[
 [15,'place','纪念馆登记地址为胜利街163号，整个馆区从163号延伸到171号，靠近黎黄陂路。','The memorial museum is registered at 163 Shengli Street. Its grounds extend to number 171, near Lihuangpi Road.'],
 [21,'date style','据武汉文史资料记载，旧址原为20世纪初建造的中西合璧式住宅。','Local historical records describe residences built in the early twentieth century, combining Chinese and Western styles.'],
 [15,'event owner','1927年4月，中共中央机关从上海迁来武汉，落脚在汉口四民街61号和62号。','In April 1927, the central offices of the Communist Party of China moved from Shanghai to numbers 61 and 62 Simin Street in Hankou.'],
 [15,'use name','中央政治局常委会和中央秘书厅曾在这里办公。“61号”这个门牌，也就成了当时中共中央机关的代称。','The Politburo Standing Committee and the Central Secretariat worked here. The street number, 61, became shorthand for the central offices.'],
 [15,'near now','如今的纪念馆包括三处历史建筑，分别是中共中央机关旧址、唐生智公馆旧址和怡和洋行公寓旧址。','The museum brings together the former central offices, Tang Shengzhi’s residence and the former Jardine Matheson apartments.'],
 [15,'exhibit size','馆内设有“中共中央在武汉”基本陈列和31个复原陈列，展厅面积约3000平方米。','The museum features a permanent exhibition on the Central Committee in Wuhan and 31 recreated settings across about 3,000 square metres of galleries.'],
 [15,'protect','武汉市文旅局的介绍将纪念馆列为国家二级博物馆、全国重点文物保护单位。','The municipal culture and tourism bureau lists the museum as a national second-grade museum and a nationally protected heritage site.']
])
site('汉口花旗银行','Hankou Citibank','花旗银行|花旗|citibank|city bank','沿江大道 142 号','142 Yanjiang Ave','1921 年建成','Completed 1921',[2,1,3],[
 ['屋顶的数字是什么意思？','What does the date on the roof mean?',2],
 ['银行大楼由谁设计和承建？','Who designed and built it?',1],
 ['地上和地下各有几层？','How many floors are there?',4]
],[
 [2,'place','汉口花旗银行大楼有两个好认的门牌，青岛路1号和沿江大道142号。','There are two addresses for the Citibank building in Hankou, 1 Qingdao Road and 142 Yanjiang Avenue.'],
 [16,'date design owner use','美国花旗银行大楼于1921年落成，景明洋行负责设计，魏清记营造厂负责施工。','The American Citibank building was completed in 1921. The design came from Jingming, and the Weiqingji construction firm built it.'],
 [16,'detail name','看花旗银行大楼时，不妨从屋顶看起。女儿墙中央有一组石塑数字“1921”，把建成年份写在了楼上。','Start at the roof of the Citibank building. The stone numerals 1921 at the centre of the parapet tell you the year of completion.'],
 [16,'style shape','从二楼一直延伸到四楼的八根爱奥尼克式立柱，组成了一道柱廊。这是简化古典主义风格的建筑。','Eight Ionic columns rise from the second floor to the fourth, forming a colonnade in a simplified Classical design.'],
 [16,'size floors','大楼高29.5米，地上五层、地下一层，建筑面积为6153平方米。','The building stands 29.5 metres tall with five floors above ground, a basement and 6,153 square metres of floor space.'],
 [2,'protect','江岸区名录记载，花旗银行大楼在2019年归入国家级的汉口近代建筑群。','The district register records the building’s inclusion in the nationally protected Hankou group in 2019.'],
 [9,'compare near','同在沿江大道青岛路口，汇丰银行大楼1917年落成，比花旗银行大楼早四年。','At the same junction, HSBC was completed in 1917, four years before Citibank.']
])
export const facts = places.flatMap(p=>p.facts)
export const lookup = new Map(facts.map(f=>[f.id,f]))


