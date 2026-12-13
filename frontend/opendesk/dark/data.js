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
function post(id,author,time,title,body,likes,images=[],parent=null) {
  records[id]={id,author,time,title,body,likes,images,parent}
}
post(0,0,'8m','Zero potential, zero field?','What happens midway between opposite charges?',63,[1])
post(1,4,'1h','Why do some amethyst tips look darker?', "Is it the crystal’s color changing, or does the shape make the light travel farther through it?",31,[5])
post(2,6,'3h','How do you average speeds over equal distances?', 'I rode 1 km uphill at 12 km/h and 1 km downhill at 24 km/h. My bike computer showed 16 km/h overall. I expected 18. Pauses and breaks were excluded.',31)
post(3,2,'3h','How do you find the visual center of a photo?', 'When I compose a shot, I look at the brightest area first.',75,[3])
post(4,0,'7m','Why does Mount Fuji look like a wave?', "Cover the boat on the right. Mount Fuji’s snowy peak echoes the wave crests. Where would a first-time viewer look?",45,[7])
post(5,2,'21h','Why did a Harvard professor rip a phone book in half?', 'How does he know the name he wants isn’t in the half he threw away?',18)
post(6,8,'12m','Try looking at a painting in grayscale first.', 'Which shapes catch your eye before you see the colors?',11,[46])
post(7,33,'26m','How do you paint afternoon sunlight on a building using just three colors?', 'I broke a corner building into simple shapes. After a few tries, I saw how shadow angle and length suggest the time of day.',37,[30,31,32])
post(8,35,'2h','Where would you crop this lavender field?', 'I keep coming back to the diagonal rows. Would you leave the sky in?',27,[36])
post(9,40,'18m','Why does this aurora look purple from orbit?', 'In NASA’s photo the purple band is easy to spot, even where the green is faint. How much of that color comes from the aurora itself, and how much depends on the camera?',18,[41])
post(10,6,'42m','Why does sample variance use n − 1?', 'Here is how to account for the missing degree of freedom.\n\nLet X₁,…,Xₙ be independent and identically distributed with mean μ and variance σ². Write M for the sample mean. Start by splitting each deviation from the population mean.\n\nXᵢ − μ = (Xᵢ − M) + (M − μ)\n\nSumming the squares, the cross term vanishes because the deviations from M sum to zero. Taking expectations gives nσ² − n Var(M) = (n − 1)σ² for the expected sum of squared deviations from M.',52)
post(11,2,'1d','Why does my balcony mint keep growing in one direction?', 'I rotate the pot weekly, but only the new leaves change direction.',76)
post(12,2,'2d','Why does the same chord sound different over another bass note?', 'I tried changing the bass note and want to understand the effect.',76)
post(13,40,'2d','How does a loop know when to stop?', 'In a Python guessing game, I halve the range after each guess. When should the loop end?',16)
function reply(id,parent,author,body,time='5m',likes=12){
  post(id,author,time,'',body,likes,[],parent)
}
reply(20,0,6,"At the midpoint, potential is zero but the field isn’t.\n\nThe two potentials cancel, while both fields point from the positive charge toward the negative charge.",'5m',12)
records[20].full='Put +q at x = −a and −q at x = a. Set the potential at infinity to zero.\n\nThe midpoint is a distance a from both charges. Potential is a scalar, so add the contributions directly.\n\nV(0) = kq/a − kq/a = 0\n\nThe field at the midpoint points right for both charges. Taking right as positive gives\n\nEₓ(0) = kq/a² + kq/a² = 2kq/a².\n\nYou can check the result using the potential. Between the charges, −a < x < a,\n\nV(x) = kq/(a + x) − kq/(a − x)\n\nTake the negative derivative. Watch the sign of the second term.\n\nEₓ(x) = kq/(a + x)² + kq/(a − x)².'
reply(21,20,0,'If potential is elevation, is the field like slope?','3m',24)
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
reply(35,13,2,'In Python, while low <= high keeps searching while there is at least one candidate left. After comparing the middle value, return a match or move a boundary past that value. Otherwise the same candidate can come back forever.')
reply(36,8,33,'Try a crop with a narrow strip of sky. Follow the rows to the horizon, then cover the sky to see whether your eye still travels there.')
reply(37,9,35,'A long exposure collects more light. Compare photos of the same scene taken with different exposure times before you attribute every difference in color to the aurora.')
reply(38,6,33,'With the colors removed, the light path still leads me between the darker leaves. The contrast gives the eye a route through the painting.')

