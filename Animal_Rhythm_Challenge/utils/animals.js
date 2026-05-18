const animals = [
  { id: 1, name: "虎", img: "/images/tiger.png" },
  { id: 2, name: "狮", img: "/images/lion.png" },
  { id: 3, name: "象", img: "/images/elephant.png" },
  { id: 4, name: "猴", img: "/images/monkey.png" },
  { id: 5, name: "兔", img: "/images/rabbit.png" },
  { id: 6, name: "熊", img: "/images/bear.png" },
  { id: 7, name: "狐", img: "/images/fox.png" },
  { id: 8, name: "马", img: "/images/zebra.png" },
  { id: 9, name: "鹅", img: "/images/penguin.png" },
  { id: 10, name: "鹿", img: "/images/giraffe.png" },
  { id: 11, name: "猫", img: "/images/cat.png" },
  { id: 12, name: "狗", img: "/images/dog.png" },
  { id: 13, name: "鸟", img: "/images/bird.png" },
  { id: 14, name: "鱼", img: "/images/fish.png" },
  { id: 15, name: "蛙", img: "/images/frog.png" },
  { id: 16, name: "鸭", img: "/images/duck.png" }
]

function calculateSimilarity(text1, text2) {
  const t1 = text1.trim().toLowerCase()
  const t2 = text2.trim().toLowerCase()
  
  if (t1 === t2) return 1
  
  for (let c of t1) {
    if (c === t2) return 0.8
  }
  
  for (let c of t2) {
    if (t1.includes(c)) return 0.8
  }
  
  return 0
}

function calculateScore(similarity) {
  if (similarity >= 1) return 10
  if (similarity >= 0.8) return 8
  if (similarity >= 0.5) return 5
  return 0
}

function checkAnswer(userText, target) {
  const similarity = calculateSimilarity(userText, target)
  return {
    similarity,
    score: calculateScore(similarity)
  }
}

module.exports = animals
module.exports.calculateSimilarity = calculateSimilarity
module.exports.calculateScore = calculateScore
module.exports.checkAnswer = checkAnswer
