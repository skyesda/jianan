<script setup>
import hero from './bagong.png'
import atlas from './atlas.png'
import {computed} from 'vue'
const props=defineProps({id:Number})
const position=computed(()=>props.id?{left:(-((props.id-1)%3)*100-1)+'%',top:(-Math.floor((props.id-1)/3)*100-1)+'%',width:'302%',height:'302%'}:{inset:0,width:'100%',height:'100%'})
</script>
<template><div class="art" aria-hidden="true"><div class="viewport"><img :src="id?atlas:hero" :style="position" alt="" draggable="false"/></div></div></template>
<style scoped>
.art{position:absolute;inset:0;overflow:hidden;container-type:size;background:#d8dccb}
.viewport{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);overflow:hidden;width:max(100cqw,200cqh);aspect-ratio:2}
img{position:absolute;display:block;max-width:none;pointer-events:none}
</style>
