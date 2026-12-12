import { expansionLocales } from "./expansion-locales";
import { discoveryLocales } from "./discovery-locales";
import { workshopLocales } from "./workshop-locales";
import { arsenalLocales } from "./arsenal-locales";
import { runRulesLocales } from "./run-rules-locales";
import { metaLocales } from "./meta-locales";
import { robotLocales } from "./robot-locales";
import { adLocales } from "./ad-locales";
// Original UI translations. English source copy is the stable lookup key.
export const locales: Record<string, Record<string, string>> = {
  de: {
    "Loading progress": "Ladefortschritt",
    "RECYCLED ENEMIES": "RECYCELTE GEGNER",
    "YOUR BUILD": "DEIN BUILD",
    "Your magnet collects nearby scrap.":
      "Dein Magnet sammelt Schrott in der Nähe.",
    "Scrap orbits you, then fires automatically.":
      "Schrott kreist um dich und feuert dann automatisch.",
    "Keep moving. Collect scrap to reload.":
      "Bleib in Bewegung. Sammle Schrott zum Nachladen.",
    PAUSED: "PAUSIERT",
    "Your run is on hold.": "Dein Lauf wartet auf dich.",
    "SURVIVE. SALVAGE. REPEAT.": "ÜBERLEBEN. BERGEN. WIEDERHOLEN.",
    "Main menu": "Hauptmenü",
    PLAY: "SPIELEN",
    CONTINUE: "WEITER",
    "NEW RUN": "NEUER LAUF",
    ABILITIES: "FÄHIGKEITEN",
    SETTINGS: "EINSTELLUNGEN",
    "HOW TO PLAY": "SPIELANLEITUNG",
    "MAIN MENU": "HAUPTMENÜ",
    BACK: "ZURÜCK",
    "Your character": "Deine Figur",
    "YOUR SURVIVOR": "DEIN ÜBERLEBENDER",
    "Tiny robot. Endless potential.": "Kleiner Roboter. Endlose Möglichkeiten.",
    "STARTING WEAPON": "STARTWAFFE",
    "Endless survival · Increasing difficulty":
      "Endlos überleben · Steigende Schwierigkeit",
    READY: "BEREIT",
    Language: "Sprache",
    Sound: "Ton",
    Music: "Musik",
    "Volume down": "Leiser",
    "Volume up": "Lauter",
    ON: "AN",
    OFF: "AUS",
    "Move. Collect. Choose your upgrades. Attacks are automatic.":
      "Bewege dich. Sammle. Wähle Verbesserungen. Angriffe erfolgen automatisch.",
    All: "Alle",
    Weapons: "Waffen",
    Support: "Hilfe",
    Supplies: "Vorräte",
    "Filter abilities": "Fähigkeiten filtern",
    "Know your tools. Build your survival.":
      "Kenne dein Werkzeug. Sichere dein Überleben.",
    "MAX RANK": "HÖCHSTER RANG",
    REPEATABLE: "WIEDERHOLBAR",
    "Your starting weapon": "Deine Startwaffe",
    "Available through level-up choices": "Bei einem Stufenaufstieg wählbar",
    "A field guide, not a loadout. Choose your upgrades when you level up.":
      "Dies ist ein Fähigkeitenhandbuch. Wähle Verbesserungen beim Stufenaufstieg.",
    "Scrap blades circle your robot and hit nearby enemies. More ranks increase damage, orbit size and speed.":
      "Schrottklingen kreisen um deinen Roboter und treffen nahe Gegner. Höhere Ränge erhöhen Schaden, Radius und Tempo.",
    "An electric arc jumps between 2 enemies, dealing 4 damage every 2.8 seconds. More ranks add targets and damage.":
      "Alle 2,8 Sekunden springt ein Blitz zwischen 2 Gegnern und fügt je 4 Schaden zu. Höhere Ränge erhöhen Ziele und Schaden.",
    "Deploy a stationary turret every 8 seconds. Each shot deals 3 damage. More ranks improve fire rate, damage and lifetime.":
      "Alle 8 Sekunden entsteht ein stationärer Turm. Jeder Schuss verursacht 3 Schaden. Höhere Ränge verbessern Feuerrate, Schaden und Dauer.",
    "A magnetic shockwave hits nearby enemies for 4 damage and pushes them back every 5 seconds. More ranks widen and strengthen the blast.":
      "Alle 5 Sekunden trifft eine magnetische Welle nahe Gegner mit 4 Schaden und stößt sie zurück. Höhere Ränge erhöhen Radius und Schaden.",
    "Move 12% faster per rank. Slip through gaps and keep ahead of the swarm.":
      "Bewege dich pro Rang 12 % schneller. Schlüpfe durch Lücken und entkomme dem Schwarm.",
    "Extend your pickup radius by 0.9 metres per rank. Collect energy and reload your scrap from farther away.":
      "Erweitere deinen Sammelradius pro Rang um 0,9 Meter. Sammle Energie und Schrott aus größerer Entfernung.",
    "Reduce contact damage by 2 per rank. Every enemy hit still deals at least 1 damage.":
      "Verringere Berührungsschaden pro Rang um 2. Jeder Treffer verursacht weiterhin mindestens 1 Schaden.",
    "Restore 35 health immediately, up to 100. Can be selected again on a later level.":
      "Stellt sofort 35 Leben wieder her, bis maximal 100. Bei späteren Stufen erneut wählbar.",
    "Refill all 12 scrap pieces and reset the automatic attack cooldown. Can be selected again.":
      "Füllt alle 12 Schrottteile auf und setzt die Abklingzeit des automatischen Angriffs zurück. Erneut wählbar.",
    "Gain 25% damage and 15% movement speed for 20 seconds. Choosing it again refreshes the duration.":
      "Erhalte 20 Sekunden lang 25 % mehr Schaden und 15 % mehr Tempo. Erneutes Wählen erneuert die Dauer.",
    "ALL ABILITIES": "ALLE FÄHIGKEITEN",
    "Ability pages": "Fähigkeitsseiten",
    "Previous page": "Vorherige Seite",
    "Next page": "Nächste Seite",
    "Help pages": "Hilfeseiten",
    "Previous step": "Vorheriger Schritt",
    "Next step": "Nächster Schritt",
    "Level up": "Stufenaufstieg",
    "Level {level} · Choose one upgrade.":
      "Stufe {level} · Wähle eine Verbesserung.",
    "THE SWARM IS YOUR AMMO.": "DER SCHWARM IST DEINE MUNITION.",
    "THE SCRAPYARD": "DER SCHROTTPLATZ",
    "ENDLESS SHIFT": "ENDLOSE SCHICHT",
    "Game controls": "Spielsteuerung",
    "Enable sound": "Ton einschalten",
    "Mute sound": "Ton ausschalten",
    "Enable music": "Musik einschalten",
    "Mute music": "Musik ausschalten",
    "How to play": "Spielanleitung",
    "Pause game": "Spiel pausieren",
    "Game arena": "Spielfeld",
    "Experience toward next level": "Erfahrung bis zur nächsten Stufe",
    "Game status": "Spielstatus",
    "Robot health": "Roboterleben",
    "JUNK RECYCLED": "SCHROTT RECYCELT",
    "COLLECT BLUE ENERGY. BUILD SOMETHING BIGGER.":
      "SAMMLE BLAUE ENERGIE. WERDE STÄRKER.",
    "Current abilities": "Aktuelle Fähigkeiten",
    "Opening the yard…": "Der Schrottplatz öffnet…",
    "Unpacking the good junk.": "Der gute Schrott wird ausgepackt.",
    "Small robot.": "Kleiner Roboter.",
    "Endless trouble.": "Endloser Ärger.",
    "Keep moving. Your weapons fire automatically.":
      "Bleib in Bewegung. Deine Waffen feuern automatisch.",
    "Collect blue energy to level up.":
      "Sammle blaue Energie für den Stufenaufstieg.",
    "Choose upgrades. Survive the swarm.":
      "Wähle Verbesserungen. Überlebe den Schwarm.",
    "LET’S MAKE A MESS": "ZEIT FÜR CHAOS",
    "WASD Move · IJKL Camera · C View":
      "WASD Bewegen · IJKL Kamera · C Ansicht",
    "SCRAP ORBIT": "SCHROTTORBIT",
    "Your orbit attacks automatically. Get close to loose scrap.":
      "Dein Orbit greift automatisch an. Nähere dich losem Schrott.",
    "LAUNCH SCRAP": "SCHROTT ABFEUERN",
    "SPACE / CLICK": "LEERTASTE / KLICK",
    "Movement joystick": "Bewegungsjoystick",
    "Taking a breather.": "Kurz durchatmen.",
    Move: "Bewegen",
    Collect: "Sammeln",
    Attack: "Angreifen",
    "AUTO ATTACK": "AUTOMATISCHER ANGRIFF",
    Upgrade: "Verbessern",
    Recover: "Erholen",
    "Move with WASD, arrows or touch. Dash with Space or the Dash button. Drag the mouse or a second finger to aim the camera.":
      "Mit WASD, Pfeiltasten oder per Touch bewegen. Schub mit Leertaste oder Schub-Taste. Für die Kamera mit der Maus oder einem zweiten Finger ziehen.",
    Turn: "Drehen",
    Tilt: "Neigen",
    "Switch view": "Ansicht",
    "Get near silver scrap. It joins your orbit and attacks automatically.":
      "Nähere dich silbernem Schrott. Er schließt sich deinem Orbit an und greift automatisch an.",
    "Scrap fires at the nearest enemy automatically. Collect wreckage to reload.":
      "Schrott wird automatisch auf den nächsten Gegner gefeuert. Sammle Wrackteile zum Nachladen.",
    "Collect blue energy. Each level pauses the yard: choose one of three abilities with a tap or keys 1–3.":
      "Sammle blaue Energie. Jeder Stufenaufstieg pausiert das Spiel: Wähle eine von drei Fähigkeiten per Tippen oder mit 1–3.",
    "Your automatic pulse keeps firing when the orbit is empty. Collect wreckage to rebuild.":
      "Dein automatischer Impuls feuert auch bei leerem Orbit. Sammle Wrackteile zum Wiederaufbau.",
    "BACK TO THE YARD": "ZURÜCK ZUM SPIEL",
    "Start a fresh shift": "Neue Schicht beginnen",
    "Make room for more trouble.": "Platz für mehr Ärger.",
    "Choose with 1, 2, or 3 · Your other abilities keep their upgrades.":
      "Wähle mit 1, 2 oder 3 · Andere Fähigkeiten behalten ihre Verbesserungen.",
    "SHIFT COMPLETE": "SCHICHT BEENDET",
    "That's good junk.": "Das war guter Schrott.",
    "SHIFT TIME": "ÜBERLEBENSZEIT",
    "LEVEL REACHED": "ERREICHTE STUFE",
    "ONE MORE SHIFT": "NOCH EINE SCHICHT",
    MOVE: "BEWEGEN",
    AIM: "ZIELEN",
    SPACE: "LEERTASTE",
    LAUNCH: "ABFEUERN",
    "ONE ROBOT. ENDLESS POTENTIAL.": "EIN ROBOTER. ENDLOSE MÖGLICHKEITEN.",
    "ENDLESS SURVIVAL": "ENDLOSES ÜBERLEBEN",
    "A little scrap goes a long way.": "Ein wenig Schrott bringt dich weit.",
    "The scrapyard keeps going. Collect blue energy, build your abilities, and survive as long as you can.":
      "Der Schrottplatz endet nie. Sammle blaue Energie, verbessere deine Fähigkeiten und überlebe so lange wie möglich.",
    "The yard can wait. Your orbit and the swarm are paused.":
      "Der Schrottplatz kann warten. Dein Orbit und der Schwarm sind pausiert.",
    "Level {level} · Pick one upgrade. The yard is paused.":
      "Stufe {level} · Wähle eine Verbesserung. Das Spiel ist pausiert.",
    "{name}, rank {rank}": "{name}, Rang {rank}",
    "20-SECOND BOOST": "20 SEKUNDEN VERSTÄRKUNG",
    "INSTANT REPAIR": "SOFORTREPARATUR",
    "INSTANT REFILL": "SOFORT NACHLADEN",
    "RANK {rank} → {next}": "RANG {rank} → {next}",
    "NEW ABILITY": "NEUE FÄHIGKEIT",
    "PRESSURE {wave}": "DRUCK {wave}",
    "LV. {level}": "ST. {level}",
    "{xp} / {needed} XP": "{xp} / {needed} EP",
    "Level {level}, {xp} of {needed} experience":
      "Stufe {level}, {xp} von {needed} Erfahrung",
    "RECHARGING…": "LÄDT AUF…",
    "COLLECT MORE SCRAP": "SAMMLE MEHR SCHROTT",
    "TAP TO RELEASE": "ZUM ABFEUERN TIPPEN",
    "Empty orbit? Your pulse still fires. Collect silver wreckage to rebuild.":
      "Leerer Orbit? Dein Impuls feuert weiter. Sammle silberne Wrackteile zum Nachladen.",
    "Collect blue energy to level up. Your weapons attack automatically.":
      "Sammle blaue Energie für den Stufenaufstieg. Deine Waffen greifen automatisch an.",
    "Try launching your orbit through a crowd. Space or click.":
      "Feuere deinen Orbit in eine Gegnergruppe. Leertaste oder Klick.",
    "Full scrap storm. Aim for a crowd and let it fly.":
      "Ein voller Schrottsturm. Ziele in die Menge und feuere.",
    "Blue energy upgrades your build. Silver scrap reloads your orbit.":
      "Blaue Energie verbessert deine Fähigkeiten. Silberschrott lädt deinen Orbit nach.",
    "BACK TO THE WORKSHOP": "ZURÜCK ZUR WERKSTATT",
    "A few dents. No regrets.": "Ein paar Dellen. Nichts bereut.",
    "The swarm got this shift. {launches} scrap launches made it count.":
      "Der Schwarm gewann diese Schicht. {launches} Schrottsalven haben sich gelohnt.",
    "Your build: {build}": "Deine Fähigkeiten: {build}",
    "Preparing the scrapyard… {progress}%":
      "Schrottplatz wird vorbereitet… {progress}%",
    "The yard couldn’t open.": "Der Schrottplatz konnte nicht öffnen.",
    "A 3D asset or WebGL failed to load. Please reload in a browser with hardware acceleration enabled.":
      "Ein 3D-Modell oder WebGL konnte nicht geladen werden. Lade die Seite mit aktivierter Hardwarebeschleunigung neu.",
    "TRY AGAIN": "ERNEUT VERSUCHEN",
    "Junk Magnet 3D scrapyard. Move with WASD, arrow keys, or touch. Attacks are automatic.":
      "Junk Magnet 3D-Schrottplatz. Bewege dich mit WASD, Pfeiltasten oder Touch. Angriffe erfolgen automatisch.",
    "DRAG TO MOVE · AUTO ATTACK": "ZIEHEN ZUM BEWEGEN · AUTOMATISCHER ANGRIFF",
    "Drag anywhere in the yard · Attacks are automatic":
      "Ziehe im Spielfeld zum Bewegen · Automatische Angriffe",
    "Graphics quality": "Grafikqualität",
    Performance: "Leistung",
    Balanced: "Ausgewogen",
    High: "Hoch",
    Ultra: "Ultra",
    "Graphics apply immediately.": "Grafikänderungen wirken sofort.",
    "Lower resolution, lighter effects": "Geringere Auflösung, leichte Effekte",
    "Balanced resolution and effects": "Ausgewogene Auflösung und Effekte",
    "Sharp resolution, richer shadows": "Scharfe Auflösung, bessere Schatten",
    "Maximum resolution and effects": "Maximale Auflösung und Effekte",
    "Choose language": "Sprache wählen",
    "Rendering resolution": "Renderauflösung",
    "Quality applies immediately": "Qualität wird sofort übernommen",
    "Back to settings": "Zurück zu Einstellungen",
    "Chain Lightning": "Kettenblitz",
    "Scrap Turret": "Schrottturm",
    "Magnetic Burst": "Magnetstoß",
    "Turbo Treads": "Turbo-Ketten",
    "Field Repair": "Feldreparatur",
    Overclock: "Übertaktung",
    "Blade damage {before} → {after}. Wider, faster orbit.":
      "Klingenschaden {before} → {after}. Größerer und schnellerer Orbit.",
    "Chained targets {before} → {after}. More damage.":
      "Kettenziele {before} → {after}. Mehr Schaden.",
    "Zap 2 enemies every 2.8 seconds for 4 damage each.":
      "Trifft alle 2,8 Sekunden 2 Gegner mit je 4 Schaden.",
    "Turret damage {before} → {after}. Faster fire, longer life.":
      "Turmschaden {before} → {after}. Feuert schneller und hält länger.",
    "Deploy a turret every 8 seconds. Each shot deals 3 damage.":
      "Errichtet alle 8 Sekunden einen Turm. Jeder Schuss verursacht 3 Schaden.",
    "Blast damage {before} → {after}. Larger radius, shorter cooldown.":
      "Explosionsschaden {before} → {after}. Größerer Radius, kürzere Abklingzeit.",
    "Blast and push back nearby enemies every 5 seconds.":
      "Trifft nahe Gegner alle 5 Sekunden und stößt sie zurück.",
    "Movement speed +12% (total +{total}%).":
      "Bewegungstempo +12 % (insgesamt +{total} %).",
    "Pickup radius {before} → {after} m.": "Sammelradius {before} → {after} m.",
    "Reduce every contact hit by {amount} damage.":
      "Verringert jeden Berührungstreffer um {amount} Schaden.",
    "Restore all 12 orbiting scrap pieces and reset attack cooldown.":
      "Füllt alle 12 Schrottteile auf und setzt die Angriffswartezeit zurück.",
    "+25% damage and +15% movement speed for 20 seconds. Refreshes duration.":
      "20 Sekunden lang +25 % Schaden und +15 % Tempo. Erneuert die Dauer.",
    "Restore 35 health now ({before} → {after}).":
      "Stellt sofort 35 Leben wieder her ({before} → {after}).",
    "Orbiting Saws": "Orbitsägen",
    "Pickup Magnet": "Sammelmagnet",
    "Steel Plating": "Stahlpanzerung",
    "Scrap Delivery": "Schrottnachschub",
  },
  fr: {
    "Loading progress": "Chargement",
    "RECYCLED ENEMIES": "ENNEMIS RECYCLÉS",
    "YOUR BUILD": "TON ÉQUIPEMENT",
    "Your magnet collects nearby scrap.":
      "Ton aimant ramasse la ferraille à proximité.",
    "Scrap orbits you, then fires automatically.":
      "La ferraille tourne autour de toi, puis tire automatiquement.",
    "Keep moving. Collect scrap to reload.":
      "Reste en mouvement. Ramasse de la ferraille pour recharger.",
    PAUSED: "EN PAUSE",
    "Your run is on hold.": "Ta partie t’attend.",
    "SURVIVE. SALVAGE. REPEAT.": "SURVIS. RÉCUPÈRE. RECOMMENCE.",
    "Main menu": "Menu principal",
    PLAY: "JOUER",
    CONTINUE: "CONTINUER",
    "NEW RUN": "NOUVELLE PARTIE",
    ABILITIES: "CAPACITÉS",
    SETTINGS: "PARAMÈTRES",
    "HOW TO PLAY": "COMMENT JOUER",
    "MAIN MENU": "MENU PRINCIPAL",
    BACK: "RETOUR",
    "Your character": "Ton personnage",
    "YOUR SURVIVOR": "TON SURVIVANT",
    "Tiny robot. Endless potential.": "Petit robot. Potentiel infini.",
    "STARTING WEAPON": "ARME DE DÉPART",
    "Endless survival · Increasing difficulty":
      "Survie sans fin · Difficulté croissante",
    READY: "PRÊT",
    Language: "Langue",
    Sound: "Son",
    Music: "Musique",
    "Volume down": "Baisser le volume",
    "Volume up": "Augmenter le volume",
    ON: "ACTIVÉ",
    OFF: "DÉSACTIVÉ",
    "Move. Collect. Choose your upgrades. Attacks are automatic.":
      "Bouge. Ramasse. Choisis tes améliorations. Les attaques sont automatiques.",
    All: "Tout",
    Weapons: "Armes",
    Support: "Soutien",
    Supplies: "Réserves",
    "Filter abilities": "Filtrer les capacités",
    "Know your tools. Build your survival.":
      "Maîtrise tes outils pour survivre.",
    "MAX RANK": "RANG MAXIMAL",
    REPEATABLE: "RÉUTILISABLE",
    "Your starting weapon": "Ton arme de départ",
    "Available through level-up choices":
      "Disponible lors des montées de niveau",
    "A field guide, not a loadout. Choose your upgrades when you level up.":
      "Ce guide présente les capacités. Choisis tes améliorations en montant de niveau.",
    "Scrap blades circle your robot and hit nearby enemies. More ranks increase damage, orbit size and speed.":
      "Des lames de ferraille tournent autour du robot et frappent les ennemis proches. Les rangs augmentent les dégâts, le rayon et la vitesse.",
    "An electric arc jumps between 2 enemies, dealing 4 damage every 2.8 seconds. More ranks add targets and damage.":
      "Un arc électrique touche 2 ennemis et inflige 4 dégâts toutes les 2,8 secondes. Les rangs ajoutent des cibles et des dégâts.",
    "Deploy a stationary turret every 8 seconds. Each shot deals 3 damage. More ranks improve fire rate, damage and lifetime.":
      "Une tourelle fixe apparaît toutes les 8 secondes. Chaque tir inflige 3 dégâts. Les rangs améliorent la cadence, les dégâts et la durée.",
    "A magnetic shockwave hits nearby enemies for 4 damage and pushes them back every 5 seconds. More ranks widen and strengthen the blast.":
      "Une onde magnétique inflige 4 dégâts aux ennemis proches et les repousse toutes les 5 secondes. Les rangs amplifient sa portée et sa puissance.",
    "Move 12% faster per rank. Slip through gaps and keep ahead of the swarm.":
      "Gagne 12 % de vitesse par rang. Faufile-toi entre les ennemis et devance la horde.",
    "Extend your pickup radius by 0.9 metres per rank. Collect energy and reload your scrap from farther away.":
      "Augmente ton rayon de ramassage de 0,9 mètre par rang. Récupère énergie et ferraille de plus loin.",
    "Reduce contact damage by 2 per rank. Every enemy hit still deals at least 1 damage.":
      "Réduit les dégâts de contact de 2 par rang. Chaque coup inflige toujours au moins 1 dégât.",
    "Restore 35 health immediately, up to 100. Can be selected again on a later level.":
      "Restaure immédiatement 35 points de vie, sans dépasser 100. Peut être choisi à nouveau.",
    "Refill all 12 scrap pieces and reset the automatic attack cooldown. Can be selected again.":
      "Recharge les 12 morceaux de ferraille et réinitialise le délai d'attaque automatique. Réutilisable.",
    "Gain 25% damage and 15% movement speed for 20 seconds. Choosing it again refreshes the duration.":
      "Gagne 25 % de dégâts et 15 % de vitesse pendant 20 secondes. Le choisir à nouveau renouvelle la durée.",
    "ALL ABILITIES": "TOUTES LES CAPACITÉS",
    "Ability pages": "Pages des capacités",
    "Previous page": "Page précédente",
    "Next page": "Page suivante",
    "Help pages": "Étapes du guide",
    "Previous step": "Étape précédente",
    "Next step": "Étape suivante",
    "Level up": "Niveau supérieur",
    "Level {level} · Choose one upgrade.":
      "Niveau {level} · Choisis une amélioration.",
    "THE SWARM IS YOUR AMMO.": "LA HORDE EST TA MUNITION.",
    "THE SCRAPYARD": "LA CASSE",
    "ENDLESS SHIFT": "SERVICE SANS FIN",
    "Game controls": "Commandes du jeu",
    "Enable sound": "Activer le son",
    "Mute sound": "Couper le son",
    "Enable music": "Activer la musique",
    "Mute music": "Couper la musique",
    "How to play": "Comment jouer",
    "Pause game": "Mettre en pause",
    "Game arena": "Terrain de jeu",
    "Experience toward next level": "Expérience vers le prochain niveau",
    "Game status": "État du jeu",
    "Robot health": "Vie du robot",
    "JUNK RECYCLED": "FERRAILLE RECYCLÉE",
    "COLLECT BLUE ENERGY. BUILD SOMETHING BIGGER.":
      "COLLECTE L'ÉNERGIE BLEUE. DEVIENS PLUS FORT.",
    "Current abilities": "Capacités actuelles",
    "Opening the yard…": "Ouverture de la casse…",
    "Unpacking the good junk.": "Déballage de la bonne ferraille.",
    "Small robot.": "Petit robot.",
    "Endless trouble.": "Problèmes sans fin.",
    "Keep moving. Your weapons fire automatically.":
      "Reste en mouvement. Tes armes tirent automatiquement.",
    "Collect blue energy to level up.":
      "Collecte l'énergie bleue pour monter de niveau.",
    "Choose upgrades. Survive the swarm.":
      "Choisis des améliorations. Survis à la horde.",
    "LET’S MAKE A MESS": "C'EST PARTI",
    "WASD Move · IJKL Camera · C View":
      "WASD Bouger · IJKL Caméra · C Vue",
    "SCRAP ORBIT": "ORBITE DE FERRAILLE",
    "Your orbit attacks automatically. Get close to loose scrap.":
      "Ton orbite attaque automatiquement. Approche-toi de la ferraille.",
    "LAUNCH SCRAP": "LANCER LA FERRAILLE",
    "SPACE / CLICK": "ESPACE / CLIC",
    "Movement joystick": "Joystick de déplacement",
    "Taking a breather.": "Une petite pause.",
    Move: "Bouger",
    Collect: "Ramasser",
    Attack: "Attaquer",
    "AUTO ATTACK": "ATTAQUE AUTOMATIQUE",
    Upgrade: "Améliorer",
    Recover: "Récupérer",
    "Move with WASD, arrows or touch. Dash with Space or the Dash button. Drag the mouse or a second finger to aim the camera.":
      "Avance avec WASD, les flèches ou au toucher. Utilise Espace ou Ruée pour foncer. Oriente la caméra avec la souris ou un second doigt.",
    Turn: "Tourner",
    Tilt: "Incliner",
    "Switch view": "Vue",
    "Get near silver scrap. It joins your orbit and attacks automatically.":
      "Approche-toi de la ferraille argentée. Elle rejoint ton orbite et attaque automatiquement.",
    "Scrap fires at the nearest enemy automatically. Collect wreckage to reload.":
      "La ferraille vise automatiquement l'ennemi le plus proche. Ramasse des débris pour recharger.",
    "Collect blue energy. Each level pauses the yard: choose one of three abilities with a tap or keys 1–3.":
      "Collecte l'énergie bleue. Chaque niveau met le jeu en pause : choisis une capacité sur trois en touchant l'écran ou avec 1–3.",
    "Your automatic pulse keeps firing when the orbit is empty. Collect wreckage to rebuild.":
      "Ton impulsion automatique tire même quand l'orbite est vide. Ramasse des débris pour te reconstruire.",
    "BACK TO THE YARD": "RETOUR AU JEU",
    "Start a fresh shift": "Commencer un nouveau service",
    "Make room for more trouble.": "Fais place à plus de puissance.",
    "Choose with 1, 2, or 3 · Your other abilities keep their upgrades.":
      "Choisis avec 1, 2 ou 3 · Tes autres capacités gardent leurs améliorations.",
    "SHIFT COMPLETE": "SERVICE TERMINÉ",
    "That's good junk.": "De la bonne ferraille.",
    "SHIFT TIME": "TEMPS DE SURVIE",
    "LEVEL REACHED": "NIVEAU ATTEINT",
    "ONE MORE SHIFT": "ENCORE UN SERVICE",
    MOVE: "BOUGER",
    AIM: "VISER",
    SPACE: "ESPACE",
    LAUNCH: "LANCER",
    "ONE ROBOT. ENDLESS POTENTIAL.": "UN ROBOT. UN POTENTIEL INFINI.",
    "ENDLESS SURVIVAL": "SURVIE SANS FIN",
    "A little scrap goes a long way.": "Un peu de ferraille fait des miracles.",
    "The scrapyard keeps going. Collect blue energy, build your abilities, and survive as long as you can.":
      "La casse est sans fin. Collecte l'énergie bleue, améliore tes capacités et survis le plus longtemps possible.",
    "The yard can wait. Your orbit and the swarm are paused.":
      "La casse peut attendre. Ton orbite et la horde sont en pause.",
    "Level {level} · Pick one upgrade. The yard is paused.":
      "Niveau {level} · Choisis une amélioration. Le jeu est en pause.",
    "{name}, rank {rank}": "{name}, rang {rank}",
    "20-SECOND BOOST": "BONUS DE 20 SECONDES",
    "INSTANT REPAIR": "RÉPARATION IMMÉDIATE",
    "INSTANT REFILL": "RECHARGE IMMÉDIATE",
    "RANK {rank} → {next}": "RANG {rank} → {next}",
    "NEW ABILITY": "NOUVELLE CAPACITÉ",
    "PRESSURE {wave}": "PRESSION {wave}",
    "LV. {level}": "NIV. {level}",
    "{xp} / {needed} XP": "{xp} / {needed} EXP",
    "Level {level}, {xp} of {needed} experience":
      "Niveau {level}, {xp} sur {needed} d'expérience",
    "RECHARGING…": "RECHARGE…",
    "COLLECT MORE SCRAP": "RAMASSE PLUS DE FERRAILLE",
    "TAP TO RELEASE": "TOUCHE POUR LANCER",
    "Empty orbit? Your pulse still fires. Collect silver wreckage to rebuild.":
      "Orbite vide ? Ton impulsion tire toujours. Ramasse des débris argentés pour recharger.",
    "Collect blue energy to level up. Your weapons attack automatically.":
      "Collecte l'énergie bleue pour monter de niveau. Tes armes attaquent automatiquement.",
    "Try launching your orbit through a crowd. Space or click.":
      "Lance ton orbite dans la foule. Espace ou clic.",
    "Full scrap storm. Aim for a crowd and let it fly.":
      "Orbite pleine. Vise la foule et lance tout.",
    "Blue energy upgrades your build. Silver scrap reloads your orbit.":
      "L'énergie bleue améliore tes capacités. La ferraille argentée recharge ton orbite.",
    "BACK TO THE WORKSHOP": "RETOUR À L'ATELIER",
    "A few dents. No regrets.": "Quelques bosses. Aucun regret.",
    "The swarm got this shift. {launches} scrap launches made it count.":
      "La horde a gagné ce service. {launches} tirs de ferraille ont marqué le coup.",
    "Your build: {build}": "Tes capacités : {build}",
    "Preparing the scrapyard… {progress}%":
      "Préparation de la casse… {progress}%",
    "The yard couldn’t open.": "Impossible d'ouvrir la casse.",
    "A 3D asset or WebGL failed to load. Please reload in a browser with hardware acceleration enabled.":
      "Un modèle 3D ou WebGL n'a pas pu être chargé. Recharge la page dans un navigateur avec l'accélération matérielle activée.",
    "TRY AGAIN": "RÉESSAYER",
    "Junk Magnet 3D scrapyard. Move with WASD, arrow keys, or touch. Attacks are automatic.":
      "Casse 3D Junk Magnet. Déplace-toi avec WASD, les flèches ou le tactile. Les attaques sont automatiques.",
    "DRAG TO MOVE · AUTO ATTACK": "GLISSE POUR BOUGER · ATTAQUE AUTOMATIQUE",
    "Drag anywhere in the yard · Attacks are automatic":
      "Fais glisser ton doigt sur le terrain · Attaques automatiques",
    "Graphics quality": "Qualité graphique",
    Performance: "Performance",
    Balanced: "Équilibrée",
    High: "Élevée",
    Ultra: "Ultra",
    "Graphics apply immediately.": "Les graphismes changent immédiatement.",
    "Lower resolution, lighter effects": "Résolution réduite, effets légers",
    "Balanced resolution and effects": "Résolution et effets équilibrés",
    "Sharp resolution, richer shadows": "Image nette, ombres détaillées",
    "Maximum resolution and effects": "Résolution et effets maximaux",
    "Choose language": "Choisir la langue",
    "Rendering resolution": "Résolution de rendu",
    "Quality applies immediately": "La qualité change immédiatement",
    "Back to settings": "Retour aux paramètres",
    "Chain Lightning": "Éclair en chaîne",
    "Scrap Turret": "Tourelle de ferraille",
    "Magnetic Burst": "Onde magnétique",
    "Turbo Treads": "Chenilles turbo",
    "Field Repair": "Réparation de terrain",
    Overclock: "Surcharge",
    "Blade damage {before} → {after}. Wider, faster orbit.":
      "Dégâts des lames {before} → {after}. Orbite plus large et rapide.",
    "Chained targets {before} → {after}. More damage.":
      "Cibles en chaîne {before} → {after}. Plus de dégâts.",
    "Zap 2 enemies every 2.8 seconds for 4 damage each.":
      "Frappe 2 ennemis toutes les 2,8 secondes pour 4 dégâts chacun.",
    "Turret damage {before} → {after}. Faster fire, longer life.":
      "Dégâts de tourelle {before} → {after}. Tirs plus rapides, durée accrue.",
    "Deploy a turret every 8 seconds. Each shot deals 3 damage.":
      "Déploie une tourelle toutes les 8 secondes. Chaque tir inflige 3 dégâts.",
    "Blast damage {before} → {after}. Larger radius, shorter cooldown.":
      "Dégâts de l'onde {before} → {after}. Rayon accru, délai réduit.",
    "Blast and push back nearby enemies every 5 seconds.":
      "Frappe et repousse les ennemis proches toutes les 5 secondes.",
    "Movement speed +12% (total +{total}%).":
      "Vitesse +12 % (total +{total} %).",
    "Pickup radius {before} → {after} m.":
      "Rayon de ramassage {before} → {after} m.",
    "Reduce every contact hit by {amount} damage.":
      "Réduit chaque coup de contact de {amount} dégâts.",
    "Restore all 12 orbiting scrap pieces and reset attack cooldown.":
      "Recharge les 12 morceaux et réinitialise le délai d'attaque.",
    "+25% damage and +15% movement speed for 20 seconds. Refreshes duration.":
      "+25 % de dégâts et +15 % de vitesse pendant 20 secondes. Renouvelle la durée.",
    "Restore 35 health now ({before} → {after}).":
      "Restaure 35 points de vie ({before} → {after}).",
    "Orbiting Saws": "Scies orbitales",
    "Pickup Magnet": "Aimant récupérateur",
    "Steel Plating": "Armure d'acier",
    "Scrap Delivery": "Recharge de ferraille",
  },
  es: {
    "Loading progress": "Progreso de carga",
    "RECYCLED ENEMIES": "ENEMIGOS RECICLADOS",
    "YOUR BUILD": "TUS HABILIDADES",
    "Your magnet collects nearby scrap.": "Tu imán recoge chatarra cercana.",
    "Scrap orbits you, then fires automatically.":
      "La chatarra gira a tu alrededor y luego dispara sola.",
    "Keep moving. Collect scrap to reload.":
      "Sigue moviéndote. Recoge chatarra para recargar.",
    PAUSED: "EN PAUSA",
    "Your run is on hold.": "Tu partida te espera.",
    "SURVIVE. SALVAGE. REPEAT.": "SOBREVIVE. RECUPERA. REPITE.",
    "Main menu": "Menú principal",
    PLAY: "JUGAR",
    CONTINUE: "CONTINUAR",
    "NEW RUN": "NUEVA PARTIDA",
    ABILITIES: "HABILIDADES",
    SETTINGS: "AJUSTES",
    "HOW TO PLAY": "CÓMO JUGAR",
    "MAIN MENU": "MENÚ PRINCIPAL",
    BACK: "VOLVER",
    "Your character": "Tu personaje",
    "YOUR SURVIVOR": "TU SUPERVIVIENTE",
    "Tiny robot. Endless potential.": "Robot pequeño. Potencial infinito.",
    "STARTING WEAPON": "ARMA INICIAL",
    "Endless survival · Increasing difficulty":
      "Supervivencia infinita · Dificultad creciente",
    READY: "LISTO",
    Language: "Idioma",
    Sound: "Sonido",
    Music: "Música",
    "Volume down": "Bajar volumen",
    "Volume up": "Subir volumen",
    ON: "SÍ",
    OFF: "NO",
    "Move. Collect. Choose your upgrades. Attacks are automatic.":
      "Muévete. Recoge. Elige mejoras. Los ataques son automáticos.",
    All: "Todo",
    Weapons: "Armas",
    Support: "Apoyo",
    Supplies: "Suministros",
    "Filter abilities": "Filtrar habilidades",
    "Know your tools. Build your survival.":
      "Conoce tus herramientas. Prepárate para sobrevivir.",
    "MAX RANK": "RANGO MÁXIMO",
    REPEATABLE: "REPETIBLE",
    "Your starting weapon": "Tu arma inicial",
    "Available through level-up choices": "Disponible al subir de nivel",
    "A field guide, not a loadout. Choose your upgrades when you level up.":
      "Esta pantalla es una guía. Elige tus mejoras al subir de nivel.",
    "Scrap blades circle your robot and hit nearby enemies. More ranks increase damage, orbit size and speed.":
      "Cuchillas de chatarra giran a tu alrededor y golpean a enemigos cercanos. Más rangos aumentan daño, radio y velocidad.",
    "An electric arc jumps between 2 enemies, dealing 4 damage every 2.8 seconds. More ranks add targets and damage.":
      "Un arco eléctrico salta entre 2 enemigos e inflige 4 de daño cada 2,8 segundos. Más rangos añaden objetivos y daño.",
    "Deploy a stationary turret every 8 seconds. Each shot deals 3 damage. More ranks improve fire rate, damage and lifetime.":
      "Despliega una torreta fija cada 8 segundos. Cada disparo causa 3 de daño. Más rangos mejoran cadencia, daño y duración.",
    "A magnetic shockwave hits nearby enemies for 4 damage and pushes them back every 5 seconds. More ranks widen and strengthen the blast.":
      "Una onda magnética causa 4 de daño y empuja a los enemigos cercanos cada 5 segundos. Más rangos amplían y refuerzan la explosión.",
    "Move 12% faster per rank. Slip through gaps and keep ahead of the swarm.":
      "Muévete un 12 % más rápido por rango. Busca huecos y adelántate a la horda.",
    "Extend your pickup radius by 0.9 metres per rank. Collect energy and reload your scrap from farther away.":
      "Amplía el radio de recogida 0,9 metros por rango. Recoge energía y chatarra desde más lejos.",
    "Reduce contact damage by 2 per rank. Every enemy hit still deals at least 1 damage.":
      "Reduce el daño por contacto en 2 por rango. Cada golpe sigue causando al menos 1 de daño.",
    "Restore 35 health immediately, up to 100. Can be selected again on a later level.":
      "Recupera 35 de salud al instante, hasta 100. Se puede elegir de nuevo en otros niveles.",
    "Refill all 12 scrap pieces and reset the automatic attack cooldown. Can be selected again.":
      "Rellena las 12 piezas de chatarra y reinicia la espera del ataque automático. Se puede repetir.",
    "Gain 25% damage and 15% movement speed for 20 seconds. Choosing it again refreshes the duration.":
      "Gana un 25 % de daño y un 15 % de velocidad durante 20 segundos. Elegirlo otra vez renueva la duración.",
    "ALL ABILITIES": "TODAS LAS HABILIDADES",
    "Ability pages": "Páginas de habilidades",
    "Previous page": "Página anterior",
    "Next page": "Página siguiente",
    "Help pages": "Pasos de ayuda",
    "Previous step": "Paso anterior",
    "Next step": "Paso siguiente",
    "Level up": "Subida de nivel",
    "Level {level} · Choose one upgrade.": "Nivel {level} · Elige una mejora.",
    "THE SWARM IS YOUR AMMO.": "LA HORDA ES TU MUNICIÓN.",
    "THE SCRAPYARD": "EL DESGUACE",
    "ENDLESS SHIFT": "TURNO INFINITO",
    "Game controls": "Controles del juego",
    "Enable sound": "Activar sonido",
    "Enable music": "Activar música",
    "Mute music": "Silenciar música",
    "Mute sound": "Silenciar",
    "How to play": "Cómo jugar",
    "Pause game": "Pausar juego",
    "Game arena": "Zona de juego",
    "Experience toward next level": "Experiencia para el siguiente nivel",
    "Game status": "Estado del juego",
    "Robot health": "Salud del robot",
    "JUNK RECYCLED": "CHATARRA RECICLADA",
    "COLLECT BLUE ENERGY. BUILD SOMETHING BIGGER.":
      "RECOGE ENERGÍA AZUL. HAZTE MÁS FUERTE.",
    "Current abilities": "Habilidades actuales",
    "Opening the yard…": "Abriendo el desguace…",
    "Unpacking the good junk.": "Preparando la buena chatarra.",
    "Small robot.": "Robot pequeño.",
    "Endless trouble.": "Problemas sin fin.",
    "Keep moving. Your weapons fire automatically.":
      "Sigue moviéndote. Tus armas disparan automáticamente.",
    "Collect blue energy to level up.":
      "Recoge energía azul para subir de nivel.",
    "Choose upgrades. Survive the swarm.":
      "Elige mejoras. Sobrevive a la horda.",
    "LET’S MAKE A MESS": "VAMOS A LIARLA",
    "WASD Move · IJKL Camera · C View":
      "WASD Mover · IJKL Cámara · C Vista",
    "SCRAP ORBIT": "ÓRBITA DE CHATARRA",
    "Your orbit attacks automatically. Get close to loose scrap.":
      "Tu órbita ataca automáticamente. Acércate a la chatarra.",
    "LAUNCH SCRAP": "LANZAR CHATARRA",
    "SPACE / CLICK": "ESPACIO / CLIC",
    "Movement joystick": "Joystick de movimiento",
    "Taking a breather.": "Un respiro.",
    Move: "Moverse",
    Collect: "Recoger",
    Attack: "Atacar",
    "AUTO ATTACK": "ATAQUE AUTOMÁTICO",
    Upgrade: "Mejorar",
    Recover: "Recuperarse",
    "Move with WASD, arrows or touch. Dash with Space or the Dash button. Drag the mouse or a second finger to aim the camera.":
      "Muévete con WASD, las flechas o el dedo. Acelera con Espacio o Impulso. Mueve la cámara arrastrando el ratón o un segundo dedo.",
    Turn: "Girar",
    Tilt: "Inclinar",
    "Switch view": "Vista",
    "Get near silver scrap. It joins your orbit and attacks automatically.":
      "Acércate a la chatarra plateada. Se une a tu órbita y ataca automáticamente.",
    "Scrap fires at the nearest enemy automatically. Collect wreckage to reload.":
      "La chatarra se dispara al enemigo más cercano. Recoge restos para recargar.",
    "Collect blue energy. Each level pauses the yard: choose one of three abilities with a tap or keys 1–3.":
      "Recoge energía azul. Cada nivel pausa el juego: elige una de tres habilidades tocando o con 1–3.",
    "Your automatic pulse keeps firing when the orbit is empty. Collect wreckage to rebuild.":
      "Tu pulso automático sigue disparando con la órbita vacía. Recoge restos para recuperarte.",
    "BACK TO THE YARD": "VOLVER AL JUEGO",
    "Start a fresh shift": "Empezar otro turno",
    "Make room for more trouble.": "Prepárate para más problemas.",
    "Choose with 1, 2, or 3 · Your other abilities keep their upgrades.":
      "Elige con 1, 2 o 3 · Las demás habilidades conservan sus mejoras.",
    "SHIFT COMPLETE": "TURNO TERMINADO",
    "That's good junk.": "Buena chatarra.",
    "SHIFT TIME": "TIEMPO DE SUPERVIVENCIA",
    "LEVEL REACHED": "NIVEL ALCANZADO",
    "ONE MORE SHIFT": "OTRO TURNO",
    MOVE: "MOVERSE",
    AIM: "APUNTAR",
    SPACE: "ESPACIO",
    LAUNCH: "LANZAR",
    "ONE ROBOT. ENDLESS POTENTIAL.": "UN ROBOT. POTENCIAL INFINITO.",
    "ENDLESS SURVIVAL": "SUPERVIVENCIA INFINITA",
    "A little scrap goes a long way.": "Un poco de chatarra da para mucho.",
    "The scrapyard keeps going. Collect blue energy, build your abilities, and survive as long as you can.":
      "El desguace no termina. Recoge energía azul, mejora tus habilidades y sobrevive todo lo posible.",
    "The yard can wait. Your orbit and the swarm are paused.":
      "El desguace puede esperar. Tu órbita y la horda están en pausa.",
    "Level {level} · Pick one upgrade. The yard is paused.":
      "Nivel {level} · Elige una mejora. El juego está en pausa.",
    "{name}, rank {rank}": "{name}, rango {rank}",
    "20-SECOND BOOST": "BONIFICACIÓN DE 20 SEGUNDOS",
    "INSTANT REPAIR": "REPARACIÓN INSTANTÁNEA",
    "INSTANT REFILL": "RECARGA INSTANTÁNEA",
    "RANK {rank} → {next}": "RANGO {rank} → {next}",
    "NEW ABILITY": "NUEVA HABILIDAD",
    "PRESSURE {wave}": "PRESIÓN {wave}",
    "LV. {level}": "NV. {level}",
    "{xp} / {needed} XP": "{xp} / {needed} EXP",
    "Level {level}, {xp} of {needed} experience":
      "Nivel {level}, {xp} de {needed} de experiencia",
    "RECHARGING…": "RECARGANDO…",
    "COLLECT MORE SCRAP": "RECOGE MÁS CHATARRA",
    "TAP TO RELEASE": "TOCA PARA LANZAR",
    "Empty orbit? Your pulse still fires. Collect silver wreckage to rebuild.":
      "¿Órbita vacía? Tu pulso sigue disparando. Recoge restos plateados para recargar.",
    "Collect blue energy to level up. Your weapons attack automatically.":
      "Recoge energía azul para subir de nivel. Tus armas atacan automáticamente.",
    "Try launching your orbit through a crowd. Space or click.":
      "Lanza tu órbita hacia un grupo. Espacio o clic.",
    "Full scrap storm. Aim for a crowd and let it fly.":
      "Órbita llena. Apunta a un grupo y dispara.",
    "Blue energy upgrades your build. Silver scrap reloads your orbit.":
      "La energía azul mejora tus habilidades. La chatarra plateada recarga tu órbita.",
    "BACK TO THE WORKSHOP": "VOLVER AL TALLER",
    "A few dents. No regrets.": "Algunas abolladuras. Sin arrepentimientos.",
    "The swarm got this shift. {launches} scrap launches made it count.":
      "La horda ganó este turno. {launches} lanzamientos de chatarra dieron batalla.",
    "Your build: {build}": "Tus habilidades: {build}",
    "Preparing the scrapyard… {progress}%":
      "Preparando el desguace… {progress}%",
    "The yard couldn’t open.": "No se pudo abrir el desguace.",
    "A 3D asset or WebGL failed to load. Please reload in a browser with hardware acceleration enabled.":
      "No se pudo cargar un recurso 3D o WebGL. Recarga en un navegador con aceleración de hardware activada.",
    "TRY AGAIN": "REINTENTAR",
    "Junk Magnet 3D scrapyard. Move with WASD, arrow keys, or touch. Attacks are automatic.":
      "Desguace 3D de Junk Magnet. Muévete con WASD, flechas o controles táctiles. Los ataques son automáticos.",
    "DRAG TO MOVE · AUTO ATTACK": "ARRASTRA PARA MOVERTE · ATAQUE AUTOMÁTICO",
    "Drag anywhere in the yard · Attacks are automatic":
      "Arrastra en el terreno · Ataques automáticos",
    "Graphics quality": "Calidad gráfica",
    Performance: "Rendimiento",
    Balanced: "Equilibrada",
    High: "Alta",
    Ultra: "Ultra",
    "Graphics apply immediately.": "Los gráficos se aplican al instante.",
    "Lower resolution, lighter effects": "Menor resolución, efectos ligeros",
    "Balanced resolution and effects": "Resolución y efectos equilibrados",
    "Sharp resolution, richer shadows": "Imagen nítida, sombras detalladas",
    "Maximum resolution and effects": "Máxima resolución y efectos",
    "Choose language": "Elegir idioma",
    "Rendering resolution": "Resolución de renderizado",
    "Quality applies immediately": "La calidad se aplica al instante",
    "Back to settings": "Volver a ajustes",
    "Chain Lightning": "Rayo en cadena",
    "Scrap Turret": "Torreta de chatarra",
    "Magnetic Burst": "Explosión magnética",
    "Turbo Treads": "Orugas turbo",
    "Field Repair": "Reparación de campo",
    Overclock: "Sobrecarga",
    "Blade damage {before} → {after}. Wider, faster orbit.":
      "Daño de cuchillas {before} → {after}. Órbita más amplia y rápida.",
    "Chained targets {before} → {after}. More damage.":
      "Objetivos encadenados {before} → {after}. Más daño.",
    "Zap 2 enemies every 2.8 seconds for 4 damage each.":
      "Electrocuta a 2 enemigos cada 2,8 segundos: 4 de daño a cada uno.",
    "Turret damage {before} → {after}. Faster fire, longer life.":
      "Daño de torreta {before} → {after}. Dispara más rápido y dura más.",
    "Deploy a turret every 8 seconds. Each shot deals 3 damage.":
      "Despliega una torreta cada 8 segundos. Cada disparo causa 3 de daño.",
    "Blast damage {before} → {after}. Larger radius, shorter cooldown.":
      "Daño de explosión {before} → {after}. Mayor radio, menor espera.",
    "Blast and push back nearby enemies every 5 seconds.":
      "Daña y empuja a los enemigos cercanos cada 5 segundos.",
    "Movement speed +12% (total +{total}%).":
      "Velocidad +12 % (total +{total} %).",
    "Pickup radius {before} → {after} m.":
      "Radio de recogida {before} → {after} m.",
    "Reduce every contact hit by {amount} damage.":
      "Reduce cada golpe de contacto en {amount} de daño.",
    "Restore all 12 orbiting scrap pieces and reset attack cooldown.":
      "Rellena las 12 piezas y reinicia la espera de ataque.",
    "+25% damage and +15% movement speed for 20 seconds. Refreshes duration.":
      "+25 % de daño y +15 % de velocidad durante 20 segundos. Renueva la duración.",
    "Restore 35 health now ({before} → {after}).":
      "Recupera 35 de salud al instante ({before} → {after}).",
    "Orbiting Saws": "Sierras orbitales",
    "Pickup Magnet": "Imán recolector",
    "Steel Plating": "Armadura de acero",
    "Scrap Delivery": "Recarga de chatarra",
  },
  pt: {
    "Loading progress": "Progresso de carregamento",
    "RECYCLED ENEMIES": "INIMIGOS RECICLADOS",
    "YOUR BUILD": "AS TUAS HABILIDADES",
    "Your magnet collects nearby scrap.": "Seu ímã coleta sucata próxima.",
    "Scrap orbits you, then fires automatically.":
      "A sucata orbita você e depois dispara automaticamente.",
    "Keep moving. Collect scrap to reload.":
      "Continue se movendo. Colete sucata para recarregar.",
    PAUSED: "EM PAUSA",
    "Your run is on hold.": "A tua partida espera por ti.",
    "SURVIVE. SALVAGE. REPEAT.": "SOBREVIVA. RECUPERE. REPITA.",
    "Main menu": "Menu principal",
    PLAY: "JOGAR",
    CONTINUE: "CONTINUAR",
    "NEW RUN": "NOVA PARTIDA",
    ABILITIES: "HABILIDADES",
    SETTINGS: "CONFIGURAÇÕES",
    "HOW TO PLAY": "COMO JOGAR",
    "MAIN MENU": "MENU PRINCIPAL",
    BACK: "VOLTAR",
    "Your character": "Seu personagem",
    "YOUR SURVIVOR": "SEU SOBREVIVENTE",
    "Tiny robot. Endless potential.": "Robô pequeno. Potencial infinito.",
    "STARTING WEAPON": "ARMA INICIAL",
    "Endless survival · Increasing difficulty":
      "Sobrevivência infinita · Dificuldade crescente",
    READY: "PRONTO",
    Language: "Idioma",
    Sound: "Som",
    Music: "Música",
    "Volume down": "Diminuir volume",
    "Volume up": "Aumentar volume",
    ON: "LIGADO",
    OFF: "DESLIGADO",
    "Move. Collect. Choose your upgrades. Attacks are automatic.":
      "Mova-se. Colete. Escolha melhorias. Os ataques são automáticos.",
    All: "Tudo",
    Weapons: "Armas",
    Support: "Apoio",
    Supplies: "Suprimentos",
    "Filter abilities": "Filtrar habilidades",
    "Know your tools. Build your survival.":
      "Conheça suas ferramentas. Prepare-se para sobreviver.",
    "MAX RANK": "NÍVEL MÁXIMO",
    REPEATABLE: "REPETÍVEL",
    "Your starting weapon": "Sua arma inicial",
    "Available through level-up choices": "Disponível ao subir de nível",
    "A field guide, not a loadout. Choose your upgrades when you level up.":
      "Esta tela é um guia. Escolha suas melhorias ao subir de nível.",
    "Scrap blades circle your robot and hit nearby enemies. More ranks increase damage, orbit size and speed.":
      "Lâminas de sucata orbitam o robô e atingem inimigos próximos. Mais níveis aumentam dano, raio e velocidade.",
    "An electric arc jumps between 2 enemies, dealing 4 damage every 2.8 seconds. More ranks add targets and damage.":
      "Um arco elétrico atinge 2 inimigos, causando 4 de dano a cada 2,8 segundos. Mais níveis aumentam os alvos e o dano.",
    "Deploy a stationary turret every 8 seconds. Each shot deals 3 damage. More ranks improve fire rate, damage and lifetime.":
      "Posiciona uma torre fixa a cada 8 segundos. Cada tiro causa 3 de dano. Mais níveis melhoram a cadência, o dano e a duração.",
    "A magnetic shockwave hits nearby enemies for 4 damage and pushes them back every 5 seconds. More ranks widen and strengthen the blast.":
      "Uma onda magnética causa 4 de dano e empurra inimigos próximos a cada 5 segundos. Mais níveis ampliam e fortalecem a explosão.",
    "Move 12% faster per rank. Slip through gaps and keep ahead of the swarm.":
      "Mova-se 12% mais rápido por nível. Passe pelas brechas e mantenha distância da horda.",
    "Extend your pickup radius by 0.9 metres per rank. Collect energy and reload your scrap from farther away.":
      "Amplie o raio de coleta em 0,9 metro por nível. Colete energia e sucata de mais longe.",
    "Reduce contact damage by 2 per rank. Every enemy hit still deals at least 1 damage.":
      "Reduz o dano de contato em 2 por nível. Cada golpe ainda causa pelo menos 1 de dano.",
    "Restore 35 health immediately, up to 100. Can be selected again on a later level.":
      "Recupera 35 de vida imediatamente, até 100. Pode ser escolhido de novo em outros níveis.",
    "Refill all 12 scrap pieces and reset the automatic attack cooldown. Can be selected again.":
      "Recarrega as 12 peças de sucata e reinicia o tempo de espera do ataque automático. Pode ser repetido.",
    "Gain 25% damage and 15% movement speed for 20 seconds. Choosing it again refreshes the duration.":
      "Ganhe 25% de dano e 15% de velocidade por 20 segundos. Escolher de novo renova a duração.",
    "ALL ABILITIES": "TODAS AS HABILIDADES",
    "Ability pages": "Páginas de habilidades",
    "Previous page": "Página anterior",
    "Next page": "Próxima página",
    "Help pages": "Etapas de ajuda",
    "Previous step": "Etapa anterior",
    "Next step": "Próxima etapa",
    "Level up": "Novo nível",
    "Level {level} · Choose one upgrade.":
      "Nível {level} · Escolha uma melhoria.",
    "THE SWARM IS YOUR AMMO.": "A HORDA É SUA MUNIÇÃO.",
    "THE SCRAPYARD": "O FERRO-VELHO",
    "ENDLESS SHIFT": "TURNO INFINITO",
    "Game controls": "Controles do jogo",
    "Enable sound": "Ativar som",
    "Enable music": "Ativar música",
    "Mute music": "Silenciar música",
    "Mute sound": "Silenciar",
    "How to play": "Como jogar",
    "Pause game": "Pausar jogo",
    "Game arena": "Área de jogo",
    "Experience toward next level": "Experiência para o próximo nível",
    "Game status": "Estado do jogo",
    "Robot health": "Vida do robô",
    "JUNK RECYCLED": "SUCATA RECICLADA",
    "COLLECT BLUE ENERGY. BUILD SOMETHING BIGGER.":
      "COLETE ENERGIA AZUL. FIQUE MAIS FORTE.",
    "Current abilities": "Habilidades atuais",
    "Opening the yard…": "Abrindo o ferro-velho…",
    "Unpacking the good junk.": "Preparando a boa sucata.",
    "Small robot.": "Robô pequeno.",
    "Endless trouble.": "Problemas sem fim.",
    "Keep moving. Your weapons fire automatically.":
      "Continue se movendo. Suas armas disparam automaticamente.",
    "Collect blue energy to level up.":
      "Colete energia azul para subir de nível.",
    "Choose upgrades. Survive the swarm.":
      "Escolha melhorias. Sobreviva à horda.",
    "LET’S MAKE A MESS": "VAMOS COMEÇAR",
    "WASD Move · IJKL Camera · C View":
      "WASD Mover · IJKL Câmera · C Visão",
    "SCRAP ORBIT": "ÓRBITA DE SUCATA",
    "Your orbit attacks automatically. Get close to loose scrap.":
      "Sua órbita ataca automaticamente. Aproxime-se da sucata.",
    "LAUNCH SCRAP": "LANÇAR SUCATA",
    "SPACE / CLICK": "ESPAÇO / CLIQUE",
    "Movement joystick": "Controle de movimento",
    "Taking a breather.": "Uma pausa.",
    Move: "Mover-se",
    Collect: "Coletar",
    Attack: "Atacar",
    "AUTO ATTACK": "ATAQUE AUTOMÁTICO",
    Upgrade: "Melhorar",
    Recover: "Recuperar",
    "Move with WASD, arrows or touch. Dash with Space or the Dash button. Drag the mouse or a second finger to aim the camera.":
      "Mova-se com WASD, setas ou toque. Use Espaço ou Arrancada para acelerar. Arraste o mouse ou um segundo dedo para mover a câmera.",
    Turn: "Girar",
    Tilt: "Inclinar",
    "Switch view": "Visão",
    "Get near silver scrap. It joins your orbit and attacks automatically.":
      "Aproxime-se da sucata prateada. Ela entra na sua órbita e ataca automaticamente.",
    "Scrap fires at the nearest enemy automatically. Collect wreckage to reload.":
      "A sucata dispara automaticamente no inimigo mais próximo. Colete destroços para recarregar.",
    "Collect blue energy. Each level pauses the yard: choose one of three abilities with a tap or keys 1–3.":
      "Colete energia azul. Cada nível pausa o jogo: escolha uma de três habilidades com um toque ou as teclas 1–3.",
    "Your automatic pulse keeps firing when the orbit is empty. Collect wreckage to rebuild.":
      "Seu pulso automático continua disparando com a órbita vazia. Colete destroços para se recuperar.",
    "BACK TO THE YARD": "VOLTAR AO JOGO",
    "Start a fresh shift": "Começar outro turno",
    "Make room for more trouble.": "Prepare-se para mais desafios.",
    "Choose with 1, 2, or 3 · Your other abilities keep their upgrades.":
      "Escolha com 1, 2 ou 3 · As outras habilidades mantêm suas melhorias.",
    "SHIFT COMPLETE": "TURNO CONCLUÍDO",
    "That's good junk.": "Boa sucata.",
    "SHIFT TIME": "TEMPO DE SOBREVIVÊNCIA",
    "LEVEL REACHED": "NÍVEL ALCANÇADO",
    "ONE MORE SHIFT": "MAIS UM TURNO",
    MOVE: "MOVER",
    AIM: "MIRAR",
    SPACE: "ESPAÇO",
    LAUNCH: "LANÇAR",
    "ONE ROBOT. ENDLESS POTENTIAL.": "UM ROBÔ. POTENCIAL INFINITO.",
    "ENDLESS SURVIVAL": "SOBREVIVÊNCIA INFINITA",
    "A little scrap goes a long way.": "Um pouco de sucata faz milagres.",
    "The scrapyard keeps going. Collect blue energy, build your abilities, and survive as long as you can.":
      "O ferro-velho não acaba. Colete energia azul, melhore suas habilidades e sobreviva o máximo possível.",
    "The yard can wait. Your orbit and the swarm are paused.":
      "O ferro-velho pode esperar. Sua órbita e a horda estão pausadas.",
    "Level {level} · Pick one upgrade. The yard is paused.":
      "Nível {level} · Escolha uma melhoria. O jogo está pausado.",
    "{name}, rank {rank}": "{name}, nível {rank}",
    "20-SECOND BOOST": "BÔNUS DE 20 SEGUNDOS",
    "INSTANT REPAIR": "REPARO INSTANTÂNEO",
    "INSTANT REFILL": "RECARGA INSTANTÂNEA",
    "RANK {rank} → {next}": "NÍVEL {rank} → {next}",
    "NEW ABILITY": "NOVA HABILIDADE",
    "PRESSURE {wave}": "PRESSÃO {wave}",
    "LV. {level}": "NV. {level}",
    "{xp} / {needed} XP": "{xp} / {needed} EXP",
    "Level {level}, {xp} of {needed} experience":
      "Nível {level}, {xp} de {needed} de experiência",
    "RECHARGING…": "RECARREGANDO…",
    "COLLECT MORE SCRAP": "COLETE MAIS SUCATA",
    "TAP TO RELEASE": "TOQUE PARA LANÇAR",
    "Empty orbit? Your pulse still fires. Collect silver wreckage to rebuild.":
      "Órbita vazia? Seu pulso continua disparando. Colete destroços prateados para recarregar.",
    "Collect blue energy to level up. Your weapons attack automatically.":
      "Colete energia azul para subir de nível. Suas armas atacam automaticamente.",
    "Try launching your orbit through a crowd. Space or click.":
      "Lance sua órbita na multidão. Espaço ou clique.",
    "Full scrap storm. Aim for a crowd and let it fly.":
      "Órbita cheia. Mire na multidão e dispare.",
    "Blue energy upgrades your build. Silver scrap reloads your orbit.":
      "Energia azul melhora suas habilidades. Sucata prateada recarrega sua órbita.",
    "BACK TO THE WORKSHOP": "VOLTAR À OFICINA",
    "A few dents. No regrets.": "Alguns amassados. Sem arrependimentos.",
    "The swarm got this shift. {launches} scrap launches made it count.":
      "A horda venceu este turno. {launches} disparos de sucata fizeram valer a pena.",
    "Your build: {build}": "Suas habilidades: {build}",
    "Preparing the scrapyard… {progress}%":
      "Preparando o ferro-velho… {progress}%",
    "The yard couldn’t open.": "Não foi possível abrir o ferro-velho.",
    "A 3D asset or WebGL failed to load. Please reload in a browser with hardware acceleration enabled.":
      "Um recurso 3D ou WebGL não carregou. Recarregue em um navegador com aceleração de hardware ativada.",
    "TRY AGAIN": "TENTAR NOVAMENTE",
    "Junk Magnet 3D scrapyard. Move with WASD, arrow keys, or touch. Attacks are automatic.":
      "Ferro-velho 3D Junk Magnet. Mova-se com WASD, setas ou toque. Os ataques são automáticos.",
    "DRAG TO MOVE · AUTO ATTACK": "ARRASTE PARA MOVER · ATAQUE AUTOMÁTICO",
    "Drag anywhere in the yard · Attacks are automatic":
      "Arraste no terreno · Ataques automáticos",
    "Graphics quality": "Qualidade gráfica",
    Performance: "Desempenho",
    Balanced: "Equilibrada",
    High: "Alta",
    Ultra: "Ultra",
    "Graphics apply immediately.": "Os gráficos mudam imediatamente.",
    "Lower resolution, lighter effects": "Resolução menor, efeitos leves",
    "Balanced resolution and effects": "Resolução e efeitos equilibrados",
    "Sharp resolution, richer shadows": "Imagem nítida, sombras detalhadas",
    "Maximum resolution and effects": "Resolução e efeitos máximos",
    "Choose language": "Escolher idioma",
    "Rendering resolution": "Resolução de renderização",
    "Quality applies immediately": "A qualidade muda imediatamente",
    "Back to settings": "Voltar às configurações",
    "Chain Lightning": "Raio em cadeia",
    "Scrap Turret": "Torre de sucata",
    "Magnetic Burst": "Explosão magnética",
    "Turbo Treads": "Esteiras turbo",
    "Field Repair": "Reparo de campo",
    Overclock: "Sobrecarga",
    "Blade damage {before} → {after}. Wider, faster orbit.":
      "Dano das lâminas {before} → {after}. Órbita maior e mais rápida.",
    "Chained targets {before} → {after}. More damage.":
      "Alvos em cadeia {before} → {after}. Mais dano.",
    "Zap 2 enemies every 2.8 seconds for 4 damage each.":
      "Atinge 2 inimigos a cada 2,8 segundos com 4 de dano em cada.",
    "Turret damage {before} → {after}. Faster fire, longer life.":
      "Dano da torre {before} → {after}. Dispara mais rápido e dura mais.",
    "Deploy a turret every 8 seconds. Each shot deals 3 damage.":
      "Posiciona uma torre a cada 8 segundos. Cada tiro causa 3 de dano.",
    "Blast damage {before} → {after}. Larger radius, shorter cooldown.":
      "Dano da explosão {before} → {after}. Raio maior, espera menor.",
    "Blast and push back nearby enemies every 5 seconds.":
      "Atinge e empurra inimigos próximos a cada 5 segundos.",
    "Movement speed +12% (total +{total}%).":
      "Velocidade +12% (total +{total}%).",
    "Pickup radius {before} → {after} m.":
      "Raio de coleta {before} → {after} m.",
    "Reduce every contact hit by {amount} damage.":
      "Reduz cada golpe de contato em {amount} de dano.",
    "Restore all 12 orbiting scrap pieces and reset attack cooldown.":
      "Recarrega as 12 peças e reinicia a espera de ataque.",
    "+25% damage and +15% movement speed for 20 seconds. Refreshes duration.":
      "+25% de dano e +15% de velocidade por 20 segundos. Renova a duração.",
    "Restore 35 health now ({before} → {after}).":
      "Recupera 35 de vida agora ({before} → {after}).",
    "Orbiting Saws": "Serras orbitais",
    "Pickup Magnet": "Ímã coletor",
    "Steel Plating": "Armadura de aço",
    "Scrap Delivery": "Recarga de sucata",
  },
  tr: {
    "Loading progress": "Yükleme durumu",
    "RECYCLED ENEMIES": "YENİLEN DÜŞMAN",
    "YOUR BUILD": "BU TURDAKİ YETENEKLERİN",
    "Your magnet collects nearby scrap.":
      "Mıknatısın yakındaki hurdaları toplar.",
    "Scrap orbits you, then fires automatically.":
      "Hurdalar etrafında döner, sonra otomatik ateşlenir.",
    "Keep moving. Collect scrap to reload.":
      "Hareket et. Yeniden ateşlemek için hurda topla.",
    PAUSED: "DURAKLATILDI",
    "Your run is on hold.": "Turun seni bekliyor.",
    "Graphics quality": "Grafik kalitesi",
    Performance: "Performans",
    Balanced: "Dengeli",
    High: "Yüksek",
    Ultra: "Ultra",
    "Graphics apply immediately.": "Grafikler anında güncellenir.",
    "Lower resolution, lighter effects": "Düşük çözünürlük, hafif efektler",
    "Balanced resolution and effects": "Dengeli çözünürlük ve efektler",
    "Sharp resolution, richer shadows": "Net çözünürlük, detaylı gölgeler",
    "Maximum resolution and effects": "En yüksek çözünürlük ve efektler",
    "Choose language": "Dil seç",
    "Rendering resolution": "Görüntü çözünürlüğü",
    "Quality applies immediately": "Kalite anında güncellenir",
    "Back to settings": "Ayarlara dön",
    "Chain Lightning": "Zincir Şimşek",
    "Scrap Turret": "Hurda Tareti",
    "Magnetic Burst": "Manyetik Patlama",
    "Turbo Treads": "Turbo Paletler",
    "Field Repair": "Saha Onarımı",
    Overclock: "Aşırı Güç",
    "Blade damage {before} → {after}. Wider, faster orbit.":
      "Testere hasarı {before} → {after}. Daha geniş ve hızlı yörünge.",
    "Chained targets {before} → {after}. More damage.":
      "Zincirin vurduğu hedef sayısı {before} → {after}. Daha yüksek hasar.",
    "Zap 2 enemies every 2.8 seconds for 4 damage each.":
      "Her 2,8 saniyede 2 düşmana 4’er hasar veren şimşek çakar.",
    "Turret damage {before} → {after}. Faster fire, longer life.":
      "Taret hasarı {before} → {after}. Daha hızlı ateş eder, daha uzun dayanır.",
    "Deploy a turret every 8 seconds. Each shot deals 3 damage.":
      "Her 8 saniyede bir taret kurar. Her atış 3 hasar verir.",
    "Blast damage {before} → {after}. Larger radius, shorter cooldown.":
      "Patlama hasarı {before} → {after}. Daha geniş alan, daha kısa bekleme.",
    "Blast and push back nearby enemies every 5 seconds.":
      "Her 5 saniyede yakındaki düşmanlara hasar verir ve onları geri iter.",
    "Movement speed +12% (total +{total}%).":
      "Hareket hızı +%12 (toplam +%{total}).",
    "Pickup radius {before} → {after} m.":
      "Toplama yarıçapı {before} → {after} m.",
    "Reduce every contact hit by {amount} damage.":
      "Her temasın verdiği hasarı {amount} azaltır.",
    "Restore all 12 orbiting scrap pieces and reset attack cooldown.":
      "Yörüngendeki 12 hurdayı doldurur ve otomatik atışın beklemesini sıfırlar.",
    "+25% damage and +15% movement speed for 20 seconds. Refreshes duration.":
      "20 saniye boyunca +%25 hasar ve +%15 hareket hızı. Tekrar seçmek süreyi yeniler.",
    "Restore 35 health now ({before} → {after}).":
      "Hemen 35 can yeniler ({before} → {after}).",
    "Orbiting Saws": "Yörünge Testereleri",
    "Pickup Magnet": "Toplayıcı Mıknatıs",
    "Steel Plating": "Çelik Zırh",
    "Scrap Delivery": "Hurda İkmali",
  },
};

for (const language of ["tr", "de", "fr", "es", "pt"])
  Object.assign(
    locales[language],
    expansionLocales[language],
    workshopLocales[language],
    discoveryLocales[language],
    arsenalLocales[language],
    runRulesLocales[language],
    metaLocales[language],
    robotLocales[language],
    adLocales[language],
  );
