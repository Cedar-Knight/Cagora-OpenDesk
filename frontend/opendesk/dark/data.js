export const members = {
  0:['Claire Reed','Physics','I like drawing out physics problems before I reach for an equation. A quick sketch helps me see which way a force points or what changes as I move through a field. I share those sketches when I ask questions, especially when a picture seems to tell a different story from the math.'],
  2:['Alex Zhou','Physics · Design','I study physics and design.'],
  4:['Noah Park','Geology','I collect minerals and photograph them in natural light.'],
  6:['Ethan Okafor','Math · Photography','I study math and take photos when I get the chance. When a proof feels abstract, I try a small example and look for the step that makes the result work. With a camera, I do something similar: change one thing at a time and compare what happens to the light, framing, or sense of depth.'],
  8:['Mateo Silva','Art history','I look at paintings and make studies of light and shade.'],
  33:['Sophie Cruz','Art · Architecture','I paint buildings, mostly in the afternoons.'],
  35:['Priya Shah','Photography','I take photos on long walks.'],
  40:['Maya Chen','Computer science','I teach algorithms with everyday objects.'],
  45:['Iris Lee','Music','I play piano.'],
  64:['李长卿','Physics · Math · Study Skills',"I start with a question and work through it step by step. For abstract ideas in physics or math, I sketch a diagram, try a simple example, and check the assumptions. I also look for a case where the usual shortcut fails, so it's clear when you can use it."]
}

