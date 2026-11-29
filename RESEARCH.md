# How the next shot is chosen

The goal is a cup the drinker wants to repeat. Enter the measured cup weight, then select the taste. Adding the dry dose, time, grinder setting and equipment gives the calculator more context for the next target.

## Evidence and equipment coverage

A community member analyzed 4,316 self-described setups on r/espresso and found the Breville Bambino paired with a DF54 particularly common among budget combinations. Self-selected forum owners also reported models missing from those counts. We use these observations to prioritize familiar home setups. Global household market share remains unknown. [Community setup analysis and discussion](https://www.reddit.com/r/espresso/comments/1sji2uz/i_analyzed_4000_respresso_setup_flairs/)

On November 28, 2026, the live Reddit and Baristapp table contained 5,284 reported setups. The catalog matched **both the machine and grinder family in 3,340 setups (63.2%)**. It matched the machine in 4,270 (80.8%) and the grinder in 3,967 (75.1%). Bambino Plus with DF54 appeared 192 times, Bambino with DF54 120 times, and Bambino with Encore ESP 67 times. Each row counts once. The figures describe this enthusiast sample and do not estimate household ownership. [Live setup table](https://gear.barist.app/set-up/) · [Matched labels and counts](./data/coverage.md)

Model-specific controls come from the manuals and product pages linked in each preset. A Bambino, for example, lets the user control shot volume and manual pre-infusion. Its brew temperature is fixed. The JURA E8 EB lets the user save drink strength, amount and temperature. Bean-to-cup and capsule models are included even where the community sample contains few owners. [Machine catalog](./data/machines.js) · [Grinder catalog](./data/grinders.js)

## Brewing evidence

| Observation | How it changes the suggestion |
| --- | --- |
| Increasing the weight in the cup at constant dose typically increases extraction and lowers concentration. | Try a little more output for a sharp or overly strong cup. Try a little less for a bitter or weak one. The app distinguishes concentration from sourness or bitterness. [Barista Hustle’s Espresso Compass](https://www.baristahustle.com/the-espresso-compass/) |
| For a conventional espresso, unusually quick flow alongside a sour taste, or unusually slow flow alongside dry bitterness, can point to grind size. | For a semiautomatic machine and single-wall basket, hold the dose and output steady and change the grind. Shot time means elapsed seconds from starting the brew, including pre-infusion. A balanced taste ends the search at any time or ratio. [Espresso Aficionados community guide](https://espressoaf.com/guides/beginner.html) · [Odyssey Espresso dial-in guide](https://help.odysseyespresso.com/article/60-dialling-in-basics) |
| Cameron and colleagues measured lower extraction at both extremes of grind size under their experimental conditions. Very fine grounds can produce uneven flow. | The app avoids a blanket instruction to keep grinding finer. For combined sour and bitter notes in a portafilter, try evenly distributing the grounds before tamping. For a closed machine, stir and retaste the cup first. [Experimental paper, *Matter*, 2020](https://doi.org/10.1016/j.matt.2019.12.019) · [Espresso Aficionados](https://espressoaf.com/guides/beginner.html) |
| Dual-wall baskets add back pressure. Capsule and bean-to-cup machines expose different user controls. | Reserve timing-based grind adjustments for a known single-wall basket. For a closed machine, use a documented volume or strength control. A machine with fixed settings can still be compared across coffees or capsules. [Breville Barista Express manual](https://assets.breville.com/BES870/BES870_USCM_IB_S22_FA_Online.pdf) · [Nespresso Essenza Mini instructions](https://www.nespresso.com/sa/en/machine-assistance/essenza-mini-d-machine-assistance) · [Philips machine manual](https://www.documents.philips.com/assets/20210428/e3e45ff3653e4920bea6ad1800cdadb0.pdf) |

## From evidence to a specific move

The numbers below are software starting choices. Taste, roast, basket geometry and brewing profile can shift a preferred recipe.

- For a conventional pumped shot between 1.6 and 2.6 grams out per gram in, a sour shot under 22 seconds or bitter shot over 38 seconds can trigger a grind move. A manual lever, capsule, automatic or unidentified basket gets a different path. The timer provides context for the drinker’s taste.
- A measured output move starts around 10%, rounded to a whole gram, with an increment of 1–5 g. A 36 g sharp shot would ordinarily move to 40 g. Automatic cup controls use a relative change to respect the machine’s own increments. With a recorded dose, the single-step output search stays within approximately 1–4 g out per gram in in the direction being explored.
- A bounded stepped grinder can move one native click from a valid recorded setting. Stepless and compound dials receive a small directional move. Calibration, burr configuration and separate adjustment rings make universal cross-grinder conversions unreliable.
- For the same bean, setup and basket, the app looks for a previously balanced shot that can be restored with one recorded adjustment. Opposing tastes at different output weights can bracket the next target. For example, a sour 36 g shot and bitter 40 g shot with otherwise matching entries suggest 38 g. A previously unsuccessful adjacent grind setting can also redirect the search toward output.
- Once a shot tastes balanced, keep its recipe. The app uses drinker feedback and previous settings. It does not measure dissolved solids, identify channeling from taste alone, or establish the minimum number of shots needed.
