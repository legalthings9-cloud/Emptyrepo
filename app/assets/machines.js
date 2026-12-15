// Equipment and movement references are recorded in MACHINE-COVERAGE.md.
const machineAdditions = {
 'selectorized machine': [
  ['Selectorized seated leg curl','hamstrings','calves','seated hamstring curl'],
  ['Selectorized prone leg curl','hamstrings','calves','lying hamstring curl'],
  ['Selectorized hip abduction','abductors','glutes','outer thigh machine'],
  ['Selectorized hip adduction','adductors','','inner thigh machine'],
  ['Selectorized seated leg press','quadriceps','glutes','horizontal leg press'],
  ['Selectorized standing calf raise','calves','','standing calf machine'],
  ['Selectorized rotary torso','abdominals','','torso rotation machine'],
  ['Selectorized abdominal crunch','abdominals','','ab crunch machine'],
  ['Selectorized lumbar extension','lower back','','back extension machine'],
  ['Selectorized pec fly','chest','shoulders','pec deck'],
  ['Selectorized reverse fly','shoulders','middle back','reverse pec deck'],
  ['Selectorized lateral raise','shoulders','traps','lateral raise machine'],
  ['Selectorized seated dip press','triceps','chest','dip press machine'],
  ['Selectorized pullover','lats','chest','lat pullover machine'],
  ['Selectorized biceps curl','biceps','forearms','seated curl machine'],
  ['Selectorized triceps extension','triceps','','triceps extension machine']
 ],
 'plate-loaded machine': [
  ['Plate-loaded pendulum squat','quadriceps','glutes','pendulum squat'],
  ['Plate-loaded reverse V squat','quadriceps','glutes','reverse v squat'],
  ['Plate-loaded belt squat','quadriceps','glutes','belt squat machine'],
  ['Plate-loaded linear leg press','quadriceps','glutes','sled leg press'],
  ['Plate-loaded kneeling leg curl','hamstrings','','kneeling unilateral curl'],
  ['Plate-loaded iso-lateral leg extension','quadriceps','','independent leg extension'],
  ['Plate-loaded glute drive','glutes','hamstrings','hip thrust machine'],
  ['Plate-loaded seated calf raise','calves','','soleus machine'],
  ['Plate-loaded tibialis raise','tibialis','','tibia dorsiflexion'],
  ['Plate-loaded reverse hyperextension','glutes','lower back','reverse hyper'],
  ['Plate-loaded assisted Nordic curl','hamstrings','glutes','assisted nordic ham'],
  ['Plate-loaded abdominal oblique crunch','obliques','','oblique crunch machine'],
  ['Plate-loaded iso-lateral high row','lats','middle back','hammer strength high row'],
  ['Plate-loaded iso-lateral low row','middle back','lats','hammer strength low row'],
  ['Plate-loaded iso-lateral wide pulldown','lats','biceps','wide lever pulldown'],
  ['Plate-loaded iso-lateral decline chest press','chest','triceps','decline hammer press'],
  ['Plate-loaded iso-lateral super incline press','chest','shoulders','super incline machine press'],
  ['Plate-loaded grip squeeze','forearms','','plate loaded gripper'],
  ['Plate-loaded four-way neck flexion','neck','','4 way neck machine flexion'],
  ['Plate-loaded four-way neck extension','neck','','4 way neck machine extension'],
  ['Plate-loaded four-way neck lateral flexion','neck','','4 way neck side bend']
 ],
 cable: [
  ['Cable standing hip abduction','abductors','glutes','ankle strap abduction'],
  ['Cable standing hip adduction','adductors','','ankle strap adduction'],
  ['Cable standing knee flexion','hamstrings','','ankle strap leg curl'],
  ['Cable single-arm high row','middle back','lats','high pulley single arm row']
 ],
 'Smith machine': [
  ['Smith machine seated calf raise','calves','','smith soleus raise'],
  ['Smith machine single-leg calf raise','calves','','unilateral smith calf raise'],
  ['Smith machine hip thrust','glutes','hamstrings','smith glute bridge']
 ],
 'assisted pull-up and dip machine': [
  ['Machine-assisted neutral-grip pull-up','lats','biceps','assisted parallel grip pullup'],
  ['Machine-assisted supinated chin-up','lats','biceps','assisted underhand chin up'],
  ['Machine-assisted upright triceps dip','triceps','chest','assisted triceps dips']
 ]
}
const machineAliases = Object.create(null)
const equivalentMachineNames = {
 'Selectorized seated leg curl':'Seated Leg Curl',
 'Selectorized prone leg curl':'Lying Leg Curls',
 'Selectorized hip abduction':'Thigh Abductor',
 'Selectorized hip adduction':'Thigh Adductor',
 'Selectorized seated leg press':'Leg Press',
 'Selectorized standing calf raise':'Standing Calf Raises',
 'Selectorized abdominal crunch':'Ab Crunch Machine',
 'Selectorized pec fly':'Butterfly',
 'Selectorized reverse fly':'Reverse Machine Flyes',
 'Selectorized seated dip press':'Dip Machine',
 'Selectorized biceps curl':'Machine Bicep Curl',
 'Selectorized triceps extension':'Machine Triceps Extension',
 'Plate-loaded reverse hyperextension':'Reverse Hyperextension',
 'Plate-loaded seated calf raise':'Seated Calf Raise',
 'Plate-loaded iso-lateral high row':'Leverage High Row',
 'Plate-loaded iso-lateral decline chest press':'Leverage Decline Chest Press',
 'Cable standing hip adduction':'Cable Hip Adduction',
 'Smith machine hip thrust':'Smith Machine Hip Raise'
}
function appendMachineExercises(){
 const normalize=name=>name.toLowerCase().replace(/[^a-z0-9]/g,'')
 const names=new Map(movementDB.map(([name])=>[normalize(name),name]))
 for(const [equipment,rows] of Object.entries(machineAdditions)){
  for(const [name,muscle,secondary,alias] of rows){
   const existing=names.get(normalize(equivalentMachineNames[name]||name))
   const aliases=machineAliases[existing||name]??=[]
   aliases.push(alias)
   if(existing)aliases.push(name)
   if(existing)continue
   names.set(normalize(name),name)
   movementDB.push([name,[muscle],secondary?[secondary]:[],equipment,
    muscle==='neck'?'advanced':'intermediate','strength',[
     'Adjust the machine and stops to fit your range. Follow the setup and movement cues on the machine.',
     'Start light. Keep the movement controlled through a comfortable range.'
    ]])
  }
 }
}
