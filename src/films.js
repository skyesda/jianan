// Official video URLs are never copied into the build as media.
const origin='https://www.jiangan.gov.cn'
const entries=[
  ['黎黄陂路','Lihuangpi Road','20161206_806762','2020/01/14/20200114_16fa347a8de_r1'],
  ['大智门','Dazhimen','20161206_806761','2020/01/14/20200114_16fa347a338_r1'],
  ['沿江历史群楼','Historic buildings along the river','20161206_806763','2020/01/14/20200114_16fa347ae68_r1'],
  ['江岸，有故事','Stories of Jiang’an','20241113_2484003','2024/11/13/20241113_1932397d640_r1_1200k'],
  ['走进八七会议会址纪念馆','August 7 Memorial Museum','20210622_1724522','2021/06/22/20210622_17a316e6530_r1_1200k'],
  ['走进武汉中共中央机关旧址纪念馆','Former CPC Central Office Museum','20210622_1724935','2021/06/22/20210622_17a33f3dcd2_r1']
]
export const films=entries.map(([zh,en,slug,asset],i)=>({
  zh,en,id:i,date:slug.slice(0,4)+'-'+slug.slice(4,6)+'-'+slug.slice(6,8),
  org:i<3?'武汉市江岸区人民政府':'武汉市江岸区融媒体中心',
  url:origin+'/jaxxw/jagk/jasp/'+slug.slice(0,6)+'/t'+slug+'.shtml',
  src:origin+'/masvod/public/'+asset+'.mp4'
}))
export const related=[0,1,3,3,2,3,4,2,5,2]
