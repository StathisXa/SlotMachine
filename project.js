//npm init (1st step)
//npm i prompt-sync (2nd step) 
// node project.js (για να τρεξει στο terminal)

//PLAN OF THE GAME
//1. Despot some money
//2. Determine number of lines to bet on
//3. Collect a bet amount
// 4. Spin the slot machine
// 5. check if the user 
// 6. give the user 
// 7. play again


const prompt = require("prompt-sync")(); //Ουσιαστικά φέρνει τη δυνατότητα του prompt() του browser στο Node.js περιβάλλον

const ROWS = 3;
const COLS = 3;

const SYMBOLS_COUNT = {     //σε καθε wheel ποσες φορες υπαρχει αυτο το γραμμα 
    A: 2,
    B: 4,
    C: 6,
    D: 8
}

const SYMBOL_VALUES = {    //ποσες φορες θα πολλαπλασιαστει αν ερθει αυτο το γραμμα
    A: 5,
    B: 4,
    C: 3,
    D: 2
}



const deposit = () => {
    while (true) {
        const depositAmount = prompt("Enter a deposit amount: ");
        const numberDepositAmount = parseFloat(depositAmount);

        if (isNaN(numberDepositAmount) || numberDepositAmount <= 0) { //isNan() ελεγχει αν η τιμη ειναι αριθμος
            console.log("Invalid deposit amount, try again");
        }
        else {
            return numberDepositAmount;
        }
    }

};


const getNumberOfLines = () => {
    while (true) {
        const lines = prompt("Enter the number of lines to bet on (1-3): ");
        const numberOfLines = parseFloat(lines);

        if (isNaN(numberOfLines) || numberOfLines <= 0 || numberOfLines > 3) {
            console.log("Invalid number of lines, try again");
        }
        else {
            return numberOfLines;
        }
    }

};


const getBet = (balance, lines) => {
    while (true) {
        const bet = prompt("Enter the bet per line: ");
        const numberBet = parseFloat(bet);

        if (isNaN(numberBet) || numberBet <= 0 || numberBet > balance / lines) {
            console.log("Invalid bet, try again");
        }
        else {
            return numberBet;
        }
    }

};



const spin = () => {
    const symbols = [];
    for (const [symbol, count] of Object.entries(SYMBOLS_COUNT)) {// παιρνουμε το object SYMBOLS_COUNT και φτιαχνουμε array δλδ. [["A", 2], ["B", 4], ["C", 6], ["D", 8]]
        //console.log(symbol, count);

        for (let i = 0; i < count; i++) {
            symbols.push(symbol);  //symbols = ["A", "A", "B", "B", "B", "B", "C", "C", "C", "C", "C", "C", "D", "D", ..., "D"]
        }
    }

    const reels = []; //για να φτιαξω τις στηλες με τα συμβολα

    for (let i = 0; i < COLS; i++) {
        reels.push([]);
        const reelSymbols = [...symbols];  //αντιγραφο του αρχικου πινακα για να μην τον καταστρεψω
        for (let j = 0; j < ROWS; j++) {
            const randomIndex = Math.floor(Math.random() * reelSymbols.length); // Παίρνεις έναν τυχαίο αριθμό από 0 έως reelSymbols.length - 1 απο τον πινακα
            const selectedSymbol = reelSymbols[randomIndex]; //Επιλογή συμβόλου

            reels[i].push(selectedSymbol); // Τοποθέτηση συμβόλου στη στήλη
            reelSymbols.splice(randomIndex, 1);  // Αφαίρεση του ίδιου συμβόλου από τη λίστα reelSymbols
        }
    }

    return reels;

};


const transpose = (reels) => { // εχουμε τις στηλες που κερδισαν, αλλα πρεπει να τις βαλουμε σε γραμμες για να τις ελέγξουμε δλδ. Από reels[στήλη][γραμμή] → σε rows[γραμμή][στήλη]

    const rows = [];

    for (let i = 0; i < ROWS; i++) {
        rows.push([]);
        for (let j = 0; j < COLS; j++) {
            rows[i].push(reels[j][i]);  // Παίρνεις το στοιχείο Από τη στήλη j και Τη γραμμή i αυτής της στήλης και το βαζεις στον πινακα rows
        }
    }

    return rows;

};


const printRows = (rows) => { //εμφανιζω τις γραμμες ως string με |
    for (const row of rows) {
        let rowString = "";
        for (const [i, symbol] of row.entries()) {
            rowString += symbol;
            if (i != row.length - 1) {
                rowString += " | "
            }
        }
        console.log(rowString);
    }
};


const getWinnings = (rows, bet, numberOfLines) => {
    let winnings = 0;

    for (let row = 0; row < numberOfLines; row++) { // ελεγχει τις γραμμες αναλογα με το μπετ των lines 
        const symbols = rows[row]; // Αποθηκεύεις τα σύμβολα της τρέχουσας γραμμής
        let allSame = true; // Ξεκινάς με την υπόθεση ότι όλα τα σύμβολα της γραμμής είναι ίδια

        for (const symbol of symbols) { //Περνάς από κάθε σύμβολο της γραμμής και το συγκρίνεις με το πρώτο symbols[0], αν διαφορετικό σταματαει
            if (symbol != symbols[0]) {
                allSame = false;
                break;
            }
        }


        if (allSame) {
            winnings += bet * SYMBOL_VALUES[symbols[0]]; // υπολογισμος των κερδων
        }

    }

    return winnings;
}


const game = () => {
    let balance = deposit();

    while (true) {
        console.log("You have a balance of $" + balance);
        const numberOfLines = getNumberOfLines();
        const bet = getBet(balance, numberOfLines)
        balance -= bet * numberOfLines;
        const reels = spin();
        const rows = transpose(reels);
        printRows(rows);
        const winnings = getWinnings(rows, bet, numberOfLines);
        balance += winnings;
        console.log("You won, $" + winnings.toString());

        if (balance <= 0) {
            console.log("You ran out of money!");
            break;
        }

        const playAgain = prompt("Do you want to play again (y/n)? ");

        if (playAgain != "y") {
            break;
        }

    }

};

game();
