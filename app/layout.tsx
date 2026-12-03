"use client";

import {
  Inter,
  Poppins,
  DM_Sans,
  Josefin_Sans,
  Nunito,
  Work_Sans,
  Plus_Jakarta_Sans,
  Montserrat,
  Manrope,
  Outfit,
  Urbanist,
  Raleway,
  Lato,
  Open_Sans,
  Rubik,
  Mulish,
  Quicksand,
  Jost,
  Sora,
  League_Spartan,
  Archivo,
  Space_Grotesk,
  Albert_Sans,
  Source_Sans_3,
  Noto_Sans,
  Playfair_Display,
  Cormorant_Garamond,
  Cormorant,
  Lora,
  EB_Garamond,
  Cinzel,
  Bodoni_Moda,
  Prata,
  Marcellus,
  Forum,
  Vidaloka,
  Libre_Baskerville,
  Gloock,
  Bellefair,
  Source_Serif_4,
  DM_Serif_Display,
  DM_Serif_Text,
  Crimson_Text,
  Spectral,
  Cardo,
  Vollkorn,
  Fraunces,
  Newsreader,
  Italiana,
  Young_Serif,
  Instrument_Serif,
  Libre_Caslon_Display,
  Libre_Caslon_Text,
  Old_Standard_TT,
  Alegreya,
  Merriweather,
  Tenor_Sans,
  Cormorant_Unicase,
  Cormorant_SC,
  Abril_Fatface,
  Yeseva_One,
  Poiret_One,
  Righteous,
  Staatliches,
  Bebas_Neue,
  Oswald,
  Anton,
  Archivo_Black,
  Bungee,
  Syne,
  Great_Vibes,
  Pinyon_Script,
  Sacramento,
  Allura,
  Alex_Brush,
  Parisienne,
  Dancing_Script,
  Qwitcher_Grypen,
  WindSong,
  Ms_Madi,
  Imperial_Script,
  Ballet,
  Italianno,
  Mea_Culpa,
  Monsieur_La_Doulaise,
  Passions_Conflict,
  Rouge_Script,
  Tangerine,
  Niconne,
  Arizonia,
  Satisfy,
  Yellowtail,
  Petit_Formal_Script,
  Norican,
  Clicker_Script,
  Style_Script,
  Euphoria_Script,
  Waterfall,
  Bonheur_Royale,
  Birthstone,
  Luxurious_Script,
  Caveat,
  La_Belle_Aurore,
  Whisper,
  Kalam,
  Patrick_Hand,
  Indie_Flower,
  Gochi_Hand,
  Amatic_SC,
  Nothing_You_Could_Do,
  Reenie_Beanie,
  Handlee,
  League_Script,
  Send_Flowers,
  Stalemate,
  Meow_Script,
  Inspiration,
  Sassy_Frass,
  Neonderthaw,
  Meddon,
  Cherish,
  Grandiflora_One,
  Crete_Round,
  Arvo,
  Rozha_One,
  Fugaz_One,
  Bangers,
  Climate_Crisis,
  Shrikhand,
  Playwrite_US_Trad,
  Playwrite_HR,
  Playwrite_DE_LA,
  Mrs_Saint_Delafield,
  Srisakdi,
  JetBrains_Mono,
  Ephesis,
  Mr_De_Haviland,
} from "next/font/google";

import StyledComponentsRegistry from "./(store)/invites/[eventType]/[inviteKey]/onboarding/styled-registry";
import QueryProvider from "../providers/QueryProvider";
import "react-image-crop/dist/ReactCrop.css";
import "./globals.css";
import { Toaster } from "sonner";
/* ─────────────────────────────────────────
   GOOGLE FONT LIBRARY
   Heading + Accent: all fonts
   Body: serif + sans only (filtered in FontEditor)
───────────────────────────────────────── */

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
});

const dMSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-dm-sans",
});

const josefinSans = Josefin_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-josefin",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-nunito",
});

const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-work_sans",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-manrope",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-outfit",
});

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-urbanist",
});

const raleway = Raleway({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-raleway",
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["300", "400"],
  variable: "--font-lato",
});

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-open_sans",
});

const rubik = Rubik({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-rubik",
});

const mulish = Mulish({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-mulish",
});

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-quicksand",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jost",
});

const sora = Sora({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sora",
});

const leagueSpartan = League_Spartan({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-league_spartan",
});

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-archivo",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-space_grotesk",
});

const albertSans = Albert_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-albert_sans",
});

const sourceSans3 = Source_Sans_3({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-source_sans_3",
});

const notoSans = Noto_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-noto_sans",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const cormorant = Cormorant({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant-original",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-lora",
});

const eBGaramond = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-eb-garamond",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal"],
  variable: "--font-cinzel",
});

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
});

const prata = Prata({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal"],
  variable: "--font-prata",
});

const marcellus = Marcellus({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal"],
  variable: "--font-marcellus",
});

const forum = Forum({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal"],
  variable: "--font-forum",
});

const vidaloka = Vidaloka({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal"],
  variable: "--font-vidaloka",
});

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-libre-baskerville",
});

