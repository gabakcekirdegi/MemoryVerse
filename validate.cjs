const fs=require('fs'),v=require('gltf-validator');
(async()=>{let errors=0,warnings=0;
for(let i=0;i<18;i++){
let r=await v.validateBytes(new Uint8Array(fs.readFileSync('android/app/src/main/assets/'+i+'.glb')));
errors+=r.issues.numErrors;warnings+=r.issues.numWarnings;
if(r.issues.numErrors)console.log(i,r.issues.messages[0])
}console.log({errors,warnings});if(errors)process.exitCode=1})()
