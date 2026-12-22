'use strict';
/* MALANDRAGEM — data: texts, hands, comparsas (jokers), bosses, decks */
const SUITS = ['s', 'h', 'c', 'd']; // espadas, copas, paus, ouros
const RANK_LBL = { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
const HANDS = ['hc', 'pair', 'two', 'three', 'straight', 'flush', 'full', 'four', 'sf'];
const HAND_BASE = {
  hc: { c: 5, m: 1, dc: 10, dm: 1 }, pair: { c: 10, m: 2, dc: 15, dm: 1 }, two: { c: 20, m: 2, dc: 20, dm: 1 },
  three: { c: 30, m: 3, dc: 20, dm: 2 }, straight: { c: 30, m: 4, dc: 30, dm: 3 }, flush: { c: 35, m: 4, dc: 15, dm: 2 },
  full: { c: 40, m: 4, dc: 25, dm: 2 }, four: { c: 60, m: 7, dc: 30, dm: 3 }, sf: { c: 100, m: 8, dc: 40, dm: 4 },
};
const DISCO_STYLE = { hc: 'Brega', pair: 'Forró', two: 'Pagode', three: 'Axé', straight: 'Frevo', flush: 'Bossa Nova', full: 'MPB', four: 'Samba', sf: 'Tropicália' };
const DISCO_COL = { hc: '#b06ad8', pair: '#e8a33a', two: '#3ac0a0', three: '#f2d14b', straight: '#e2574c', flush: '#4f8de0', full: '#8bc34a', four: '#ff7aa8', sf: '#ffffff' };

const TXT = {
  pt: {
    tagline: 'Pôquer de boteco · Roguelite de cartas', play: 'JOGAR', album: 'Álbum', how: 'Como jogar', back: 'Voltar', start: 'COMEÇAR',
    chooseDeck: 'Escolha seu baralho', locked: 'Bloqueado', score: 'Pontos da mesa', target: 'Alvo', reward: 'Prêmio',
    hands: 'Mãos', discards: 'Descartes', money: 'Grana', ante: 'Noite', round: 'Rodada', chips: 'Fichas', mult: 'Ginga',
    playHand: 'JOGAR MÃO', discard: 'DESCARTAR', sortRank: 'Valor', sortSuit: 'Naipe', sort: 'Ordenar',
    small: 'Mesa Pequena', big: 'Mesa Grande', boss: 'Chefe', playBlind: 'SENTAR NA MESA', nextBlind: 'PRÓXIMA MESA',
    shopTitle: 'Venda do Seu Zé', reroll: 'Trocar', buy: 'Comprar', sell: 'Vender', full: 'Sem vaga', cant: 'Sem grana',
    comparsas: 'Comparsas', items: 'Discos & Fantasias', cashout: 'RECEBER', blindDefeated: 'Mesa vencida!', handsLeftR: 'Mãos que sobraram', interest: 'Juros (1 a cada $5)',
    paused: 'Pausado', resume: 'Continuar', quit: 'Sair para o menu', speed: 'Velocidade', sound: 'Som', musicL: 'Música', lang: 'Idioma',
    gameover: 'Fim de papo!', gameoverSub: 'A banca levou essa. Mas malandro não desiste.', victory: 'REI DA MALANDRAGEM!', victorySub: 'Você ganhou o Baralho de Ouro do Dono da Banca!',
    again: 'Jogar de novo', menu: 'Menu', endless: 'Continuar (modo infinito)', bestHand: 'Melhor mão', reached: 'Noite alcançada', roundsWon: 'Mesas vencidas', mostPlayed: 'Mão favorita',
    newUnlock: 'Desbloqueado!', handTable: 'Mãos de pôquer', lvl: 'Nv.', played: 'jogadas', pickCard: 'Escolha uma carta', skip: 'Pular',
    notCount: 'Não vale!', debuffed: 'Bloqueada', needSel: 'Selecione cartas', record: 'Recorde', wins: 'Vitórias', runs: 'Partidas',
    gotIt: 'Entendi!', deck: 'Baralho', sellFor: 'Vender por', empty: 'vazio', flawless: 'Fim de noite', endlessL: 'Infinito',
    tut1: 'E aí, parceiro! Toque em até 5 cartas para montar uma mão de pôquer (par, trinca, sequência...).',
    tut2: 'Cada mão vale FICHAS × GINGA. Some os pontos até bater o ALVO da mesa antes de acabarem suas Mãos.',
    tut3: 'Mão ruim? DESCARTAR troca as cartas selecionadas (tem limite!). O botão "Mãos" mostra o ranking.',
    tut4: 'Na Venda, compre COMPARSAS: eles dão Fichas, Ginga e multiplicadores. Combine e quebre a banca!',
    howText: [
      'Selecione até 5 cartas e jogue uma mão de pôquer. Só as cartas que formam a mão pontuam.',
      'Pontuação = FICHAS (azul) × GINGA (vermelho). Bata o alvo de cada mesa com as Mãos disponíveis.',
      'Cada Noite tem 3 mesas: Pequena, Grande e o Chefe, que tem uma regra maldosa.',
      'Entre as mesas, gaste sua grana na Venda: Comparsas (até 5), Discos (sobem o nível de uma mão) e Fantasias (melhoram cartas).',
      'Sobreviva a 6 Noites e vença o Dono da Banca no Sambódromo. Juros: $1 a cada $5 guardados (máx. $5).',
      'Teclado: 1–8 seleciona · Enter joga · D descarta · S ordena · H mãos · P pausa · M som',
    ],
    story: 'É noite de Carnaval. O Dono da Banca guarda o lendário Baralho de Ouro. De boteco em boteco, junte seus comparsas e mostre quem tem mais ginga.',
  },
  en: {
    tagline: 'Street-smart poker · Card roguelite', play: 'PLAY', album: 'Album', how: 'How to play', back: 'Back', start: 'START',
    chooseDeck: 'Choose your deck', locked: 'Locked', score: 'Table score', target: 'Target', reward: 'Reward',
    hands: 'Hands', discards: 'Discards', money: 'Cash', ante: 'Night', round: 'Round', chips: 'Chips', mult: 'Ginga',
    playHand: 'PLAY HAND', discard: 'DISCARD', sortRank: 'Rank', sortSuit: 'Suit', sort: 'Sort',
    small: 'Small Table', big: 'Big Table', boss: 'Boss', playBlind: 'TAKE A SEAT', nextBlind: 'NEXT TABLE',
    shopTitle: "Mr. Zé's Corner Shop", reroll: 'Reroll', buy: 'Buy', sell: 'Sell', full: 'No slot', cant: 'Not enough',
    comparsas: 'Comparsas', items: 'Records & Costumes', cashout: 'CASH OUT', blindDefeated: 'Table beaten!', handsLeftR: 'Hands left', interest: 'Interest ($1 per $5)',
    paused: 'Paused', resume: 'Resume', quit: 'Quit to menu', speed: 'Speed', sound: 'Sound', musicL: 'Music', lang: 'Language',
    gameover: 'Busted!', gameoverSub: 'The house won this one. But a malandro never quits.', victory: 'KING OF THE STREETS!', victorySub: "You won the Banker's Golden Deck!",
    again: 'Play again', menu: 'Menu', endless: 'Keep going (endless)', bestHand: 'Best hand', reached: 'Night reached', roundsWon: 'Tables won', mostPlayed: 'Favorite hand',
    newUnlock: 'Unlocked!', handTable: 'Poker hands', lvl: 'Lv.', played: 'played', pickCard: 'Pick a card', skip: 'Skip',
    notCount: "Doesn't count!", debuffed: 'Blocked', needSel: 'Select cards', record: 'Best', wins: 'Wins', runs: 'Runs',
    gotIt: 'Got it!', deck: 'Deck', sellFor: 'Sell for', empty: 'empty', flawless: 'Last call', endlessL: 'Endless',
    tut1: 'Hey, partner! Tap up to 5 cards to build a poker hand (pair, three of a kind, straight...).',
    tut2: 'Every hand scores CHIPS × GINGA. Add up points to beat the table TARGET before you run out of Hands.',
    tut3: 'Bad hand? DISCARD swaps the selected cards (limited!). The "Hands" button shows the rankings.',
    tut4: 'At the shop, hire COMPARSAS: they add Chips, Ginga and multipliers. Combine them and break the bank!',
    howText: [
      'Select up to 5 cards and play a poker hand. Only the cards that make the hand score.',
      'Score = CHIPS (blue) × GINGA (red, your multiplier). Beat each table target with the Hands you have.',
      'Each Night has 3 tables: Small, Big and the Boss, who brings a nasty rule.',
      'Between tables, spend cash at the shop: Comparsas (up to 5), Records (level up a hand) and Costumes (upgrade cards).',
      'Survive 6 Nights and beat the Banker at the Sambadrome. Interest: $1 per $5 saved (max $5).',
      'Keyboard: 1–8 select · Enter play · D discard · S sort · H hands · P pause · M sound',
    ],
    story: 'It is Carnival night. The Banker guards the legendary Golden Deck. Bar by bar, gather your comparsas and show who has the most ginga.',
  },
};
const HAND_NAME = {
  pt: { hc: 'Carta Alta', pair: 'Par', two: 'Dois Pares', three: 'Trinca', straight: 'Sequência', flush: 'Flush', full: 'Full House', four: 'Quadra', sf: 'Straight Flush' },
  en: { hc: 'High Card', pair: 'Pair', two: 'Two Pair', three: 'Three of a Kind', straight: 'Straight', flush: 'Flush', full: 'Full House', four: 'Four of a Kind', sf: 'Straight Flush' },
};
const ANTES = [
  { pt: 'Boteco do Seu Zé', en: "Mr. Zé's Bar", col: '#e8a33a' },
  { pt: 'Feira do Ver-o-Peso', en: 'Ver-o-Peso Market', col: '#3ac0a0' },
  { pt: 'Largo do Pelourinho', en: 'Pelourinho Square', col: '#4f8de0' },
  { pt: 'Ladeiras de Olinda', en: 'Olinda Hills', col: '#ff7aa8' },
  { pt: 'Escadaria da Lapa', en: 'Lapa Steps', col: '#f2d14b' },
  { pt: 'Sambódromo', en: 'Sambadrome', col: '#ff5a5a' },
];
const ANTE_BASE = [300, 700, 1600, 3600, 7500, 15000];
function anteBase(a) { if (a <= ANTE_BASE.length) return ANTE_BASE[a - 1]; let v = ANTE_BASE[ANTE_BASE.length - 1]; for (let i = ANTE_BASE.length; i < a; i++) v *= 2.2; return Math.round(v / 1000) * 1000; }

const SUIT_NAME = { pt: { s: 'Espadas', h: 'Copas', c: 'Paus', d: 'Ouros' }, en: { s: 'Spades', h: 'Hearts', c: 'Clubs', d: 'Diamonds' } };

/* Bosses: rule flags read by the game */
const BOSSES = [
  { id: 'fiscal', pt: 'O Fiscal da Prefeitura', en: 'The City Inspector', dpt: 'Cartas de Ouros não pontuam', den: 'Diamond cards do not score', debuffSuit: 'd', art: { bg: '#2b3a55', skin: '#e9b98c', hair: 'short', hairC: '#3a2a1a', hat: 'cap', hatC: '#1d2d4a', shirt: '#c8cfd8', glasses: true, prop: 'clip' } },
  { id: 'peFrio', pt: 'O Pé-Frio', en: 'The Jinx', dpt: 'Cartas de Copas não pontuam', den: 'Heart cards do not score', debuffSuit: 'h', art: { bg: '#3a2f55', skin: '#d79c74', hair: 'curly', hairC: '#222', hat: 'none', shirt: '#6a6a8a', mus: true, prop: 'umbrella' } },
  { id: 'leao', pt: 'O Leão de Chácara', en: 'The Bouncer', dpt: 'Cartas com figura (J, Q, K) não pontuam', den: 'Face cards (J, Q, K) do not score', debuffFace: true, art: { bg: '#402020', skin: '#8a5a3c', hair: 'none', hairC: '#111', hat: 'none', shirt: '#111', glasses: true, chain: true, prop: 'none' } },
  { id: 'sogra', pt: 'A Sogra', en: 'The Mother-in-Law', dpt: 'Sem descartes nesta mesa', den: 'No discards this table', noDiscard: true, art: { bg: '#4a2a40', skin: '#f0c8a0', hair: 'bun', hairC: '#c9c9c9', hat: 'none', shirt: '#9a3a6a', glasses: true, earrings: true, prop: 'slipper' } },
  { id: 'cambista', pt: 'O Cambista', en: 'The Scalper', dpt: '1 Mão a menos nesta mesa', den: '1 fewer Hand this table', handsMinus: 1, art: { bg: '#25402f', skin: '#c58a5c', hair: 'short', hairC: '#111', hat: 'cap', hatC: '#d23', shirt: '#1e7a46', mus: true, prop: 'ticket' } },
  { id: 'garcom', pt: 'O Garçom Ranzinza', en: 'The Grumpy Waiter', dpt: 'Toda mão precisa ter 5 cartas', den: 'Every hand must have 5 cards', must5: true, art: { bg: '#3a3a3a', skin: '#e2ae84', hair: 'short', hairC: '#555', hat: 'none', shirt: '#fafafa', bow: true, mus: true, prop: 'tray' } },
  { id: 'agiota', pt: 'O Agiota', en: 'The Loan Shark', dpt: 'Perde $1 por carta jogada', den: 'Lose $1 per card played', payPerCard: 1, art: { bg: '#2a2a1a', skin: '#e0b088', hair: 'slick', hairC: '#111', hat: 'panama', hatC: '#222', shirt: '#444', chain: true, prop: 'coin' } },
  { id: 'pao', pt: 'O Pão-Duro', en: 'The Penny Pincher', dpt: '−1 carta na mão nesta mesa', den: '−1 hand size this table', handSizeMinus: 1, art: { bg: '#3a3020', skin: '#f2c9a0', hair: 'bald', hairC: '#999', hat: 'none', shirt: '#7a6a4a', glasses: true, prop: 'coin' } },
];
const FINAL_BOSS = { id: 'banca', pt: 'O Dono da Banca', en: 'The Banker', dpt: 'Cada tipo de mão só vale uma vez', den: 'Each hand type only counts once', uniqueHands: true, final: true,
  art: { bg: '#3a0d1a', skin: '#e9b98c', hair: 'slick', hairC: '#111', hat: 'panama', hatC: '#f5f0e0', band: '#d22', shirt: '#f5f0e0', stripes: false, chain: true, mus: true, prop: 'goldcards' } };

/* Comparsas (joker-like modifiers). hooks: card(c,ctx) / hand(ctx) / after(ctx) / roundEnd(run) / passive */
const isFace = c => c.rank >= 11 && c.rank <= 13;
const COMPARSAS = [
  // ---- common
  { id: 'garcom', r: 1, cost: 3, pt: 'Garçom', en: 'Waiter', d: { pt: '+4 Ginga', en: '+4 Ginga' }, hand: () => ({ mult: 4 }), art: { bg: '#e8a33a', skin: '#c88a5c', hair: 'short', hairC: '#222', shirt: '#fff', bow: true, mus: true, prop: 'tray' } },
  { id: 'baiana', r: 1, cost: 5, pt: 'Baiana do Acarajé', en: 'Acarajé Lady', d: { pt: 'Cartas de Ouros pontuadas dão +3 Ginga', en: 'Scored Diamond cards give +3 Ginga' }, card: c => c.suit === 'd' ? { mult: 3 } : null, art: { bg: '#f2d14b', skin: '#7a4a2c', hair: 'none', hat: 'turban', hatC: '#fff', shirt: '#fff', earrings: true, prop: 'diamond' } },
  { id: 'passista', r: 1, cost: 5, pt: 'Passista', en: 'Samba Dancer', d: { pt: 'Cartas de Copas pontuadas dão +3 Ginga', en: 'Scored Heart cards give +3 Ginga' }, card: c => c.suit === 'h' ? { mult: 3 } : null, art: { bg: '#ff7aa8', skin: '#a8724c', hair: 'long', hairC: '#2a1a10', hat: 'feathers', hatC: '#ffd23a', shirt: '#ff3a7a', earrings: true, prop: 'heart' } },
  { id: 'capoeira', r: 1, cost: 5, pt: 'Capoeirista', en: 'Capoeirista', d: { pt: 'Cartas de Espadas pontuadas dão +3 Ginga', en: 'Scored Spade cards give +3 Ginga' }, card: c => c.suit === 's' ? { mult: 3 } : null, art: { bg: '#4f8de0', skin: '#6a3e24', hair: 'afro', hairC: '#111', shirt: '#fff', prop: 'spade' } },
  { id: 'malandro', r: 1, cost: 5, pt: 'Malandro', en: 'Malandro', d: { pt: 'Cartas de Paus pontuadas dão +3 Ginga', en: 'Scored Club cards give +3 Ginga' }, card: c => c.suit === 'c' ? { mult: 3 } : null, art: { bg: '#3ac0a0', skin: '#b07a50', hair: 'short', hairC: '#111', hat: 'panama', hatC: '#fff', band: '#222', shirt: '#fff', stripes: true, mus: true, prop: 'club' } },
  { id: 'dupla', r: 1, cost: 4, pt: 'Dupla Sertaneja', en: 'Country Duo', d: { pt: '+8 Ginga se a mão tiver um Par', en: '+8 Ginga if hand contains a Pair' }, hand: x => x.has.pair ? { mult: 8 } : null, art: { bg: '#c0703a', skin: '#e9b98c', hair: 'short', hairC: '#6a4a2a', hat: 'cowboy', hatC: '#8a5a2a', shirt: '#3a6ab0', prop: 'guitar' } },
  { id: 'bloco', r: 1, cost: 5, pt: 'Bloco de Rua', en: 'Street Parade', d: { pt: '+100 Fichas se a mão tiver uma Sequência', en: '+100 Chips if hand contains a Straight' }, hand: x => x.has.straight ? { chips: 100 } : null, art: { obj: 'drum', bg: '#e2574c' } },
  { id: 'portaband', r: 1, cost: 5, pt: 'Porta-Bandeira', en: 'Flag Bearer', d: { pt: '+10 Ginga se a mão tiver um Flush', en: '+10 Ginga if hand contains a Flush' }, hand: x => x.has.flush ? { mult: 10 } : null, art: { bg: '#4f8de0', skin: '#c58a5c', hair: 'bun', hairC: '#1a1a1a', hat: 'tiara', hatC: '#ffd23a', shirt: '#ffd23a', earrings: true, prop: 'flag' } },
  { id: 'pierro', r: 1, cost: 4, pt: 'Pierrô', en: 'Pierrot', d: { pt: 'Cartas com figura pontuadas dão +30 Fichas', en: 'Scored face cards give +30 Chips' }, card: c => isFace(c) ? { chips: 30 } : null, art: { bg: '#2b2b4a', skin: '#f5f5f5', hair: 'none', hat: 'pierrot', hatC: '#111', shirt: '#fff', tear: true, prop: 'none' } },
  { id: 'feirante', r: 1, cost: 4, pt: 'Feirante', en: 'Market Vendor', d: { pt: 'Cartas pares pontuadas (2,4,6,8,10) dão +4 Ginga', en: 'Scored even cards (2,4,6,8,10) give +4 Ginga' }, card: c => c.rank <= 10 && c.rank % 2 === 0 ? { mult: 4 } : null, art: { bg: '#8bc34a', skin: '#d79c74', hair: 'short', hairC: '#3a2a1a', hat: 'straw', hatC: '#e8c070', shirt: '#e2574c', mus: true, prop: 'fruit' } },
  { id: 'pescador', r: 1, cost: 4, pt: 'Pescador do Ver-o-Peso', en: 'Ver-o-Peso Fisherman', d: { pt: 'Cartas ímpares pontuadas (A,3,5,7,9) dão +30 Fichas', en: 'Scored odd cards (A,3,5,7,9) give +30 Chips' }, card: c => (c.rank === 14 || (c.rank <= 9 && c.rank % 2 === 1)) ? { chips: 30 } : null, art: { bg: '#2a8aa0', skin: '#a8724c', hair: 'short', hairC: '#111', hat: 'straw', hatC: '#d8b060', shirt: '#f2d14b', prop: 'fish' } },
  { id: 'cofrinho', r: 1, cost: 4, pt: 'Cofrinho', en: 'Piggy Bank', d: { pt: 'Ganha $3 ao fim de cada mesa', en: 'Earn $3 at the end of each table' }, roundEnd: () => 3, art: { obj: 'pig', bg: '#ff9ac0' } },
  { id: 'caramelo', r: 1, cost: 5, pt: 'Vira-Lata Caramelo', en: 'Caramel Mutt', d: { pt: '+3 Fichas por carta descartada nesta partida (agora: +{v})', en: '+3 Chips per card discarded this run (now: +{v})' }, v0: 0, hand: (x, j) => j.v ? { chips: j.v } : null, onDiscard: (n, j) => { j.v += 3 * n; return true; }, art: { obj: 'dog', bg: '#f5d6a0' } },
  { id: 'fiado', r: 1, cost: 5, pt: 'Caderno do Fiado', en: 'The Tab', d: { pt: 'Ganha +1 Ginga a cada mão jogada (agora: +{v})', en: 'Gains +1 Ginga every hand played (now: +{v})' }, v0: 0, hand: (x, j) => j.v ? { mult: j.v } : null, after: (x, j) => { j.v += 1; return true; }, art: { obj: 'notebook', bg: '#c8b890' } },
  { id: 'picole', r: 1, cost: 4, pt: 'Picolé de Coco', en: 'Coconut Popsicle', d: { pt: '+{v} Fichas; derrete −5 a cada mão', en: '+{v} Chips; melts −5 every hand' }, v0: 100, hand: (x, j) => ({ chips: j.v }), after: (x, j) => { j.v -= 5; if (j.v <= 0) j.dead = true; return true; }, art: { obj: 'popsicle', bg: '#9ad8f0' } },
  { id: 'esquenta', r: 1, cost: 4, pt: 'Esquenta', en: 'Warm-Up', d: { pt: '+15 Ginga na primeira mão de cada mesa', en: '+15 Ginga on the first hand of each table' }, hand: x => x.firstHand ? { mult: 15 } : null, art: { obj: 'grill', bg: '#ff8a3a' } },
  { id: 'espadilha', r: 1, cost: 5, pt: 'Espadilha', en: 'The Spade Ace', d: { pt: 'Ases pontuados dão +20 Fichas e +4 Ginga', en: 'Scored Aces give +20 Chips and +4 Ginga' }, card: c => c.rank === 14 ? { chips: 20, mult: 4 } : null, art: { obj: 'acespade', bg: '#d8d8e8' } },
  { id: 'maogrande', r: 1, cost: 5, pt: 'Mão Grande', en: 'Big Hand', d: { pt: '+1 carta na mão', en: '+1 hand size' }, passive: { handSize: 1 }, art: { obj: 'hand', bg: '#c58a5c' } },
  { id: 'jeitinho', r: 1, cost: 5, pt: 'Jeitinho', en: 'The Workaround', d: { pt: '+1 Descarte por mesa', en: '+1 Discard per table' }, passive: { discards: 1 }, art: { bg: '#b06ad8', skin: '#d79c74', hair: 'curly', hairC: '#3a1a10', hat: 'cap', hatC: '#ffd23a', shirt: '#2a2a2a', wink: true, prop: 'none' } },
  { id: 'bicho', r: 1, cost: 4, pt: 'Bilhete do Bicho', en: 'Animal Lottery Ticket', d: { pt: '1 em 4 de chance de ganhar $4 a cada mão', en: '1 in 4 chance to earn $4 every hand' }, after: (x, j, rnd) => (rnd() < 0.25 ? { money: 4 } : null), art: { obj: 'ticket', bg: '#f0e0a0' } },
  // ---- uncommon
  { id: 'truco', r: 2, cost: 6, pt: 'TRUCO!', en: 'TRUCO!', d: { pt: '×3 Ginga se a mão jogada tiver exatamente 3 cartas', en: '×3 Ginga if the played hand has exactly 3 cards' }, hand: x => x.played.length === 3 ? { xmult: 3 } : null, art: { obj: 'truco', bg: '#d22' } },
  { id: 'trio', r: 2, cost: 7, pt: 'Trio Elétrico', en: 'Party Truck', d: { pt: '×2 Ginga se a mão tiver uma Trinca', en: '×2 Ginga if hand contains Three of a Kind' }, hand: x => x.has.three ? { xmult: 2 } : null, art: { obj: 'truck', bg: '#f2d14b' } },
  { id: 'casal', r: 2, cost: 6, pt: 'Mestre-Sala', en: 'Master of Ceremonies', d: { pt: '×2 Ginga se a mão tiver Dois Pares', en: '×2 Ginga if hand contains Two Pair' }, hand: x => x.has.two ? { xmult: 2 } : null, art: { bg: '#3ac0a0', skin: '#7a4a2c', hair: 'short', hairC: '#111', hat: 'tricorn', hatC: '#fff', shirt: '#ffd23a', prop: 'fan' } },
  { id: 'roda', r: 2, cost: 6, pt: 'Roda de Samba', en: 'Samba Circle', d: { pt: '+3 Ginga para cada Comparsa (agora: +{v})', en: '+3 Ginga for each Comparsa (now: +{v})' }, dyn: run => 3 * run.jokers.length, hand: (x, j, rnd, run) => ({ mult: 3 * run.jokers.length }), art: { obj: 'pandeiro', bg: '#e8a33a' } },
  { id: 'saideira', r: 2, cost: 7, pt: 'Saideira', en: 'Last Round', d: { pt: '×3 Ginga na última mão da mesa', en: '×3 Ginga on the last hand of the table' }, hand: x => x.lastHand ? { xmult: 3 } : null, art: { obj: 'glass', bg: '#e8c070' } },
  { id: 'zap', r: 2, cost: 6, pt: 'Zap', en: 'Zap', d: { pt: 'Cada 4 pontuado dá ×1,5 Ginga (a maior carta do truco!)', en: 'Each scored 4 gives ×1.5 Ginga (the top truco card!)' }, card: c => c.rank === 4 ? { xmult: 1.5 } : null, art: { obj: 'zap', bg: '#3a8a3a' } },
  { id: 'quadrilha', r: 2, cost: 7, pt: 'Quadrilha Junina', en: 'June Square Dance', d: { pt: '×2,5 Ginga se a mão tiver um Full House', en: '×2.5 Ginga if hand contains a Full House' }, hand: x => x.has.full ? { xmult: 2.5 } : null, art: { bg: '#e2574c', skin: '#f0c8a0', hair: 'braids', hairC: '#6a3a1a', hat: 'straw', hatC: '#e8c070', shirt: '#3a6ab0', freckles: true, prop: 'flagsjun' }, lock: 'full' },
  { id: 'colombina', r: 2, cost: 6, pt: 'Colombina', en: 'Columbine', d: { pt: 'Cartas com figura pontuadas dão +5 Ginga', en: 'Scored face cards give +5 Ginga' }, card: c => isFace(c) ? { mult: 5 } : null, art: { bg: '#b06ad8', skin: '#f0c8a0', hair: 'long', hairC: '#111', hat: 'none', mask: true, shirt: '#ff3a7a', earrings: true, prop: 'none' }, lock: 'hands50' },
  { id: 'barao', r: 2, cost: 6, pt: 'Barão do Café', en: 'Coffee Baron', d: { pt: '+1 Ginga a cada $4 que você tem (agora: +{v})', en: '+1 Ginga for every $4 you have (now: +{v})' }, dyn: run => Math.floor(Math.max(0, run.money) / 4), hand: (x, j, rnd, run) => ({ mult: Math.floor(Math.max(0, run.money) / 4) }), art: { bg: '#5a3a1a', skin: '#f0c8a0', hair: 'short', hairC: '#ddd', hat: 'tophat', hatC: '#111', shirt: '#222', mus: true, monocle: true, prop: 'coffee' }, lock: 'money25' },
  { id: 'acai', r: 2, cost: 6, pt: 'Tigela de Açaí', en: 'Açaí Bowl', d: { pt: '+{v} Ginga; perde 1 a cada mesa', en: '+{v} Ginga; loses 1 every table' }, v0: 20, hand: (x, j) => ({ mult: j.v }), roundEndV: j => { j.v -= 1; if (j.v <= 0) j.dead = true; }, art: { obj: 'acai', bg: '#5a2a6a' }, lock: 'ante2' },
  { id: 'repique', r: 2, cost: 7, pt: 'Repinique', en: 'Snare Echo', d: { pt: 'A primeira carta pontuada dispara 2 vezes a mais', en: 'The first scored card triggers 2 extra times' }, retrigFirst: 2, art: { obj: 'snare', bg: '#4f8de0' }, lock: 'oneHand' },
  { id: 'camelo', r: 2, cost: 5, pt: 'Camelô', en: 'Street Hawker', d: { pt: 'A primeira troca de cada Venda é grátis; ganha $1 por mesa', en: 'First reroll in each shop is free; earn $1 per table' }, freeReroll: true, roundEnd: () => 1, art: { bg: '#8bc34a', skin: '#c58a5c', hair: 'short', hairC: '#222', hat: 'cap', hatC: '#3a6ab0', shirt: '#f2d14b', glasses: true, prop: 'umbrella' }, lock: 'bought15' },
  // ---- rare
  { id: 'saci', r: 3, cost: 8, pt: 'Saci', en: 'Saci', d: { pt: 'Redemoinho de sorte: ×1 a ×4 Ginga, aleatório', en: 'Whirlwind of luck: ×1 to ×4 Ginga, at random' }, hand: (x, j, rnd) => ({ xmult: x.sim ? 2.5 : [1, 1.5, 2, 2.5, 3, 4][Math.floor(rnd() * 6)] }), art: { obj: 'saci', bg: '#2a6a3a' }, lock: 'boss3' },
  { id: 'reimomo', r: 3, cost: 8, pt: 'Rei Momo', en: 'King Momo', d: { pt: 'Reis e Damas pontuados dão ×1,5 Ginga', en: 'Scored Kings and Queens give ×1.5 Ginga' }, card: c => (c.rank === 13 || c.rank === 12) ? { xmult: 1.5 } : null, art: { bg: '#ffd23a', skin: '#e9b98c', hair: 'short', hairC: '#3a2a1a', hat: 'crown', hatC: '#ffd23a', shirt: '#d22', mus: true, chubby: true, prop: 'scepter' }, lock: 'score10k' },
  { id: 'boitata', r: 3, cost: 8, pt: 'Boitatá', en: 'Boitatá', d: { pt: 'Ganha ×0,4 Ginga a cada Flush jogado (agora: ×{v})', en: 'Gains ×0.4 Ginga every Flush played (now: ×{v})' }, v0: 1, hand: (x, j) => j.v > 1 ? { xmult: j.v } : null, after: (x, j) => { if (x.has.flush) { j.v = Math.round((j.v + 0.4) * 10) / 10; return true; } }, art: { obj: 'snake', bg: '#3a1a0a' }, lock: 'flush10' },
  { id: 'cuca', r: 3, cost: 8, pt: 'Cuca', en: 'Cuca', d: { pt: '×1 Ginga +×0,5 por Descarte que sobrou nesta mesa', en: '×1 Ginga +×0.5 per Discard left this table' }, dyn: run => 1 + 0.5 * run.discardsLeft, hand: (x, j, rnd, run) => run.discardsLeft > 0 ? { xmult: 1 + 0.5 * run.discardsLeft } : null, art: { obj: 'cuca', bg: '#2a5a2a' }, lock: 'lose1' },
];
const CMAP = Object.fromEntries(COMPARSAS.map(c => [c.id, c]));
const LOCKS = {
  full: { pt: 'Jogue um Full House', en: 'Play a Full House' }, hands50: { pt: 'Jogue 50 mãos', en: 'Play 50 hands' },
  money25: { pt: 'Tenha $25 de uma vez', en: 'Hold $25 at once' }, ante2: { pt: 'Chegue à Noite 2', en: 'Reach Night 2' },
  oneHand: { pt: 'Vença uma mesa com uma única mão', en: 'Beat a table with a single hand' }, bought15: { pt: 'Compre 15 itens na Venda', en: 'Buy 15 shop items' },
  boss3: { pt: 'Vença o chefe da Noite 3', en: 'Beat the Night 3 boss' }, score10k: { pt: 'Faça 10.000 pontos numa mão', en: 'Score 10,000 in one hand' },
  flush10: { pt: 'Jogue 10 Flushes', en: 'Play 10 Flushes' }, lose1: { pt: 'Perca uma partida', en: 'Lose a run' },
  win1: { pt: 'Vença uma partida', en: 'Win a run' }, rounds10: { pt: 'Vença 10 mesas', en: 'Win 10 tables' }, boss2: { pt: 'Vença o chefe da Noite 2', en: 'Beat the Night 2 boss' },
};
const DECKS = [
  { id: 'classico', pt: 'Baralho Clássico', en: 'Classic Deck', dpt: '52 cartas. Nada de mais, nada de menos.', den: '52 cards. Nothing more, nothing less.', col: '#d22' },
  { id: 'boteco', pt: 'Baralho do Boteco', en: 'Bar Deck', dpt: '+1 Descarte em toda mesa.', den: '+1 Discard every table.', col: '#e8a33a', lock: 'ante2' },
  { id: 'truco', pt: 'Baralho Truqueiro', en: 'Truco Deck', dpt: '40 cartas, sem 8, 9 e 10 (o 7 encosta no J nas sequências). Começa com TRUCO!', den: '40 cards, no 8, 9 or 10 (7 links to J in straights). Starts with TRUCO!', col: '#3a8a3a', lock: 'rounds10' },
  { id: 'carnaval', pt: 'Baralho de Carnaval', en: 'Carnival Deck', dpt: 'Começa com 2 Comparsas comuns e 8 cartas fantasiadas.', den: 'Starts with 2 common Comparsas and 8 costumed cards.', col: '#ff7aa8', lock: 'boss2' },
  { id: 'bicheiro', pt: 'Baralho do Bicheiro', en: "Bookie's Deck", dpt: 'Começa com $15 e +$1 de juros máximo, mas 1 Mão a menos.', den: 'Starts with $15 and +$1 max interest, but 1 fewer Hand.', col: '#f2d14b', lock: 'money25' },
];
const ENH = {
  purp: { pt: 'Purpurina', en: 'Glitter', dpt: '+50 Fichas quando pontua', den: '+50 Chips when scored', cost: 3 },
  conf: { pt: 'Confete', en: 'Confetti', dpt: '+10 Ginga quando pontua', den: '+10 Ginga when scored', cost: 3 },
  serp: { pt: 'Serpentina', en: 'Streamer', dpt: '×1,5 Ginga quando pontua', den: '×1.5 Ginga when scored', cost: 5 },
  ouro: { pt: 'Moeda de Ouro', en: 'Gold Coin', dpt: '+$3 quando pontua', den: '+$3 when scored', cost: 4 },
};