const gloock = Gloock({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal"],
  variable: "--font-gloock",
});

const bellefair = Bellefair({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal"],
  variable: "--font-bellefair",
});

const sourceSerif4 = Source_Serif_4({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-source-serif",
});

const dMSerifDisplay = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-dm_serif_display",
});

const dMSerifText = DM_Serif_Text({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-dm_serif_text",
});

const crimsonText = Crimson_Text({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-crimson_text",
});

const spectral = Spectral({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-spectral",
});

const cardo = Cardo({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-cardo",
});

const vollkorn = Vollkorn({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-vollkorn",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
});

const italiana = Italiana({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal"],
  variable: "--font-italiana",
});

const youngSerif = Young_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal"],
  variable: "--font-young_serif",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument_serif",
});

const libreCaslonDisplay = Libre_Caslon_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal"],
  variable: "--font-libre_caslon_display",
});

const libreCaslonText = Libre_Caslon_Text({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-libre_caslon_text",
});

const oldStandardTt = Old_Standard_TT({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-old_standard_tt",
});

const alegreya = Alegreya({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-alegreya",
});

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-merriweather",
});

const tenorSans = Tenor_Sans({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-tenor",
});

const cormorantUnicase = Cormorant_Unicase({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-cormorant-unicase",
});

const cormorantSc = Cormorant_SC({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-cormorant-sc",
});

const abrilFatface = Abril_Fatface({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-abril_fatface",
});

const yesevaOne = Yeseva_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-yeseva_one",
});

const poiretOne = Poiret_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-poiret_one",
});

const righteous = Righteous({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-righteous",
});

const staatliches = Staatliches({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-staatliches",
});

const bebasNeue = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bebas_neue",
});

const oswald = Oswald({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-oswald",
});

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
});

const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-archivo_black",
});

const bungee = Bungee({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bungee",
});

const syne = Syne({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-syne",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-great-vibes",
});

const pinyonScript = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pinyon",
});

const sacramento = Sacramento({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-sacramento",
});

const allura = Allura({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-allura",
});

const alexBrush = Alex_Brush({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-alex-brush",
});

const parisienne = Parisienne({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-parisienne",
});

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dancing_script",
});

const qwitcherGrypen = Qwitcher_Grypen({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-qwitcher",
});

const windSong = WindSong({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-windsong",
});

const msMadi = Ms_Madi({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-ms-madi",
});

const imperialScript = Imperial_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-imperial-script",
});

const ballet = Ballet({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-ballet",
});

const italianno = Italianno({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-italianno",
});

const meaCulpa = Mea_Culpa({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mea-culpa",
});

const monsieurLaDoulaise = Monsieur_La_Doulaise({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-monsieur",
});

const passionsConflict = Passions_Conflict({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-passions",
});

const rougeScript = Rouge_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-rouge-script",
});

const tangerine = Tangerine({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-tangerine",
});

const niconne = Niconne({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-niconne",
});

const arizonia = Arizonia({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-arizonia",
});

const satisfy = Satisfy({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-satisfy",
});

const yellowtail = Yellowtail({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-yellowtail",
});

const petitFormalScript = Petit_Formal_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-petit-formal",
});

const norican = Norican({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-norican",
});

const clickerScript = Clicker_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-clicker_script",
});

const styleScript = Style_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-style_script",
});

const euphoriaScript = Euphoria_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-euphoria_script",
});

const waterfall = Waterfall({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-waterfall",
});

const bonheurRoyale = Bonheur_Royale({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bonheur_royale",
});

const birthstone = Birthstone({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-birthstone",
});

const luxuriousScript = Luxurious_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-luxurious_script",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-caveat",
});

const laBelleAurore = La_Belle_Aurore({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-belle-aurore",
});

const whisper = Whisper({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-whisper",
});

const kalam = Kalam({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-kalam",
});

const patrickHand = Patrick_Hand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-patrick_hand",
});

const indieFlower = Indie_Flower({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-indie_flower",
});

const gochiHand = Gochi_Hand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-gochi_hand",
});
const leagueScript = League_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-league_script",
});

const sendFlowers = Send_Flowers({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-send_flowers",
});

const stalemate = Stalemate({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-stalemate",
});

const meowScript = Meow_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-meow_script",
});

const inspiration = Inspiration({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-inspiration",
});

const sassyFrass = Sassy_Frass({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-sassy_frass",
});

const neonderthaw = Neonderthaw({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-neonderthaw",
});

const meddon = Meddon({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-meddon",
});

const cherish = Cherish({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-cherish",
});

const grandifloraOne = Grandiflora_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-grandiflora_one",
});

const creteRound = Crete_Round({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-crete_round",
});

const arvo = Arvo({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-arvo",
});

const rozhaOne = Rozha_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-rozha_one",
});

const fugazOne = Fugaz_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-fugaz_one",
});

const bangers = Bangers({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bangers",
});

const climateCrisis = Climate_Crisis({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-climate_crisis",
});

const shrikhand = Shrikhand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-shrikhand",
});

const playwriteUSATraditional = Playwrite_US_Trad({
  variable: "--font-playwrite_usa_traditional",
});