// Each example answer links to complete responses from the same local discussion.
// The id stays stable across rewordings so existing reactions and replies still work.
export const answers = [
  [/电势|电场|电荷|\b(?:potential|electric fields?|field lines?|charges?)\b/i,0,'How do field and potential relate?', 'A stronger field means a faster potential drop along its direction. Potential depends on your zero.\n\nA mountain road can be flat up high or steep near sea level. Potential is elevation, and field strength is the steepness of the road.',[20,24,23,25]],
  [/phone[ -]?book|binary search|harvard|cs50|二分|电话簿|哈佛教授|^algorithms?$|^search$/i,5,'How does binary search work?', 'Names in a phone book are sorted. Compare your target with the middle entry to rule out half the remaining names. Repeat until you find the name or run out of entries.',[26]],
  [/\b(?:python loops?|loops? in python|loop|loops)\b|^python$|循环/i,13,'When does a search loop stop?', 'Stop when you find the target or run out of candidates. Each unsuccessful comparison must shrink the remaining range, even when only one candidate remains.',[35]],
  [/\b(?:afternoon light|paint(?:ing)?|sunlight|shadows?|three colors)\b|光影|午后阳光/i,7,'How does light suggest the time of day?', 'A low sun makes long shadows. Compare the direction of those shadows with the warmth of the sunlit walls.',[28]],
  [/\bvariance\b|方差/i,10,'Why divide by n − 1?', 'Estimating the mean from the same sample leaves n − 1 independent deviations. Dividing their squared sum by n − 1 gives an unbiased estimate of the population variance for an independent, identically distributed sample with finite variance.',[29]],
  [/\b(?:(?:average )?speeds?|equal distances?)\b|速度|平均速率/i,2,'How do you average speeds over equal distances?', 'Divide the total distance by the total time. For two equal legs, the slower speed gets more weight because you spend more time at it.',[27]],
  [/\bamethyst\b|紫水晶/i,1,'Why can the tip of a crystal appear darker?', 'A longer path through a colored crystal can absorb more light. To distinguish thickness from a change in color, compare similarly thick sections in the same light.',[30]],
  [/\bvisual cent(?:er|re)\b|视觉重心/i,3,'Where does the eye go first in a photograph?', 'Look for local contrast. A bright patch can draw your eye, but so can a dark shape on a pale background. Reduce the image size to see which contrast holds.',[31]],
  [/\b(?:fuji|great wave)\b|富士山/i,4,'Why does Mount Fuji echo the wave?', 'The white peak and the crests repeat a shape at very different scales. Try tracing the outline of each one.',[32]],
  [/\b(?:lavender|crop a photo)\b|薰衣草/i,8,'How would you crop a field of lavender?', 'Compare two crops, one with the sky and one without. Notice whether the lines of flowers lead your eye out of the picture or back to the horizon.',[36]],
  [/\bauroras?\b|极光/i,9,'How does a camera affect the colors of an aurora?', 'An exposure can collect light over several seconds. That can make faint bands easier to distinguish in a photograph than by eye. Exposure settings and color processing matter too.',[37]],
  [/\b(?:mint plant|balcony mint|phototropism)\b|薄荷|向光性/i,11,'Why do young shoots lean toward light?', 'Young stems can grow faster on the shaded side, bending the tip toward the light. Older parts of the stem change much less.',[33]],
  [/\b(?:bass note|same chord)\b|低音|和弦/i,12,'What changes when the bass note moves?', 'The lowest note changes how the other pitches sound in relation to it. It can suggest a different inversion or even a different chord.',[34]],
  [/\bgr[ae]yscale\b|灰度/i,6,'What can a grayscale study reveal?', 'Without hue, the difference between light and dark areas becomes easier to follow. Look for a path of similar values connecting distant parts of the composition.',[38]]
]

export function answerFor(id) {
  const row = answers.find(a => 'a'+a[1] === id)
  if (!row) return
  return {id, author:64, source:row[1], title:row[2], body:row[3], quotes:row[4], time:'now', likes:4}
}
export function matchQuestion(q) {
  const text = normalize(q)
  const row = answers.find(a => [a[2],records[a[1]].title].some(t=>normalize(t)===text))
    || answers.find(a => a[0].test(text))
  return row && answerFor('a'+row[1])
}
export function normalize(text) {
  return text.normalize('NFKC').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[?？!。.]+$/g,'').replace(/\s+/g,' ')
}

// Intrinsic dimensions reserve space before the local photographs decode.
export const photoSizes = {
  1:[500,820],3:[600,372],5:[960,640],7:[600,396],
  30:[304,419],31:[304,419],32:[304,419],36:[960,720],41:[960,640],46:[960,1065]
}
export const descriptions = {
  1:'Equipotential lines around a pair of opposite charges',
  3:'An overhead view of a bicycle passing a spiral staircase',
  5:'Close-up of deep purple amethyst points',
  7:'Mount Fuji and the wave crests in The Great Wave off Kanagawa',
  30:'Warm walls and stairs in afternoon sunlight',
  31:'Terracotta walls against a blue sky',
  32:'A detail of the shadow on the building',
  36:'Diagonal rows in a lavender field',
  41:'A band of purple aurora seen from orbit',
  46:'The Path through the Irises by Claude Monet'
}
