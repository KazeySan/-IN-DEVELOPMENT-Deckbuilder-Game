import "./kaplay.js"
import "./movement.js"

//THIS IS THE CODE FOR BULLET TIME AND ALL THE CARD MECHANICS, INCLUDING
// 1) CARD SHUFFLING
// 2) CARD DRAGGING
// 3) BULLET TIME OVERLAY
export const iscardsopen = () => ishandactive;

const ALL_CARDS = [
    { id: "cardflick", name: "Card Flick", desc: "Deal 15 damage.", damage: 15, hits: 1 }, //0
    { id: "cloakblock", name: "Cloak Block", desc: "Parry the next hit." },//1
    { id: "papercut", name: "Papercut", desc: "Deals 5 damage and 1 damage every second", damage: 5, hits: 1 }, //2
    { id: "rabbitambush", name: "Rabbit Ambush", desc: "3x4 damage", damage: 4, hits: 3 },//3
];

const starting_deck = [
    ...Array(4).fill(ALL_CARDS[0]),
    ...Array(1).fill(ALL_CARDS[1]),
    ...Array(1).fill(ALL_CARDS[2]),
    ...Array(0).fill(ALL_CARDS[3]),
]
const getRandomInt = (min, max) => { return Math.floor(Math.random() * (max - min + 1)) + min; }

let deck = [...starting_deck];
let ishandactive = false;
let timer;

export function getRandomCard() {
    if (ishandactive) { return; }
    //prevent drawing again if there are cards unplayed
    ishandactive = true;
    clearTimeout(timer);
    timer = setTimeout(() => renderHand([]), 8000); //bullet time limit of 8 seconds
    //Generating number of the CARD
    //5 cards in hand
    function gethand(count = 5) {
        const hand = [];
        for (let i = 0; i < count; i++) {
            if (deck.length === 0) { deck = [...starting_deck]; } // Move discard pile into deck
            const cardnumber = getRandomInt(0, deck.length - 1);
            hand.push(deck[cardnumber]);
            deck.splice(cardnumber, 1);
        }
        return hand;
    }

    function renderHand(hand) {
        const container = document.getElementById("hand-container");
        container.innerHTML = "";

        if (hand.length === 0) {
            clearTimeout(timer);
            ishandactive = false;
            container.style.display = "none";

            const cardCanvas = document.querySelector("canvas");
            if (cardCanvas) cardCanvas.focus();

            return;
        }

        container.style.display = "flex";

        hand.forEach((card, index) => {
            const cardE = document.createElement("div");
            cardE.className = "card";

            cardE.innerHTML = `
            <div>
                <h3 class="name">${card.name}</h3>
                <p class="desc">${card.desc}</p>
            </div>
        `;

            // DRAGGING
            cardE.addEventListener("pointerdown", (e) => {
                const rect = cardE.getBoundingClientRect();

                cardE.style.position = "fixed";
                cardE.style.left = rect.left + "px";
                cardE.style.top = rect.top + "px";
                cardE.style.width = rect.width + "px";
                cardE.style.height = rect.height + "px";
                cardE.style.zIndex = 200;
                const offsetX = e.clientX - rect.left;
                const offsetY = e.clientY - rect.top;

                document.body.appendChild(cardE);
                cardE.setPointerCapture(e.pointerId);

                cardE.onpointermove = (e) => {
                    cardE.style.left = e.clientX - offsetX + "px";
                    cardE.style.top = e.clientY - offsetY + "px";
                };

                cardE.onpointerup = (e) => {
                    cardE.onpointermove = null;
                    cardE.onpointerup = null;
                    const playArea = window.innerHeight * 0.7;
                    if (e.clientY < playArea) {
                        console.log("Card played:", card.name);
                        hand.splice(index, 1);
                    }
                    cardE.remove();
                    renderHand(hand);
                };
            });
            container.appendChild(cardE);
        });
    }

    const myHand = gethand(5);
    renderHand(myHand);
}