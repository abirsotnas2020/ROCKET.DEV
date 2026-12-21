(function(){
"use strict";
var IG="https://www.instagram.com/rocke.tdev/", YT="https://www.youtube.com/results?search_query=ROKET+DEV+Ferramentas";
var DISC={pt:"Link de afiliado: podemos receber comissão, sem custo extra para você.",en:"Affiliate link: we may earn a commission at no extra cost to you."};
var lang="pt"; try{lang=localStorage.getItem("rd_lang")||"pt";}catch(e){lang="pt";}
if(lang!=="pt"&&lang!=="en")lang="pt";
var UI={
 nav:{home:["Início","Home"],games:["Jogos","Games"],shop:["Loja","Shop"],tools:["Ferramentas","Tools"],about:["Sobre","About"],portfolio:["Portfólio","Portfolio"],contact:["Contato","Contact"],support:["Apoiar","Support"]},
 s:{
  eyebrow:["Tecnologia, Cibersegurança & Produtos Digitais · Brasil","Technology, Cybersecurity & Digital Products · Brazil"],
  h1:["Soluções digitais e ferramentas prontas para empresas e profissionais.","Ready-made digital solutions and tools for businesses and professionals."],
  lead:["A ROCKET.DEV reúne ferramentas de gestão e cibersegurança, aplicações para Windows, Android e Web, templates educacionais e um portfólio de desenvolvimento, além de produtos digitais prontos para usar: teste a amostra gratuita e leve a versão completa pela Hotmart. Os jogos HTML5 completam o catálogo.","ROCKET.DEV brings together management and cybersecurity tools, applications for Windows, Android and Web, educational templates and a development portfolio, plus ready-to-use digital products: try the free sample and get the full version via Hotmart. HTML5 games round out the catalog."],
  seeGames:["Ver os jogos","Play the games"],askProject:["Ver ferramentas","See tools"],visitShop:["Ir para a Loja","Go to the Shop"],
  st1:["produtos na loja","products in the shop"],st2:["jogam no navegador","play in the browser"],st3:["estúdio indie","indie studio"],
  featured:["Em destaque","Featured"],featuredSub:["Abre aqui mesmo. Sem download.","Opens right here. No download."],catalog:["Ver o catálogo","See the catalog"],
  play:["Jogar","Play"],full:["Versão completa","Full version"],games:["Jogos","Games"],gamesSub:["Todos jogam no navegador, nesta página, sem baixar nada. Jogos educativos com versão completa mostram a versão grátis limitada e a oferta da versão completa.","All of them play in the browser, right on this page, with no download. Educational games with a full version show the free limited version and the full-version offer."],
  shop:["Loja","Shop"],shopSub:["Produtos prontos: guias, kits, jogos educativos e ferramentas — pagamento seguro e entrega pela Hotmart.","Ready-made products: guides, kits, educational games and tools — secure checkout and delivery via Hotmart."],
  own:["Produtos ROCKET.DEV","ROCKET.DEV products"],buy:["Comprar na Hotmart","Buy on Hotmart"],
  recTitle:["Cursos recomendados","Recommended courses"],recSub:["Seleção de cursos de produtividade na Hotmart. Os links abaixo são de afiliado.","A selection of productivity courses on Hotmart. The links below are affiliate links."],
  seeCourse:["Ver o curso","See the course"],seeAll:["Ver a loja completa","See the full shop"],
  
  
  
  about:["Sobre a ROCKET.DEV","About ROCKET.DEV"],
  aboutH:["ROCKET.DEV: tecnologia, cibersegurança e produtos digitais prontos para empresas e profissionais.","ROCKET.DEV: technology, cybersecurity and ready-made digital products for businesses and professionals."],
  aboutP:["Ferramentas de gestão e cibersegurança, aplicações para Windows, Android e Web, templates educacionais e portfólio de desenvolvimento, além de guias e produtos digitais prontos para usar, no modelo amostra gratuita + versão completa pela Hotmart. Os jogos HTML5 são um braço complementar.","Management and cybersecurity tools, applications for Windows, Android and Web, educational templates and a development portfolio, plus guides and ready-to-use digital products, with a free sample + full version via Hotmart. HTML5 games are a complementary branch."],
  toolsH:["Ferramentas","Tools"],toolsLead:["Ferramentas e apps prontos para usar, sem instalação complicada. Escolha o produto, compre pela Hotmart e receba na hora.","Ready-to-use tools and apps, with no complicated setup. Pick a product, buy via Hotmart and get it instantly."],
  toolsTitle:["Ferramentas prontas","Ready-made tools"],freeTitle:["Jogos educativos: grátis limitado + versão completa","Educational games: free limited + full version"],
  prodTitle:["Para trabalhar e estudar melhor","To work and study better"],
  contactH:["Contato","Contact"],contactLead:["Fale com a ROCKET.DEV pelo Instagram ou acompanhe os lançamentos no YouTube. Todos os produtos estão disponíveis aqui no site, com compra e entrega pela Hotmart.","Reach ROCKET.DEV on Instagram or follow new releases on YouTube. All products are available here on the site, with purchase and delivery via Hotmart."],
  supportH:["Apoiar","Support"],supportLead:["A maioria dos jogos é grátis. Se algum te fez sorrir, você pode apoiar o estúdio comprando um dos nossos produtos prontos na Loja.","Most games are free. If one made you smile, you can support the studio by buying one of our ready-made products in the Shop."],
  adLabel:["Publicidade","Advertisement"],
  tryFree:["▶ Testar grátis (limitado)","▶ Try free (limited)"],buyFull:["⭐ Comprar versão completa","⭐ Buy full version"],freeTag:["Grátis limitado","Free limited"],fullTag:["Versão completa","Full version"],limitNote:["Grátis limitado: fase 1. Ao terminar, o jogo mostra as vantagens da versão completa.","Free limited: level 1. When you finish it, the game shows the full version benefits."],
  other:["Outros jogos","More games"],about_game:["Sobre o jogo","About the game"],controls:["Controles","Controls"],
  fs:["Tela cheia","Fullscreen"],direct:["Abrir jogo direto","Open game directly"],back:["Todos os jogos","All games"],
  hint:["O jogo roda nesta página. O áudio começa depois do primeiro clique ou toque.","The game runs on this page. Audio starts after the first click or tap."],
  foot:["Tecnologia, cibersegurança e produtos digitais prontos.","Technology, cybersecurity and ready-made digital products."],
  rights:["© 2026 ROCKET.DEV. Todos os direitos reservados.","© 2026 ROCKET.DEV. All rights reserved."],
  footDisc:["Alguns links desta página são de afiliado (Hotmart): podemos receber comissão, sem custo extra para você. Produtos próprios são vendidos e entregues pela Hotmart.","Some links on this page are affiliate links (Hotmart): we may earn a commission at no extra cost to you. Our own products are sold and delivered by Hotmart."],
  yt:["Canal no YouTube","YouTube channel"],
  pfH:["Templates & Portfólio de Desenvolvimento","Templates & Development Portfolio"],
  pfLead:["Projetos prontos da ROCKET.DEV que mostram engenharia front-end na prática: jogos HTML5/Canvas que funcionam offline, interfaces responsivas para computador e celular, jogos educativos interativos e produtos digitais prontos. Abra qualquer projeto e teste aqui mesmo.","Ready-made ROCKET.DEV projects that show front-end engineering in practice: offline HTML5/Canvas games, responsive interfaces for desktop and mobile, interactive educational games and ready-made digital products. Open any project and try it right here."],
  pfSkills:["Competências demonstradas","Skills demonstrated"],
  pfEdu:["Projetos educacionais","Educational projects"],pfEduSub:["Jogos de aprendizagem com fases, estrelas, voz e páginas para os pais.","Learning games with levels, stars, voice and parents pages."],
  pfGames:["Jogos e produtos interativos","Interactive games and products"],pfGamesSub:["Arcade, ação, 3D leve, puzzles e simulação, todos em JavaScript puro no navegador.","Arcade, action, light 3D, puzzles and simulation, all in plain JavaScript in the browser."],
  pfProd:["Produtos digitais prontos","Ready-made digital products"],
  pfSee:["Ver o portfólio","See the portfolio"],
  saTag:["Novo · Segurança · Windows","New · Security · Windows"],
  saTitle:["ROCKET.DEV SecAudit Pro — Auditoria de Segurança e Hardening para Windows","ROCKET.DEV SecAudit Pro — Security Audit & Hardening for Windows"],
  saDesc:["Executável nativo Windows x64, sem dependências e sem instalação. Avalia configurações de segurança em modo somente leitura, calcula uma pontuação de 0 a 100 e gera relatório.","Native Windows x64 executable, no dependencies and no installation. Checks security settings in read-only mode, calculates a 0–100 score and generates a report."],
  saFreeH:["Amostra gratuita","Free sample"],
  saFree:["4 verificações essenciais (Firewall, Defender, SMBv1 e conta Convidado) + pontuação + relatório HTML básico.","4 essential checks (Firewall, Defender, SMBv1 and Guest account) + score + basic HTML report."],
  saDl:["⬇ Baixar amostra gratuita (.zip)","⬇ Download free sample (.zip)"],
  saProH:["Versão Pro completa — R$ 49,90 (Hotmart)","Full Pro version — R$ 49,90 (Hotmart)"],
  saPro:["12 verificações empresariais, relatório executivo HTML/PDF com referências CIS/LGPD, exportação JSON/CSV, script PowerShell de hardening revisável com -WhatIf e dashboard local em 127.0.0.1:8787.","12 business-grade checks, executive HTML/PDF report with CIS/LGPD references, JSON/CSV export, reviewable PowerShell hardening script with -WhatIf and local dashboard at 127.0.0.1:8787."],
  saSoon:["Em breve na Hotmart","Coming soon on Hotmart"],
  saBuy:["Comprar a versão Pro na Hotmart","Buy the Pro version on Hotmart"],
  saPfH:["Destaque técnico: segurança para Windows","Technical highlight: Windows security"],
  saPfSub:["Ferramenta desktop de auditoria de segurança e hardening, em duas edições.","Desktop security audit and hardening tool, in two editions."],
  saTech:["Go (somente biblioteca padrão) · compilação cruzada para .exe nativo Windows x64 · edições Free/Pro por build tags · 19 testes automatizados (101 PASS) · validado em Windows 11 real","Go (standard library only) · cross-compiled to a native Windows x64 .exe · Free/Pro editions via build tags · 19 automated tests (101 PASS) · validated on real Windows 11"],
  seeTools:["Ver ferramentas e loja","See tools & shop"],
  st2:["multiplataforma","multi-platform"],st3:["Prontos p/ uso","Ready to use"],st3b:["amostra grátis + Hotmart","free sample + Hotmart"],st4:["projetos no portfólio","portfolio projects"],
 }
};
function T(k){var v=UI.s[k];return v?v[lang==="pt"?0:1]:k}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
/* ---------- data ---------- */
var GAMES=[
 {id:"ilha-do-ingles",slug:"ilha-do-ingles",title:"Ilha do Inglês",tags:["Novo","Educativo","4–9 anos"],r:"16/10",
  pt:"Aprenda 45 palavras em inglês com o tucano Tuco: cores, números, animais, frutas, casa e família.",en:"Learn 45 English words with Tuco the toucan (for Portuguese-speaking kids): colors, numbers, animals, food, home and family.",
  longpt:"Jogo educativo de vocabulário em inglês para crianças de 4 a 9 anos. São 4 mundos e 16 fases com 4 mecânicas: ouvir e tocar, combinar pares, montar palavras com letras e desafio final. Inclui guia de pronúncia, leitura em voz alta, álbum com 16 figurinhas falantes, modo Palavras Falantes e seção Para os pais. Sem anúncios, funciona offline.",longen:"Educational English vocabulary game for Brazilian kids aged 4 to 9. 4 worlds and 16 levels across 4 modes: listen & tap, match pairs, build words with letters and world challenge. Includes pronunciation guide, read-aloud voice, 16-sticker talking album, Word Board and a parents section. No ads, works offline.",
  ctl:{pt:"Toque/clique nas figuras, pares e letras · 🔊 som · 🗣️ voz · 📖 Palavras Falantes",en:"Tap/click pictures, pairs and letters · 🔊 sound · 🗣️ voice · 📖 Word Board"}},
 {id:"starlance",slug:"starlance",title:"STARLANCE: Orion Rift",tags:["Novo","Ação","On-rails"],r:"16/9",
  pt:"Rail shooter espacial em 8 setores: rolamento, tiro carregado com lock-on, chefes gigantes e rotas alternativas.",en:"Space rail shooter across 8 sectors: barrel roll, charged lock-on shots, giant bosses and branching routes.",
  longpt:"Você é Kael, piloto do Esquadrão Lança, e o vilão Vortan, o Rei Oco, engoliu o Rift de Órion em silêncio. Voe por corredores e planetas, enfrente ondas de inimigos, mini-chefes e 8 chefes, e escolha sua rota no mapa de setores: uma medalha em cada fase libera o caminho difícil. Leve, em Canvas puro, no teclado, mouse ou toque.",longen:"You are Kael of Lance Squadron, and the villain Vortan, the Hollow King, is swallowing the Orion Rift into silence. Fly through corridors and planets, face enemy waves, mini-bosses and 8 bosses, and pick your route on the sector map: earn a medal to unlock the hard path. Light, pure Canvas, keyboard, mouse or touch.",
  ctl:{pt:"Mover: WASD/setas ou mouse · Tiro: J/Espaço/clique (segure para carregar e travar alvo) · Bomba: K/B · Rolamento: Q/E (rebate tiros) · Boost: Shift · Freio: C · P: pausa · M: mudo · Toque: joystick à esquerda + botões",en:"Move: WASD/arrows or mouse · Fire: J/Space/click (hold to charge and lock on) · Bomb: K/B · Barrel roll: Q/E (reflects shots) · Boost: Shift · Brake: C · P: pause · M: mute · Touch: left joystick + buttons"}},
 {id:"relogio-do-tico",slug:"relogio-do-tico",title:"Relógio do Tico",tags:["Novo","Educativo","5–9 anos"],r:"16/10",
  pt:"Aprenda a ler as horas com o Tico, a coruja-relógio: relógio de ponteiros, digital e rotina do dia.",en:"Learn to tell time with Tico the clock owl (in Portuguese): analog clock, digital clock and daily routine.",
  longpt:"Jogo educativo para crianças de 5 a 9 anos. São 14 fases em 4 mundos: horas cheias, meia hora e quartos (“e meia”, “e quinze”, “quinze para as…”), arrastar os ponteiros para acertar o relógio de 5 em 5 minutos e rotina do dia (manhã, tarde, noite e digital ↔ analógico). Estrelas, figurinhas, troféus, dicas gentis, leitura em voz alta e página para os pais. Sem anúncios, funciona offline.",longen:"Educational game for kids aged 5 to 9 (content in Brazilian Portuguese). 14 levels in 4 worlds: o'clock times, half and quarter hours, dragging the clock hands to set the time in 5-minute steps, and the daily routine (morning, afternoon, night and digital ↔ analog). Stars, stickers, trophies, gentle hints, read-aloud voice and a parents page. No ads, works offline.",
  ctl:{pt:"Toque/clique nas respostas · Arraste os ponteiros no Mundo 3 · 🔊 som · 🗣️ leitura em voz alta",en:"Tap/click the answers · Drag the clock hands in World 3 · 🔊 sound · 🗣️ read-aloud"}},
 {id:"silabas-magicas",slug:"silabas-magicas",title:"Sílabas Mágicas",tags:["Novo","Educativo","4–8 anos"],buy:"https://pay.hotmart.com/L108965151F",price:"R$ 24,90",r:"16/10",
  pt:"Jogo de alfabetização: vogais, sílabas e palavras com a Coruja Lia. Versão grátis limitada: fase 1.",en:"Literacy game for kids (in Portuguese): vowels, syllables and words with Lia the Owl. Free limited version: level 1.",
  longpt:"Para crianças de 4 a 8 anos. Na versão completa são 15 fases em 5 mundos: vogais, primeira sílaba, montar palavras de 2 e 3 sílabas e completar a sílaba que falta, com estrelas, voz que lê as palavras, botões grandes e página para os pais. Funciona offline, sem anúncios. A versão grátis é limitada à fase 1; a versão completa custa R$ 24,90 na Hotmart.",longen:"For kids aged 4 to 8 (content in Brazilian Portuguese). The full version has 15 levels in 5 worlds: vowels, first syllable, building 2- and 3-syllable words and finding the missing syllable, with stars, read-aloud voice, big buttons and a parents page. Works offline, no ads. The free version is limited to level 1; the full version costs R$ 24.90 on Hotmart.",
  ctl:{pt:"Toque/clique nas respostas · Toque na figura para ouvir a palavra · 🔊 liga/desliga o som",en:"Tap/click the answers · Tap the picture to hear the word · 🔊 toggles sound"}},
 {id:"relogio-magico",slug:"relogio-magico",title:"Relógio Mágico",tags:["Novo","Educativo","4–10 anos"],buy:"https://pay.hotmart.com/X108979838X",price:"R$ 24,90",r:"16/10",
  pt:"Jogo para aprender as horas com a Raposa Tic-Tac: arraste os ponteiros e leia o relógio. Versão grátis limitada: fase 1.",en:"Learn-to-tell-time game for kids (in Portuguese) with Tic-Tac the Fox: drag the clock hands and read the clock. Free limited version: level 1.",
  longpt:"Para crianças de cerca de 4 a 10 anos. Na versão completa são 15 fases em 5 mundos: horas cheias, meias horas, quartos de hora, minutos de 5 em 5, relógio digital e horários da rotina, com estrelas, botões grandes e página para os pais. Funciona offline, sem anúncios. A versão grátis é limitada à fase 1; a versão completa custa R$ 24,90 na Hotmart.",longen:"For kids aged about 4 to 10 (content in Brazilian Portuguese). The full version has 15 levels in 5 worlds: full hours, half hours, quarter hours, 5-minute steps, digital clock and daily-routine times, with stars, big buttons and a parents page. Works offline, no ads. The free version is limited to level 1; the full version costs R$ 24.90 on Hotmart.",
  ctl:{pt:"Toque/clique nas respostas · Arraste os ponteiros para marcar a hora · 🔊 liga/desliga o som",en:"Tap/click the answers · Drag the hands to set the time · 🔊 toggles sound"}},
 {id:"curupira",slug:"curupira",title:"Curupira Survivors",tags:["Ação"],
  pt:"Sobreviva à noite e salve a Amazônia! Roguelite bullet heaven de 10 min do folclore brasileiro.",en:"Survive the night and save the Amazon! A 10-minute roguelite bullet heaven from Brazilian folklore.",
  longpt:"Você é o Curupira. Ataques automáticos, hordas crescentes e cartas de melhoria a cada nível: escolha bem, aguente 10 minutos e enfrente o chefe da floresta. Partidas curtas, ótimas para o celular.",longen:"You are the Curupira. Automatic attacks, growing hordes and upgrade cards on every level: choose well, survive 10 minutes and face the forest boss. Short runs, great on mobile.",
  ctl:{pt:"Mover: WASD/setas ou arrastar na tela · Ataques: automáticos · Melhoria: clique/toque na carta ou teclas 1 2 3 · P/Esc: pausa · M: mudo",en:"Move: WASD/arrows or drag on screen · Attacks: automatic · Upgrade: click/tap the card or keys 1 2 3 · P/Esc: pause · M: mute"}},
 {id:"chinelada",slug:"chinelada",title:"CHINELADA! Esmaga-Baratas",tags:["Ação"],
  pt:"Toque nas baratas antes que comam o bolo! Caos arcade de um toque só.",en:"Tap the roaches before they eat the cake! One-tap arcade chaos.",
  longpt:"Arcade casual de reflexo: chinelada nas baratas, combos para pontuar mais e um bolo para proteger. Errou o toque, perdeu o combo. Dá para jogar em 30 segundos e tentar bater o recorde.",longen:"Casual reflex arcade: smack the roaches, chain combos for more points and protect the cake. Miss a tap and you lose the combo. Play in 30 seconds and chase the high score.",
  ctl:{pt:"Mouse/toque: bata na barata · P/Esc: pausa · M: mudo · Espaço/Enter: iniciar/reiniciar",en:"Mouse/touch: smack a roach · P/Esc: pause · M: mute · Space/Enter: start/restart"}},
 {id:"glitch-runner",slug:"glitch-runner",title:"GLITCH RUNNER",tags:["Ação"],
  pt:"Runner infinito neon de um botão: pule, pule duplo, deslize e fuja da cidade que desaba.",en:"One-button neon endless runner: jump, double jump, slide and escape the collapsing city.",
  longpt:"Synthwave, neon e reflexo. Pule obstáculos, deslize por baixo dos lasers e aumente a velocidade a cada trecho. Controle simples, difícil de largar.",longen:"Synthwave, neon and reflexes. Jump obstacles, slide under lasers and speed up every stretch. Simple controls, hard to put down.",
  ctl:{pt:"Pular: Espaço/↑/W ou toque · Pulo duplo: pule de novo no ar · Deslizar: ↓/S ou segurar o lado esquerdo · P: pausa · M: mudo",en:"Jump: Space/↑/W or tap · Double jump: press again in the air · Slide: ↓/S or hold the left side · P: pause · M: mute"}},
 {id:"horizonte9",slug:"horizonte9",title:"HORIZONTE 9 — O Último Sinal",tags:["Ação","3D"],r:"16/9",
  pt:"Um piloto caído. Uma vila esquecida. Um sinal que chama há nove anos.",en:"A fallen pilot. A forgotten village. A signal that has been calling for nine years.",
  longpt:"Aventura de mundo aberto 3D direto no navegador: explore a vila, dirija, converse e siga o sinal misterioso. Funciona com teclado e mouse ou em telas de toque.",longen:"A 3D open-world adventure right in the browser: explore the village, drive, talk and follow the mysterious signal. Works with keyboard and mouse or touch screens.",
  ctl:{pt:"Mover: WASD/setas ou joystick · Câmera: mouse (clique para travar) · Correr: Shift · Pular/freio de mão: Espaço",en:"Move: WASD/arrows or joystick · Camera: mouse (click to lock) · Run: Shift · Jump/handbrake: Space"}},
 {id:"batalha-estelar-3d",slug:"batalha-estelar-3d",title:"Batalha Estelar 3D",tags:["Ação","3D","5 fases"],
  pt:"Voo em trilhos estilo Star Fox: 5 fases, chefes, tiro carregado e giro. Salva seu progresso.",en:"Star Fox-style on-rails flight: 5 stages, bosses, charge shot and barrel roll. Saves your progress.",
  longpt:"Pilote em trilhos por 5 fases curtas — Cinturão de Asteroides, Frota Inimiga, Cânion Escarlate, Estação Orbital e a Nave-Mãe — e enfrente um chefe no fim de cada uma. Tiro carregado, impulso, giro que desvia tiros, power-ups, estrelas por fase e progresso salvo. Leve: roda bem em celulares e PCs simples.",longen:"Fly on rails through 5 short stages — Asteroid Belt, Enemy Fleet, Scarlet Canyon, Orbital Station and the Mothership — and face a boss at the end of each. Charge shot, boost, a deflecting barrel roll, power-ups, stars per stage and saved progress. Lightweight: runs well on phones and low-end PCs.",
  ctl:{pt:"Mover: WASD/setas ou stick virtual · Tiro: Espaço (segure para carga) · Impulso: Shift · Giro: Q/E ou toque duplo ←/→ · P: pausa · M: mudo · F: tela cheia",en:"Move: WASD/arrows or virtual stick · Fire: Space (hold to charge) · Boost: Shift · Roll: Q/E or double-tap ←/→ · P: pause · M: mute · F: fullscreen"}},
 {id:"glowshroom-grove",slug:"glowshroom-grove",title:"Glowshroom Grove",tags:["Simulação","Idle"],
  pt:"Um idle clicker aconchegante: toque num cogumelo que brilha, cultive um bosque mágico e floresça a Lua.",en:"A cozy idle clicker: tap a tiny glowing mushroom, grow a magical grove, bloom the moon.",
  longpt:"Toque no cogumelo para juntar Brilho, contrate criaturinhas ajudantes, ative melhorias e faça o Moonbloom (prestígio). Tem progresso offline, salvamento automático, trilha lo-fi gerada no navegador e é grátis, sem anúncios.",longen:"Tap the mushroom to collect Glow, hire woodland helpers, buy upgrades and go for Moonbloom (prestige). Offline progress, autosave, a lo-fi soundtrack generated in your browser — free, no ads.",
  ctl:{pt:"Mouse/toque: coletar Brilho · Espaço/Enter: tocar · M: mudo · Abas à direita: Bosque, Melhorias, Lua, Troféus, Menu",en:"Mouse/touch: collect Glow · Space/Enter: tap · M: mute · Tabs on the right: Grove, Boosts, Moon, Trophies, Menu"}},
 {id:"monster-blitz",slug:"monster-blitz",title:"MONSTER BLITZ",tags:["Ação","Arcade"],
  pt:"Toque, eletrocute e vença o relógio. Hordas, chefe e um nuke no fim.",en:"Tap, zap and beat the clock. Hordes, a boss and a nuke at the end.",
  longpt:"Clicker de ação em ondas: toque nos monstros antes que o tempo acabe, compre melhorias, carregue o nuke e derrube o chefe.",longen:"Wave-based action clicker: tap monsters before time runs out, buy upgrades, charge the nuke and take down the boss.",
  ctl:{pt:"Clique/toque no monstro · Nuke: botão no canto ou Espaço/Enter · P/Esc: pausa · M: mudo",en:"Click/tap a monster · Nuke: corner button or Space/Enter · P/Esc: pause · M: mute"}},
 {id:"pip-frozen-pond",slug:"pip-frozen-pond",title:"Pip & the Frozen Pond",tags:["Quebra-cabeça"],r:"16/10",
  pt:"Um puzzle aconchegante de deslizar no gelo. Leve o pinguim até o iglu.",en:"A cozy ice-sliding puzzle. Get the penguin home to the igloo.",
  longpt:"Deslize, planeje o caminho, pegue peixes e leve o Pip para casa. 48 fases e o Lago do Dia. Em português e inglês, no teclado ou no toque.",longen:"Slide, plan your route, collect fish and get Pip home. 48 levels plus the Daily Pond. English and Portuguese, keyboard or touch.",
  ctl:{pt:"Mover: setas/WASD, deslizar o dedo ou tocar ao lado do Pip · Desfazer: Z/Backspace · Reiniciar: R · Dica: H · M: mudo",en:"Move: arrows/WASD, swipe or tap beside Pip · Undo: Z/Backspace · Restart: R · Hint: H · M: mute"}},
 {id:"void-grazer",slug:"void-grazer",title:"VOID GRAZER",tags:["Ação","Shmup"],
  pt:"Rasgue as balas, encadeie combos e quebre a armada.",en:"Graze bullets, chain combos and break the armada.",
  longpt:"Bullet hell espacial roguelite: chegue perto das balas para pontuar, escolha melhorias, use bombas e derrube os chefes.",longen:"Roguelite space bullet hell: graze bullets to score, pick upgrades, use bombs and take down the bosses.",
  ctl:{pt:"Mover: WASD/setas, mouse ou arrastar · Foco: Shift/botão esquerdo · Bomba: Espaço/X/botão direito · Melhoria: 1 2 3",en:"Move: WASD/arrows, mouse or drag · Focus: Shift/left button · Bomb: Space/X/right button · Upgrade: 1 2 3"}}
];
GAMES.forEach(function(g){g.cover="assets/img/covers/"+g.id+".jpg";g.src="games/"+g.slug+"/index.html"});
var FEATURED=["starlance","silabas-magicas","curupira","chinelada","glitch-runner","horizonte9"];
var ADS={
 "kit-volta":{href:"https://pay.hotmart.com/I108954975B",own:true,alt:"Kit Volta às Aulas sem Estresse — R$ 24,90"},
 "guia-ir":{href:"https://pay.hotmart.com/Y108955202Q",own:true,alt:"Guia Imposto de Renda sem Medo — R$ 29,90"},
 "kit-curriculo":{href:"https://pay.hotmart.com/W108955843H",own:true,alt:"Kit Currículo que Chama Entrevista — R$ 27,00"},
 "silabas-magicas":{href:"https://pay.hotmart.com/L108965151F",own:true,alt:"Sílabas Mágicas — jogo para aprender a ler — R$ 24,90"},
 "relogio-magico":{href:"https://pay.hotmart.com/X108979838X",own:true,alt:"Relógio Mágico — jogo para aprender as horas — R$ 24,90"},
 "orcamento-recibo-facil":{href:"https://pay.hotmart.com/Y108970473W",own:true,alt:"Orçamento & Recibo Fácil — app para autônomos e MEI — R$ 27,00"},
 "venda-mais-whatsapp":{href:"https://pay.hotmart.com/L108984223B",own:true,alt:"Venda Mais pelo WhatsApp — guia para pequenos negócios — R$ 27,00"},
 "curso-excel":{href:"https://go.hotmart.com/A108959001D",aff:true,alt:"Curso de Excel (Expert Cursos) — link de afiliado"},
 "curso-canva":{href:"https://go.hotmart.com/L108959027O",aff:true,alt:"Curso de Canva Completo com Certificado — link de afiliado"},
 "pacote-office":{href:"https://go.hotmart.com/N108959068O",aff:true,alt:"Formação Pacote Office: Word, Excel e PowerPoint — link de afiliado"},
};
var PRODUCTS=[
 {k:"kit-volta",price:"R$ 24,90",t:["Kit Volta às Aulas sem Estresse","Back-to-School Kit"],tag:["Kit para pais · PDF","Parents kit · PDF"],d:["Plano de 30 dias antes das aulas, 7 estratégias para economizar e planners e checklists para imprimir. E-book PDF de 20 páginas.","30-day pre-school plan, 7 saving strategies and printable planners and checklists. 20-page PDF e-book."]},
 {k:"guia-ir",price:"R$ 29,90",t:["Guia Imposto de Renda sem Medo","Income Tax Guide (Brazil)"],tag:["Guia prático · PDF","Practical guide · PDF"],d:["Checklist mensal de documentos, deduções de saúde e educação explicadas e planilhas para imprimir. E-book PDF de 20 páginas.","Monthly document checklist, health and education deductions explained and printable sheets. 20-page PDF e-book."]},
 {k:"kit-curriculo",price:"R$ 27,00",t:["Kit Currículo que Chama Entrevista","Resume Kit"],tag:["Carreira · PDF","Career · PDF"],d:["4 modelos de currículo para preencher, 24 perguntas de entrevista com o método STAR e checklist do LinkedIn. E-book PDF de 20 páginas.","4 fill-in resume templates, 24 interview questions with the STAR method and a LinkedIn checklist. 20-page PDF e-book."]},
 {k:"silabas-magicas",free:"silabas-magicas",price:"R$ 24,90",t:["Sílabas Mágicas: Jogo para Aprender a Ler","Sílabas Mágicas: Learn-to-Read Game"],tag:["Jogo educativo · 4 a 8 anos","Kids learning game · ages 4–8"],d:["15 fases em 5 mundos: vogais, sílabas e palavras, com estrelas, voz e página para os pais. Jogo HTML offline + manual PDF. Versão grátis limitada: fase 1.","15 levels in 5 worlds: vowels, syllables and words (in Portuguese), with stars, voice and a parents page. Offline HTML game + PDF manual. Free limited version: level 1."]},
 {k:"orcamento-recibo-facil",price:"R$ 27,00",t:["Orçamento & Recibo Fácil: App para Autônomos e MEI","Orçamento & Recibo Fácil: Quote & Receipt App for Freelancers"],tag:["App para autônomos · HTML","Freelancer app · HTML"],d:["App HTML offline para criar orçamentos numerados com itens, desconto, validade e chave PIX, e gerar recibos com o valor por extenso. Catálogo de serviços, clientes, envio pelo WhatsApp, PDF em A4 e painel do mês. Inclui manual PDF de 14 páginas.","Offline HTML app (in Portuguese) to create numbered quotes with items, discount, validity and PIX key, and generate receipts with the amount in words. Service catalog, clients, WhatsApp sharing, A4 PDF and monthly dashboard. Includes a 14-page PDF manual."]},
 {k:"relogio-magico",free:"relogio-magico",price:"R$ 24,90",t:["Relógio Mágico: Jogo para Aprender as Horas","Relógio Mágico: Learn-to-Tell-Time Game"],tag:["Jogo educativo · 4 a 10 anos","Kids learning game · ages 4–10"],d:["15 fases em 5 mundos: horas cheias, meias horas, quartos de hora, minutos e relógio digital, com estrelas e página para os pais. Jogo HTML offline + manual PDF. Versão grátis limitada: fase 1.","15 levels in 5 worlds: full hours, half hours, quarter hours, minutes and digital clock (in Portuguese), with stars and a parents page. Offline HTML game + PDF manual. Free limited version: level 1."]},
 {k:"venda-mais-whatsapp",price:"R$ 27,00",t:["Venda Mais pelo WhatsApp: Guia para Pequenos Negócios","Sell More on WhatsApp: A Guide for Small Businesses"],tag:["E-book · Vendas","E-book · Sales"],d:["Guia prático em PDF (20 páginas) para vender mais pelo WhatsApp Business gratuito: perfil comercial, catálogo e etiquetas, roteiro de atendimento em 5 passos, como passar preço, respostas para objeções, follow-up, Status, pós-venda e plano de 30 dias, com fichas para imprimir.","Practical 20-page PDF guide (in Portuguese) to sell more with the free WhatsApp Business app: business profile, catalog and labels, a 5-step service script, how to present prices, objection replies, follow-up, Status, after-sales and a 30-day plan, with printable sheets."]}
];
var COURSES=[
 {k:"curso-excel",t:["Curso de Excel","Excel Course"],by:"Expert Cursos · Hotmart",d:["Planilhas aparecem em vagas, estudos e no trabalho. Veja o conteúdo, a garantia e as condições na página oficial.","Spreadsheets show up in job listings, studies and work. See the content, guarantee and terms on the official page."]},
 {k:"curso-canva",t:["Canva Completo com Certificado","Complete Canva Course"],by:"Hotmart",d:["Para criar artes, currículos, apresentações e posts sem travar. Veja o conteúdo e as condições na página oficial.","To create graphics, resumes, presentations and posts. See the content and terms on the official page."]},
 {k:"pacote-office",t:["Formação Pacote Office","Office Suite Training"],by:"Word · Excel · PowerPoint · Hotmart",d:["Word, Excel e PowerPoint em uma formação só. Veja o conteúdo e as condições na página oficial.","Word, Excel and PowerPoint in one training. See the content and terms on the official page."]}
];
var ROT=["kit-curriculo","curso-excel","kit-volta","pacote-office","guia-ir","curso-canva"];
/* ---------- helpers ---------- */
function L(a){return a[lang==="pt"?0:1]}
function ext(href,aff){return 'href="'+href+'" target="_blank" rel="noopener'+(aff?' sponsored':'')+'"'}
function adLink(k,kind){var a=ADS[k];var img='<img src="assets/img/banners/'+k+'-'+kind+'.png" alt="'+esc(a.alt)+'" width="'+(kind==="wide"?1200:300)+'" height="'+(kind==="wide"?300:600)+'">';
 return '<a class="banner" '+ext(a.href,a.aff)+'>'+img+'</a>'}
function adNote(k){var a=ADS[k];return '<div class="ad-note"><span class="ad-label">'+T("adLabel")+'</span>'+(a.aff?'<span>'+DISC[lang]+'</span>':'')+'</div>'}
function ad(k,kind,extra){return '<div class="ad-wrap '+(extra||"")+'">'+adLink(k,kind)+adNote(k)+'</div>'}
var rotTimer=null;
function rotator(list){return '<div class="rot" id="rot">'+list.map(function(k,i){return '<div class="rslide" data-i="'+i+'" style="'+(i?'display:none':'')+'">'+adLink(k,"wide")+adNote(k)+'</div>'}).join("")+'<div class="dots">'+list.map(function(k,i){return '<button aria-label="banner '+(i+1)+'" data-d="'+i+'" class="'+(i?'':'on')+'"></button>'}).join("")+'</div></div>'}
function startRot(){var r=document.getElementById("rot");if(!r)return;var sl=r.querySelectorAll(".rslide"),ds=r.querySelectorAll(".dots button"),cur=0,hold=false;
 function go(n){cur=(n+sl.length)%sl.length;sl.forEach(function(s,i){s.style.display=i===cur?"":"none"});ds.forEach(function(d,i){d.className=i===cur?"on":""})}
 ds.forEach(function(d){d.onclick=function(){go(+d.getAttribute("data-d"))}});r.onmouseenter=function(){hold=true};r.onmouseleave=function(){hold=false};
 rotTimer=setInterval(function(){if(!hold&&document.getElementById("rot")===r)go(cur+1);else if(document.getElementById("rot")!==r)clearInterval(rotTimer)},6500)}
function gameCard(g){var free=g.buy?'<div class="tags"><span class="tag">'+T("freeTag")+'</span></div>':'<div class="tags">'+g.tags.map(function(t){return '<span class="tag">'+esc(t)+'</span>'}).join("")+'</div>';
 var btns=g.buy?'<a class="btn sm block" href="#/jogo/'+g.slug+'">'+T("tryFree")+'</a><a class="btn ghost sm block" '+ext(g.buy)+'>'+T("buyFull")+' — '+g.price+'</a>':'<a class="btn sm block" href="#/jogo/'+g.slug+'">'+T("play")+'</a>';
 return '<article class="card"><a href="#/jogo/'+g.slug+'" aria-label="'+esc(g.title)+'"><img class="cv" src="'+g.cover+'" alt="'+esc(g.title)+'" width="630" height="500"></a><div class="bd"><h3>'+esc(g.title)+'</h3><p>'+esc(g[lang])+'</p>'+free+btns+'</div></article>'}
function prodCard(p){var a=ADS[p.k];return '<article class="card prod"><a class="banner" style="border-radius:0;border:0;box-shadow:none" '+ext(a.href)+'><img class="sq" src="assets/img/banners/'+p.k+'-sq.jpg" alt="'+esc(L(p.t))+'" width="640" height="640"></a><div class="bd"><span class="tag" style="align-self:flex-start">'+esc(L(p.tag))+'</span><h3>'+esc(L(p.t))+'</h3><p>'+esc(L(p.d))+'</p><div class="price">'+p.price+'</div><a class="btn block" '+ext(a.href)+'>'+T("buy")+' →</a>'+(p.free?'<a class="btn ghost sm block" href="#/jogo/'+p.free+'">'+T("tryFree")+'</a>':'')+'</div></article>'}
function courseCard(c){var a=ADS[c.k];return '<article class="card prod"><a class="banner" style="border-radius:0;border:0;box-shadow:none" '+ext(a.href,1)+'><img class="tile" src="assets/img/banners/'+c.k+'-tile.jpg" alt="'+esc(L(c.t))+'" width="640" height="360"></a><div class="bd"><span class="tag" style="align-self:flex-start">'+esc(c.by)+'</span><h3>'+esc(L(c.t))+'</h3><p>'+esc(L(c.d))+'</p><a class="btn ghost block" '+ext(a.href,1)+'>'+T("seeCourse")+' →</a><div class="ad-note"><span>'+DISC[lang]+'</span></div></div></article>'}
/* ---------- views ---------- */
var PFSKILLS=[
 [["JavaScript puro + HTML5 Canvas","Vanilla JavaScript + HTML5 Canvas"],["Jogos sem frameworks nem dependências externas, leves e rápidos de carregar.","Games with no frameworks or external dependencies, light and fast to load."]],
 [["Funciona offline","Works offline"],["Cada projeto é um único arquivo HTML autocontido, sem servidor e sem instalação.","Each project is a single self-contained HTML file, with no server and no installation."]],
 [["UX responsiva e toque","Responsive and touch UX"],["Layout adaptável a celular, tablet e computador, com controles por teclado, mouse e toque.","Layouts that adapt to phone, tablet and desktop, with keyboard, mouse and touch controls."]],
 [["Jogos educativos","Educational games"],["Progressão por mundos e fases, estrelas, leitura em voz alta, seção para os pais e modelo grátis limitado + versão completa.","Worlds and levels progression, stars, read-aloud voice, a parents section and a free limited + full version model."]],
 [["Internacionalização PT/EN","PT/EN internationalization"],["Textos do site e de vários jogos em português e inglês, com troca de idioma.","Site and several games available in Portuguese and English, with language switching."]],
 [["Produtos digitais e loja","Digital products and shop"],["Catálogo, loja e páginas de produto integradas à Hotmart, com banners e links de afiliado.","Catalog, shop and product pages integrated with Hotmart, with banners and affiliate links."]]
];
var SECAUDIT={free:"downloads/ROKET-SecAudit-Free.zip",cover:"assets/img/covers/secaudit-pro.png",buy:"",price:"R$ 49,90"};
function secCard(){var pro=SECAUDIT.buy?'<a class="btn ghost block" '+ext(SECAUDIT.buy)+'>'+T("saBuy")+' — '+SECAUDIT.price+'</a>':'<span class="btn ghost block soon" aria-disabled="true">'+T("saSoon")+' — '+SECAUDIT.price+'</span>';
 return '<article class="card prod sec"><img class="sq" src="'+SECAUDIT.cover+'" alt="'+esc(T("saTitle"))+'" width="1080" height="1080"><div class="bd"><span class="tag" style="align-self:flex-start">'+T("saTag")+'</span><h3>'+esc(T("saTitle"))+'</h3><p>'+T("saDesc")+'</p>'
 +'<div class="sa-box"><b>'+T("saFreeH")+'</b><p>'+T("saFree")+'</p><a class="btn block" href="'+SECAUDIT.free+'" download>'+T("saDl")+'</a></div>'
 +'<div class="sa-box pro"><b>'+T("saProH")+'</b><p>'+T("saPro")+'</p><div class="price">'+SECAUDIT.price+'</div>'+pro+'</div></div></article>'}
var PFEDU=["ilha-do-ingles","silabas-magicas","relogio-magico","relogio-do-tico"];
var V={};
V.home=function(){var feat=FEATURED.map(function(id){return GAMES.filter(function(g){return g.id===id})[0]});
 return '<section class="hero"><div class="wrap"><p class="eyebrow">'+T("eyebrow")+'</p><h1>'+T("h1")+'</h1><p class="lead">'+T("lead")+'</p><div class="cta-row"><a class="btn" href="#/loja">'+T("seeTools")+'</a><a class="btn ghost" href="#/portfolio">'+T("pfSee")+'</a><a class="btn ghost" href="#/jogos">'+T("seeGames")+'</a></div>'
 +'<div class="stats"><div class="stat"><b>'+(PRODUCTS.length+1)+'</b><span>'+T("st1")+'</span></div><div class="stat"><b>'+GAMES.length+'</b><span>'+T("st4")+'</span></div><div class="stat"><b>Windows · Android · Web</b><span>'+T("st2")+'</span></div><div class="stat"><b>'+T("st3")+'</b><span>'+T("st3b")+'</span></div></div></div></section>'
 +'<div class="wrap strip">'+rotator(ROT)+'</div>'
 +'<section class="blk" style="padding-top:8px"><div class="wrap"><div class="sec-h"><div><h2>'+T("shop")+'</h2><p>'+T("shopSub")+'</p></div><a class="btn ghost sm" href="#/loja">'+T("seeAll")+'</a></div><div class="prod-grid">'+secCard()+PRODUCTS.map(prodCard).join("")+'</div></div></section>'
 +'<section class="blk" style="padding-top:8px"><div class="wrap"><div class="studio"><p class="eyebrow">ROCKET.DEV</p><h2 style="font-size:26px;margin-bottom:8px">'+T("pfH")+'</h2><p style="max-width:680px;color:#e2d8c8">'+T("pfLead")+'</p><div class="grid g-games" style="margin:18px 0">'+PFEDU.map(function(id){return GAMES.filter(function(g){return g.id===id})[0]}).filter(Boolean).map(gameCard).join("")+'</div><div class="cta-row"><a class="btn" href="#/portfolio">'+T("pfSee")+'</a></div></div></div></section>'
 +'<div class="wrap">'+ad("kit-volta","wide")+'</div>'
 +'<section class="blk"><div class="wrap"><div class="sec-h"><div><h2>'+T("featured")+'</h2><p>'+T("featuredSub")+'</p></div><a class="btn ghost sm" href="#/jogos">'+T("catalog")+'</a></div><div class="grid g-games">'+feat.map(gameCard).join("")+'</div></div></section>'
 +'<section class="blk"><div class="wrap"><div class="studio"><p class="eyebrow">'+T("about")+'</p><h2 style="font-size:26px;margin-bottom:8px">'+T("aboutH")+'</h2><p style="max-width:680px;color:#e2d8c8">'+T("aboutP")+'</p><div class="cta-row"><a class="btn ghost sm" href="#/sobre">'+T("about")+'</a><a class="btn sm" href="#/loja">'+T("visitShop")+'</a></div></div></div></section>'
 +'<div class="wrap">'+ad("curso-excel","wide")+'</div>'};
V.jogos=function(){return '<div class="wrap"><div class="page-h"><p class="eyebrow">ROCKET.DEV</p><h1>'+T("games")+'</h1><p>'+T("gamesSub")+'</p></div><div class="grid g-games">'+GAMES.map(gameCard).join("")+'</div><div style="margin:34px 0 0">'+ad("guia-ir","wide")+'</div></div>'};
V.jogo=function(slug){var g=GAMES.filter(function(x){return x.slug===slug})[0];if(!g)return V.jogos();var idx=GAMES.indexOf(g);
 var side=["kit-curriculo","curso-excel","kit-volta","pacote-office","guia-ir","curso-canva","kit-curriculo","curso-excel","kit-volta"][idx%9];
 var foot=["kit-curriculo","pacote-office","curso-canva","kit-volta","kit-volta","curso-excel","guia-ir","kit-curriculo","kit-curriculo"][idx%9];
 var others=GAMES.filter(function(x){return x!==g}).slice(0,3);
 return '<div class="wrap"><div class="crumbs"><a href="#/jogos">'+T("back")+'</a> / '+esc(g.title)+'</div><div class="page-h" style="padding-top:6px"><h1>'+esc(g.title)+'</h1><p>'+esc(g[lang])+'</p><div class="tags" style="margin-top:10px">'+g.tags.map(function(t){return '<span class="tag">'+esc(t)+'</span>'}).join("")+'</div></div>'
 +'<div class="game-layout"><div><div class="player'+(g.r==="16/10"?' r1610':'')+'" id="player"><button class="launch" id="launch" style="background-image:url('+g.cover+')" aria-label="'+T("play")+'"><span class="play"></span><span class="t">'+T("play")+' '+esc(g.title)+'</span></button></div>'
 +'<div class="actions"><button class="btn sm" id="fsbtn">⛶ '+T("fs")+'</button><a class="btn ghost sm" '+ext(g.src)+'>'+T("direct")+'</a>'+(g.buy?'<a class="btn sm" '+ext(g.buy)+'>'+T("buyFull")+' — '+g.price+'</a><span class="limit-note">'+T("limitNote")+'</span>':'')+'</div><p style="color:var(--muted);font-size:13px;margin:4px 0 20px">'+T("hint")+'</p>'
 +'<div class="panel"><h3 style="font-size:22px;margin-bottom:8px">'+T("about_game")+'</h3><p style="margin:0;color:#e2d8c8">'+esc(g["long"+lang])+'</p></div></div>'
 +'<aside class="side"><div class="panel"><h3>'+T("controls")+'</h3><p class="kv" style="margin:0">'+esc(g.ctl[lang])+'</p></div><div class="tallad">'+ad(side,"tall")+'</div></aside></div>'
 +'<div style="margin:30px 0 8px">'+ad(foot,"wide")+'</div>'
 +'<div class="sec-h" style="margin-top:30px"><h2>'+T("other")+'</h2></div><div class="grid g-games">'+others.map(gameCard).join("")+'</div></div>'};
V.loja=function(){return '<div class="wrap"><div class="page-h"><p class="eyebrow">ROCKET.DEV</p><h1>'+T("shop")+'</h1><p>'+T("shopSub")+'</p></div>'+ad("kit-curriculo","wide")
 +'<div class="sec-h" style="margin-top:34px"><h2>'+T("own")+'</h2></div><div class="prod-grid">'+secCard()+PRODUCTS.map(prodCard).join("")+'</div>'
 
 +'<div class="sec-h"><div><h2>'+T("recTitle")+'</h2><p>'+T("recSub")+'</p></div></div><div class="prod-grid">'+COURSES.map(courseCard).join("")+'</div>'
 +'<div class="disc" style="margin-top:22px"><b>'+(lang==="pt"?"Transparência: ":"Transparency: ")+'</b>'+T("footDisc")+'</div></div>'};
V.ferramentas=function(){var tools=PRODUCTS.filter(function(p){return p.k==="orcamento-recibo-facil"});var edu=GAMES.filter(function(g){return g.buy});
 return '<div class="wrap"><div class="page-h"><p class="eyebrow">ROCKET.DEV</p><h1>'+T("toolsH")+'</h1><p>'+T("toolsLead")+'</p></div>'+'<div class="sec-h"><h2>'+T("toolsTitle")+'</h2></div><div class="prod-grid">'+secCard()+tools.map(prodCard).join("")+'</div>'+'<div class="sec-h" style="margin-top:36px"><h2>'+T("freeTitle")+'</h2></div><div class="grid g-games">'+edu.map(gameCard).join("")+'</div>'+'<div class="sec-h" style="margin-top:36px"><h2>'+T("prodTitle")+'</h2></div><div class="grid g-3">'+COURSES.map(courseCard).join("")+'</div><div style="margin-top:30px">'+ad("guia-ir","wide")+'</div></div>'};
V.portfolio=function(){
 var edu=PFEDU.map(function(id){return GAMES.filter(function(g){return g.id===id})[0]}).filter(Boolean);var rest=GAMES.filter(function(g){return PFEDU.indexOf(g.id)<0});
 return '<div class="wrap"><div class="page-h"><p class="eyebrow">ROCKET.DEV · '+T("pfSkills")+'</p><h1>'+T("pfH")+'</h1><p>'+T("pfLead")+'</p></div>'
 +'<div class="svc pf-skills">'+PFSKILLS.map(function(k){return '<div class="it"><h3>'+esc(L(k[0]))+'</h3><p>'+esc(L(k[1]))+'</p></div>'}).join("")+'</div>'
 +'<div class="sec-h" style="margin-top:40px"><div><h2>'+T("saPfH")+'</h2><p>'+T("saPfSub")+'</p></div></div><div class="sa-pf"><div class="prod-grid">'+secCard()+'</div><div class="panel"><h3 style="font-size:20px;margin-bottom:8px">'+esc(T("saTitle"))+'</h3><p class="kv" style="margin:0">'+T("saTech")+'</p><ul class="kv" style="margin:10px 0 0;padding-left:20px"><li>Go stdlib · GOOS=windows GOARCH=amd64 · .exe PE32+ x86-64</li><li>Build tags: <code>-tags free</code> · edition_free.go / edition_pro.go</li><li>HTML · JSON · CSV · PowerShell (-WhatIf) · 127.0.0.1:8787</li></ul></div></div>'
 +'<div class="sec-h" style="margin-top:40px"><div><h2>'+T("pfEdu")+'</h2><p>'+T("pfEduSub")+'</p></div></div><div class="grid g-games">'+edu.map(gameCard).join("")+'</div>'
 +'<div class="sec-h" style="margin-top:40px"><div><h2>'+T("pfGames")+'</h2><p>'+T("pfGamesSub")+'</p></div></div><div class="grid g-games">'+rest.map(gameCard).join("")+'</div>'
 +'<div class="sec-h" style="margin-top:40px"><h2>'+T("pfProd")+'</h2></div><div class="prod-grid">'+secCard()+PRODUCTS.map(prodCard).join("")+'</div></div>'};
V.sobre=function(){return '<div class="wrap"><div class="page-h"><p class="eyebrow">'+T("about")+'</p><h1>'+T("aboutH")+'</h1><p>'+T("aboutP")+'</p></div><div class="cta-row" style="margin-bottom:30px"><a class="btn" href="#/loja">'+T("seeTools")+'</a><a class="btn ghost" href="#/portfolio">'+T("pfSee")+'</a><a class="btn ghost" href="#/jogos">'+T("seeGames")+'</a><a class="btn ghost" '+ext(IG)+'>Instagram @rocke.tdev</a></div>'+ad("curso-canva","wide")+'</div>'};
V.contato=function(){return '<div class="wrap"><div class="page-h"><p class="eyebrow">ROCKET.DEV</p><h1>'+T("contactH")+'</h1><p>'+T("contactLead")+'</p></div><div class="cta-row" style="margin-bottom:30px"><a class="btn" '+ext(IG)+'>Instagram @rocke.tdev</a><a class="btn ghost" '+ext(YT)+'>'+T("yt")+'</a><a class="btn ghost" href="#/loja">'+T("visitShop")+'</a></div><div style="margin:30px 0">'+ad("kit-curriculo","wide")+'</div></div>'};
V.apoiar=function(){return '<div class="wrap"><div class="page-h"><p class="eyebrow">ROCKET.DEV</p><h1>'+T("supportH")+'</h1><p>'+T("supportLead")+'</p></div><div class="cta-row" style="margin-bottom:30px"><a class="btn" href="#/loja">'+T("visitShop")+'</a></div>'+ad("kit-volta","wide")+'</div>'};
/* ---------- shell ---------- */
var NAV=[["home","#/","/"],["tools","#/ferramentas","ferramentas"],["shop","#/loja","loja"],["portfolio","#/portfolio","portfolio"],["games","#/jogos","jogos"],["about","#/sobre","sobre"],["contact","#/contato","contato"],["support","#/apoiar","apoiar"]];
Object.keys(UI.nav).forEach(function(k){UI.s["nav_"+k]=UI.nav[k]});
function route(){var h=(location.hash||"#/").replace(/^#\/?/,"");var p=h.split("/");return {name:p[0]||"",arg:p[1]||""}}
function paintNav(r){var cur=r.name==="jogo"?"jogos":r.name;document.getElementById("nav").innerHTML=NAV.map(function(n){var on=(n[2]==="/"?cur==="":n[2]===cur);return '<li'+(n[0]==="shop"?' class="shop"':'')+'><a href="'+n[1]+'"'+(on?' class="on"':'')+'>'+T("nav_"+n[0])+'</a></li>'}).join("")+'<li><button class="lang" id="lang" aria-label="language">'+(lang==="pt"?"EN":"PT")+'</button></li>';
 document.getElementById("lang").onclick=function(){lang=lang==="pt"?"en":"pt";try{localStorage.setItem("rd_lang",lang)}catch(e){}render(true)}}
function paintFoot(){document.getElementById("foot").innerHTML='<div class="foot-grid"><div><b class="brand-font" style="font-size:18px">ROCKET.DEV</b><br>'+T("foot")+'<small>'+T("rights")+'</small><small>'+T("footDisc")+'</small></div><div><a '+ext(IG)+'>Instagram @rocke.tdev</a><a '+ext(YT)+'>YouTube</a><br><a href="#/apoiar">'+T("nav_support")+'</a><a href="#/contato">'+T("nav_contact")+'</a><a href="#/loja">'+T("nav_shop")+'</a></div></div>'}
function bind(r){
 if(r.name==="jogo"){var pl=document.getElementById("player"),g=GAMES.filter(function(x){return x.slug===r.arg})[0];
  var load=function(){if(!g||pl.querySelector("iframe"))return;pl.innerHTML='<iframe src="'+g.src+'" title="'+esc(g.title)+'" allow="fullscreen; autoplay; gamepad; accelerometer" allowfullscreen></iframe>';};
  var lb=document.getElementById("launch");if(lb)lb.onclick=load;
  document.getElementById("fsbtn").onclick=function(){load();var el=pl.requestFullscreen?pl:null;if(el)el.requestFullscreen().catch(function(){});else{var f=pl.querySelector("iframe");if(f&&f.webkitRequestFullscreen)f.webkitRequestFullscreen()}}}
 startRot()}
function render(keep){if(/^#\/?(servicos|atendimento|preview|chat)(\/|\?|$)/.test(location.hash||"")){location.replace("#/loja");return}var r=route();if(rotTimer){clearInterval(rotTimer);rotTimer=null}
 var map={"":"home",jogos:"jogos",jogo:"jogo",loja:"loja",ferramentas:"ferramentas",sobre:"sobre",portfolio:"portfolio",contato:"contato",apoiar:"apoiar"};var v=V[map[r.name]||"home"];
 document.documentElement.lang=lang==="pt"?"pt-BR":"en";
 document.getElementById("app").innerHTML=v(r.arg);paintNav(r);paintFoot();bind(r);
 var g=GAMES.filter(function(x){return x.slug===r.arg})[0];document.title=(r.name==="jogo"&&g?g.title+" — ":"")+"ROCKET.DEV — "+(lang==="pt"?"Tecnologia, Cibersegurança & Produtos Digitais":"Technology, Cybersecurity & Digital Products");
 if(!keep)window.scrollTo(0,0)}
window.addEventListener("hashchange",function(){render(false)});
render(true);
})();