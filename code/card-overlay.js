import "./kaplay.js"

export const CARDS = [
    { id: "cardflick", name: "Card Flick", desc: "Deals 15 damage.", damage: 15, hits: 1 }, //0
    { id: "cloakblock", name: "Cloak Block", desc: "Don't lose a life on the next hit." },//1
    { id: "papercut", name: "Papercut", desc: "Deals 10 damage and -5 focus.", hits: 1 }, //2
    { id: "rabbitambush", name: "Rabbit Ambush", desc: "3x4 damage", damage: 4, hits: 3 },//3
];

const getRandomInt = (min, max) => { return Math.floor(Math.random() * (max - min + 1)) + min; }

//Generating number of the CARD
//5 cards in hand
function gethand(count = 5) {
    const hand = [];
    for (let i = 0; i < count; i++) {
        const cardnumber = getRandomInt(0, CARDS.length - 1);
        hand.push(CARDS[cardnumber]);
    }
    return hand;
}

function renderHand(hand) {
    const container = document.getElementById("hand-container");
    container.innerHTML = "";

    hand.forEach((card, index) => {
        const cardE = document.createElement("div");
        cardE.className = "card";
        cardE.innerHTML = `
      <div>
        <h3 class="name">${card.name}</h3>
        <p class="desc">${card.desc}</p>
      </div>
    `;

        cardE.addEventListener("click", () => {
            hand.splice(index, 1);
            renderHand(hand);
        });

        container.appendChild(cardE);
    });
}

const myHand = gethand(5);
renderHand(myHand);