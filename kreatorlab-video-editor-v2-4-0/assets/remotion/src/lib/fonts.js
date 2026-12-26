// Font loading (moved out of index.jsx in v4.0): every family is registered with @remotion/fonts (which holds the
// render with delayRender until the file is in), and FONTS_READY resolves once all of them are added. Text that is
// sized by measuring (auto-fit titles, key words) must wait for it: a measurement taken with a fallback font is a
// different width, and frames rendered in different browser tabs then alternate between two sizes (flicker).
import {staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';

// Fonts ship with the skill (SIL OFL). They are copied to public/fonts by render-video.py.
const FONTS = [
  // Reels-style families (v3): IMPACT Anton + Montserrat, SYSTEM Geist + Geist Mono, EDITORIAL Playfair Display + Poppins,
  // CREATOR POP TikTok Sans. DM Sans stays for the deliberately plain "raw" subtitle look.
  ['Anton', 'Anton_400Regular.woff2', '400'],
  ['Montserrat', 'Montserrat_500.woff2', '500'],
  ['Montserrat', 'Montserrat_700.woff2', '700'],
  ['Montserrat', 'Montserrat_800.woff2', '800'],
  ['Montserrat', 'Montserrat_900.woff2', '900'],
  ['Poppins', 'Poppins_500.woff2', '500'],
  ['Poppins', 'Poppins_600.woff2', '600'],
  ['Poppins', 'Poppins_700.woff2', '700'],
  ['Poppins', 'Poppins_800.woff2', '800'],
  ['PlayfairDisplay', 'PlayfairDisplay_400.woff2', '400'],
  ['PlayfairDisplay', 'PlayfairDisplay_500.woff2', '500'],
  ['PlayfairDisplay', 'PlayfairDisplay_600.woff2', '600'],
  ['PlayfairDisplay', 'PlayfairDisplay_400Italic.woff2', '400', 'italic'],
  ['PlayfairDisplay', 'PlayfairDisplay_500Italic.woff2', '500', 'italic'],
  ['PlayfairDisplay', 'PlayfairDisplay_600Italic.woff2', '600', 'italic'],
  ['TikTokSans', 'TikTokSans_500.woff2', '500'],
  ['TikTokSans', 'TikTokSans_700.woff2', '700'],
  ['TikTokSans', 'TikTokSans_800.woff2', '800'],
  ['TikTokSans', 'TikTokSans_900.woff2', '900'],
  // MOGRAPH MIX: Bricolage Grotesque (display) + Manrope (captions / UI)
  ['BricolageGrotesque', 'BricolageGrotesque_700.woff2', '700'],
  ['BricolageGrotesque', 'BricolageGrotesque_800.woff2', '800'],
  ['Manrope', 'Manrope_600.woff2', '600'],
  ['Manrope', 'Manrope_700.woff2', '700'],
  ['Manrope', 'Manrope_800.woff2', '800'],
  // STORYTELLER: Unbounded (display / 3D shouts) + Plus Jakarta Sans (typed captions / UI)
  ['Unbounded', 'Unbounded_700.woff2', '700'],
  ['Unbounded', 'Unbounded_800.woff2', '800'],
  ['Unbounded', 'Unbounded_900.woff2', '900'],
  ['PlusJakarta', 'PlusJakartaSans_600.woff2', '600'],
  ['PlusJakarta', 'PlusJakartaSans_700.woff2', '700'],
  ['PlusJakarta', 'PlusJakartaSans_800.woff2', '800'],
  ['Geist', 'Geist_Variable.woff2', '100 900'],
  ['GeistMono', 'GeistMono_Variable.woff2', '100 900'],
  ['DMSans', 'DMSans_500Medium.ttf', '500'],
  ['DMSans', 'DMSans_700Bold.ttf', '700'],
  ['SpaceGrotesk', 'SpaceGrotesk_500Medium.ttf', '500'],
  ['SpaceGrotesk', 'SpaceGrotesk_700Bold.ttf', '700'],
  ['PlusJakartaSans', 'PlusJakartaSans_800ExtraBold.ttf', '800'],
  // DEPTH (v3.8): Inter Tight (display type behind the speaker, captions) + Instrument Serif italic (accent words)
  ['InterTight', 'InterTight_600.woff2', '600'],
  ['InterTight', 'InterTight_700.woff2', '700'],
  ['InterTight', 'InterTight_800.woff2', '800'],
  ['InterTight', 'InterTight_900.woff2', '900'],
  ['InstrumentSerif', 'InstrumentSerif_400.woff2', '400'],
  ['InstrumentSerif', 'InstrumentSerif_400Italic.woff2', '400', 'italic'],
  // LUMEN (v3.9): Outfit (luminous gradient display + captions) + Ms Madi (handwritten script accent)
  ['Outfit', 'Outfit_600.woff2', '600'],
  ['Outfit', 'Outfit_700.woff2', '700'],
  ['Outfit', 'Outfit_800.woff2', '800'],
  ['Outfit', 'Outfit_900.woff2', '900'],
  ['MsMadi', 'MsMadi_400.woff2', '400'],
  // POSTER (v3.9): Archivo (heavy poster titles + captions)
  ['Archivo', 'Archivo_700.woff2', '700'],
  ['Archivo', 'Archivo_800.woff2', '800'],
  ['Archivo', 'Archivo_900.woff2', '900'],
  ['Fraunces', 'Fraunces_900.woff2', '900'],
  // MISI (v2.4): Press Start 2P (pixel UI titles, numbers) + Pixelify Sans (dialog box). BERKAS (v2.4): Courier Prime (typed reports)
  ['PressStart2P', 'PressStart2P_400.ttf', '400'],
  ['PixelifySans', 'PixelifySans_Variable.ttf', '400 700'],
  ['CourierPrime', 'CourierPrime_400.ttf', '400'],
  ['CourierPrime', 'CourierPrime_700.ttf', '700'],
  ['Cinzel', 'Cinzel-Var.ttf', '400 900'],  // SURAU titles
  ['Cormorant', 'CormorantGaramond-Var.ttf', '300 700'],  // SURAU text
  ['JetBrainsMono', 'JetBrainsMono-Var.ttf', '100 800'],  // GULIR typed panels
  ['VT323', 'VT323-Regular.ttf', '400'],  // BIDIK camcorder OSD
  ['ShareTechMono', 'ShareTechMono-Regular.ttf', '400'],  // BIDIK small OSD
  ['AbrilFatface', 'AbrilFatface-Regular.ttf', '400'],  // TEMPEL ransom letters
  ['Bungee', 'Bungee-Regular.ttf', '400'],  // TEMPEL ransom letters
  ['DMSerifDisplay', 'DMSerifDisplay-Regular.ttf', '400'],  // TEMPEL ransom letters
  ['BebasNeue', 'BebasNeue-Regular.ttf', '400'],  // TEMPEL / LIPUTAN
  ['CaveatBrush', 'CaveatBrush-Regular.ttf', '400'],  // TEMPEL marker
  ['BarlowCondensed', 'BarlowCondensed-SemiBold.ttf', '600'],  // LIPUTAN lower thirds
  ['BarlowCondensed', 'BarlowCondensed-ExtraBold.ttf', '800'],  // LIPUTAN lower thirds
  ['Fredoka', 'Fredoka-Var.ttf', '300 700'],  // MANIS rounded
  ['PatrickHand', 'PatrickHand-Regular.ttf', '400'],  // MANIS notes
  ['Kalam', 'Kalam-Bold.ttf', '700'],  // UBIN handwritten kicker
];
export let fontsReady = false;
export const FONTS_READY = Promise.all(FONTS.map(([family, file, weight, style]) =>
  loadFont({family, url: staticFile('fonts/' + file), weight, style: style || 'normal'}).catch(() => null)))
  .then(() => (typeof document !== 'undefined' && document.fonts ? document.fonts.ready : null))
  .then(() => { fontsReady = true; });