const playwriteHrvatska = Playwrite_HR({
  variable: "--font-playwrite_hrvatska",
});

const playwriteDeutschland = Playwrite_DE_LA({
  variable: "--font-playwrite_deutschland_lateinische_ausgangsschrift",
});

const mrsSaintDelafield = Mrs_Saint_Delafield({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mrs_saint_delafield",
});

const srisakdi = Srisakdi({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-srisakdi",
});
const amaticSc = Amatic_SC({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-amatic_sc",
});

const nothingYouCouldDo = Nothing_You_Could_Do({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-nothing_you_could_do",
});

const reenieBeanie = Reenie_Beanie({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-reenie_beanie",
});

const handlee = Handlee({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-handlee",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-jetbrains",
});

const ephesis = Ephesis({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-ephesis",
});

const mrDeHaviland = Mr_De_Haviland({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mr-de-haviland",
});

/* ─────────────────────────────────────────
   FONT CLASSES
───────────────────────────────────────── */

const display = cormorantGaramond;

const fontClasses = [
  inter.variable,
  poppins.variable,
  dMSans.variable,
  josefinSans.variable,
  nunito.variable,
  workSans.variable,
  plusJakartaSans.variable,
  montserrat.variable,
  manrope.variable,
  outfit.variable,
  urbanist.variable,
  raleway.variable,
  lato.variable,
  openSans.variable,
  rubik.variable,
  mulish.variable,
  quicksand.variable,
  jost.variable,
  sora.variable,
  leagueSpartan.variable,
  archivo.variable,
  spaceGrotesk.variable,
  albertSans.variable,
  sourceSans3.variable,
  notoSans.variable,
  playfairDisplay.variable,
  cormorantGaramond.variable,
  display.variable,
  cormorant.variable,
  lora.variable,
  eBGaramond.variable,
  cinzel.variable,
  bodoniModa.variable,
  prata.variable,
  marcellus.variable,
  forum.variable,
  vidaloka.variable,
  libreBaskerville.variable,
  gloock.variable,
  bellefair.variable,
  sourceSerif4.variable,
  dMSerifDisplay.variable,
  dMSerifText.variable,
  crimsonText.variable,
  spectral.variable,
  cardo.variable,
  vollkorn.variable,
  fraunces.variable,
  newsreader.variable,
  italiana.variable,
  youngSerif.variable,
  instrumentSerif.variable,
  libreCaslonDisplay.variable,
  libreCaslonText.variable,
  oldStandardTt.variable,
  alegreya.variable,
  merriweather.variable,
  tenorSans.variable,
  cormorantUnicase.variable,
  cormorantSc.variable,
  abrilFatface.variable,
  yesevaOne.variable,
  poiretOne.variable,
  righteous.variable,
  staatliches.variable,
  bebasNeue.variable,
  oswald.variable,
  anton.variable,
  archivoBlack.variable,
  bungee.variable,
  syne.variable,
  greatVibes.variable,
  pinyonScript.variable,
  sacramento.variable,
  allura.variable,
  alexBrush.variable,
  parisienne.variable,
  dancingScript.variable,
  qwitcherGrypen.variable,
  windSong.variable,
  msMadi.variable,
  imperialScript.variable,
  ballet.variable,
  italianno.variable,
  meaCulpa.variable,
  monsieurLaDoulaise.variable,
  passionsConflict.variable,
  rougeScript.variable,
  tangerine.variable,
  niconne.variable,
  arizonia.variable,
  satisfy.variable,
  yellowtail.variable,
  petitFormalScript.variable,
  norican.variable,
  clickerScript.variable,
  styleScript.variable,
  euphoriaScript.variable,
  waterfall.variable,
  bonheurRoyale.variable,
  birthstone.variable,
  luxuriousScript.variable,
  caveat.variable,
  laBelleAurore.variable,
  whisper.variable,
  kalam.variable,
  patrickHand.variable,
  indieFlower.variable,
  gochiHand.variable,
  amaticSc.variable,
  nothingYouCouldDo.variable,
  reenieBeanie.variable,
  handlee.variable,
  leagueScript.variable,
  sendFlowers.variable,
  stalemate.variable,
  meowScript.variable,
  inspiration.variable,
  sassyFrass.variable,
  neonderthaw.variable,
  meddon.variable,
  cherish.variable,
  grandifloraOne.variable,
  creteRound.variable,
  arvo.variable,
  rozhaOne.variable,
  fugazOne.variable,
  bangers.variable,
  climateCrisis.variable,
  shrikhand.variable,
  playwriteUSATraditional.variable,
  playwriteHrvatska.variable,
  playwriteDeutschland.variable,
  mrsSaintDelafield.variable,
  srisakdi.variable,
  jetBrainsMono.variable,
  ephesis.variable,
  mrDeHaviland.variable,
].join(" ");

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${fontClasses} antialiased`}>
        <StyledComponentsRegistry>
          <QueryProvider>{children}</QueryProvider>
        </StyledComponentsRegistry>
        <Toaster position="top-right" richColors closeButton duration={4000} />
      </body>
    </html>
  );
}
