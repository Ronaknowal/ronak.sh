# Where the numbers come from

No data set is used. Every simulated number comes from `repair_toy.py` with the seeds named in
`README.md`. The toy's inputs are of three kinds.

**Taken from a paper, with its setting** (the paper's words were read on 27 December 2026):

| input | value in the toy | paper and setting |
|---|---|---|
| acceptance after a long wait | 13/99 (also 41/99 in the race table) | Gordon, Tyreman and Raji 2011, *J Neurosci* 31:5325: Sprague Dawley rats; motor neurons that regenerated after a delayed repair fell from 99 ± 15 to 13 ± 5 (distal stump and muscle denervated together) or 41 ± 10 (denervated graft) |
| time constant of that fall | 47 days, our choice for both conditions | the same paper: 45 days for the graft; a figure legend gives 49 and 45 days |
| days before an axon grows past the repair | evenly from 2 to 28 | Gordon 2020, *Int J Mol Sci* 21:8652, a figure legend: latent period 2 to 3 days, all axons across by 28 days; species not named in the sentence |
| largest size of a motor unit | 5 normal sizes | the same review: "a limit of 5–8 fold" |
| growth rates of 1 to 3 mm/day | drawn evenly from 1 to 3 | Gordon, Wood and Sulaiman 2019, *Front Cell Neurosci* 12:511, introduction |

The acceptance in the toy is the chance that an axon arriving after the far end has waited
*t* days reconnects. The paper counted motor neurons that regenerated after a repair delayed
by *t* days. Reading one as the other is our step.

**Chosen by us, with no source**: the speed share of a newly arrived fibre (0.3, swept 0.5 and
0.7), its maturation time constant (60 days, swept), the matured speed share (0.7 to 1.0; a
paper quotes a study with normal speeds and a published simulation predicts about 10 % slower),
sprouting time constant (30 days) and start (day 7), filling of a reconnected motor unit (15
days), compensation (up to 0.4, 20 days), misdirected share (0.2 to 0.6), normal conduction
(40 m/s, 12 % spread), the extra latency of a sprouted terminal (up to 0.3 ms, in proportion to
how far the motor unit has grown; 1.0 ms tried as a sweep), the stimulating point (20 mm above the injury), reading errors (score
0.03, amplitude 5 %, motor-unit count 20 %, one latency 0.03 ms) and the 20 motor units sampled.
Whether arriving axons can take fibres that sprouts adopted is not settled by any source we
read: both choices are run.

**Ours**: everything the programs compute.

The latency reading assumes single motor units recorded with their latency to 0.03 ms and with
their size. That is an idealisation; a compound response of the whole muscle was not simulated.
