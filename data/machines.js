// Stock machines. "Switchable" means both basket styles work on this model;
// the basket actually fitted takes precedence. Milk controls and pump ratings
// are deliberately excluded from the controls for the espresso shot.
const brevilleManual = model =>
  `https://www.breville.com/content/dam/breville/us/en/assets/miscellaneous/instruction-manual/espresso/${model}-instruction-manual.pdf`;

const manualShot = ['Dose', 'Shot volume'];
const programmableHeat = [...manualShot, 'Brew temperature'];
const assisted = [...programmableHeat, 'Grind size'];
const handLever = [...manualShot, 'Lever pressure', 'Pre-infusion', 'Kettle temperature'];
const beanToCup = ['Shot volume', 'Aroma strength', 'Grind size', 'Brew temperature'];
const pod = ['Shot volume', 'Capsule choice'];

export const machines = [
  {
    id: 'breville-bambino', brand: 'Breville / Sage', name: 'Bambino · BES450',
    brew: 'semi', basket: 'switchable', controls: [...manualShot, 'Pre-infusion'],
    notes: 'Hold the shot button for manual pre-infusion, release to brew, then press again to stop. Brew temperature is fixed.',
    source: brevilleManual('BES450'),
  },
  {
    id: 'breville-bambino-plus', brand: 'Breville / Sage', name: 'Bambino Plus · BES500',
    brew: 'semi', basket: 'switchable', controls: [...manualShot, 'Pre-infusion'],
    notes: 'Hold a cup button to control pre-infusion. The temperature button controls milk. Included baskets vary by region and year.',
    source: brevilleManual('BES500'),
  },
  {
    id: 'breville-barista-express', brand: 'Breville / Sage', name: 'Barista Express · BES870',
    brew: 'semi', basket: 'switchable', controls: [...assisted, 'Pre-infusion'],
    builtIn: 'breville-barista-express',
    notes: 'The advanced menu adjusts brew temperature. Hold a cup button for manual pre-infusion. The pressure gauge is a readout.',
    source: 'https://www.breville.com/content/dam/breville/us/assets/miscellaneous/instruction-manual/espresso/BES870-instruction-manual.pdf',
  },
  {
    id: 'breville-barista-express-impress', brand: 'Breville / Sage', name: 'Barista Express Impress · BES876',
    brew: 'semi', basket: 'switchable', controls: [...assisted, 'Pre-infusion'],
    builtIn: 'breville-barista-express-impress',
    notes: 'Auto dose learns from the last tamp. Manual dosing and manual pre-infusion are available.',
    source: 'https://assets.breville.com/BES876/BES876_USCM_IB_F26_LR.pdf',
  },
  {
    id: 'breville-barista-pro', brand: 'Breville / Sage', name: 'Barista Pro · BES878',
    brew: 'semi', basket: 'switchable', controls: [...assisted, 'Pre-infusion'],
    builtIn: 'breville-barista-pro',
    notes: 'The menu sets shot temperature. Use the cup button to control pre-infusion and stop the pour.',
    source: brevilleManual('BES878'),
  },
  {
    id: 'breville-barista-touch', brand: 'Breville / Sage', name: 'Barista Touch · BES880',
    brew: 'semi', basket: 'switchable', controls: assisted, builtIn: 'breville-barista-touch',
    notes: 'The touch display lets you set grind duration and custom extraction time. Weigh the result in the cup.',
    source: brevilleManual('BES880'),
  },
  {
    id: 'breville-barista-touch-impress', brand: 'Breville / Sage', name: 'Barista Touch Impress · BES881',
    brew: 'semi', basket: 'switchable', controls: assisted, builtIn: 'breville-barista-touch-impress',
    notes: 'The assisted tamp checks basket fill. You can save your shot volume in a drink preset.',
    source: 'https://assets.breville.com/BES881/BES881_USCM_IB_I24_LR.pdf',
  },
  {
    id: 'breville-dual-boiler', brand: 'Breville / Sage', name: 'Dual Boiler · BES920',
    brew: 'semi', basket: 'switchable', controls: [...programmableHeat, 'Pre-infusion', 'Pre-infusion power'],
    notes: 'Set shot temperature and pre-infusion duration or pump power. MANUAL also lets you control the pour directly.',
    source: brevilleManual('BES920'),
  },
  {
    id: 'breville-infuser', brand: 'Breville / Sage', name: 'Infuser · BES840',
    brew: 'semi', basket: 'switchable', controls: [...programmableHeat, 'Pre-infusion'],
    notes: 'Shot buttons support a manual stop. The brew temperature adjustment is in the settings menu.',
    source: brevilleManual('BES840'),
  },
  {
    id: 'breville-duo-temp-pro', brand: 'Breville / Sage', name: 'Duo-Temp Pro · BES810',
    brew: 'semi', basket: 'switchable', controls: manualShot,
    notes: 'Return the dial to standby when the cup reaches your target. Pre-infusion runs automatically.',
    source: 'https://www.breville.com/content/dam/breville/au/en/assets/miscellaneous/instruction-manual/espresso/BES810-instruction-manual.pdf',
  },
  {
    id: 'breville-oracle', brand: 'Breville / Sage', name: 'Oracle · BES980',
    brew: 'semi', basket: 'unpressurized', controls: ['Shot volume', 'Grind size', 'Brew temperature', 'Pre-infusion', 'Tamp setting'],
    builtIn: 'breville-oracle',
    notes: 'The grinder doses and tamps automatically. Use the menu to set shot temperature, pre-infusion and the tamp.',
    source: 'https://www.breville.com/content/dam/breville/us/assets/miscellaneous/instruction-manual/espresso/BES980-instruction-manual.pdf',
  },
  {
    id: 'breville-oracle-touch', brand: 'Breville / Sage', name: 'Oracle Touch · BES990',
    brew: 'semi', basket: 'unpressurized', controls: ['Shot volume', 'Grind size', 'Brew temperature', 'Tamp setting'],
    builtIn: 'breville-oracle-touch',
    notes: 'Dosing and tamping are automatic. Set a custom extraction time or stop manually, then weigh the result.',
    source: brevilleManual('BES990'),
  },
  {
    id: 'delonghi-dedica', brand: "De’Longhi", name: 'Dedica Style / Deluxe · EC685 / EC695 / EC785',
    brew: 'semi', basket: 'pressurized', controls: programmableHeat,
    notes: 'Choose low, medium or high brew temperature. Hold the cup button to teach it a new volume. Select your actual basket if modified.',
    source: 'https://www.delonghi.com/medias/EC685M-296204?context=bWFzdGVyfGRhbV9tYW51YWxzfDIzMjI0MzJ8YXBwbGljYXRpb24vcGRmfGFEVm1MMmhrTkM4NE1EWTJOamMxTmpjeE1EUXpNQzlGUXpZNE5VMHRNamsyTWpBMHw2MjZjYzBkOGI1ZmY2MWI5NDFhMzEzN2U3NGIwNGMzNmVmYjA5Y2QwZDM5OTliZTg1MTRhZWJmMzg3ODE2ZjEw',
  },
  {
    id: 'delonghi-dedica-arte', brand: 'De’Longhi', name: 'Dedica Arte · EC885',
    brew: 'semi', basket: 'pressurized', controls: programmableHeat,
    notes: 'Choose a brew temperature level in settings and program the cup button for your preferred amount.',
    source: 'https://www.delonghi.com/en-us/s/EC885.M',
  },
  {
    id: 'delonghi-stilosa', brand: "De’Longhi", name: 'Stilosa · EC260',
    brew: 'semi', basket: 'pressurized', controls: manualShot,
    notes: 'Turn the selector back to stop brewing at your target. The stock machine has no brew temperature selector.',
    source: 'https://www.delonghi.com/en-us/s/EC260BK',
  },
  {
    id: 'delonghi-ecp3420', brand: "De’Longhi", name: 'ECP3420',
    brew: 'semi', basket: 'pressurized', controls: manualShot,
    notes: 'Choose the one- or two-cup filter and stop the pour with the selector. The ready light shows when to brew.',
    source: 'https://www.delonghi.com/medias/ECP3420-222491?context=bWFzdGVyfGRhbV9tYW51YWxzfDEwNjAzMTd8YXBwbGljYXRpb24vcGRmfGFEQTNMMmcxTlM4NE5EQXhNVFkwTXpVd01qWXlNaTlGUTFBek5ESXdMVEl5TWpRNU1RfGQxODk3MDM4ZDcwNTk4ZTk3MDM5OGJiYWJiYTQ1MWQyN2Y2NzJkNWNjMjczYjI5MDE5OTcwZDU0YmY0MmY2ZmY',
  },
  {
    id: 'delonghi-la-specialista', brand: "De’Longhi", name: 'La Specialista · EC9335',
    brew: 'semi', basket: 'pressurized', controls: assisted, builtIn: 'delonghi-la-specialista-ec9335',
    notes: 'The original EC9335 has its own grinder dial. Use MY to save the drink quantity.',
    source: 'https://www.delonghi.com/en-gb/s/EC9335.M',
  },
  {
    id: 'delonghi-arte', brand: "De’Longhi", name: 'La Specialista Arte · EC9155',
    brew: 'semi', basket: 'unpressurized', controls: assisted, builtIn: 'delonghi-la-specialista-arte',
    notes: 'The original Arte includes single-wall single and double baskets. Select one of three infusion temperature levels.',
    source: 'https://www.delonghi.com/en-ca/p/la-specialista-arte-la-specialista-arte-ec9155mb/EC9155MB.html',
  },
  {
    id: 'delonghi-arte-evo', brand: "De’Longhi", name: 'La Specialista Arte Evo · EC9255',
    brew: 'semi', basket: 'unpressurized', controls: assisted, builtIn: 'delonghi-la-specialista-arte',
    notes: 'For hot espresso, select a single-wall basket and one of the three brew temperature levels.',
    source: 'https://www.delonghi.com/en-au/p/la-specialista-arte-la-specialista-arte-evo-manual-coffee-maker-ec9255.m-ex2/EC9255.M%2BEX%3A2.html',
  },
  {
    id: 'delonghi-prestigio', brand: "De’Longhi", name: 'La Specialista Prestigio · EC9355',
    brew: 'semi', basket: 'unpressurized', controls: assisted, builtIn: 'delonghi-la-specialista-prestigio',
    notes: 'Prestigio has three coffee temperature settings. Use MY to store your preferred cup quantity.',
    source: 'https://www.delonghi.com/en/p/la-specialista-prestigio-ec9355.m-la-specialista-prestigio-manual-espresso-maker/EC9355.M.html',
  },
  {
    id: 'delonghi-maestro', brand: "De’Longhi", name: 'La Specialista Maestro · EC9885',
    brew: 'semi', basket: 'switchable', controls: assisted, builtIn: 'delonghi-la-specialista-maestro-ec9885',
    notes: 'Hot espresso uses the standard basket and five temperature profiles. The pressurized Espresso Cool baskets are for the separate cold recipe.',
    source: 'https://www.delonghi.com/en/s/EC9885.M',
  },
  {
    id: 'delonghi-magnifica-evo', brand: "De’Longhi", name: 'Magnifica Evo · ECAM290',
    brew: 'auto', basket: 'unknown', controls: beanToCup, builtIn: 'delonghi-magnifica-evo', fixedGrinder: true,
    notes: 'Set aroma strength and save the amount in the cup. Adjust the grinder only while it runs, one click at a time. Assess after at least two coffees.',
    source: 'https://www.delonghi.com/en-us/s/ECAM290.21.B',
  },
  {
    id: 'philips-3200', brand: 'Philips', name: '3200 Series / LatteGo · EP32xx',
    brew: 'auto', basket: 'unknown', controls: beanToCup, builtIn: 'philips-3200', fixedGrinder: true,
    notes: 'My Coffee Choice changes strength and drink length. Adjust the running grinder one notch, then allow two to three cups for the change.',
    source: 'https://www.documents.philips.com/assets/20211010/a77b58281fcc49a7b14badbd014a2243.pdf',
  },
  {
    id: 'ninja-luxe-premier', brand: 'Ninja', name: 'Luxe Café Premier · ES601',
    brew: 'semi', basket: 'unpressurized', controls: ['Shot volume', 'Grind size', 'Brew temperature', 'Espresso ratio'],
    builtIn: 'ninja-luxe-cafe-premier',
    notes: 'The machine weighs the dose. The Strength button changes espresso ratio. Keep strength fixed when testing a grind adjustment.',
    source: 'https://ninjakitchenapac.zendesk.com/hc/en-au/articles/15982938937871-ES601-Ninja-Luxe-Caf%C3%A9-Premier-Espresso-Machine-FAQ',
  },
  {
    id: 'gaggia-classic-pro', brand: 'Gaggia', name: 'Classic Pro · 2019',
    brew: 'semi', basket: 'switchable', controls: manualShot,
    notes: 'Use the brew switch to stop at your target weight. Match the portafilter setting to your traditional or Crema Perfetta basket.',
    source: 'https://www.gaggia-na.com/products/pressurized-filter-basket-kit-with-2-way-pin',
  },
  {
    id: 'gaggia-classic-evo', brand: 'Gaggia', name: 'Classic Evo Pro',
    brew: 'semi', basket: 'switchable', controls: manualShot,
    notes: 'The brew switch starts and stops the pump. Select the basket in your portafilter. Stock controls assume no aftermarket PID.',
    source: 'https://www.gaggia.com/app/uploads/2023/07/4219-465-10461-MANUAL-GAG.-CLASSIC-USA-Rev-00_New_Classic_Evo.pdf',
  },
  {
    id: 'gaggia-classic-e24', brand: 'Gaggia', name: 'Classic Pro E24',
    brew: 'semi', basket: 'switchable', controls: manualShot,
    notes: 'Stop the shot with the brew switch. The kit includes both traditional baskets and a pressurized basket.',
    source: 'https://www.gaggia.com/manual-machines/new-classic-e24/',
  },
  {
    id: 'gaggia-carezza', brand: 'Gaggia', name: 'Carezza Deluxe',
    brew: 'semi', basket: 'pressurized', controls: [...manualShot, 'Pre-infusion'],
    notes: 'Select pre-brewing on or off. The boiler temperature gauge is a readout.',
    source: 'https://www.gaggia.com/manual-machines/carezza-deluxe/',
  },
  {
    id: 'rancilio-silvia', brand: 'Rancilio', name: 'Silvia',
    brew: 'semi', basket: 'unpressurized', controls: manualShot,
    notes: 'Use the brew switch to stop on weight. This profile covers the stock single-boiler Silvia.',
    source: 'https://www.ranciliogroup.com/rancilio/silvia/silvia/',
  },
  {
    id: 'rancilio-silvia-pro-x', brand: 'Rancilio', name: 'Silvia Pro X',
    brew: 'semi', basket: 'unpressurized', controls: [...programmableHeat, 'Pre-infusion'],
    notes: 'Set brew temperature on the display. Soft infusion can be set from 0 to 6 seconds.',
    source: 'https://www.ranciliogroup.com/app/uploads/2019/09/2022_Rancilio_Homeline_Catalogue_ENG.pdf',
  },
  {
    id: 'ascaso-steel-duo', brand: 'Ascaso', name: 'Steel DUO',
    brew: 'semi', basket: 'switchable', controls: manualShot,
    notes: 'Use the coffee switch to control the pour. If your model has a PID display, choose the Steel PID profile.',
    source: 'https://ascaso.com/en/steel/',
  },
  {
    id: 'ascaso-steel-pid', brand: 'Ascaso', name: 'Steel UNO PID / DUO PID / DUO Plus',
    brew: 'semi', basket: 'switchable', controls: [...programmableHeat, 'Pre-infusion', 'Brew pressure limit'],
    notes: 'The PID menu sets brew temperature and pre-infusion. The programmable coffee control stores the cup volume.',
    source: 'https://ascaso.com/wp-content/uploads/2024/10/MAN.38-V8-MANUAL-STEEL-STEEL-PID.pdf',
  },
  {
    id: 'lelit-anna-em', brand: 'Lelit', name: 'Anna · PL41EM',
    brew: 'semi', basket: 'unpressurized', controls: manualShot,
    notes: 'Start and stop with the brew switch. Choose PL41TEM if you have the temperature display.',
    source: 'https://www.lelit.com/product/anna-pl41em/',
  },
  {
    id: 'lelit-anna-tem', brand: 'Lelit', name: 'Anna PID · PL41TEM',
    brew: 'semi', basket: 'unpressurized', controls: programmableHeat,
    notes: 'The PL41TEM has a boiler temperature setting. Its double basket is rated for 14–18 g.',
    source: 'https://www.lelit.com/product/anna-pl41tem/',
  },
  {
    id: 'lelit-victoria', brand: 'Lelit', name: 'Victoria · PL91T',
    brew: 'semi', basket: 'unpressurized', controls: [...programmableHeat, 'Pre-infusion'],
    notes: 'Use the LCC display to set temperature and enable pre-infusion.',
    source: 'https://www.lelit.com/product/victoria-pl91t/',
  },
  {
    id: 'lelit-elizabeth', brand: 'Lelit', name: 'Elizabeth · PL92T',
    brew: 'semi', basket: 'unpressurized', controls: [...programmableHeat, 'Pre-infusion'],
    notes: 'Set pre-infusion time and brew time from the LCC display. Weigh the cup to check the timed dose.',
    source: 'https://www.lelit.com/product/elizabeth-pl92t/',
  },
  {
    id: 'lelit-marax', brand: 'Lelit', name: 'MaraX · PL62X',
    brew: 'semi', basket: 'unpressurized', controls: programmableHeat,
    notes: 'The temperature switch offers warm, hot and extra hot. End extraction with the group lever.',
    source: 'https://www.lelit.com/product/marax-pl62x/',
  },
  {
    id: 'lelit-bianca', brand: 'Lelit', name: 'Bianca V3 · PL162T',
    brew: 'semi', basket: 'unpressurized', controls: [...programmableHeat, 'Flow rate', 'Pre-infusion'],
    notes: 'The group paddle changes water flow. Keep its position consistent when comparing grind settings.',
    source: 'https://www.lelit.com/product/bianca-pl162t/',
  },
  {
    id: 'profitec-go', brand: 'Profitec', name: 'GO · original',
    brew: 'semi', basket: 'unpressurized', controls: [...programmableHeat, 'Brew pressure limit'],
    notes: 'The PID sets brew temperature. The expansion valve sets the maximum pump pressure.',
    source: 'https://www.profitec-espresso.com/media/pages/home/2e88ec2d19-1767963640/pt-machines-en.pdf',
  },
  {
    id: 'profitec-pro-400', brand: 'Profitec', name: 'Pro 400',
    brew: 'semi', basket: 'unpressurized', controls: [...programmableHeat, 'Pre-infusion', 'Brew pressure limit'],
    notes: 'Choose among three temperature presets and switch pre-infusion on or off.',
    source: 'https://www.profitec-espresso.com/en/products/pro-400',
  },
  {
    id: 'profitec-move', brand: 'Profitec', name: 'MOVE',
    brew: 'semi', basket: 'unpressurized', controls: [...programmableHeat, 'Pre-infusion'],
    notes: 'Store a brew time and pre-infusion for each of the two shot buttons. The display sets brew temperature.',
    source: 'https://www.profitec-espresso.com/en/products/move',
  },
  {
    id: 'profitec-drive', brand: 'Profitec', name: 'DRIVE',
    brew: 'semi', basket: 'unpressurized', controls: [...programmableHeat, 'Pre-infusion', 'Flow rate'],
    notes: 'The group valve controls water flow during a shot. The machine also offers active and passive pre-infusion.',
    source: 'https://www.profitec-espresso.com/en/products/drive',
  },
  {
    id: 'ecm-classika', brand: 'ECM', name: 'Classika PID',
    brew: 'semi', basket: 'unpressurized', controls: [...programmableHeat, 'Brew pressure limit'],
    notes: 'Set temperature on the PID display and stop the shot with the group lever.',
    source: 'https://www.ecm.de/en/products/classika-pid/',
  },
  {
    id: 'ecm-synchronika', brand: 'ECM', name: 'Synchronika',
    brew: 'semi', basket: 'unpressurized', controls: programmableHeat,
    notes: 'Set the coffee boiler temperature on the PID display. The original group lever starts and stops extraction.',
    source: 'https://www.ecm.de/fileadmin/manual/BA_Synchronika_2022-02-H02-Web.pdf',
  },
  {
    id: 'ecm-synchronika-ii', brand: 'ECM', name: 'Synchronika II',
    brew: 'semi', basket: 'unpressurized', controls: [...programmableHeat, 'Pre-infusion'],
    notes: 'The rotary menu sets brew temperature and configures active or passive pre-infusion.',
    source: 'https://www.ecm.de/en/products/synchronika-ii/',
  },
  {
    id: 'rocket-appartamento', brand: 'Rocket Espresso', name: 'Appartamento',
    brew: 'semi', basket: 'unpressurized', controls: manualShot,
    notes: 'Use the group lever to start and stop. Choose the separate TCA profile if your machine has temperature presets.',
    source: 'https://rocket-espresso.com/products/domestic-models/appartamento',
  },
  {
    id: 'rocket-appartamento-tca', brand: 'Rocket Espresso', name: 'Appartamento TCA',
    brew: 'semi', basket: 'unpressurized', controls: [...manualShot, 'Boiler temperature preset'],
    notes: 'Four steam-boiler pressure presets change the brew temperature indirectly. The setting does not specify puck temperature.',
    source: 'https://rocket-espresso.com/pdf/ROCKET_Domestic_Catalog.pdf',
  },
  {
    id: 'la-marzocco-linea-micra', brand: 'La Marzocco', name: 'Linea Micra',
    brew: 'semi', basket: 'unpressurized', controls: [...programmableHeat, 'Pre-brewing'],
    notes: 'The paddle starts and stops the pour. Set brew temperature and timed pre-brewing in the app.',
    source: 'https://au.lamarzocco.com/wp-content/uploads/2023/09/Micra-Manual-1.pdf',
  },
  {
    id: 'la-marzocco-linea-mini-r', brand: 'La Marzocco', name: 'Linea Mini R',
    brew: 'semi', basket: 'unpressurized', controls: [...programmableHeat, 'Pre-brewing'],
    notes: 'Stop with the paddle, or use brew-by-weight with a compatible scale connected in the La Marzocco app.',
    source: 'https://www.lamarzocco.com/app/',
  },
  {
    id: 'decent-de1', brand: 'Decent Espresso', name: 'DE1 / DE1PRO',
    brew: 'semi', basket: 'unpressurized', controls: [...programmableHeat, 'Pre-infusion', 'Flow rate', 'Pressure profile'],
    notes: 'Hold the profile fixed to compare shots. A compatible connected scale enables stop by weight.',
    source: 'https://decentespresso.com/docs/de1_manual',
  },
  {
    id: 'cafelat-robot', brand: 'Cafelat', name: 'Robot · Regular / Barista',
    brew: 'lever', basket: 'switchable', controls: handLever,
    notes: 'Use the arms to control pressure and hot water from a kettle. The Barista version adds a pressure gauge. Choose your fitted basket.',
    source: 'https://www.cafelat.co.uk/products/regular-robot',
  },
  {
    id: 'flair-classic', brand: 'Flair', name: 'Classic',
    brew: 'lever', basket: 'switchable', controls: handLever,
    notes: 'The current Classic ships with a red Flow Control and a bottomless portafilter. Choose the one you actually use.',
    source: 'https://flairespresso.com/products/the-flair-classic',
  },
  {
    id: 'flair-neo-flex', brand: 'Flair', name: 'NEO Flex',
    brew: 'lever', basket: 'switchable', controls: handLever,
    notes: 'Red Flow Control adds resistance in the outlet. The bottomless basket relies on puck resistance.',
    source: 'https://support.flairespresso.com/knowledge/how-does-the-neo-flex-differ-from-other-flair-models',
  },
  {
    id: 'flair-pro2', brand: 'Flair', name: 'PRO 2',
    brew: 'lever', basket: 'unpressurized', controls: handLever,
    notes: 'Preheat the brew cylinder. The PRO 2 basket accepts approximately 16–24 g, depending on the beans.',
    source: 'https://support.flairespresso.com/knowledge/the-pro2',
  },
  {
    id: 'flair-58', brand: 'Flair', name: '58 · electric',
    brew: 'lever', basket: 'unpressurized', controls: [...handLever, 'Brew head preheat'],
    notes: 'Low, medium and high preheat the brew cylinder. The kettle supplies the brewing water.',
    source: 'https://flairespresso.com/wp-content/uploads/2021/04/flair_58_manual_may_2021_web.pdf',
  },
  {
    id: 'flair-58-plus-2', brand: 'Flair', name: '58 Plus 2',
    brew: 'lever', basket: 'switchable', controls: [...handLever, 'Brew head preheat'],
    notes: 'Three head preheat levels. The current kit offers both pressurized and standard baskets.',
    source: 'https://flairespresso.com/products/flair-58-plus-2/',
  },
  {
    id: 'nespresso-original', brand: 'Nespresso', name: 'Original · Essenza Mini / Inissia / Pixie / CitiZ',
    brew: 'capsule', basket: 'unknown', controls: pod, fixedGrinder: true,
    notes: 'Insert a capsule, hold Espresso or Lungo, and release at the desired volume to save it for that button.',
    source: 'https://www.nespresso.com/ecom/medias/sys_master/public/17365944893470/UM-CitiZ-EssenzaMini-Inissia-Pixie.pdf',
  },
  {
    id: 'nespresso-vertuo-next', brand: 'Nespresso', name: 'Vertuo Next',
    brew: 'capsule', basket: 'unknown', controls: pod, fixedGrinder: true,
    notes: 'The capsule sets the default recipe. When you reprogram the cup volume, it applies to that capsule size.',
    source: 'https://www.nespresso.com/shared_res/manuals/vertuo-next/user-manuals/Nespresso-Vertuo-Next_User-Manual_Cluster-1_2025-06-23.pdf',
  },
];
