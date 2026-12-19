// Short transitions are only used after a visitor selects or arrives at both places.
import {lookup} from './places.js'
export const transitions=[
 [0,6,100,700,'刚才在巴公房子，我们沿着红砖墙找尖角。现在，把视线放低一点。在同一条鄱阳街上，下一段故事从一个门牌开始。','At Bagong House we looked up at the point where the brick walls meet. Now lower your eyes. On the same Poyang Street, our next story starts with a street number.'],
 [6,0,700,102,'在八七会议会址，我们用一个老门牌找到了一间房。到了巴公房子，换一种找法。这回，跟着两面墙走。','At the August Seventh site an old address led us to a room. Here at Bagong House, try another way. Follow two walls.'],
 [2,3,302,402,'教堂和这座厂房，同在平和坊。刚才看过教堂，现在轮到厂房做主角了。你猜，棉花从这里出发，能走多远？','The church and this factory share a block. Now it is the factory’s turn to take centre stage. How far could the cotton packed here travel?'],
 [3,2,401,302,'刚才那座厂房，讲的是贸易的故事。还是在平和坊，这次我们从厂房换到教堂，找一找它的门牌。','The factory told us about trade. We are still in Pinghe Block. This time, look for the street number of the church.'],
 [4,9,501,1002,'听过汇丰的故事，再看花旗。两座银行隔着一个路口，花旗把落成的年份放在了楼顶。先别看答案，你能找到吗？','After HSBC, look at Citibank at the same junction. One of these banks put its completion date on the roof. Can you spot it before I tell you?'],
 [9,4,1002,502,'刚才在花旗楼顶读到一组年份。现在看汇丰，得把大楼和分行分开看。它们的故事，从两个不同的年份开始。','We read a date on top of Citibank. At HSBC, keep the building and the branch separate. Their stories begin in different years.'],
 [0,5,101,602,'巴诺夫兄弟出资兴建公寓。到了詹天佑故居，留意一个不同的细节。这里的主人，亲自画了住宅的图纸。','The Banov brothers built an apartment house. At Zhan Tianyou’s home, notice another relationship between a house and its owner. He drew the plans himself.'],
 [5,0,602,101,'一位铁路工程师为自己画了住宅的图纸。离开他的家，我们来认识另一栋房子，和名字里藏着的两兄弟。','A railway engineer drew the plans for his home. Now meet another house and the two brothers behind its name.'],
 [7,8,800,903,'刚才的一元路五号，是用来找楼的地址。下一段故事里的门牌，还有另一层意思。听听六十一号是怎样成为一个代称的。','Number five on Yiyuan Road helped us find a building. The next address carried another meaning. Listen for how number sixty-one became a shorthand.'],
 [8,7,903,802,'刚才，一个门牌成了一处机关的代称。现在，换到一元路五号。这里的线索反过来了，一处地址，曾有不同的机构办公。','One address became a shorthand for an institution. At five Yiyuan Road the puzzle works the other way round. Several offices used a single address.'],
 [1,6,203,701,'刚才的车站故事，从一座站房讲起。到了八七会议会址，我们把范围一点点缩小，从一排公寓，找到其中一间房。','Our station story began with a station hall. At the August Seventh site, narrow the view from a row of apartments to a single room.'],
 [8,4,903,502,'刚才我们记住了一个门牌。来到汇丰，换一道题。这家银行来到汉口时，眼前这栋大楼已经在了吗？','We kept track of an address at the former offices. Here is a new puzzle at HSBC. When the branch opened in Hankou, was this building here yet?']
].map(([from,to,a,b,zh,en],i)=>({id:'w'+(i+1),from,to,zh,en,refs:[lookup.get(a),lookup.get(b),...([[102],[104],[],[400],[503],[501],[600],[],[900],[800],[700],[500]][i]||[]).map(id=>lookup.get(id))]}))
export const welcome={id:'w0',zh:'你好，我是小岸。请留意脚下和来往车辆。在老楼前站稳，听我从你眼前的细节讲起。',en:'Hello, I’m Xiao’an. Please watch your step and the traffic. Pause safely by a building and we’ll start with a detail you can see.'}
export const walkClips=[welcome,...transitions]
