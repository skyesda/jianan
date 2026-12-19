import {lookup} from './places.js'
// Each beat names its supporting record. Extra search terms point to details in the same source.
export const stories=[]
function site(...items){
 const site=stories.length
 stories.push(items.map(([label,english,title,headline,clue,photo,...lines],view)=>{
   const id='s'+(site+1)+'-'+view
   const parts=lines.map(([n,zh,en,terms],i)=>{
     const f=lookup.get(n)
     return {id:id+'-'+i,site,base:n,ref:f.ref,zh,en,terms}
   })
   return {id,site,view,label:[label,english],title:[title,headline],clue,photo,parts,
    zh:parts.map(p=>p.zh).join(''),en:parts.map(p=>p.en).join(' ')}
 }))
}
site(
 ['街角','Street corner','尖角里藏着什么？','What fits in that corner?',/街角|路口|拐角|转角|尖角|尖阁|三角|corner|triangle/i,'01-3',
  [102,'先别急着看整栋楼。把手指放在视线里，沿着两面红砖墙各画一条线。它们在哪儿碰头？','Trace the two red brick walls in the air. Where do the lines meet?'],
  [104,'就在那个尖角，抬头数到三楼。两面墙挤得这么近，里面居然留出了一间厅室。它形似僧帽，得了个名字，叫“俄国缠头尖”。','Look up to the third floor at the point. Even in that narrow space there was room for a hall. Its shape reminded people of a monk’s hat. They nicknamed it the Russian Turban Tip.'],
  [102,'再看两面墙向远处伸展。这个小小的尖角，连着当年汉口规模最大的高等公寓。','Now follow those walls back out. That little point belonged to what was once the largest luxury apartment building in Hankou.']],
 ['红砖墙边','Brick wall','一面墙是怎么找回红色的？','How the red came back',/墙|砖|修缮|修复|粉刷|brick|wall|restor/i,'01-2',
  [105,'在墙边挑一块红砖，看它和旁边那一块，颜色完全一样吗？修这面墙的时候，工人得先把砖找回来。','Pick a brick and compare its colour with the next one. The first task for the restorers was to find the bricks under the old finish.'],
  [105,'他们用水洗，用工具铲，再一点点磨，剥掉旧粉刷层，直到砖面露出来。缺了的地方，用调成相近颜色的砖粉来补。','They washed, scraped and polished the wall until the brick faces emerged. They matched the colour of the missing patches with brick powder.'],
  [105,'下次再看见这面墙，试试找一处修补的痕迹。越难找，越能体会那道配色的工夫。','See if you can spot a repair. The longer it takes, the more you can appreciate the work of matching those colours.']],
 ['酒店门前','Hotel entrance','从一把房门钥匙说起','A change of keys',/酒店|门口|门前|入口|正门|大门|公寓|楼梯|hotel|door|entrance/i,'01-5',
  [101,'站在门前，想想“巴公”是谁。这里的名字里其实有两个人。俄国茶商巴诺夫兄弟，人称“大巴公”和“小巴公”。他们的公寓在1910年落成。','Whose name is on this building? Bagong was a nickname shared by two Russian tea merchants, the Banov brothers. Their apartment building was completed in 1910.'],
  [107,'到了2024年12月5日，公寓换了一种迎客的方式。修缮后的巴公邸酒店开业了。','On December fifth, 2024, the building began welcoming guests in a new way. The restored Bagong Hotel opened its doors.'],
  [107,'有件东西一直留在楼里。原来的十座木质楼梯全保留了下来。一扇门后，两段生活，走的是同一批楼梯。','Something stayed through that change. All ten original wooden staircases were retained. Two chapters in the life of one building, linked by the same stairs.','10座木质楼梯 保留']]
)
site(
 ['站房正面','Station front','一座车站，两个年份','Two dates for one station',/正面|塔堡|拱窗|钟楼|四堡|tower|arch|front/i,'02-3',
  [202,'找到正中那扇半圆形大拱窗了吗？往两边数，每边各有两座塔堡。记住这个轮廓，它能帮你解开一道年份题。','Find the great semicircular window. Count the towers on either side. Two on the left, two on the right. Keep that outline in mind for a puzzle about dates.'],
  [201,'大智门车站1903年就投入使用了。那时的旅客，看到的就是眼前这座站房吗？','Dazhimen Station opened in 1903. Did its first passengers see the building in front of you?'],
  [203,'《武汉文史资料》记载，现存站房在1917年改建落成。车站先迎来了旅客，后来才有了这副四堡式的面孔。','The Wuhan historical journal dates the rebuilt station hall to 1917. Trains were already calling here before the station acquired this four-towered face.']],
 ['门洞旁','Entrance','从楼下一直听到楼上','Downstairs, upstairs',/门口|门前|门洞|里面|正门|内部|候车|站内|入口|inside|door|entrance/i,'02-2',
  [205,'从门口看进去，先想一个问题。要是到这里买一张车票，需要上楼吗？','Look towards the doorway. If you had come here to buy a ticket, would you have needed the stairs?'],
  [205,'当年的售票和候车都在楼下，楼上留给了办公室。四千多平方米的站房，把两种忙碌分在了上下两层。','Ticket sales and waiting rooms were downstairs. The offices were upstairs. Over four thousand square metres of station space held two different kinds of busy day.'],
  [204,'1991年10月1日，新汉口火车站建成后，大智门车站停用了。今天再看这个门洞，你知道当年的旅客会在哪一层等车了。','On October first, 1991, Dazhimen closed after the new Hankou station was built. Look back at that doorway. Now you know where passengers waited.']],
 ['车站路上','Chezhan Road','老站停了，轮廓还在','The outlines that travelled',/车站路|街对面|远处|街口|路上|远看|across|down the street|road/i,'02-4',
  [200,'从车站路望向京汉大道的交会处，找找那座法式站房。','Look towards the junction of Chezhan Road and Jinghan Avenue. Find the French-style station building.'],
  [208,'这座车站曾是我国第一条长距离标准轨铁路的南端终点，后来又成了京广线上的枢纽。车站的角色，从一条线的尽头，变成了连接南北的一站。','It was the southern terminus of China’s first long-distance standard-gauge railway. Later it became a hub on the Beijing–Guangzhou line. An endpoint had become a link.'],
  [204,'1991年，老站停用。可要是你见过新汉口站，不妨比一比。新站也沿用了老站的建筑特色。','The old station closed in 1991. If you know the new Hankou station, compare their outlines. The new building carries echoes of this one.']]
)
site(
 ['38号门前','No. 38','门牌上的一段时间','A date that spans years',/门口|门前|门牌|38号|正面|front|door/i,'03-3',
  [300,'在鄱阳街上，先记住一个数字，三十八。这是汉口东正教堂的门牌。','On Poyang Street, start with one number. Thirty-eight is the address of the Hankou Orthodox Church.'],
  [301,'如果给这座教堂写一张生日卡，年份该怎么填？江岸区的文保名录在年代一栏写下了一段时间，从1892年到1895年。','What year would you write on a birthday card for this church? The district heritage register gives a span, from 1892 to 1895.'],
  [303,'名录上还有一个容易看错的年份，2014年。那一年，教堂被公布为湖北省文物保护单位。一个门牌，串起了建造和保护两段历史。','There is another date in the register. In 2014 the church received provincial heritage protection. One address holds both the building’s early history and a later chapter of care.']],
 ['平和坊街口','Block entrance','教堂与打包厂为何同框？','A church and a factory',/街口|街角|附近|平和坊|路口|对面|block|corner|nearby/i,'03-2',
  [304,'站在街口，用四条街给这里画一个框。青岛路、洞庭街、天津路和鄱阳街，围起来的地方叫平和坊。','Frame this block with four streets. Qingdao, Dongting, Tianjin and Poyang enclose the area known as Pinghe Block.'],
  [302,'框里有眼前的东正教堂，有鲁兹故居，还有平和打包厂。只读名字，你会把这三栋建筑放到一起吗？','Inside that frame are the Orthodox church, the former residence of Luzi and Pinghe Packing Factory. Would you have guessed they were neighbours?'],
  [402,'把目光从教堂移向厂房。当年在那里打包的棉花和药材，要顺着长江去欧洲。一条街区，就这样连到了远方。','Turn your attention from the church to the factory. Cotton and medicinal herbs packed there travelled down the Yangtze towards Europe. This little block had a long reach.']],
 ['看保护标志','Heritage sign','修好一座教堂，要先做什么？','Before the repairs',/标志|文保|修缮|保护|铭牌|plaque|conservation/i,'03-3',
  [303,'看老建筑时，常有人问，挂了保护牌，接着会发生什么？这座教堂在2014年被公布为省级文物保护单位。','What happens after a building is listed? This church received provincial protection in 2014.'],
  [305,'武汉市2025年的一份提案答复，留下了一个时间切片。教堂的保护展示工程已经获批立项，当时还在推进修缮方案的编制。','A municipal reply in 2025 gives us a snapshot. The conservation and display project had received approval, and the repair plan was being drawn up.'],
  [305,'这份材料能讲到这里。若想知道今天工程走到了哪一步，还得看更新的公告。','That is where this document leaves the story. A newer notice would be needed to describe the work today.']]
)
site(
 ['青岛路上','Qingdao Road','一包棉花能走多远？','How far can a bale go?',/正门|入口|青岛路|门前|路边|门口|棉花|cotton|street|entrance/i,'04-2',
  [401,'从青岛路看这座厂房，猜猜它当年每天忙着什么。1905年，英国平和洋行在武汉的这座贸易打包基地建成了。','Look at the factory from Qingdao Road. What work filled its days? In 1905 the British firm Pinghe completed its packing base in Wuhan.'],
  [402,'跟着一包棉花走一趟吧。工人把松散的棉花压紧，捆成包。药材也在这里打包。货物经长江水道运往欧洲。','Follow a bale of cotton. Workers pressed the loose fibres together and bound them into bales. Medicinal herbs were packed here too. The cargo travelled down the Yangtze on its way to Europe.'],
  [402,'再念一遍门口的名字，打包厂。去往那么远的地方，第一步竟然是把自己变小。','Think again about that word, packing. For cotton, a long journey began by taking up less space.']],
 ['厂房连廊','Factory hall','抬头找一条燕子尾','A swallow’s tail',/里面|内部|连廊|钢梁|燕子?尾|走廊|滑道|inside|beam|hall/i,'04-2',
  [403,'如果你能看到老厂房的钢梁，试着找一条“燕子尾”。资料里用这个形状，来描述留下来的钢梁。','If the old beams are visible, look for a swallow’s tail. That is how a published account describes the shape of the surviving steelwork.'],
  [403,'再找找滑道、喷淋消防系统和红砖。一个在讲货物怎么移动，一个在讲厂房怎么防火，砖墙把它们留在了一起。','Look for the chutes, the fire sprinklers and the red bricks. One tells of moving goods, another of keeping the factory safe. The walls bring them together.'],
  [406,'后来，书店和文创企业也进了老厂房。今天要是只顾着看书，也许就会错过头顶那条燕子尾。','Later, a bookshop and creative businesses moved in. Keep your eyes on a book and you might miss the swallow’s tail overhead.']],
 ['文保牌旁','By the plaque','老厂房的第二份工作','The factory’s second job',/文保|标志牌|铭牌|保护牌|书店|plaque|bookshop/i,'04-3',
  [400,'在牌子上找找“旧址”两个字。位于青岛路十至十二号的平和打包厂，进入了武汉市的文物保护范围公告。','Look for the words meaning former site. The Pinghe factory at 10 to 12 Qingdao Road appears in Wuhan’s municipal heritage protection notice.'],
  [404,'从2017年启动修缮，到2024年全面完工，这座厂房的修复跨了好几年。','Restoration started in 2017 and reached completion in 2024.'],
  [406,'曾经把货物打成包的地方，后来有了书店和文创企业。想想看，留下这栋楼，也给新的工作留下了地方。','A place once used to pack goods made room for books and creative businesses. Keeping the old building also made space for new work.']]
)
site(
 ['143号门前','No. 143','这家银行比这栋楼大几岁？','Older than its building',/门牌|门前|门口|143号|入口|entrance|front|door/i,'05-2',
  [500,'找到沿江大道一百四十三号，先记住这栋汇丰银行旧址。现在有两个年份，请你猜猜哪一个属于眼前这栋楼。','Find number 143 Yanjiang Avenue, the former HSBC building. Two dates come with this address. Which belongs to the building?'],
  [502,'第一个是1866年。那时，香港上海汇丰银行已经在汉口开设分行。','The first is 1866. That was when the Hongkong and Shanghai Banking Corporation opened its Hankou branch.'],
  [501,'第二个是1917年。按江汉关博物馆的影像说明，眼前的大楼在这一年建成。两行年份一减，分行的故事比这栋楼早了五十一年。','The second is 1917, the completion year given in the customs museum’s photograph notes. Subtract the two dates. The branch’s story began fifty-one years before this building.']],
 ['青岛路口','Street corner','隔着路口读年份','A pair of dates',/路口|街角|青岛路|对面|对比|corner|across|compare/i,'05-1',
  [501,'在沿江大道和青岛路的交会处，先把视线放在汇丰银行大楼。江汉关博物馆给它的影像标注了1917年。','At Qingdao Road and Yanjiang Avenue, start with HSBC. The customs museum’s picture notes date the building to 1917.'],
  [503,'同一个路口还有一座花旗银行大楼。它晚了四年。你算出是哪一年了吗？','Citibank stands at the same junction. Its building came four years later. Can you work out the year?'],
  [1002,'答案就在花旗银行的楼顶。女儿墙中间有一组石塑数字，一九二一。两栋楼的先后，被写在了天际线上。','The answer is on Citibank’s roof. Stone numerals in the middle of the parapet read nineteen twenty-one. You can read the order of these buildings against the sky.']],
 ['沿江大道','Riverfront','只差一号的两栋楼','One number apart',/江边|沿江|江滩|岸边|远处|river|embankment/i,'05-2',
  [504,'如果从江边看过来，一时分不清两家银行，试试记一对挨着的门牌。沿江大道一百四十二号是花旗，一百四十三号是汇丰。','Looking from the riverfront, how do you tell these banks apart? Try two neighbouring numbers. At 142 Yanjiang Avenue is Citibank. At 143 is HSBC.'],
  [503,'有意思的是，号码更大的汇丰大楼反倒先建成。江汉关博物馆的资料把两座楼的年份分别记为1917和1921。','Curiously, the larger street number belongs to the earlier building. The customs museum dates HSBC to 1917 and Citibank to 1921.'],
  [505,'到了2006年，汇丰银行旧址作为汉口近代建筑群的一部分，列入国家级文保名录。门牌可以用来找路，也可以用来翻历史。','In 2006 the HSBC site received national protection as part of the historic buildings of Hankou. An address can be a way into history.']]
)
site(
 ['院门口','At the gate','一座房子，两张地址','Two addresses for one home',/院门|门口|门牌|洞庭街|铁门|gate|address/i,'06-2',
  [600,'你在洞庭街六十五号，能找到“鄂哈街九号”吗？要是找不到，也不用再往前走。两个地址，指向同一座故居。','Can you find 9 Eha Street while looking at 65 Dongting Street? You need go no farther. The two addresses refer to the same home.'],
  [601,'1912年到1919年，詹天佑主持修建汉粤川铁路期间，一直住在这里。','Zhan Tianyou lived here from 1912 to 1919 while overseeing work on the Hankou–Guangdong–Sichuan Railway.'],
  [602,'这位铁路工程师也为自己的家画过图。他买下地块，亲自设计，还监督了施工。门内这一座小楼，也是他的工程。','The railway engineer drew plans for his home too. He bought the plot, designed the house and supervised construction. This little building was one of his projects.']],
 ['院子里','Courtyard','两个人的笔迹','Two hands at work',/院子|庭院|院里|牌匾|匾额|小院|courtyard|plaque/i,'06-1',
  [603,'从院子里看这座白灰相间的两层小楼。先看一楼门上的匾额。“詹天佑故居”这几个字，出自卢嘉锡之手。','Look at the two-storey grey and white house from the courtyard. The inscription above the entrance naming Zhan Tianyou’s former home was written by Lu Jiaxi.'],
  [602,'再把目光从字移到房子上。画这座住宅图纸的人，恰好就是匾额上的詹天佑。设计之后，他还亲自监督施工。','Now look past the lettering at the house itself. The man named on that plaque drew the plans. Zhan also supervised the building work.'],
  [603,'一处门楣，一栋住宅。下次再看到这块匾，你能分清谁写了字，谁画了图吗？','One doorway and one house. When you see the plaque again, will you remember who drew the letters and who drew the plans?']],
 ['展厅里','Exhibition','从家到博物馆','A home becomes a museum',/展厅|陈列|馆内|书房|室内|museum|exhibit|study/i,'06-1',
  [601,'看展览之前，先把这里当作一个家。詹天佑在这里生活的时间，从1912年延续到1919年。','Before looking at the displays, think of this place as a home. Zhan Tianyou lived here from 1912 to 1919.'],
  [604,'很多年后，1993年4月26日，故居陈列馆正式对外开放。过去的住宅，从这天起迎来了参观者。','Many years later, on April twenty-sixth, 1993, the exhibition hall at his former home formally opened to visitors.'],
  [606,'馆里用实物、图片和复原场景讲他的经历。挑一件展品，再看看它所在的房间。你会先记住那件东西，还是这座房子？','Objects, images and reconstructed settings tell his story. Choose one exhibit and look at the room around it. Which will stay with you longer?']]
)
site(
 ['139号门前','No. 139','一扇门和两个数字','The address behind a date',/门牌|门前|门口|139号|三教街|door|address/i,'07-1',
  [700,'在鄱阳街一百三十九号，记下另一个门牌，三教街四十一号。老地址和今天的地址，指向同一处会址。','At 139 Poyang Street, keep another address in mind. The old number, 41 Sanjiao Street, points to the same meeting site.'],
  [701,'1920年，英商怡和洋行在这里投资兴建了一排西式公寓，叫怡和新房。后来，一间靠后巷的二楼房间成了会场。','In 1920 Jardine Matheson financed a row of Western-style apartments called Yihe Xinfang. An upstairs room overlooking the back lane later became a meeting room.'],
  [702,'1927年8月7日，中共中央在这里召开紧急会议。老门牌换过了，会议的日期却留在了名字里。','On August seventh, 1927, the Central Committee of the Communist Party of China held an emergency meeting here. The address changed. The date lived on in the name of the meeting.']],
 ['看二楼','Second floor','把一排楼缩小到一个房间','From a row to one room',/二楼|后巷|会场|楼上|街对面|窗|upstairs|room|window/i,'07-2',
  [701,'望向这排公寓，试着把视线从一整排楼，缩小到一个单元，再缩小到二楼靠后巷的一间房。资料把会场的位置记得这样具体。','Look along the row. Narrow your view to a single apartment, then to one room upstairs on the side facing the back lane. That is how precisely the historical record locates this meeting.'],
  [702,'1927年8月7日，中共中央在这里召开了紧急会议。','On August seventh, 1927, the Central Committee of the Communist Party of China held an emergency meeting here.'],
  [703,'毛泽东关于枪杆子里面出政权的著名论断，就是在这次会议上提出的。再看这排楼，一段历史有了具体的空间。','At this meeting Mao Zedong made his well-known observation about political power coming from the barrel of a gun. Look again at the row. A moment in history now has a place.']],
 ['纪念馆内','In the museum','小提琴和墨盒','A violin and an ink box',/展厅|馆内|纪念馆里|展柜|小提琴|墨盒|museum|exhibit|violin/i,'07-1',
  [705,'用两件小东西来认识这座纪念馆吧。馆方列出的重点文物里，有任弼时用过的小提琴，还有陆沉用过的墨盒。','Meet the museum through two personal objects. Its collection highlights include a violin used by Ren Bishi and an ink box used by Lu Chen.'],
  [704,'1978年8月7日，会址恢复原貌，纪念馆正式开放。','The meeting site was restored and the museum formally opened on August seventh, 1978.'],
  [702,'再看看开馆的月和日。八月七日，正是1927年那场紧急会议的日子。记住这一天，就能把会场和纪念馆连在一起。','Look at the month and day. August seventh was also the date of the emergency meeting in 1927. A single date connects the room and the museum.']]
)
site(
 ['门廊前','Portico','从两根柱子认一栋楼','Two columns, one building',/门廊|柱子|正面|入口|台阶|column|portico/i,'08-1',
  [803,'从正面看，把视线停在中央门廊上。两根柱子撑起门廊，两边的立面彼此对称。地上能数到三层，地下还藏着一层。','Start at the middle of the façade. Two columns support the portico. The two sides mirror each other. You can count three floors above ground, and there is a basement.'],
  [801,'国家档案局的资料把这栋老楼的建造年代记为1905年。','The National Archives Administration dates this building to 1905.'],
  [802,'后来，江汉关监督公署、湖北交涉署和武汉国民政府外交部都曾在这里办公。同一个门廊，见过不同的办公机构。','Over time, customs supervision, the Hubei foreign affairs office and the Wuhan National Government’s foreign ministry all worked here. Different offices shared the story of this portico.']],
 ['一元路口','Yiyuan Road','一元路五号的几个名字','Names at number five',/路口|门牌|一元路|5号|街角|address|corner/i,'08-1',
  [800,'找楼的时候，记住一元路五号。江岸区的文保名录在这个地址旁，写的是汉口国民政府外交部旧址。','Remember 5 Yiyuan Road. The district heritage register lists the former National Government foreign ministry at this address.'],
  [802,'往前翻，1912年之后，江汉关监督公署和湖北交涉署在这里办公。再往后，这里又做过武汉国民政府外交部的办公地。','Turn back the pages. After 1912 the building housed customs supervision and the Hubei foreign affairs office. Later the Wuhan National Government’s foreign ministry worked here.'],
  [801,'如果有人把这栋楼叫作老档案馆，也有来由。国家档案局介绍武汉市档案馆时，用的正是这个门牌。','You may also hear it called the old archives. The national archives account of the Wuhan Municipal Archives uses this very address.']],
 ['对照旧照','Archive photo','照片里为什么写着档案馆？','A different name in the photo',/老照片|旧照|看照片|对照|档案馆门|archive photo|old photo/i,'08-1',
  [801,'把档案局的老照片和眼前的楼对一对。照片的题名是“武汉市档案馆外景”，文章写的地址是一元路五号。','Compare the building with the archival photograph. Its caption calls it the Wuhan Municipal Archives. The article gives the address as 5 Yiyuan Road.','武汉市档案馆外景 一元路5号'],
  [804,'1964年10月15日，武汉市档案馆正式开馆。','The Wuhan Municipal Archives formally opened on October fifteenth, 1964.'],
  [803,'找找正中的两根柱子和对称的门廊。看旧照片时，除了读照片底下的名字，还可以读建筑自己的线条。','Look for the two columns and the symmetry around the entrance. When you read an old photograph, the lines of a building can help as much as its caption.']]
)
site(
 ['胜利街上','Shengli Street','为什么人们说六十一号？','Why number sixty-one?',/胜利街|门牌|门口|61号|六十一|street|address/i,'09-3',
  [900,'你在胜利街找这座纪念馆，可以记一百六十三号。可是说到这里的历史，还有一个更短的号码，六十一。','To find the museum on Shengli Street, remember number 163. To follow the history of the place, keep a shorter number in mind. Sixty-one.'],
  [902,'1927年4月，中共中央机关从上海迁到武汉，落脚在汉口四民街六十一号和六十二号。','In April 1927 the central offices of the Communist Party of China moved from Shanghai to Wuhan, to numbers 61 and 62 Simin Street in Hankou.'],
  [903,'中央政治局常委会和中央秘书厅曾在这里办公。渐渐地，“六十一号”这个地址，也就成了当时中共中央机关的代称。','The Standing Committee of the Political Bureau and the Central Secretariat worked here. The address, number 61, became shorthand for the central offices themselves.']],
 ['看老住宅','Residential façade','住宅里的办公室','An office in a house',/住宅|窗户|外墙|正面|砖|house|façade|window/i,'09-3',
  [901,'看着眼前的老楼，你会猜这里最初是用来办公的吗？《武汉文史资料》把四民街的旧址记作二十世纪初建造的中西结合式住宅。','Looking at the building, would you guess it began as offices? The Wuhan historical journal describes early twentieth-century homes combining Chinese and Western elements.'],
  [902,'到了1927年4月，从上海迁来的中共中央机关选中了四民街六十一号和六十二号。','In April 1927, the central offices of the Communist Party of China moved from Shanghai to numbers 61 and 62 on Simin Street.'],
  [903,'外面是住宅的模样，里面曾有中央秘书厅的办公室。记住这两个用途，再看老楼，就多了一层时间。','Behind a residential façade there was once a working secretariat. Keep those two uses in mind as you look at the house again.']],
 ['馆区里','Museum grounds','一本故事，三栋房子','One museum, three buildings',/馆区|展厅|纪念馆里|院内|陈列|grounds|museum|gallery/i,'09-1',
  [904,'站在馆区里，先数一数，讲这段历史一共用了几栋房子？纪念馆由三处旧址组成，中共中央机关旧址、唐生智公馆旧址和怡和洋行公寓旧址。','How many buildings does it take to tell this story? The museum includes the former central offices, Tang Shengzhi’s residence and the former Jardine Matheson apartments.'],
  [905,'唐生智公馆旧址里设有基本陈列“中共中央在武汉”。机关旧址里则有复原陈列，呈现当时的办公和生活空间。','The main exhibition on the Central Committee in Wuhan is in Tang’s former residence. Reconstructed rooms in the former offices show where people worked and lived.','唐生智公馆 复原陈列 办公室 卧室'],
  [905,'一处帮你理清事情的来龙去脉，一处让你看见事情发生的地方。你想先看哪一处？','One helps you follow the sequence of events. The other puts you in the setting. Which would you explore first?']]
)
site(
 ['看屋顶','Roofline','楼顶写了一张落款','A signature on the roof',/楼顶|屋顶|女儿墙|石塑|抬头|roof|parapet/i,'10-1',
  [1002,'抬头找找屋顶正中的女儿墙。那里有四个石塑数字，一、九、二、一。要是从街上看不清，放大照片试一试。','Look for the middle of the parapet along the roof. Four stone numerals read one, nine, two, one. Try zooming into the photograph if the view is difficult.'],
  [1001,'1921年，花旗银行大楼落成。景明洋行负责设计，魏清记营造厂负责施工。','The Citibank building was completed in 1921. Jingming designed it and the Weiqingji construction firm built it.'],
  [1002,'有的建筑要翻开一册书，才知道它是哪一年建成的。这栋楼把答案放在了抬头就能找的地方。','Sometimes you need a book to find a building’s completion date. This one puts the answer up against the sky.']],
 ['柱廊下','Portico','为什么有人数出四根，有人数出八根？','Four columns or eight?',/柱廊|柱子|立柱|门口|正面|入口|column|portico|door/i,'10-3',
  [1003,'来做个数柱子的游戏。先看一楼正中的入口。门斗向外突出，下面有四根柱子。记好这个数。','Try counting the columns. Begin with the entrance in the middle of the ground floor. Four columns hold up the projecting porch. Remember that number.','一层 四根 爱奥尼克柱'],
  [1003,'现在把视线移到二楼。沿着柱子一直看到四楼，这一排贯通三层的爱奥尼克式立柱，一共有八根。','Now look one floor higher. Follow the long Ionic columns from the second floor up through the fourth. Count across this row. There are eight.'],
  [1003,'四根和八根，答案都对。差别只在于，你的目光停在了哪一层。','Four and eight are both right. The answer depends on where you set your eyes.']],
 ['路口看门牌','Street signs','两张门牌，一座银行','Two numbers, one bank',/门牌|青岛路|路口|沿江大道|江边|街角|address|corner|river/i,'10-3',
  [1000,'如果一个人去青岛路一号，另一个人去沿江大道一百四十二号，他们能找到同一栋楼吗？','If one person goes to 1 Qingdao Road and another goes to 142 Yanjiang Avenue, could they be looking for the same building?'],
  [1000,'翻开江岸区文保名录，花旗银行大楼的地址栏里，两个门牌都在。','Open the district heritage register. Both addresses appear in the entry for the Citibank building.'],
  [1006,'同一个路口，还有早四年落成的汇丰银行大楼。下次在这里约人，除了说老银行，别忘了再说一个门牌。','At the same junction stands HSBC, completed four years earlier according to the customs museum. If you arrange to meet at the old bank, remember to give a street number.']]
)