export const records = {}
function post(id,author,time,title,body,likes,count,images=[],parent=null) {
  records[id]={id,author,time,title,body,likes,count,images,parent}
}
post(0,0,'8m','Zero potential, zero field?','What happens midway between opposite charges?',63,4,[1])
post(1,4,'1h','Why do some amethyst tips look darker?', "Is it the crystal’s color changing, or does the shape make the light travel farther through it?",31,7,[5])
post(2,6,'3h','How do you average speeds over equal distances?', 'I rode 1 km uphill at 12 km/h and 1 km downhill at 24 km/h. My bike computer showed 16 km/h overall. I expected 18. Pauses and breaks were excluded.',31,5)
post(3,2,'3h','How do you find the visual center of a photo?', 'When I compose a shot, I look at the brightest area first.',75,4,[3])
post(4,0,'7m','Why does Mount Fuji look like a wave?', "Cover the boat on the right. Mount Fuji’s snowy peak echoes the wave crests. Where would a first-time viewer look?",45,7,[7])
post(5,2,'21h','Why did a Harvard professor rip a phone book in half?', 'How does he know the name he wants isn’t in the half he threw away?',18,1)
post(6,8,'12m','Try looking at a painting in grayscale first.', 'Which shapes catch your eye before you see the colors?',11,3,[46])
post(7,33,'26m','How do you paint afternoon sunlight on a building using just three colors?', 'I broke a corner building into simple shapes. After a few tries, I saw how shadow angle and length suggest the time of day.',37,6,[30,31,32])
post(8,35,'2h','Where would you crop this lavender field?', 'I keep coming back to the diagonal rows. Would you leave the sky in?',27,6,[36])
post(9,40,'18m','Why does this aurora look purple from orbit?', 'In NASA’s photo the purple band is easy to spot, even where the green is faint. How much of that color comes from the aurora itself, and how much depends on the camera?',18,4,[41])
post(10,6,'42m','Why does sample variance use n − 1?', 'Here is how to account for the missing degree of freedom.\n\nLet X₁,…,Xₙ be independent and identically distributed with mean μ and variance σ². Write M for the sample mean. Start by splitting each deviation from the population mean.\n\nXᵢ − μ = (Xᵢ − M) + (M − μ)\n\nSumming the squares, the cross term vanishes because the deviations from M sum to zero. Taking expectations gives nσ² − n Var(M) = (n − 1)σ² for the expected sum of squared deviations from M.',52,6)
post(11,2,'1d','Why does my balcony mint keep growing in one direction?', 'I rotate the pot weekly, but only the new leaves change direction.',76,11)
post(12,2,'2d','Why does the same chord sound different over another bass note?', 'I tried changing the bass note and want to understand the effect.',76,11)
function reply(id,parent,author,body,time='5m',likes=12,count=0){
  post(id,author,time,'',body,likes,count,[],parent)
}
reply(20,0,6,"At the midpoint, potential is zero but the field isn’t.\n\nThe two potentials cancel, while both fields point from the positive charge toward the negative charge.",'5m',12,2)
records[20].full='Put +q at x = −a and −q at x = a. Set the potential at infinity to zero.\n\nThe midpoint is a distance a from both charges. Potential is a scalar, so add the contributions directly.\n\nV(0) = kq/a − kq/a = 0\n\nThe field at the midpoint points right for both charges. Taking right as positive gives\n\nEₓ(0) = kq/a² + kq/a² = 2kq/a².\n\nYou can check the result using the potential. Between the charges, −a < x < a,\n\nV(x) = kq/(a + x) − kq/(a − x)\n\nTake the negative derivative. Watch the sign of the second term.\n\nEₓ(x) = kq/(a + x)² + kq/(a − x)².'
reply(21,20,0,'If potential is elevation, is the field like slope?','3m',24,5)
reply(22,21,6,'Yes. The field component along a direction equals the negative rate of change of potential along that direction.','now')
reply(23,0,33,'A flat mountaintop can have a high elevation and nearly zero slope. Height and slope tell you different things.')
reply(24,0,6,'Change the reference for zero potential and every potential shifts by a constant. The field stays the same.')
reply(25,0,35,'Along an equipotential line the field can be strong, but it has no component along the line.')
reply(26,5,40,'Say you’re looking for Rivera. You open the book in the middle and see Miller. R comes after M. Every name on the left is out. Check the middle of the remaining names and repeat.')
reply(27,2,2,'The slower leg takes twice as long. Divide 2 km by the total time of 1/8 hour to get 16 km/h.')
reply(28,7,8,'Look at where the shadow meets the wall. A long shadow with a warm lit face suggests a low sun.')
reply(29,10,6,'Once the mean and n − 1 values are fixed, the last value has to make the deviations sum to zero.')
reply(30,1,4,'Light can travel farther through a thicker part of the crystal. Compare two sections of equal thickness against the same white background.')
reply(31,3,35,'Try squinting at a small version. The strongest contrast usually survives when fine detail disappears.')
reply(32,4,8,'The pale triangle of the mountain repeats the shape of the near wave, but on a much smaller scale.')
reply(33,11,35,'New shoots bend toward the light. Watch the growing tip over a few days.')
reply(34,12,45,'The bass changes which note feels like the root. Try holding the upper notes still while moving only the bass.')
export const answers = [
  [/电势|电场|potential|electric field|field lines|charges/i,0,'How do field and potential relate?', 'A stronger field means a faster potential drop along its direction. Potential depends on your zero.\n\nA mountain road can be flat up high or steep near sea level. Potential is elevation, and field strength is the steepness of the road.',[20,24,23,25]],
  [/phone ?book|binary search|harvard|cs50|二分|电话簿/i,5,'How does binary search work?', 'Names in a phone book are sorted. Compare your target with the middle entry to rule out half the remaining names. Repeat until you find the name or run out of entries.',[26]],
  [/painting|paint |sunlight|shadow|光影/i,7,'How does light suggest the time of day?', 'A low sun makes long shadows. Compare the direction of those shadows with the warmth of the sunlit walls.',[28]],
  [/variance|方差/i,10,'Why divide by n − 1?',records[29].body,[29]],
  [/speed|速度/i,2,'How do you average speeds?',records[27].body,[27]]
]
export function matchQuestion(q){
  const found=answers.find(a=>a[0].test(q))
  return found && {id:'a'+found[1],author:64,title:found[2],body:found[3],quotes:found[4],time:'now',likes:4,count:4}
}
