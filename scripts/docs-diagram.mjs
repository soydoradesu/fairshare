import { Presentation, addMermaidDiagramToSlide } from '@oai/artifact-tool'
import fs from 'node:fs/promises'
const presentation=Presentation.create({slideSize:{width:1100,height:540}})
const slide=presentation.slides.add()
const code=await fs.readFile('docs/arsitektur.mmd','utf8')
await addMermaidDiagramToSlide(slide,{code,position:{left:20,top:20,width:1060,height:500}})
const png=await presentation.export({slide,format:'png',scale:1.5})
await fs.writeFile('docs/arsitektur.png',new Uint8Array(await png.arrayBuffer()))
