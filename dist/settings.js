// Validate device-local preferences before they reach camera, sound or shaders.
export const finiteRange=(value,fallback,min,max)=>Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;
export function normalizeWalkSave(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||raw.version!==1)return null;
  const position=Array.isArray(raw.position)&&raw.position.length===3&&raw.position.every(Number.isFinite)?raw.position.slice():null;
  return {version:1,layoutVersion:Number.isInteger(raw.layoutVersion)?raw.layoutVersion:1,position,
    yaw:Number.isFinite(raw.yaw)?((raw.yaw%(Math.PI*2))+Math.PI*2)%(Math.PI*2):0,
    pitch:finiteRange(raw.pitch,0,-1.25,1.25),phase:finiteRange(raw.phase,.09,0,1),
    volume:finiteRange(raw.volume,.55,0,1),muted:raw.muted===true,
    minutes:[8,24,60].includes(raw.minutes)?raw.minutes:24,timeRunning:raw.timeRunning!==false,
    walkSpeed:[1.65,2.6,4].includes(raw.walkSpeed)?raw.walkSpeed:2.6,
    quality:['auto','low','high'].includes(raw.quality)?raw.quality:'auto'};
}
