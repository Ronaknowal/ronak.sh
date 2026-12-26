# Where the numbers come from

No data set is used. Nothing was measured by us. Six kinds of number appear, and the page
marks each.

## [source: measured]: papers that measured, read on 26 December 2026
- Wu and colleagues (2012), *Current Biology* 22:1957–1961: mouse quadriceps nerve. Mutant
  (ΔPDZ-Prx) 328.7 ± 2.4 µm and 8.5 ± 0.5 m/s at 3 weeks; periaxin-null 302.7 ± 3.9 µm and
  12.6 ± 1.1 m/s at 3 weeks ("p = not significant" for the two speeds); mutant 479 µm and
  41.6 ± 1.5 m/s, periaxin-null 17.9 ± 1.9 m/s at 16 weeks; normal mice "around 40" m/s from
  6 weeks. ± is the standard error of the mean. The normal mice's spacing and speed at
  3 weeks stand only in a chart and are not used.
- Freire and colleagues (2011), *PLoS ONE* 6:e27554: rats, 32 tungsten wires of 35 µm in the
  motor cortex; 72 ± 21, 39 ± 11 and 11 ± 3.2 units per session at 1, 3 and 6 months (mean ±
  SD). The ratio 11/72 is the share every mechanism of `audible.py` is set to keep.
- Wong and colleagues (2013), *Frontiers in Neuroengineering* 6:7, a review: 15–20 W,
  1,500 g, 11 W/kg, wall area 100–200 cm²/g, flow 800 mL/min, vessel length 600 km in
  1,200 cm³, and the permeabilities used in `budget.py`.

## [source, assumed there]: inputs of other groups' models
- Hong and colleagues (2021), *Electronics* 10:118, Table 1, read on the page image: brain
  0.528 W/(m K), 1,041 kg/m³, 10,383 W/m³, perfusion 0.003 to 0.0154 per second; blood
  1,060 kg/m³ and 3,840 J/(kg K).
- Marblestone and colleagues (2013), *Frontiers in Computational Neuroscience* 7:137:
  0.0116 W/g; blood 1.05 g/cm³, 3.9 J/(g K), 9.3 × 10⁻⁹ m³ per gram per second, which is the
  "middle" flow of 0.0097 per second.
- Scurfield and Latimer (2018), *PLoS ONE* 13:e0191106: axoplasm 70 Ω cm and a node 1 µm
  long, used in `fibre.py`.

## [source: model]: results of other groups' simulations
- Hong and colleagues: 1.732 °C per mW at a fibre tip; 1.734 to 1.719 °C over their range of
  perfusion. Raducanu and colleagues (2017), *Sensors* 17:2388: 4.5 mW and 45 mW for a rise
  of 1 °C of their own probe in their own model. Neither enters any arithmetic of ours
  except the "equivalent radius" of Hong's result.

## [source: as quoted by …]: what papers say that standards or other papers say
- The figures in section 3 of the page under "Figures others state". **No standard was read
  by us.** None of these figures is in any program.

## [choice]: picked by us, and said to be picked
- `fibre.py`: every membrane constant except the two named above; the switch time of
  2.125 µs (no fit was made); the loads of 10 and 40 at the node; the fibre sizes.
- `audible.py`: the whole world (300,000 cells per mm³, 60 µV at 50 µm, the power of the
  distance law, the spread of 0.3 between cells, the threshold of 120 µV, the inner stop of
  5 µm and the outer cut-off of 150 µm, 32 electrodes), taken from the simulation of the lesson
  "Neurons, Synapses & Neural Signaling"; the five mechanisms; 50 µm for the thinned zone.
- `budget.py`: the sphere and its radii; pairing Hong's conductivity with Marblestone's
  flow; the shank of 100 µm × 50 µm × 8 mm for the vessel count; every number of the brook.

## [ours]: arithmetic and simulation
- Settings: the dials of `audible.py` are tuned on arrays 5000 to 5004 only. The readings
  are from arrays 5100 to 5119, run once. Nothing was changed after the final run.
- Sixteen lines (A1 to A7, B1 to B8, C) were fixed before the final runs.
  Fifteen hold. **A7 failed**: with eight compartments per wrapped stretch the bare node's
  ratio at 1,000 µm moves by 1.03 % against a line of 1 %; all other ratios move by under
  0.7 %. Its second half is **not settled**: the run for a gap of 14 mm was stopped after
  208.5 s of processor time with no answer. That part is no longer in `fibre.py`.
- What was tried for the fibre model, not shipped with these programs: an explicit
  solver (`chain.py`), node lengths of 1 to 8 µm, a switch 4, 8 and 16 times slower, loads
  of 10 and 40. A closed form for delay against spacing and a rule for the best spacing were
  written down, tested and found wrong; neither is on the page.
- One world change after the pilots: the dead zone's dial is tuned by simulation,
  because the closed-form setting kept 0.300 of the audible set where 0.153 was wanted.
